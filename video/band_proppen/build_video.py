#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" End-to-End 60fps Video Build Orchestrator
Pipeline:
  1. Stage 1 (`generate_audio.py`): Native Dutch SSML (`en-US-AvaMultilingualNeural`, `xml:lang='nl-NL'`)
     + WSOLA prosody + multiband vocal-pocket ducking + 7 workshop foley SFX -> `audio_master.wav` + `timeline.json`.
  2. Stage 2 & 3 (`scenes.js` + `render_frames.js`): Single-browser 4-tab Playwright virtual-clock
     `window.renderAt(tSec, frameIdx)` + 700+ timestamp DOM/SVG z-order & tool-collision audit + CDP JPEG (`quality: 92`)
     -> `image2pipe` `-c:v copy` 60/1 fps MKV shards.
  3. Stage 4 (`build_video.py`): 2-pass linear EBU R128 loudness normalization (`I=-15 LUFS`, `TP=-1.7`,
     `alimiter=limit=-1.55dB:level=false`), temporal luma studio anti-banding grain (`noise=c0s=2:c0f=t`),
     and H.264 High@L4.2 (`-crf 17`, `aq-mode=3:aq-strength=0.90`, `yuv420p`, `60/1 fps`, AAC `192k`, `+faststart`)
     -> `media/instructie-band-proppen.mp4`.
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

sys.dont_write_bytecode = True

REPO_ROOT = Path(__file__).resolve().parents[2]
BAND_DIR = Path(__file__).resolve().parent
DEFAULT_OUT_MP4 = REPO_ROOT / "media" / "instructie-band-proppen.mp4"
DEFAULT_SCRATCH = Path("/home/antigravity/.gemini/jetski/scratch/teamwork_tmp/bp_v5_build")


def measure_loudnorm_pass1(wav_path: Path, fade_out_st: float) -> dict:
    af_chain = (
        f"afade=t=in:st=0:d=0.16,"
        f"afade=t=out:st={fade_out_st:.4f}:d=0.35,"
        f"loudnorm=I=-15:TP=-1.8:LRA=7:print_format=json"
    )
    proc = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(wav_path), "-af", af_chain, "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
    matches = re.findall(r"\{\s*\"input_i\"[\s\S]*?\}", combined)
    if not matches:
        raise RuntimeError(f"Failed to parse Pass-1 loudnorm JSON:\n{combined[-1200:]}")
    stats = json.loads(matches[-1])
    print(
        f"[master/loudnorm-p1] input_i={stats['input_i']} LUFS, "
        f"input_tp={stats['input_tp']} dBTP, input_lra={stats['input_lra']}, offset={stats['target_offset']}"
    )
    return stats


