#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Studio Audio Master Generator (v3.1 — Expressive Voice Edition)
Synthesizes a 60.0s 44.1 kHz stereo 16-bit WAV combining:
  1. Expressive conversational Dutch voice-over using Microsoft's Copilot Multilingual
     Conversational model (en-US-AvaMultilingualNeural driven via native xml:lang='nl-NL' SSML),
     spoken-Dutch script with phonetic tuning, per-scene prosody variation (rate, pitch, gain),
     preserve-dynamics soft leveling, warm 165 Hz chest EQ, dynamic de-esser, and subtle
     stereo studio-booth early reflections.
  2. Rich 112 BPM studio music bed (warm stereo pads + Rhodes electric piano +
     round sub-bass + light brushed groove + melodic plucks) with smooth automatic
     sidechain ducking around the voice-over.
  3. Millisecond-exact UI & workshop foley SFX (click, hydraulic jack, engine start,
     keyboard typing ticks, error thud, success chime, fanfare, scene whooshes)
     driven directly by manifest.json events.
"""

import argparse
import asyncio
import json
import math
import subprocess
import tempfile
import wave
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

import edge_tts
import edge_tts.communicate as edge_comm
import numpy as np

SR = 44100
DEFAULT_VOICE = "en-US-AvaMultilingualNeural"
DEFAULT_RATE = "+0%"

DEFAULT_VO_CUES = [
    {
        "id": "s01_open",
        "time": 0.18,
        "rate": "-2%",
        "pitch": "+1Hz",
        "gain": 1.04,
        "text": "Welkom in de Oefenwerkplaats van MBO College Westpoort.",
        "spoken": "Welkom in de oefenwerkplaats van MBO Colleezje Westpoort.",
    },
    {
        "id": "s02_menu",
        "time": 4.10,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.01,
        "text": "Hier oefen je zeven echte werkplaatstaken — van je eerste wielwissel tot het praktijkexamen.",
        "spoken": "Hier oefen je zeven echte werkplaatstaken: van je eerste wielwissel tot het praktijkexamen.",
    },
    {
        "id": "s03_case",
        "time": 9.65,
        "rate": "+2%",
        "pitch": "+2Hz",
        "gain": 1.03,
        "text": "Geen droge theorie, maar direct starten met een echte praktijkcase.",
        "spoken": "Geen droge theorie, maar direct starten met een echte praktijkcase.",
    },
    {
        "id": "s04_lift",
        "time": 13.80,
        "rate": "+1%",
        "pitch": "+0Hz",
        "gain": 1.00,
        "text": "Je pakt zelf het juiste gereedschap en voert elke stap veilig uit.",
        "spoken": "Je pakt zelf het juiste gereedschap, en voert elke stap veilig uit.",
    },
    {
        "id": "s05_err",
        "time": 18.50,
        "rate": "+1%",
        "pitch": "+2Hz",
        "gain": 1.05,
        "text": "En maak je onderweg een foutje? Geen probleem — je ziet meteen waarom, en herstelt het zelf.",
        "spoken": "En maak je onderweg een foutje? Geen probleem: je ziet meteen waarom, en herstelt het zelf.",
    },
    {
        "id": "s06_ex3",
        "time": 24.65,
        "rate": "+0%",
        "pitch": "+0Hz",
        "gain": 1.02,
        "text": "Lastige klussen, zoals een band proppen, zie je rustig drie keer achter elkaar in doorsnede.",
        "spoken": "Lastige klussen, zoals een band proppen, zie je rustig drie keer achter elkaar in doorsnede.",
    },
    {
        "id": "s07_broad",
        "time": 30.70,
        "rate": "+3%",
        "pitch": "+2Hz",
        "gain": 1.03,
        "text": "Van profieldiepte meten en olie bijvullen tot de multimeter — alles zit erin.",
        "spoken": "Van profieldiepte meten en olie bijvullen, tot de multimeter: alles zit erin.",
    },
    {
        "id": "s08_exam",
        "time": 37.10,
        "rate": "+1%",
        "pitch": "+1Hz",
        "gain": 1.01,
        "text": "In het praktijkexamen loop je de hele auto na en lees je zelf de OBD-foutcode uit.",
        "spoken": "In het praktijkexamen loop je de hele auto na, en lees je zelf de OBD-foutcode uit.",
    },
    {
        "id": "s09_cert",
        "time": 42.85,
        "rate": "+0%",
        "pitch": "+2Hz",
        "gain": 1.05,
        "text": "Je ziet direct je score per onderdeel — en vanaf tachtig procent rolt je PDF-certificaat er zo uit.",
        "spoken": "Je ziet direct je score per onderdeel, en vanaf tachtig procent rolt je PDF-certificaat er zo uit.",
    },
    {
        "id": "s10_canvas",
        "time": 49.90,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.03,
        "text": "Werkt zonder inloggen op laptop, tablet én telefoon — ook rechtstreeks in Canvas.",
        "spoken": "Werkt zonder inloggen op laptop, tablet en telefoon, ook rechtstreeks in Canvas.",
    },
    {
        "id": "s11_outro",
        "time": 56.00,
        "rate": "-2%",
        "pitch": "-1Hz",
        "gain": 1.07,
        "text": "De Oefenwerkplaats — veilig oefenen, klaar voor het echte werk.",
        "spoken": "De oefenwerkplaats: veilig oefenen, klaar voor het echte werk.",
    },
]


def midi_to_hz(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def fft_filter(
    x: np.ndarray,
    low_cut: float | None = None,
    high_cut: float | None = None,
    body_hz: float | None = None,
    body_db: float = 0.0,
    presence_hz: float | None = None,
    presence_db: float = 0.0,
    sr: int = SR,
) -> np.ndarray:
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
    if body_hz is not None and abs(body_db) > 0.01:
        linear_b = 10.0 ** (body_db / 20.0) - 1.0
        bump_b = np.exp(-0.5 * ((freqs - body_hz) / (body_hz * 0.45)) ** 2)
        gain *= 1.0 + linear_b * bump_b
    if presence_hz is not None and abs(presence_db) > 0.01:
        linear = 10.0 ** (presence_db / 20.0) - 1.0
        bump = np.exp(-0.5 * ((freqs - presence_hz) / (presence_hz * 0.36)) ** 2)
        gain *= 1.0 + linear * bump
    return np.fft.irfft(spec * gain, n=n)


def soft_deesser(x: np.ndarray, sr: int = SR) -> np.ndarray:
    """Dynamic de-esser taming harsh synthetic 5.5–9 kHz sibilance while keeping air natural."""
    n = len(x)
    if n == 0:
        return x
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(x)
    sib_mask = np.exp(-0.5 * ((freqs - 7000.0) / 1600.0) ** 2)
    sib = np.fft.irfft(spec * sib_mask, n=n)
    win = max(1, int(0.008 * sr))
    env = np.sqrt(np.convolve(sib ** 2, np.ones(win) / win, mode="same") + 1e-12)
    thresh = 0.032
    red = np.where(env > thresh, (thresh / np.maximum(env, 1e-6)) ** 0.55, 1.0)
    return x - sib * (1.0 - red)


def add_studio_booth_ambience(vo_dry: np.ndarray, sr: int = SR) -> tuple[np.ndarray, np.ndarray]:
    """Adds subtle, warm damped early reflections (-23 dB) so the voice sits in a real studio booth."""
    damped = fft_filter(vo_dry, low_cut=140.0, high_cut=3600.0, sr=sr)
    refl_l = np.zeros_like(vo_dry)
    refl_r = np.zeros_like(vo_dry)
    taps = [
        (11.5, 0.046, 0.030),
        (20.5, 0.028, 0.044),
        (32.0, 0.022, 0.017),
        (46.0, 0.013, 0.020),
    ]
    for delay_ms, gl, gr in taps:
        off = int(round(sr * delay_ms / 1000.0))
        if 0 < off < len(damped):
            refl_l[off:] += damped[:-off] * gl
            refl_r[off:] += damped[:-off] * gr
    return vo_dry + refl_l, vo_dry + refl_r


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

def synth_warm_pad(freqs: list[float], dur: float, vel: float = 0.045) -> tuple[np.ndarray, np.ndarray]:
    """Silky detuned stereo warm pad that fills the harmonic bed gently."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    attack = np.minimum(1.0, t / 0.35)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.45))
    env = attack * release
    l_sig = np.zeros(n, dtype=np.float64)
    r_sig = np.zeros(n, dtype=np.float64)
    for idx, f in enumerate(freqs):
        det = 1.0 + 0.0022 * (idx - 1.5)
        l_sig += np.sin(2.0 * math.pi * f * det * t + idx * 0.4)
        r_sig += np.sin(2.0 * math.pi * f * (2.0 - det) * t + idx * 0.7)
        l_sig += 0.22 * np.sin(4.0 * math.pi * f * t)
        r_sig += 0.22 * np.sin(4.0 * math.pi * f * 1.0015 * t + 0.3)
    scale = vel / max(len(freqs), 1)
    return l_sig * env * scale, r_sig * env * scale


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
    w_r = 2.0 * math.pi * (freq * 1.0015) * t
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
    decay = np.exp(-t * 2.0)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.05))
    env = attack * decay * release
    w = 2.0 * math.pi * freq * t
    sig = (np.sin(w) + 0.18 * np.sin(2.0 * w) * np.exp(-t * 3.8)) * env * vel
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


