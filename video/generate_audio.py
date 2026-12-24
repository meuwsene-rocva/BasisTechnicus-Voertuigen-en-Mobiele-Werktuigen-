#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Studio Audio Master Generator (v2)
Synthesizes a 60.0s 44.1 kHz stereo 16-bit WAV combining:
  1. Natural Dutch female neural voice-over (nl-NL-FennaNeural via edge-tts)
     with broadcast EQ & dynamics, synced to exact scene cues from manifest.json.
  2. Warm, upbeat 112 BPM instrumental music bed with smooth automatic sidechain
     ducking derived directly from the voice-over waveform.
  3. Millisecond-exact UI SFX (click, error, success, fanfare) + subtle scene
     transition whooshes read directly from manifest.json events.
"""

import argparse
import asyncio
import json
import math
import subprocess
import tempfile
import wave
from pathlib import Path

import edge_tts
import numpy as np

SR = 44100
DEFAULT_VOICE = "nl-NL-FennaNeural"
DEFAULT_RATE = "+7%"

# Fallback voice-over cues if manifest does not supply voCues
DEFAULT_VO_CUES = [
    {"id": "s01_open", "time": 0.30, "text": "Maak kennis met de Oefenwerkplaats van MBO College Westpoort."},
    {"id": "s02_menu", "time": 4.35, "text": "Studenten oefenen hier zeven echte autotechniek-opdrachten, van wiel wisselen tot praktijkexamen."},
    {"id": "s03_intro", "time": 10.50, "text": "Elke opdracht start als een herkenbare praktijkcase."},
    {"id": "s04_ex1lift", "time": 14.20, "text": "In de werkplaats voeren ze elke stap zelf uit, in de juiste volgorde."},
    {"id": "s05_ex1err", "time": 18.80, "text": "Fouten maken mag: ze krijgen direct feedback waarom iets onveilig is, en herstellen het meteen."},
    {"id": "s06_ex3", "time": 25.25, "text": "Complexe handelingen, zoals een band repareren, worden drie keer herhaald met doorsnede."},
    {"id": "s07_ex5", "time": 31.75, "text": "Ook elektra en meten met de multimeter oefenen ze stap voor stap."},
    {"id": "s08_ex7obd", "time": 37.25, "text": "In het praktijkexamen inspecteren ze de hele auto en lezen zelf de OBD-foutcode uit."},
    {"id": "s09_ex7cert", "time": 43.45, "text": "Direct inzicht per fase — en bij tachtig procent een officieel PDF-certificaat voor Canvas."},
    {"id": "s10_embed", "time": 50.00, "text": "Het werkt in elke browser, op laptop, tablet en mobiel, en past naadloos in Canvas."},
    {"id": "s11_outro", "time": 56.25, "text": "De Oefenwerkplaats — veilig oefenen, klaar voor de praktijk."},
]


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def fft_filter(x: np.ndarray, low_cut: float | None = None, high_cut: float | None = None,
               presence_hz: float | None = None, presence_db: float = 0.0, sr: int = SR) -> np.ndarray:
    n = len(x)
    if n == 0:
        return x
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(x)
    gain = np.ones_like(freqs)
    if high_cut is not None:
        ratio = freqs / max(high_cut, 20.0)
        gain *= 1.0 / np.sqrt(1.0 + ratio ** 4)
    if low_cut is not None:
        ratio = max(low_cut, 10.0) / np.maximum(freqs, 1e-3)
        gain *= 1.0 / np.sqrt(1.0 + ratio ** 4)
        gain[0] = 0.0
    if presence_hz is not None and abs(presence_db) > 0.01:
        linear = 10.0 ** (presence_db / 20.0) - 1.0
        bump = np.exp(-0.5 * ((freqs - presence_hz) / (presence_hz * 0.38)) ** 2)
        gain *= (1.0 + linear * bump)
    return np.fft.irfft(spec * gain, n=n)


def add_stereo(buf_l: np.ndarray, buf_r: np.ndarray, sig_l: np.ndarray, sig_r: np.ndarray, start_s: float) -> None:
    i0 = int(round(start_s * SR))
    if i0 >= len(buf_l):
        return
    if i0 < 0:
        sig_l = sig_l[-i0:]
        sig_r = sig_r[-i0:]
        i0 = 0
    n = min(len(sig_l), len(buf_l) - i0)
    if n > 0:
        buf_l[i0 : i0 + n] += sig_l[:n]
        buf_r[i0 : i0 + n] += sig_r[:n]


# -------------------- Music Instruments --------------------

def synth_rhodes_note(freq: float, dur: float, vel: float = 0.2, pan: float = 0.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    attack = np.minimum(1.0, t / 0.016)
    decay = np.exp(-t * 1.45)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
    env = attack * decay * release
    tine_env = np.exp(-t * 16.0)
    w = 2.0 * math.pi * freq * t
    l_sig = (
        np.sin(w)
        + 0.16 * np.sin(2.0 * w) * np.exp(-t * 3.5)
        + 0.05 * np.sin(3.0 * w) * tine_env
        + 0.025 * np.sin(4.0 * w + 0.3) * tine_env
    )
    w_r = 2.0 * math.pi * (freq * 1.0014) * t
    r_sig = (
        np.sin(w_r + 0.25)
        + 0.16 * np.sin(2.0 * w_r) * np.exp(-t * 3.5)
        + 0.05 * np.sin(3.0 * w_r) * tine_env
        + 0.025 * np.sin(4.0 * w_r + 0.5) * tine_env
    )
    pl = math.cos((pan + 1.0) * math.pi / 4.0) * vel
    pr = math.sin((pan + 1.0) * math.pi / 4.0) * vel
    return l_sig * env * pl, r_sig * env * pr


def synth_bass_note(freq: float, dur: float, vel: float = 0.26) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    attack = np.minimum(1.0, t / 0.018)
    decay = np.exp(-t * 2.1)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.05))
    env = attack * decay * release
    w = 2.0 * math.pi * freq * t
    sig = (np.sin(w) + 0.16 * np.sin(2.0 * w) * np.exp(-t * 4.0)) * env * vel
    return sig, sig


def synth_pluck(freq: float, dur: float, vel: float = 0.11, pan: float = 0.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.008) * np.exp(-t * 6.5)
    w = 2.0 * math.pi * freq * t
    sig = (np.sin(w) + 0.25 * np.sin(2.0 * w) * np.exp(-t * 10.0)) * env * vel
    pl = math.cos((pan + 1.0) * math.pi / 4.0) * vel
    pr = math.sin((pan + 1.0) * math.pi / 4.0) * vel
    return sig * pl / max(vel, 1e-6), sig * pr / max(vel, 1e-6)


def synth_kick(vel: float = 0.28) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.18
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freq = 46.0 + 69.0 * np.exp(-t * 34.0)
    phase = 2.0 * math.pi * np.cumsum(freq) / SR
    env = np.minimum(1.0, t / 0.004) * np.exp(-t * 20.0)
    sig = np.sin(phase) * env * vel
    return sig, sig


def synth_shaker(rng: np.random.Generator, vel: float = 0.045, pan: float = 0.2) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.055
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = rng.standard_normal(n)
    brush = np.diff(noise, prepend=0.0) * 0.5
    env = np.minimum(1.0, t / 0.005) * np.exp(-t * 65.0)
    sig = brush * env * vel
    pl = math.cos((pan + 1.0) * math.pi / 4.0)
    pr = math.sin((pan + 1.0) * math.pi / 4.0)
    return sig * pl, sig * pr


def synth_rim(rng: np.random.Generator, vel: float = 0.08) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.065
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    tone = np.sin(2.0 * math.pi * 640.0 * t) * np.exp(-t * 55.0)
    snap = np.diff(rng.standard_normal(n), prepend=0.0) * 0.15 * np.exp(-t * 80.0)
    sig = (tone + snap) * vel
    return sig * 0.9, sig * 1.05


# -------------------- UI SFX & Subtle Whooshes --------------------

def synth_ui_click(vel: float = 0.14) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.05
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sig = (
        np.sin(2.0 * math.pi * 1050.0 * t) * np.exp(-t * 78.0)
        + 0.35 * np.sin(2.0 * math.pi * 1580.0 * t) * np.exp(-t * 105.0)
    ) * vel
    return sig, sig


def synth_ui_error(vel: float = 0.24) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.34
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f1 = np.sin(2.0 * math.pi * 195.0 * t) * np.exp(-t * 14.0) * (t < 0.13)
    t2 = np.maximum(0.0, t - 0.11)
    f2 = np.sin(2.0 * math.pi * 148.0 * t2) * np.exp(-t2 * 11.0) * (t >= 0.11)
    sig = (f1 + f2) * np.minimum(1.0, t / 0.008) * vel
    return sig, sig


def synth_ui_success(vel: float = 0.18) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.55
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    for idx, (m, offset) in enumerate([(72, 0.0), (79, 0.085)]):
        sl, sr_ = synth_pluck(midi_to_hz(m), 0.42, vel=vel, pan=-0.15 + 0.3 * idx)
        add_stereo(out_l, out_r, sl, sr_, offset)
    return out_l, out_r


def synth_fanfare(vel: float = 0.15) -> tuple[np.ndarray, np.ndarray]:
    dur = 1.4
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    notes = [72, 76, 79, 83, 86]
    for i, m in enumerate(notes):
        sl, sr_ = synth_rhodes_note(midi_to_hz(m), 1.0, vel=vel * (0.85 + 0.05 * i), pan=-0.35 + 0.18 * i)
        add_stereo(out_l, out_r, sl, sr_, i * 0.075)
    return out_l, out_r


def synth_whoosh(rng: np.random.Generator, vel: float = 0.07) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.36
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = rng.standard_normal(n)
    # Soft band-limited air whoosh
    filtered = fft_filter(noise, low_cut=260.0, high_cut=1600.0)
    env = np.sin(math.pi * t / dur) ** 2
    sig = filtered / max(float(np.max(np.abs(filtered))), 1e-6) * env * vel
    # Gentle left-to-right stereo movement
    pan_l = np.linspace(1.0, 0.72, n)
    pan_r = np.linspace(0.72, 1.0, n)
    return sig * pan_l, sig * pan_r


# -------------------- Voice-Over Synthesis & Ducking --------------------

async def _tts_save(text: str, out_mp3: Path, voice: str, rate: str) -> None:
    await edge_tts.Communicate(text, voice, rate=rate).save(str(out_mp3))


def render_vo_track(vo_cues: list[dict], duration: float, voice: str, rate: str) -> tuple[np.ndarray, np.ndarray]:
    """Synthesizes all Dutch VO segments, trims silence, places them at cue times, and computes a smooth music-ducking envelope."""
    n_samples = int(round(duration * SR))
    vo_buf = np.zeros(n_samples, dtype=np.float64)
    speech_mask = np.zeros(n_samples, dtype=np.float64)

    with tempfile.TemporaryDirectory(prefix="btvmw_vo_") as td:
        td_path = Path(td)

        async def synth_all():
            for idx, cue in enumerate(vo_cues):
                mp3 = td_path / f"vo_{idx:02d}.mp3"
                await _tts_save(cue["text"], mp3, voice, rate)

        asyncio.run(synth_all())

        cursor_end = 0.0
        for idx, cue in enumerate(vo_cues):
            mp3 = td_path / f"vo_{idx:02d}.mp3"
            wav = td_path / f"vo_{idx:02d}.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(mp3), "-ar", str(SR), "-ac", "1", str(wav), "-loglevel", "error"],
                check=True,
            )
            with wave.open(str(wav), "rb") as wf:
                raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0

            # Trim leading/trailing silence cleanly
            nz = np.where(np.abs(raw) > 0.008)[0]
            if len(nz) > 0:
                i0 = max(0, nz[0] - int(0.025 * SR))
                i1 = min(len(raw), nz[-1] + int(0.055 * SR))
                raw = raw[i0:i1]

            # Micro fade-in/out to prevent clicks
            fade = min(int(0.012 * SR), len(raw) // 4)
            if fade > 0:
                raw[:fade] *= np.linspace(0.0, 1.0, fade)
                raw[-fade:] *= np.linspace(1.0, 0.0, fade)

            # Broadcast voice EQ: high-pass 85 Hz + gentle 3.2 kHz clarity presence
            raw = fft_filter(raw, low_cut=85.0, high_cut=10500.0, presence_hz=3200.0, presence_db=2.0)

            # Normalize each sentence to consistent RMS (~0.17) so every cue has equal presence
            rms = float(np.sqrt(np.mean(raw ** 2))) if len(raw) else 1.0
            if rms > 1e-5:
                raw = raw * (0.17 / rms)

            # Ensure sentences never collide even if a line runs slightly long
            start_s = max(float(cue["time"]), cursor_end + 0.18)
            seg_dur = len(raw) / SR
            if start_s + seg_dur > duration - 0.15:
                start_s = max(cursor_end + 0.08, duration - 0.15 - seg_dur)
            cursor_end = start_s + seg_dur

            s0 = int(round(start_s * SR))
            n = min(len(raw), n_samples - s0)
            if n > 0 and s0 >= 0:
                vo_buf[s0 : s0 + n] += raw[:n]
                # Mark speech presence (with 140ms lookahead and 280ms tail for smooth music ducking)
                m0 = max(0, s0 - int(0.14 * SR))
                m1 = min(n_samples, s0 + n + int(0.28 * SR))
                speech_mask[m0:m1] = 1.0
            print(f"[audio/vo] {cue.get('id', idx):12s} {start_s:5.2f}s -> {cursor_end:5.2f}s ({seg_dur:4.2f}s)")

    # Smooth the speech_mask into a silky ducking gain curve (1.0 when silent, 0.30 during speech = ~-10.5 dB dip)
    win_n = int(0.22 * SR)
    kernel = np.hanning(win_n)
    kernel /= np.sum(kernel)
    smooth_speech = np.convolve(speech_mask, kernel, mode="same")
    smooth_speech = np.clip(smooth_speech, 0.0, 1.0)
    duck_gain = 1.0 - 0.70 * smooth_speech

    return vo_buf, duck_gain


# -------------------- Main Master Generator --------------------

def generate_audio(out_path: str, duration: float = 60.0, manifest_path: str | None = None,
                   voice: str = DEFAULT_VOICE, rate: str = DEFAULT_RATE, no_vo: bool = False) -> None:
    rng = np.random.default_rng(20261224)
    n_samples = int(round(duration * SR))
    music_l = np.zeros(n_samples, dtype=np.float64)
    music_r = np.zeros(n_samples, dtype=np.float64)
    sfx_l = np.zeros(n_samples, dtype=np.float64)
    sfx_r = np.zeros(n_samples, dtype=np.float64)

    manifest = None
    if manifest_path and Path(manifest_path).exists():
        manifest = json.loads(Path(manifest_path).read_text(encoding="utf-8"))

    bpm = 112.0
    beat = 60.0 / bpm
    bar = 4.0 * beat
    total_bars = int(math.ceil(duration / bar))

    chords = [
        (48, [60, 64, 67, 71, 74]),  # Cmaj9
        (45, [57, 60, 64, 67, 71]),  # Am9
        (41, [53, 57, 60, 64, 67]),  # Fmaj9
        (43, [55, 59, 62, 64, 69]),  # G6/9
    ]
    melody_patterns = [
        [(0.0, 76), (1.5, 79), (2.5, 81), (3.5, 79)],
        [(0.5, 76), (1.5, 74), (2.5, 72), (3.0, 74)],
        [(0.0, 76), (1.0, 79), (2.5, 84), (3.5, 83)],
        [(0.5, 79), (1.5, 76), (2.5, 74)],
    ]

    for b in range(total_bars):
        bar_t = b * bar
        if bar_t >= duration:
            break
        root_midi, chord_notes = chords[b % 4]
        is_intro = b < 1
        is_outro = b >= 26

        chord_vel = 0.088 if is_intro else (0.082 if is_outro else 0.095)
        for idx, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar * 0.96, vel=chord_vel, pan=pan)
            add_stereo(music_l, music_r, sl, sr_, bar_t + idx * 0.014)

        if not is_intro and not is_outro:
            for idx, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.4, vel=0.052, pan=0.25 - 0.15 * idx)
                add_stereo(music_l, music_r, sl, sr_, bar_t + 2.5 * beat + idx * 0.01)

        bass_vel = 0.17 if is_intro else (0.15 if is_outro else 0.22)
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.9, vel=bass_vel)
        add_stereo(music_l, music_r, bl, br, bar_t)
        if not is_intro and not is_outro:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.3, vel=bass_vel * 0.8)
            add_stereo(music_l, music_r, bl2, br2, bar_t + 2.5 * beat)

        if not is_intro and not is_outro:
            for kb in (0.0, 2.0):
                kl, kr = synth_kick(vel=0.22)
                add_stereo(music_l, music_r, kl, kr, bar_t + kb * beat)
            for rb in (1.0, 3.0):
                rl, rr = synth_rim(rng, vel=0.062)
                add_stereo(music_l, music_r, rl, rr, bar_t + rb * beat)
            for eighth in range(8):
                vel = 0.034 if eighth % 2 == 0 else 0.020
                sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                add_stereo(music_l, music_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        if 2 <= b <= 25:
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=0.068, pan=0.18)
                add_stereo(music_l, music_r, pl_l, pl_r, t_note)
                add_stereo(music_l, music_r, pl_r * 0.30, pl_l * 0.30, t_note + 0.5 * beat)

    # Warmth low-pass filter on the music bed so voice sits cleanly on top
    music_l = fft_filter(music_l, high_cut=4400.0)
    music_r = fft_filter(music_r, high_cut=4400.0)

    # Voice-over + smooth sidechain ducking
    vo_buf = np.zeros(n_samples, dtype=np.float64)
    duck_gain = np.ones(n_samples, dtype=np.float64)
    if not no_vo:
        vo_cues = (manifest.get("voCues") if manifest else None) or DEFAULT_VO_CUES
        vo_buf, duck_gain = render_vo_track(vo_cues, duration, voice, rate)
        music_l *= duck_gain
        music_r *= duck_gain

    # Event-synced UI SFX & scene transition whooshes from manifest.json
    if manifest and manifest.get("events"):
        for ev in manifest["events"]:
            t_ev = float(ev["time"])
            kind = ev["type"]
            if kind == "click":
                sl, sr_ = synth_ui_click(vel=0.10)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "error":
                sl, sr_ = synth_ui_error(vel=0.20)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "success":
                sl, sr_ = synth_ui_success(vel=0.14)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "fanfare":
                sl, sr_ = synth_fanfare(vel=0.11)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "whoosh":
                sl, sr_ = synth_whoosh(rng, vel=0.055)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
        print(f"[audio/sfx] Placed {len(manifest['events'])} exact event-synced SFX")
    else:
        # Fallback SFX if run standalone without manifest
        for ct in [9.8, 13.6, 15.0, 19.2, 26.0, 32.5, 38.0, 45.8]:
            cl, cr = synth_ui_click(vel=0.10)
            add_stereo(sfx_l, sfx_r, cl, cr, ct)

    # Combine music bed + SFX + centered stereo voice-over
    mix_l = music_l * 0.62 + sfx_l * 0.85 + vo_buf * 1.15
    mix_r = music_r * 0.62 + sfx_r * 0.85 + vo_buf * 1.15

    # Clean fade-in (0.35s) and warm musical fade-out (1.4s)
    t_all = np.arange(n_samples, dtype=np.float64) / SR
    fade_in = np.minimum(1.0, t_all / 0.35)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 1.4))
    env_master = fade_in * fade_out
    mix_l *= env_master
    mix_r *= env_master

    # Gentle soft-clip limiting & normalize peak to -2.0 dBFS (loudnorm masters to -16 LUFS)
    mix_l = np.tanh(mix_l * 1.08)
    mix_r = np.tanh(mix_r * 1.08)
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    target_peak = 10.0 ** (-2.0 / 20.0)
    mix_l = mix_l / peak * target_peak
    mix_r = mix_r / peak * target_peak

    interleaved = np.empty(n_samples * 2, dtype=np.int16)
    interleaved[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    print(f"[audio] Mastered {out_path} ({duration:.2f}s, {SR}Hz stereo, voice={'off' if no_vo else voice})")


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate BTVMW 60s Voice-Over + Music + Event-Synced SFX WAV")
    ap.add_argument("--out", required=True, help="Output WAV file path")
    ap.add_argument("--manifest", default=None, help="Path to capture manifest.json for exact SFX & VO sync")
    ap.add_argument("--duration", type=float, default=60.0, help="Duration in seconds (default: 60.0)")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="Edge-TTS Dutch voice (default: nl-NL-FennaNeural)")
    ap.add_argument("--rate", default=DEFAULT_RATE, help="Speech rate (default: +7%)")
    ap.add_argument("--no-vo", action="store_true", help="Disable voice-over (instrumental + SFX only)")
    args = ap.parse_args()
    generate_audio(args.out, args.duration, args.manifest, args.voice, args.rate, args.no_vo)


if __name__ == "__main__":
    main()