def verify_mastered_mp4(mp4_path: Path, expected_frames: int) -> None:
    proc = subprocess.run(
        [
            "ffprobe", "-v", "error", "-print_format", "json",
            "-show_format", "-show_streams", str(mp4_path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    meta = json.loads(proc.stdout)
    vs = next(s for s in meta["streams"] if s["codec_type"] == "video")
    aus = next(s for s in meta["streams"] if s["codec_type"] == "audio")
    dur = float(meta["format"]["duration"])
    nb = int(vs["nb_frames"])

    assert vs["width"] == 1920 and vs["height"] == 1080, f"Resolution mismatch: {vs['width']}x{vs['height']}"
    assert vs["pix_fmt"] == "yuv420p", f"Unexpected pix_fmt: {vs['pix_fmt']}"
    assert vs["r_frame_rate"] == "60/1" and vs["avg_frame_rate"] == "60/1", (
        f"Non-constant frame rate: r={vs['r_frame_rate']} avg={vs['avg_frame_rate']}"
    )
    assert 112.0 <= dur <= 120.0, f"Duration out of bounds [112.0, 120.0]: {dur}"
    assert abs(nb - expected_frames) <= 1, f"Frame count mismatch: {nb} vs expected {expected_frames}"
    assert aus["codec_name"] == "aac" and int(aus["sample_rate"]) == 44100 and int(aus["channels"]) == 2

    with mp4_path.open("rb") as f:
        head = f.read(65536)
    moov = head.find(b"moov")
    mdat = head.find(b"mdat")
    assert 0 <= moov < (mdat if mdat >= 0 else 10 ** 9), f"+faststart check failed (moov={moov}, mdat={mdat})"

    size_mb = mp4_path.stat().st_size / (1024.0 * 1024.0)
    print(
        f"[master/qc] PASS: {mp4_path} ({vs['width']}x{vs['height']} @ 60/1 fps, "
        f"{nb} frames, {dur:.3f}s <= 120.0s, {vs['pix_fmt']}, +faststart, {size_mb:.2f} MB)"
    )


def build_video(
    out_mp4: Path,
    tmp_dir: Path,
    workers: int = 4,
    keep_tmp: bool = False,
    reuse_audio: bool = False,
    reuse_shards: bool = False,
) -> None:
    tmp_dir = tmp_dir.resolve()
    if str(tmp_dir).startswith("/tmp"):
        raise ValueError(f"Disk hygiene violation: scratch directory must NOT be under /tmp ({tmp_dir})")

    tmp_dir.mkdir(parents=True, exist_ok=True)
    env = os.environ.copy()
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    env["TMPDIR"] = str(tmp_dir)
    env["NODE_PATH"] = "/tmp/pw/node_modules"

    wav_path = tmp_dir / "audio_master.wav"
    timeline_path = tmp_dir / "timeline.json"
    shards_dir = tmp_dir / "shards"
    shards_txt = tmp_dir / "shards.txt"

    try:
        # Stage 1: Audio-First Synthesis
        if reuse_audio and wav_path.exists() and timeline_path.exists():
            print(f"[build] Reusing existing Stage 1 audio & timeline in {tmp_dir}")
        else:
            print("[build] Stage 1/3: Synthesizing Dutch voice-over, WSOLA prosody, music & workshop foley...")
            subprocess.run(
                [
                    sys.executable, "-B",
                    str(BAND_DIR / "generate_audio.py"),
                    "--out-wav", str(wav_path),
                    "--out-timeline", str(timeline_path),
                    "--tmp-dir", str(tmp_dir),
                ],
                cwd=str(REPO_ROOT),
                env=env,
                check=True,
            )

        timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
        total_dur = float(timeline["totalDurationSec"])
        total_frames = int(timeline["totalFrames"])
        assert 112.0 <= total_dur <= 119.0, f"Timeline duration {total_dur}s outside [112.0, 119.0]s (< 120.0s)"

        # Stage 2 & 3: 4-Tab Deterministic 60fps Frame Capture
        if reuse_shards and shards_txt.exists():
            print(f"[build] Reusing verified 60fps MKV shards from {shards_txt}")
        else:
            print(f"[build] Stage 2/3: Rendering {total_frames} frames ({total_dur:.3f}s @ 60/1 fps) across {workers} tabs...")
            subprocess.run(
                [
                    "node",
                    str(BAND_DIR / "render_frames.js"),
                    "--timeline", str(timeline_path),
                    "--out-dir", str(shards_dir),
                    "--shards-list", str(shards_txt),
                    "--workers", str(workers),
                ],
                cwd=str(REPO_ROOT),
                env=env,
                check=True,
            )

        # Stage 4: 2-Pass Linear EBU R128 Loudnorm + Luma Anti-Banding Grain + H.264 High@L4.2 Master
        print("[build] Stage 3/3: Running 2-pass linear EBU R128 (-15 LUFS) & H.264 High@L4.2 mastering...")
        fade_out_st = max(0.5, total_dur - 0.35)
        ln = measure_loudnorm_pass1(wav_path, fade_out_st=fade_out_st)

        af_pass2 = (
            f"afade=t=in:st=0:d=0.16,"
            f"afade=t=out:st={fade_out_st:.4f}:d=0.35,"
            f"loudnorm=I=-15:TP=-1.8:LRA=7:"
            f"measured_I={ln['input_i']}:"
            f"measured_TP={ln['input_tp']}:"
            f"measured_LRA={ln['input_lra']}:"
            f"measured_thresh={ln['input_thresh']}:"
            f"offset={ln['target_offset']}:"
            f"linear=true:print_format=json,"
            f"alimiter=limit=-1.75dB:level=false"
        )
        vf_chain = "fps=60,setsar=1,noise=c0s=2:c0f=t,format=yuv420p"

        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        staged_mp4 = tmp_dir / f"instructie-band-proppen.staged.{os.getpid()}.mp4"
        p2_proc = subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-nostats", "-loglevel", "info",
                "-f", "concat", "-safe", "0", "-i", str(shards_txt),
                "-i", str(wav_path),
                "-vf", vf_chain,
                "-af", af_pass2,
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "17",
                "-x264-params", "aq-mode=3:aq-strength=0.90:keyint=120:min-keyint=60",
                "-profile:v", "high", "-level:v", "4.2",
                "-pix_fmt", "yuv420p", "-r", "60",
                "-frames:v", str(total_frames),
                "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-ar", "44100",
                "-movflags", "+faststart",
                "-t", f"{total_dur:.6f}",
                str(staged_mp4),
            ],
            cwd=str(REPO_ROOT),
            env=env,
            capture_output=True,
            text=True,
            check=True,
        )
        p2_combined = (p2_proc.stdout or "") + "\n" + (p2_proc.stderr or "")
        p2_matches = re.findall(r"\{\s*\"input_i\"[\s\S]*?\}", p2_combined)
        assert p2_matches, f"Failed to parse Pass-2 loudnorm JSON:\n{p2_combined[-1200:]}"
        p2_stats = json.loads(p2_matches[-1])
        print(
            f"[master/loudnorm-p2] normalization_type={p2_stats.get('normalization_type')}, "
            f"output_i={p2_stats.get('output_i')} LUFS, output_tp={p2_stats.get('output_tp')} dBTP, "
            f"output_lra={p2_stats.get('output_lra')}"
        )
        assert p2_stats.get("normalization_type") == "linear", (
            f"Pass-2 loudnorm fell back to {p2_stats.get('normalization_type')}! Full stats: {p2_stats}"
        )

        shutil.move(str(staged_mp4), str(out_mp4))
        verify_mastered_mp4(out_mp4, expected_frames=total_frames)

        if not keep_tmp and tmp_dir.exists():
            shutil.rmtree(tmp_dir, ignore_errors=True)
            print(f"[build] Cleaned scratch directory {tmp_dir}")
    except Exception:
        raise


def main() -> None:
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
    ap = argparse.ArgumentParser(description="Build Exercise 3 Band Proppen 1920x1080@60fps Instructional Video")
    ap.add_argument("--out", default=str(DEFAULT_OUT_MP4), help="Output MP4 path")
    ap.add_argument("--tmp-dir", default=str(DEFAULT_SCRATCH), help="AppData scratch directory (never /tmp)")
    ap.add_argument("--workers", type=int, default=4, help="Concurrent Chromium tabs")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep scratch directory after build")
    ap.add_argument("--reuse-audio", action="store_true", help="Reuse existing Stage 1 WAV/timeline in --tmp-dir")
    ap.add_argument("--reuse-shards", action="store_true", help="Reuse existing Stage 2 shards.txt in --tmp-dir")
    args = ap.parse_args()

    build_video(
        out_mp4=Path(args.out).resolve(),
        tmp_dir=Path(args.tmp_dir).resolve(),
        workers=args.workers,
        keep_tmp=args.keep_tmp,
        reuse_audio=args.reuse_audio,
        reuse_shards=args.reuse_shards,
    )


if __name__ == "__main__":
    main()