# -------------------- UI & Workshop Foley SFX --------------------

def synth_ui_click(vel: float = 0.13) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.048
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sig = (
        np.sin(2.0 * math.pi * 1060.0 * t) * np.exp(-t * 80.0)
        + 0.34 * np.sin(2.0 * math.pi * 1620.0 * t) * np.exp(-t * 110.0)
    ) * vel
    return sig, sig


def synth_key_tick(rng: np.random.Generator, vel: float = 0.075) -> tuple[np.ndarray, np.ndarray]:
    """Soft tactile keystroke tick for certificate student-name typing."""
    dur = 0.028
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    pitch = float(rng.uniform(1350.0, 1680.0))
    snap = np.diff(rng.standard_normal(n), prepend=0.0) * 0.25 * np.exp(-t * 160.0)
    body = np.sin(2.0 * math.pi * pitch * t) * np.exp(-t * 135.0)
    sig = (body + snap) * vel
    return sig * 0.95, sig * 1.05


def synth_hydraulic_jack(rng: np.random.Generator, vel: float = 0.14) -> tuple[np.ndarray, np.ndarray]:
    """Subtle hydraulic floor-jack pump stroke + mechanical ratchet lock."""
    dur = 0.42
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    freq = 95.0 + 75.0 * np.sin(math.pi * np.minimum(1.0, t / 0.28))
    phase = 2.0 * math.pi * np.cumsum(freq) / SR
    air = fft_filter(rng.standard_normal(n), low_cut=400.0, high_cut=2200.0)
    air = air / max(float(np.max(np.abs(air))), 1e-6)
    env = np.sin(math.pi * np.minimum(1.0, t / 0.34)) ** 1.4 * (t < 0.34)
    clunk_t = np.maximum(0.0, t - 0.31)
    clunk = np.sin(2.0 * math.pi * 420.0 * clunk_t) * np.exp(-clunk_t * 65.0) * (t >= 0.31)
    sig = (0.55 * np.sin(phase) * env + 0.25 * air * env + 0.45 * clunk) * vel
    return sig, sig


