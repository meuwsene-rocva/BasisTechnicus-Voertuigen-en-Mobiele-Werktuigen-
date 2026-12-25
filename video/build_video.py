#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — End-to-End 60.0s Studio Impression Video Builder (v7.0)

Orchestrates:
  1. Multi-threaded ephemeral local HTTP server for the built repo (index.html, oefening-*.html)
  2. Playwright live studio capture (video/capture.js) -> 10 modular 1920x1080 WebM clips
     covering ALL 7 exercises with focal-point 2.5D Living Camera choreography, live reactive
     4-bar voice-waveform visualizer, progressive phrase-highlighted subtitles, 2x Detail-Loepen,
     certificate golden shimmer, active-device focus in Canvas ELO + Mobile, and exact foley timestamps
  3. Global timeline & millisecond-exact event sync
  4. Studio audio synthesis (video/generate_audio.py) -> ultra-natural Dutch voice-over
     (en-US-AvaMultilingualNeural via xml:lang='nl-NL' SSML + subtle -28 dB studio intake breaths,
     WSOLA list stair-step arc, question-lifts, word-focus accents, sentence-final declination, and
     tail ritardando) + 3-act musical story arc with Multiband Vocal-Pocket Ducking + foley SFX
  5. FFmpeg 2-pass EBU R128 audio loudness normalization (-15 LUFS, TP -1.5 dBFS) and
     1920x1080 @ 60fps H.264 High Profile 4.2 (aq-mode=3) + AAC +faststart mastering -> MP4
  6. Safe cleanup of intermediate scratch files.
