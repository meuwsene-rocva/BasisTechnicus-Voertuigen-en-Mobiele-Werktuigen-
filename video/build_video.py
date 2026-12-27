#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — End-to-End 60.0s Studio Impression Video Builder (v8.0 — Unified Sculta 3D & YouTube Series Edition)

Orchestrates:
  1. Ephemeral local HTTP server for the built repo (index.html, oefening-*.html)
  2. Playwright live stage capture (video/capture.js) -> 8 modular 1824x810 WebM live web-app clips (Scenes 2..9)
     covering ALL 7 exercises with Band-Proppen-matched Visual Telemetry & 2x Detail-Loep Dock and Horizontal Whip-Pans
  3. FFmpeg 60fps frame extraction of live clips + millisecond-exact global event sync
  4. Studio audio & 60fps timeline synthesis (video/generate_audio.py) -> Ava Dutch voice-over + Bar-1 112 BPM groove
     + YouTube stingers (synth_intro_slam, stereo Doppler synth_whoosh, synth_phase_stinger) + live foley + 60fps waveEnv
  5. Deterministic 60/1 fps Virtual-Clock Master Compositor (video/render_master.js):
     - Shared 4-Band Cinema Shell from `video/band_proppen/scene_shell.js` (100% identical look & feel!)
     - Live 60fps Sculta 3D Cold-Open Intro (Scene 1) & Sculta 3D + KPIs + Westpoort CTA Outro (Scene 10)
     - 14-deg Diagonal Speed-Slash + Chapter Stinger transitions, Dolly Zooms & Horizontal Whip-Pans
     - Automated 360+ keyframe DOM Safe-Zone & Zero-URL Audit
  6. FFmpeg 2-pass EBU R128 (-15.0 LUFS, TP -1.5 dBFS) + 1920x1080 @ 60/1 fps H.264 High@L4.2 +faststart mastering.