def synth_engine_start(rng: np.random.Generator, vel: float = 0.12) -> tuple[np.ndarray, np.ndarray]:
    """Subtle starter crank -> smooth warm idle purr for Ex5 alternator test."""
    dur = 1.35
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    crank_mod = 0.55 + 0.45 * np.sin(2.0 * math.pi * 7.5 * t)
    crank = np.sin(2.0 * math.pi * 68.0 * t) * crank_mod * (t < 0.28)
    idle_t = np.maximum(0.0, t - 0.24)
    idle_freq = 86.0 + 18.0 * np.exp(-idle_t * 3.5)
    idle_phase = 2.0 * math.pi * np.cumsum(idle_freq) / SR
    idle_env = np.minimum(1.0, idle_t / 0.10) * np.exp(-idle_t * 1.35) * (t >= 0.24)
    idle = (np.sin(idle_phase) + 0.35 * np.sin(2.0 * idle_phase)) * idle_env
    belt = fft_filter(rng.standard_normal(n), low_cut=900.0, high_cut=3200.0)
    belt = belt / max(float(np.max(np.abs(belt))), 1e-6) * 0.14 * idle_env
    sig = (0.65 * crank + 0.75 * idle + belt) * vel
    return sig * 0.96, sig * 1.04


def synth_ui_error(vel: float = 0.24) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.34
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f1 = np.sin(2.0 * math.pi * 195.0 * t) * np.exp(-t * 14.0) * (t < 0.13)
    t2 = np.maximum(0.0, t - 0.11)
    f2 = np.sin(2.0 * math.pi * 148.0 * t2) * np.exp(-t2 * 11.0) * (t >= 0.11)
    sig = (f1 + f2) * np.minimum(1.0, t / 0.008) * vel
    return sig, sig


