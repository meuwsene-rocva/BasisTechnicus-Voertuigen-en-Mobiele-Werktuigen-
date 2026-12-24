#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — End-to-End 60.0s Dutch Impression Video Builder

Orchestrates:
  1. Ephemeral local HTTP server for the built repo (index.html, oefening-*.html)
  2. Playwright live capture (video/capture.js) -> 10 modular WebM clips + manifest.json
  3. Audio synthesis (video/generate_audio.py) -> 60.0s stereo WAV
  4. FFmpeg mastering: exact trim, 1920x1080 30fps yuv420p, 0.35s xfade crossfades,
     loudnorm (-16 LUFS), H.264/AAC +faststart -> media/oefenwerkplaats-impressie.mp4
  5. Cleanup of intermediate scratch directory (unless --keep-tmp is set).

Usage:
  python3 video/build_video.py [--tmp-dir PATH] [--keep-tmp]
"""

import argparse
import functools
import http.server
import json
import os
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


def start_local_server(directory: Path) -> tuple[socketserver.TCPServer, int]:
    handler = functools.partial(QuietHandler, directory=str(directory))
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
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
        # Fallback: count frames / stream duration via ffmpeg null decode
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


def assemble_video(manifest_path: Path, audio_wav: Path, output_mp4: Path) -> None:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    xfade_sec = float(manifest.get("xfadeSec", 0.35))
    clips = manifest["clips"]
    if not clips:
        raise RuntimeError("Manifest has no clips")

    output_mp4.parent.mkdir(parents=True, exist_ok=True)

    ffmpeg_inputs: list[str] = []
    filter_parts: list[str] = []
    durations: list[float] = []

    for idx, clip in enumerate(clips):
        clip_path = Path(clip["file"])
        target_dur = float(clip["targetDuration"])
        tail_window = float(clip["tailWindowSec"])
        actual_dur = probe_duration(clip_path)

        # Trim from the exact action window measured from the end of the WebM
        # (eliminates any browser startup latency or pre-setup clicks)
        trim_start = max(0.0, actual_dur - tail_window)
        if trim_start + target_dur > actual_dur - 0.04:
            trim_start = max(0.0, actual_dur - target_dur - 0.04)

        print(
            f"[assemble] clip {idx+1:02d} ({clip['name']}): "
            f"actual={actual_dur:.2f}s, trim_start={trim_start:.2f}s, dur={target_dur:.2f}s"
        )
        ffmpeg_inputs.extend(["-i", str(clip_path)])
        filter_parts.append(
            f"[{idx}:v]"
            f"trim=start={trim_start:.3f}:duration={target_dur:.3f},"
            f"setpts=PTS-STARTPTS,"
            f"fps=30,"
            f"scale=1920:1080:flags=lanczos,"
            f"setsar=1,"
            f"format=yuv420p"
            f"[v{idx}]"
        )
        durations.append(target_dur)

    # Audio input is after all video clips
    audio_idx = len(clips)
    ffmpeg_inputs.extend(["-i", str(audio_wav)])

    # Chain xfade transitions between normalized clips
    prev_label = "v0"
    cum_dur = durations[0]
    for idx in range(1, len(clips)):
        offset = max(0.0, cum_dur - xfade_sec)
        out_label = f"xf{idx}" if idx < len(clips) - 1 else "vout"
        filter_parts.append(
            f"[{prev_label}][v{idx}]"
            f"xfade=transition=fade:duration={xfade_sec:.3f}:offset={offset:.3f}"
            f"[{out_label}]"
        )
        prev_label = out_label
        cum_dur = offset + durations[idx]

    # Audio mastering: EBU R128 loudnorm (-16 LUFS, TP -1.5 dBFS) + clean fades
    filter_parts.append(
        f"[{audio_idx}:a]"
        f"loudnorm=I=-16:TP=-1.5:LRA=11,"
        f"afade=t=in:st=0:d=0.4,"
        f"afade=t=out:st=58.2:d=1.8"
        f"[aout]"
    )

    filter_complex = ";\n".join(filter_parts)
    print(f"[assemble] Expected stitched duration: {cum_dur:.2f}s -> {output_mp4}")

    cmd = [
        "ffmpeg", "-y",
        *ffmpeg_inputs,
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-map", "[aout]",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-profile:v", "high",
        "-level:v", "4.1",
        "-pix_fmt", "yuv420p",
        "-r", "30",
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
    ap = argparse.ArgumentParser(description="Build 60.0s BTVMW Dutch impression video")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT, help="Final MP4 output path")
    ap.add_argument("--tmp-dir", type=Path, default=None, help="Scratch directory outside repo")
    ap.add_argument("--keep-tmp", action="store_true", help="Keep scratch directory after build")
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
        # Stage 1: Live Playwright capture
        subprocess.run(
            [
                "node",
                str(REPO_ROOT / "video" / "capture.js"),
                "--base-url", base_url,
                "--out-dir", str(tmp_dir),
            ],
            check=True,
        )

        # Stage 2: Audio synthesis
        audio_wav = tmp_dir / "audio_master.wav"
        subprocess.run(
            [
                sys.executable,
                str(REPO_ROOT / "video" / "generate_audio.py"),
                "--out", str(audio_wav),
                "--duration", "60.0",
            ],
            check=True,
        )

        # Stage 3: FFmpeg assembly & mastering
        assemble_video(tmp_dir / "manifest.json", audio_wav, args.out)
    finally:
        httpd.shutdown()
        httpd.server_close()
        if not args.keep_tmp:
            if owns_tmp:
                shutil.rmtree(tmp_dir, ignore_errors=True)
            else:
                # Clean contents we created inside caller-provided scratch dir
                for child in tmp_dir.iterdir():
                    if child.is_dir():
                        shutil.rmtree(child, ignore_errors=True)
                    else:
                        child.unlink(missing_ok=True)
            print(f"[build] Cleaned up scratch files in {tmp_dir}")


if __name__ == "__main__":
    main()
