#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Warm Upbeat Instrumental Music & Synced UI SFX Generator
Synthesizes a 60.0-second 44.1 kHz stereo 16-bit WAV using NumPy + wave.
112 BPM (28 bars = 60.000s exact), Rhodes-like electric piano chords, warm bass,
light brushed percussion, gentle pentatonic plucks, and time-synced UI SFX.
"""

import argparse
import math
import wave
import numpy as np

SR = 44100


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def one_pole_lowpass(x: np.ndarray, cutoff_hz: float, sr: int = SR) -> np.ndarray:
    """Fast vectorized IIR-like smoothing using FFT low-pass for clean warmth without ringing."""
    n = len(x)
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(x)
    # Smooth 2nd-order Butterworth magnitude response
    ratio = freqs / max(cutoff_hz, 20.0)
    gain = 1.0 / np.sqrt(1.0 + ratio ** 4)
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


def synth_rhodes_note(freq: float, dur: float, vel: float = 0.2, pan: float = 0.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Smooth attack + warm exponential decay
    attack = np.minimum(1.0, t / 0.016)
    decay = np.exp(-t * 1.45)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
    env = attack * decay * release

    # Warm Rhodes tone: fundamental + soft 2nd harmonic + gentle bell tine on attack
    tine_env = np.exp(-t * 16.0)
    w = 2.0 * math.pi * freq * t
    l_sig = (
        np.sin(w)
        + 0.16 * np.sin(2.0 * w) * np.exp(-t * 3.5)
        + 0.05 * np.sin(3.0 * w) * tine_env
        + 0.025 * np.sin(4.0 * w + 0.3) * tine_env
    )
    # Subtle stereo chorus detune on right channel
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
    decay = np.exp(-t * 2.2)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.05))
    env = attack * decay * release
    w = 2.0 * math.pi * freq * t
    sig = (np.sin(w) + 0.15 * np.sin(2.0 * w) * np.exp(-t * 4.0)) * env * vel
    return sig, sig


def synth_pluck(freq: float, dur: float, vel: float = 0.11, pan: float = 0.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.minimum(1.0, t / 0.008) * np.exp(-t * 6.5)
    w = 2.0 * math.pi * freq * t
    sig = (np.sin(w) + 0.25 * np.sin(2.0 * w) * np.exp(-t * 10.0)) * env * vel
    pl = math.cos((pan + 1.0) * math.pi / 4.0)
    pr = math.sin((pan + 1.0) * math.pi / 4.0)
    return sig * pl, sig * pr


def synth_kick(vel: float = 0.28) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.18
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Smooth pitch sweep 115 Hz -> 46 Hz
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
    # Soft high-frequency brush via first-difference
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


def synth_ui_click(vel: float = 0.14) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.055
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sig = (
        np.sin(2.0 * math.pi * 980.0 * t) * np.exp(-t * 70.0)
        + 0.35 * np.sin(2.0 * math.pi * 1470.0 * t) * np.exp(-t * 95.0)
    ) * vel
    return sig, sig


def synth_ui_error(vel: float = 0.24) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.34
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Two-step soft muted thud (195 Hz -> 148 Hz)
    f1 = np.sin(2.0 * math.pi * 195.0 * t) * np.exp(-t * 14.0) * (t < 0.13)
    t2 = np.maximum(0.0, t - 0.11)
    f2 = np.sin(2.0 * math.pi * 148.0 * t2) * np.exp(-t2 * 11.0) * (t >= 0.11)
    sig = (f1 + f2) * np.minimum(1.0, t / 0.008) * vel
    return sig, sig


def synth_ui_success(vel: float = 0.18) -> tuple[np.ndarray, np.ndarray]:
    # Bright warm rising fifth: C5 -> G5
    dur = 0.55
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    for idx, (m, offset) in enumerate([(72, 0.0), (79, 0.09)]):
        sl, sr_ = synth_pluck(midi_to_hz(m), 0.42, vel=vel, pan=-0.15 + 0.3 * idx)
        add_stereo(out_l, out_r, sl, sr_, offset)
    return out_l, out_r


def synth_fanfare(vel: float = 0.15) -> tuple[np.ndarray, np.ndarray]:
    # Uplifting Cmaj9 shimmer arpeggio
    dur = 1.4
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    notes = [72, 76, 79, 83, 86]  # C5, E5, G5, B5, D6
    for i, m in enumerate(notes):
        sl, sr_ = synth_rhodes_note(midi_to_hz(m), 1.0, vel=vel * (0.85 + 0.05 * i), pan=-0.35 + 0.18 * i)
        add_stereo(out_l, out_r, sl, sr_, i * 0.075)
    return out_l, out_r


def generate_audio(out_path: str, duration: float = 60.0) -> None:
    rng = np.random.default_rng(20261224)
    n_samples = int(round(duration * SR))
    mix_l = np.zeros(n_samples, dtype=np.float64)
    mix_r = np.zeros(n_samples, dtype=np.float64)

    bpm = 112.0
    beat = 60.0 / bpm          # 0.535714s
    bar = 4.0 * beat           # 2.142857s
    total_bars = int(math.ceil(duration / bar))

    # Warm uplifting progression: Cmaj9 -> Am9 -> Fmaj9 -> G6/9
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
        is_intro = b < 2              # 0:00 - 4.3s: gentle warm intro
        is_outro = b >= 26            # 55.7s - 60.0s: resolving outro

        # 1. Rhodes chords (beat 1 + subtle syncopated push on beat 2.5 when active)
        chord_vel = 0.085 if is_intro else (0.075 if is_outro else 0.095)
        for idx, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar * 0.96, vel=chord_vel, pan=pan)
            add_stereo(mix_l, mix_r, sl, sr_, bar_t + idx * 0.014)

        if not is_intro and not is_outro:
            for idx, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.4, vel=0.05, pan=0.25 - 0.15 * idx)
                add_stereo(mix_l, mix_r, sl, sr_, bar_t + 2.5 * beat + idx * 0.01)

        # 2. Warm bassline
        bass_vel = 0.16 if is_intro else (0.14 if is_outro else 0.22)
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.9, vel=bass_vel)
        add_stereo(mix_l, mix_r, bl, br, bar_t)
        if not is_intro and not is_outro:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.3, vel=bass_vel * 0.8)
            add_stereo(mix_l, mix_r, bl2, br2, bar_t + 2.5 * beat)

        # 3. Light modern percussion (bars 2..25)
        if not is_intro and not is_outro:
            for kb in (0.0, 2.0):
                kl, kr = synth_kick(vel=0.23)
                add_stereo(mix_l, mix_r, kl, kr, bar_t + kb * beat)
            for rb in (1.0, 3.0):
                rl, rr = synth_rim(rng, vel=0.065)
                add_stereo(mix_l, mix_r, rl, rr, bar_t + rb * beat)
            for eighth in range(8):
                vel = 0.036 if eighth % 2 == 0 else 0.022
                sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                add_stereo(mix_l, mix_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        # 4. Gentle melodic plucks (bars 4..24) with subtle 1/8-note stereo echo
        if 4 <= b <= 24:
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=0.075, pan=0.18)
                add_stereo(mix_l, mix_r, pl_l, pl_r, t_note)
                # Subtle stereo delay echo
                add_stereo(mix_l, mix_r, pl_r * 0.32, pl_l * 0.32, t_note + 0.5 * beat)

    # Warmth low-pass filter on the music bed so it's silky and never harsh
    mix_l = one_pole_lowpass(mix_l, cutoff_hz=5200.0)
    mix_r = one_pole_lowpass(mix_r, cutoff_hz=5200.0)

    # 5. Subtle time-synced UI SFX layered cleanly on top
    click_times = [10.3, 13.4, 14.6, 15.9, 17.6, 23.6, 31.3, 32.1, 37.0, 43.6]
    for ct in click_times:
        cl, cr = synth_ui_click(vel=0.12)
        add_stereo(mix_l, mix_r, cl, cr, ct)

    # Ex1 intentional mistake (bout-1) error thud (~0:18.6)
    el, er = synth_ui_error(vel=0.22)
    add_stereo(mix_l, mix_r, el, er, 18.6)

    # Ex1 diagonal correction (bout-2) success chime (~0:21.7)
    sl, sr_ = synth_ui_success(vel=0.17)
    add_stereo(mix_l, mix_r, sl, sr_, 21.7)

    # Ex5 multimeter diagnosis success chime (~0:34.2)
    sl2, sr2 = synth_ui_success(vel=0.14)
    add_stereo(mix_l, mix_r, sl2, sr2, 34.2)

    # Ex7 Geslaagd modal + official PDF certificate celebratory shimmer (~0:41.7 & ~0:44.5)
    fl, fr = synth_fanfare(vel=0.13)
    add_stereo(mix_l, mix_r, fl, fr, 41.7)
    fl2, fr2 = synth_fanfare(vel=0.10)
    add_stereo(mix_l, mix_r, fl2, fr2, 44.5)

    # Clean fade-in (0.5s) and fade-out (1.8s)
    t_all = np.arange(n_samples, dtype=np.float64) / SR
    fade_in = np.minimum(1.0, t_all / 0.5)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 1.8))
    env_master = fade_in * fade_out
    mix_l *= env_master
    mix_r *= env_master

    # Gentle soft-clip limiting & normalize peak to -2.5 dBFS (loudnorm will master to -16 LUFS)
    mix_l = np.tanh(mix_l * 1.15)
    mix_r = np.tanh(mix_r * 1.15)
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    target_peak = 10.0 ** (-2.5 / 20.0)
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

    print(f"[audio] Generated {out_path} ({duration:.2f}s, {SR}Hz stereo)")


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate BTVMW 60s background music & UI SFX WAV")
    ap.add_argument("--out", required=True, help="Output WAV file path")
    ap.add_argument("--duration", type=float, default=60.0, help="Duration in seconds (default: 60.0)")
    args = ap.parse_args()
    generate_audio(args.out, args.duration)


if __name__ == "__main__":
    main()