def synth_ui_success(vel: float = 0.17) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.55
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    for idx, (m, offset) in enumerate([(72, 0.0), (79, 0.085)]):
        sl, sr_ = synth_pluck(midi_to_hz(m), 0.42, vel=vel, pan=-0.15 + 0.3 * idx)
        add_stereo(out_l, out_r, sl, sr_, offset)
    return out_l, out_r


def synth_fanfare(vel: float = 0.15) -> tuple[np.ndarray, np.ndarray]:
    dur = 1.45
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    notes = [72, 76, 79, 83, 86]
    for i, m in enumerate(notes):
        sl, sr_ = synth_rhodes_note(midi_to_hz(m), 1.05, vel=vel * (0.85 + 0.05 * i), pan=-0.35 + 0.18 * i)
        add_stereo(out_l, out_r, sl, sr_, i * 0.072)
    return out_l, out_r


def synth_whoosh(rng: np.random.Generator, vel: float = 0.06) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.34
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = rng.standard_normal(n)
    filtered = fft_filter(noise, low_cut=280.0, high_cut=1700.0)
    env = np.sin(math.pi * t / dur) ** 2
    sig = filtered / max(float(np.max(np.abs(filtered))), 1e-6) * env * vel
    pan_l = np.linspace(1.0, 0.72, n)
    pan_r = np.linspace(0.72, 1.0, n)
    return sig * pan_l, sig * pan_r


# -------------------- Expressive Voice-Over Synthesis & Ducking --------------------

def _make_dutch_ssml(voice: str, spoken_text: str, rate: str, pitch: str) -> str:
    escaped = xml_escape(spoken_text)
    return (
        "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='nl-NL'>"
        f"<voice name='{voice}'>"
        f"<prosody pitch='{pitch}' rate='{rate}' volume='+0%'>"
        f"{escaped}"
        "</prosody>"
        "</voice>"
        "</speak>"
    )


async def _tts_save_nl(spoken_text: str, out_mp3: Path, voice: str, rate: str, pitch: str) -> None:
    orig_mkssml = edge_comm.mkssml
    xml_payload = _make_dutch_ssml(voice, spoken_text, rate, pitch)
    edge_comm.mkssml = lambda tc, et, x=xml_payload: x
    try:
        await edge_tts.Communicate("x", voice).save(str(out_mp3))
    finally:
        edge_comm.mkssml = orig_mkssml