"""

import argparse
import functools
import http.server
import json
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = REPO_ROOT / "media" / "oefenwerkplaats-impressie.mp4"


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


def compute_timeline_and_sync_manifest(manifest_path: Path) -> tuple[dict, list[dict]]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    xfade_sec = float(manifest.get("xfadeSec", 0.35))
    clips = manifest["clips"]
    if not clips:
        raise RuntimeError("Manifest has no clips")

    plan: list[dict] = []
    synced_events: list[dict] = []
    cum_dur = 0.0

    for idx, clip in enumerate(clips):
        clip_path = Path(clip["file"])
        target_dur = float(clip["targetDuration"])
        tail_window = float(clip["tailWindowSec"])
        actual_dur = probe_duration(clip_path)

        trim_start = max(0.0, actual_dur - tail_window)
        if trim_start + target_dur > actual_dur - 0.04:
            trim_start = max(0.0, actual_dur - target_dur - 0.04)

        global_start = 0.0 if idx == 0 else max(0.0, cum_dur - xfade_sec)
        transition = clip.get("transition", "fade")

        if idx > 0:
            synced_events.append({"type": "whoosh", "time": round(max(0.0, global_start - 0.03), 3)})

        for ev in clip.get("events", []):
            ev_t = global_start + float(ev["dt"])
            if 0.0 <= ev_t <= 59.6:
                synced_events.append({"type": ev["type"], "time": round(ev_t, 3)})

        plan.append({
            "idx": idx,
            "name": clip["name"],
            "file": clip_path,
            "actual_dur": actual_dur,
            "trim_start": trim_start,
            "target_dur": target_dur,
            "global_start": global_start,
            "transition": transition,
        })
        cum_dur = global_start + target_dur
        print(
            f"[timeline] clip {idx+1:02d} ({clip['name']}): "
            f"global={global_start:5.2f}s..{cum_dur:5.2f}s | trans={transition:10s} | actual={actual_dur:.2f}s, trim={trim_start:.2f}s, dur={target_dur:.2f}s"
        )

    synced_events.sort(key=lambda e: e["time"])
    manifest["events"] = synced_events
    manifest["totalDuration"] = round(cum_dur, 3)
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    return manifest, plan


def measure_loudnorm_pass1(audio_wav: Path) -> str:
    """Runs EBU R128 pass 1 on audio_master.wav and returns a linear two-pass loudnorm filter string."""
    target = "I=-15:TP=-1.5:LRA=7"
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(audio_wav), "-af", f"loudnorm={target}:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=False,
    )
    m = re.search(r"\{\s*\"input_i\"[\s\S]*?\}", res.stderr)
    if not m:
        return f"loudnorm={target}"
    stats = json.loads(m.group(0))
    return (
        f"loudnorm={target}"
        f":measured_I={stats['input_i']}"
        f":measured_TP={stats['input_tp']}"
        f":measured_LRA={stats['input_lra']}"
        f":measured_thresh={stats['input_thresh']}"
        f":offset={stats['target_offset']}"
        f":linear=true"
    )


def assemble_video(manifest: dict, plan: list[dict], audio_wav: Path, output_mp4: Path) -> None:
    xfade_sec = float(manifest.get("xfadeSec", 0.35))
    output_mp4.parent.mkdir(parents=True, exist_ok=True)

    ffmpeg_inputs: list[str] = []
    filter_parts: list[str] = []

    for item in plan:
        idx = item["idx"]
        ffmpeg_inputs.extend(["-i", str(item["file"])])
        filter_parts.append(
            f"[{idx}:v]"
            f"trim=start={item['trim_start']:.3f}:duration={item['target_dur']:.3f},"
            f"setpts=PTS-STARTPTS,"
            f"fps=60,"
            f"scale=1920:1080:flags=lanczos,"
            f"setsar=1,"
            f"format=yuv420p"
            f"[v{idx}]"
        )

    audio_idx = len(plan)
    ffmpeg_inputs.extend(["-i", str(audio_wav)])

    prev_label = "v0"
    for item in plan[1:]:
        idx = item["idx"]
        offset = item["global_start"]
        trans = item.get("transition", "fade")
        out_label = f"xf{idx}" if idx < len(plan) - 1 else "vout"
        filter_parts.append(
            f"[{prev_label}][v{idx}]"
            f"xfade=transition={trans}:duration={xfade_sec:.3f}:offset={offset:.3f}"
            f"[{out_label}]"
        )
        prev_label = out_label

    ln_filter = measure_loudnorm_pass1(audio_wav)
    filter_parts.append(
        f"[{audio_idx}:a]"
        f"{ln_filter},"
        f"afade=t=in:st=0:d=0.18,"
        f"afade=t=out:st=59.70:d=0.30"
        f"[aout]"
    )

    filter_complex = ";\n".join(filter_parts)
    print(f"[assemble] Stitched 60fps duration: {manifest['totalDuration']:.2f}s -> {output_mp4}")

    cmd = [
        "ffmpeg", "-y",
        *ffmpeg_inputs,
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-map", "[aout]",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "17",
        "-x264-params", "aq-mode=3:aq-strength=0.90",
        "-profile:v", "high",
        "-level:v", "4.2",
        "-pix_fmt", "yuv420p",
        "-r", "60",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ac", "2",
        "-ar", "44100",
        "-movflags", "+faststart",
        "-t", "60.0",
        str(output_mp4),
    ]
    subprocess.run(cmd, check=True)
    print(f"[assemble] Mastered {output_mp4} ({output_mp4.stat().st_size / (1024*1024):.2f} MB)")


def main() -> None:
    ap = argparse.ArgumentParser(description="Build 60.0s BTVMW Dutch Studio Impression Video (v6.0, 60fps)")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT, help="Final MP4 output path")
    ap.add_argument("--tmp-dir", type=Path, default=None, help="Scratch directory outside repo")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep scratch directory after build")
    ap.add_argument("--no-vo", action="store_true", help="Build without Dutch voice-over")
    ap.add_argument("--voice", default="en-US-AvaMultilingualNeural", help="Conversational Dutch TTS voice name")
    args = ap.parse_args()

    if args.tmp_dir is not None:
        tmp_dir = args.tmp_dir.resolve()
        tmp_dir.mkdir(parents=True, exist_ok=True)
        owns_tmp = False
    else:
        tmp_dir = Path(tempfile.mkdtemp(prefix="btvmw_video_build_"))
        owns_tmp = True

    print(f"[build] Repo root : {REPO_ROOT}")
    print(f"[build] Scratch   : {tmp_dir}")
    print(f"[build] Output MP4: {args.out}")

    httpd, port = start_local_server(REPO_ROOT)
    base_url = f"http://127.0.0.1:{port}"
    print(f"[build] Local HTTP server listening at {base_url}")

    try:
        subprocess.run(
            [
                "node",
                str(REPO_ROOT / "video" / "capture.js"),
                "--base-url", base_url,
                "--out-dir", str(tmp_dir),
            ],
            check=True,
        )

        manifest_path = tmp_dir / "manifest.json"
        manifest, plan = compute_timeline_and_sync_manifest(manifest_path)

        audio_wav = tmp_dir / "audio_master.wav"
        audio_cmd = [
            sys.executable,
            str(REPO_ROOT / "video" / "generate_audio.py"),
            "--out", str(audio_wav),
            "--manifest", str(manifest_path),
            "--duration", "60.0",
            "--voice", args.voice,
        ]
        if args.no_vo:
            audio_cmd.append("--no-vo")
        subprocess.run(audio_cmd, check=True)

        assemble_video(manifest, plan, audio_wav, args.out)
    finally:
        httpd.shutdown()
        httpd.server_close()
        if not args.keep_tmp:
            if owns_tmp:
                shutil.rmtree(tmp_dir, ignore_errors=True)
            else:
                for known in ("raw", "manifest.json", "audio_master.wav"):
                    p = tmp_dir / known
                    if p.is_dir():
                        shutil.rmtree(p, ignore_errors=True)
                    elif p.exists():
                        p.unlink(missing_ok=True)
                for webm in tmp_dir.glob("clip*.webm"):
                    webm.unlink(missing_ok=True)
            print(f"[build] Cleaned up scratch files in {tmp_dir}")


if __name__ == "__main__":
    main()