"""

import argparse
import functools
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path

sys.dont_write_bytecode = True

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = REPO_ROOT / "media" / "oefenwerkplaats-impressie.mp4"
DEFAULT_SCRATCH = Path("/home/antigravity/.gemini/jetski/scratch/teamwork_tmp/imp_v9_build")


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):  # noqa: A002
        pass


def start_local_server(directory: Path) -> tuple[http.server.ThreadingHTTPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(directory))
    http.server.ThreadingHTTPServer.allow_reuse_address = True
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def probe_duration(path: Path) -> float:
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    if not out or out == "N/A":
        res = subprocess.run(
            ["ffmpeg", "-i", str(path), "-f", "null", "-"],
            capture_output=True,
            text=True,
            check=False,
        )
        for line in reversed(res.stderr.splitlines()):
            if "time=" in line:
                t_str = line.split("time=")[1].split()[0]
                hh, mm, ss = t_str.split(":")
                return int(hh) * 3600 + int(mm) * 60 + float(ss)
        raise RuntimeError(f"Could not determine duration of {path}")
    return float(out)


def extract_60fps_stage_frames_and_sync_events(manifest_path: Path, stage_frames_dir: Path) -> dict:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    clips = manifest.get("clips") or []
    if not clips:
        raise RuntimeError("Manifest has no live clips")

    synced_events: list[dict] = []
    stage_frames_dir.mkdir(parents=True, exist_ok=True)

    for clip in clips:
        sc = int(clip["scene"])
        clip_path = Path(clip["file"])
        clip_zero = float(clip["clipZeroSec"])
        target_dur = float(clip["targetDuration"])
        tail_window = float(clip["tailWindowSec"])
        actual_dur = probe_duration(clip_path)

        trim_start = max(0.0, actual_dur - tail_window)
        if trim_start + target_dur > actual_dur - 0.03:
            trim_start = max(0.0, actual_dur - target_dur - 0.03)

        sc_dir = stage_frames_dir / f"sc{sc}"
        sc_dir.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-ss", f"{trim_start:.3f}",
                "-t", f"{target_dur:.3f}",
                "-i", str(clip_path),
                "-vf", "fps=60,scale=1824:810:flags=lanczos",
                "-q:v", "2",
                str(sc_dir / "%05d.jpg"),
            ],
            check=True,
        )
        jpgs = sorted(sc_dir.glob("*.jpg"))
        clip["frameCount"] = len(jpgs)
        clip["trimStart"] = round(trim_start, 3)

        for ev in clip.get("events", []):
            ev_t = clip_zero + float(ev["dt"])
            if 0.0 <= ev_t <= 59.6:
                synced_events.append({"type": ev["type"], "time": round(ev_t, 3)})

        print(
            f"[stage] sc{sc:02d} ({clip['name']}): zero={clip_zero:5.2f}s, dur={target_dur:5.2f}s, "
            f"actual={actual_dur:5.2f}s, trim={trim_start:5.2f}s -> {len(jpgs)} frames @ 60fps"
        )

    synced_events.sort(key=lambda e: e["time"])
    manifest["events"] = synced_events
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest


def measure_loudnorm_pass1(audio_wav: Path) -> dict:
    af_chain = "afade=t=in:st=0:d=0.14,afade=t=out:st=59.65:d=0.31:curve=hsin,loudnorm=I=-15:TP=-1.8:LRA=7:print_format=json"
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(audio_wav), "-af", af_chain, "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    combined = (res.stdout or "") + "\n" + (res.stderr or "")
    matches = re.findall(r"\{\s*\"input_i\"[\s\S]*?\}", combined)
    if not matches:
        raise RuntimeError(f"Failed to parse Pass-1 loudnorm JSON:\n{combined[-1200:]}")
    stats = json.loads(matches[-1])
    print(
        f"[master/loudnorm-p1] input_i={stats['input_i']} LUFS, "
        f"input_tp={stats['input_tp']} dBTP, input_lra={stats['input_lra']}, offset={stats['target_offset']}"
    )
    return stats


def verify_mastered_mp4(mp4_path: Path, expected_frames: int = 3600) -> None:
    proc = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(mp4_path)],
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
    assert abs(dur - 60.0) <= 0.05, f"Duration mismatch: {dur} != 60.000s"
    assert nb == expected_frames, f"Frame count mismatch: {nb} vs expected {expected_frames}"
    assert aus["codec_name"] == "aac" and int(aus["sample_rate"]) == 44100 and int(aus["channels"]) == 2

    with mp4_path.open("rb") as f:
        head = f.read(65536)
    moov = head.find(b"moov")
    mdat = head.find(b"mdat")
    assert 0 <= moov < (mdat if mdat >= 0 else 10 ** 9), f"+faststart check failed (moov={moov}, mdat={mdat})"

    size_mb = mp4_path.stat().st_size / (1024.0 * 1024.0)
    print(
        f"[master/qc] PASS: {mp4_path} ({vs['width']}x{vs['height']} @ 60/1 fps, "
        f"{nb} frames, {dur:.3f}s, {vs['pix_fmt']}, +faststart, {size_mb:.2f} MB)"
    )


def master_final_mp4(shards_list: Path, audio_wav: Path, output_mp4: Path, tmp_dir: Path, env: dict) -> None:
    output_mp4.parent.mkdir(parents=True, exist_ok=True)
    staged_mp4 = tmp_dir / f"oefenwerkplaats-impressie.staged.{os.getpid()}.mp4"
    ln = measure_loudnorm_pass1(audio_wav)
    af_pass2 = (
        f"afade=t=in:st=0:d=0.14,"
        f"afade=t=out:st=59.65:d=0.31:curve=hsin,"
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

    p2_proc = subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-nostats", "-loglevel", "info",
            "-f", "concat", "-safe", "0", "-i", str(shards_list),
            "-i", str(audio_wav),
            "-vf", vf_chain,
            "-af", af_pass2,
            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "17",
            "-x264-params", "aq-mode=3:aq-strength=0.90:keyint=120:min-keyint=60",
            "-profile:v", "high",
            "-level:v", "4.2",
            "-pix_fmt", "yuv420p",
            "-r", "60",
            "-frames:v", "3600",
            "-c:a", "aac",
            "-b:a", "192k",
            "-ac", "2",
            "-ar", "44100",
            "-movflags", "+faststart",
            "-t", "60.000000",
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

    shutil.move(str(staged_mp4), str(output_mp4))
    verify_mastered_mp4(output_mp4, expected_frames=3600)


def main() -> None:
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
    ap = argparse.ArgumentParser(description="Build 60.0s BTVMW Dutch Studio Impression Video (v9.0, 60fps)")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT, help="Final MP4 output path")
    ap.add_argument("--tmp-dir", type=Path, default=DEFAULT_SCRATCH, help="AppData scratch directory (never /tmp)")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep scratch directory after build")
    ap.add_argument("--preview-dir", type=Path, default=None, help="Optional QA preview PNG directory")
    ap.add_argument("--workers", type=int, default=3, help="Parallel 60fps compositor worker tabs")
    ap.add_argument("--no-vo", action="store_true", help="Build without Dutch voice-over")
    ap.add_argument("--voice", default="en-US-AvaMultilingualNeural", help="Conversational Dutch TTS voice name")
    args = ap.parse_args()

    tmp_dir = args.tmp_dir.resolve()
    if str(tmp_dir).startswith("/tmp"):
        raise ValueError(f"Disk hygiene violation: scratch directory must NOT be under /tmp ({tmp_dir})")
    tmp_dir.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    env["TMPDIR"] = str(tmp_dir)
    env["NODE_PATH"] = "/tmp/pw/node_modules"

    print(f"[build] Repo root : {REPO_ROOT}")
    print(f"[build] Scratch   : {tmp_dir}")
    print(f"[build] Output MP4: {args.out}")

    httpd, port = start_local_server(REPO_ROOT)
    base_url = f"http://127.0.0.1:{port}"
    print(f"[build] Local HTTP server listening at {base_url}")

    try:
        manifest_path = tmp_dir / "manifest.json"
        if not manifest_path.exists():
            subprocess.run(
                [
                    "node",
                    str(REPO_ROOT / "video" / "capture.js"),
                    "--base-url", base_url,
                    "--out-dir", str(tmp_dir),
                ],
                cwd=str(REPO_ROOT),
                env=env,
                check=True,
            )

        stage_frames_dir = tmp_dir / "stage_frames"
        if not (stage_frames_dir / "sc9" / "00001.jpg").exists():
            extract_60fps_stage_frames_and_sync_events(manifest_path, stage_frames_dir)

        audio_wav = tmp_dir / "audio_master.wav"
        timeline_json = tmp_dir / "audio_timeline.json"
        if not (audio_wav.exists() and timeline_json.exists()):
            audio_cmd = [
                sys.executable, "-B",
                str(REPO_ROOT / "video" / "generate_audio.py"),
                "--out", str(audio_wav),
                "--manifest", str(manifest_path),
                "--timeline-out", str(timeline_json),
                "--duration", "60.0",
                "--voice", args.voice,
            ]
            if args.no_vo:
                audio_cmd.append("--no-vo")
            subprocess.run(audio_cmd, cwd=str(REPO_ROOT), env=env, check=True)

        shards_dir = tmp_dir / "shards"
        shards_list = tmp_dir / "shards.txt"
        render_cmd = [
            "node",
            str(REPO_ROOT / "video" / "render_master.js"),
            "--timeline", str(timeline_json),
            "--stage-frames-dir", str(stage_frames_dir),
            "--out-dir", str(shards_dir),
            "--shards-list", str(shards_list),
            "--workers", str(args.workers),
        ]
        if args.preview_dir:
            render_cmd.extend(["--preview-dir", str(args.preview_dir)])
        subprocess.run(render_cmd, cwd=str(REPO_ROOT), env=env, check=True)

        master_final_mp4(shards_list, audio_wav, args.out.resolve(), tmp_dir, env)
    finally:
        httpd.shutdown()
        httpd.server_close()
        if not args.keep_tmp and not args.preview_dir and tmp_dir.exists():
            shutil.rmtree(tmp_dir, ignore_errors=True)
            print(f"[build] Cleaned up scratch files in {tmp_dir}")


if __name__ == "__main__":
    main()