def render_vo_track(vo_cues: list[dict], duration: float, voice: str, default_rate: str) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    n_samples = int(round(duration * SR))
    vo_dry = np.zeros(n_samples, dtype=np.float64)
    speech_mask = np.zeros(n_samples, dtype=np.float64)

    with tempfile.TemporaryDirectory(prefix="btvmw_vo31_") as td:
        td_path = Path(td)

        async def synth_all():
            for idx, cue in enumerate(vo_cues):
                mp3 = td_path / f"vo_{idx:02d}.mp3"
                spoken = cue.get("spoken") or cue["text"]
                cue_rate = cue.get("rate", default_rate)
                cue_pitch = cue.get("pitch", "+0Hz")
                await _tts_save_nl(spoken, mp3, voice, cue_rate, cue_pitch)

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

            nz = np.where(np.abs(raw) > 0.006)[0]
            if len(nz) > 0:
                i0 = max(0, nz[0] - int(0.025 * SR))
                i1 = min(len(raw), nz[-1] + int(0.055 * SR))
                raw = raw[i0:i1]

            fade = min(int(0.015 * SR), len(raw) // 4)
            if fade > 0:
                raw[:fade] *= np.linspace(0.0, 1.0, fade)
                raw[-fade:] *= np.linspace(1.0, 0.0, fade)

            # Warm broadcast mic EQ: 75 Hz rumble filter + 165 Hz chest warmth + smooth 2.85 kHz clarity + de-esser
            raw = fft_filter(
                raw,
                low_cut=75.0,
                high_cut=12000.0,
                body_hz=165.0,
                body_db=1.7,
                presence_hz=2850.0,
                presence_db=1.3,
            )
            raw = soft_deesser(raw)

            # Soft-knee vocal leveling that preserves 30% natural phrase dynamics + intentional per-scene emphasis
            rms = float(np.sqrt(np.mean(raw ** 2))) if len(raw) else 1.0
            cue_gain = float(cue.get("gain", 1.0))
            if rms > 1e-4:
                target_rms = 0.172 * ((rms / 0.172) ** 0.30)
                raw = raw * (target_rms / rms) * cue_gain

            start_s = max(float(cue["time"]), cursor_end + 0.25)
            seg_dur = len(raw) / SR
            if start_s + seg_dur > duration - 0.22:
                start_s = max(cursor_end + 0.12, duration - 0.22 - seg_dur)
            cursor_end = start_s + seg_dur

            s0 = int(round(start_s * SR))
            n = min(len(raw), n_samples - s0)
            if n > 0 and s0 >= 0:
                vo_dry[s0 : s0 + n] += raw[:n]
                m0 = max(0, s0 - int(0.16 * SR))
                m1 = min(n_samples, s0 + n + int(0.32 * SR))
                speech_mask[m0:m1] = 1.0
            print(f"[audio/vo] {cue.get('id', idx):11s} {start_s:5.2f}s -> {cursor_end:5.2f}s ({seg_dur:4.2f}s)")

    vo_l, vo_r = add_studio_booth_ambience(vo_dry)

    # Smooth ducking envelope: music swells gently to 100% in breathing pauses and dips to 27% under speech
    win_n = int(0.28 * SR)
    kernel = np.hanning(win_n)
    kernel /= np.sum(kernel)
    smooth_speech = np.clip(np.convolve(speech_mask, kernel, mode="same"), 0.0, 1.0)
    duck_gain = 1.0 - 0.73 * smooth_speech
    return vo_l, vo_r, duck_gain


# -------------------- Main Master Generator --------------------

def generate_audio(
    out_path: str,
    duration: float = 60.0,
    manifest_path: str | None = None,
    voice: str = DEFAULT_VOICE,
    rate: str = DEFAULT_RATE,
    no_vo: bool = False,
) -> None:
    rng = np.random.default_rng(20261225)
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

        pad_freqs = [midi_to_hz(m) for m in chord_notes[:4]]
        pad_l, pad_r = synth_warm_pad(pad_freqs, bar * 1.04, vel=0.055 if not is_outro else 0.065)
        add_stereo(music_l, music_r, pad_l, pad_r, bar_t)

        chord_vel = 0.082 if is_intro else (0.078 if is_outro else 0.090)
        for idx, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar * 0.96, vel=chord_vel, pan=pan)
            add_stereo(music_l, music_r, sl, sr_, bar_t + idx * 0.014)

        if not is_intro and not is_outro:
            for idx, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.4, vel=0.048, pan=0.25 - 0.15 * idx)
                add_stereo(music_l, music_r, sl, sr_, bar_t + 2.5 * beat + idx * 0.01)

        bass_vel = 0.17 if is_intro else (0.15 if is_outro else 0.22)
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.9, vel=bass_vel)
        add_stereo(music_l, music_r, bl, br, bar_t)
        if not is_intro and not is_outro:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.3, vel=bass_vel * 0.8)
            add_stereo(music_l, music_r, bl2, br2, bar_t + 2.5 * beat)

        if not is_intro and not is_outro:
            for kb in (0.0, 2.0):
                kl, kr = synth_kick(vel=0.21)
                add_stereo(music_l, music_r, kl, kr, bar_t + kb * beat)
            for rb in (1.0, 3.0):
                rl, rr = synth_rim(rng, vel=0.058)
                add_stereo(music_l, music_r, rl, rr, bar_t + rb * beat)
            for eighth in range(8):
                vel = 0.032 if eighth % 2 == 0 else 0.019
                sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                add_stereo(music_l, music_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        if 2 <= b <= 25:
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=0.062, pan=0.18)
                add_stereo(music_l, music_r, pl_l, pl_r, t_note)
                add_stereo(music_l, music_r, pl_r * 0.28, pl_l * 0.28, t_note + 0.5 * beat)

    music_l = fft_filter(music_l, high_cut=4300.0)
    music_r = fft_filter(music_r, high_cut=4300.0)

    vo_l = np.zeros(n_samples, dtype=np.float64)
    vo_r = np.zeros(n_samples, dtype=np.float64)
    if not no_vo:
        vo_cues = (manifest.get("voCues") if manifest else None) or DEFAULT_VO_CUES
        vo_l, vo_r, duck_gain = render_vo_track(vo_cues, duration, voice, rate)
        music_l *= duck_gain
        music_r *= duck_gain

    if manifest and manifest.get("events"):
        for ev in manifest["events"]:
            t_ev = float(ev["time"])
            kind = ev["type"]
            if kind == "click":
                sl, sr_ = synth_ui_click(vel=0.10)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "type":
                sl, sr_ = synth_key_tick(rng, vel=0.065)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "jack":
                sl, sr_ = synth_hydraulic_jack(rng, vel=0.14)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "engine":
                sl, sr_ = synth_engine_start(rng, vel=0.12)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "error":
                sl, sr_ = synth_ui_error(vel=0.21)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "success":
                sl, sr_ = synth_ui_success(vel=0.14)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "fanfare":
                sl, sr_ = synth_fanfare(vel=0.12)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "whoosh":
                sl, sr_ = synth_whoosh(rng, vel=0.052)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
        print(f"[audio/sfx] Placed {len(manifest['events'])} exact event-synced UI & foley SFX")

    t_all = np.arange(n_samples, dtype=np.float64) / SR
    # Fade music smoothly over last 1.25s while keeping voice 100% present until the final 0.25s
    music_env = np.minimum(1.0, t_all / 0.30) * np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 1.25))
    music_l *= music_env
    music_r *= music_env

    mix_l = music_l * 0.62 + sfx_l * 0.88 + vo_l * 1.18
    mix_r = music_r * 0.62 + sfx_r * 0.88 + vo_r * 1.18

    master_tail = np.minimum(1.0, t_all / 0.15) * np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 0.25))
    mix_l *= master_tail
    mix_r *= master_tail

    mix_l = np.tanh(mix_l * 1.07)
    mix_r = np.tanh(mix_r * 1.07)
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
    ap = argparse.ArgumentParser(description="Generate BTVMW 60s Studio Audio Master v3.1")
    ap.add_argument("--out", required=True, help="Output WAV file path")
    ap.add_argument("--manifest", default=None, help="Path to capture manifest.json")
    ap.add_argument("--duration", type=float, default=60.0, help="Duration in seconds")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="Multilingual/Dutch TTS voice")
    ap.add_argument("--rate", default=DEFAULT_RATE, help="Default speech rate")
    ap.add_argument("--no-vo", action="store_true", help="Disable voice-over")
    args = ap.parse_args()
    generate_audio(args.out, args.duration, args.manifest, args.voice, args.rate, args.no_vo)


if __name__ == "__main__":
    main()
