#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Studio Audio Master Generator (v7.0 — Human Breath, Stair-Step Prosody & Vocal-Pocket Edition)
Synthesizes a 60.0s 44.1 kHz stereo 16-bit WAV combining:
  1. Ultra-natural Dutch storytelling voice-over (en-US-AvaMultilingualNeural via xml:lang='nl-NL' SSML):
       - Subtle organic -28 dB studio intake breaths (~140 ms formant-shaped airflow) before major chapter transitions
       - Continuous WSOLA list stair-step intonation contour (↗ +1.7 st -> ↗ +2.1 st -> ↗ +2.6 st -> ↘ -1.4 st)
         on the 3-domain enumeration ("Bandenprofiel meten ↗, olie bijvullen ↗, of doormeten met de multimeter ↗ — het zit er allemaal in ↘")
       - Phase-aligned WSOLA upward question-intonation lifts on BOTH yes/no questions (+3.1 st & +2.9 st + thinking pauses)
       - Phase-aligned WSOLA word-focus prominence accents + natural declarative sentence-final declination (↘)
       - Pitch-invariant WSOLA final-phrase ritardando on "...klaar voor het échte werk."
       - Studio condenser EQ (165 Hz chest warmth, 355 Hz de-boxiness cut, 3.05 kHz presence, 9.5 kHz air) + dynamic de-esser + booth reflections.
  2. 3-Act 112 BPM musical story arc with Multiband Vocal-Pocket Sidechain Ducking (carving a deep -14.4 dB pocket
     in 260 Hz – 3.6 kHz during speech while keeping the < 260 Hz warm bass/kick groove alive and blooming in breath gaps),
     resolving into a rolled tonic Cmaj9 cadence at 55.88s.
  3. Millisecond-exact UI & workshop foley SFX driven directly by manifest.json events.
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
        "rate": "-4%",
        "pitch": "+0Hz",
        "gain": 1.05,
        "declination_semi": -1.1,
        "text": "Welkom in de Oefenwerkplaats van MBO College Westpoort.",
        "spoken": "Welkom in de oefenwerkplaats van MBO Colleezje Westpoort.",
    },
    {
        "id": "s02_menu",
        "time": 4.05,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.01,
        "focus_pct": 0.12,
        "focus_semi": 1.5,
        "declination_semi": -1.0,
        "text": "Zeven echte werkplaatstaken — van je eerste wielwissel tot het praktijkexamen.",
        "spoken": "Zeven echte werkplaatstaken: van je eerste wielwissel, tot het praktijkexamen.",
    },
    {
        "id": "s03_case",
        "time": 9.65,
        "rate": "+3%",
        "pitch": "+2Hz",
        "gain": 1.06,
        "breath": True,
        "focus_pct": 0.54,
        "focus_semi": 1.5,
        "declination_semi": -1.1,
        "text": "Geen droge theorie — meteen een echte praktijkklus.",
        "spoken": "Geen droge theorie: meteen een echte praktijkklus.",
    },
    {
        "id": "s04_lift",
        "time": 13.80,
        "rate": "+1%",
        "pitch": "+1Hz",
        "gain": 1.02,
        "text": "Je kiest zélf je gereedschap en voert elke stap veilig uit.",
        "spoken": "Je kiest zelf je gereedschap, en voert elke stap veilig uit.",
        "focus_pct": 0.21,
        "focus_semi": 1.8,
        "declination_semi": -1.0,
    },
    {
        "id": "s05_err",
        "time": 18.45,
        "rate": "+2%",
        "pitch": "+2Hz",
        "gain": 1.06,
        "breath": True,
        "text": "En maak je onderweg een foutje? Geen probleem — je ziet meteen waarom, en lost het zélf op.",
        "question_part": "En maak je onderweg een foutje?",
        "answer_part": "Geen probleem: je ziet meteen waarom, en lost het zelf op.",
        "question_pause_ms": 320,
        "question_lift_semi": 3.1,
        "answer_focus_pct": 0.84,
        "answer_focus_semi": 1.7,
        "declination_semi": -1.1,
    },
    {
        "id": "s06_ex3",
        "time": 24.65,
        "rate": "-1%",
        "pitch": "+0Hz",
        "gain": 1.03,
        "breath": True,
        "text": "Lastige klussen, zoals een band proppen, zie je rustig dríé keer achter elkaar in doorsnede.",
        "spoken": "Lastige klussen, zoals een band proppen, zie je rustig drie keer achter elkaar in doorsnede.",
        "focus_pct": 0.61,
        "focus_semi": 1.8,
        "declination_semi": -1.2,
    },
    {
        "id": "s07_broad",
        "time": 30.48,
        "rate": "+2%",
        "pitch": "+2Hz",
        "gain": 1.05,
        "stairstep_list": True,
        "declination_semi": -1.4,
        "text": "Bandenprofiel meten, olie bijvullen of doormeten met de multimeter — het zit er allemaal in.",
        "spoken": "Bandenprofiel meten, olie bijvullen, of doormeten met de multimeter: het zit er allemaal in.",
    },
    {
        "id": "s08_exam",
        "time": 37.05,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.02,
        "breath": True,
        "focus_pct": 0.78,
        "focus_semi": 1.5,
        "declination_semi": -1.0,
        "text": "In het praktijkexamen loop je de hele auto na en lees je zelf de OBD-foutcode uit.",
        "spoken": "In het praktijkexamen loop je de hele auto na, en lees je zelf de OBD-foutcode uit.",
    },
    {
        "id": "s09_cert",
        "time": 42.80,
        "rate": "+1%",
        "pitch": "+2Hz",
        "gain": 1.06,
        "breath": True,
        "text": "En ben je geslaagd? Mooi — je ziet direct je score, én je PDF-certificaat rolt er zo uit.",
        "question_part": "En ben je geslaagd?",
        "answer_part": "Mooi: je ziet direct je score, en je PDF-certificaat rolt er zo uit.",
        "question_pause_ms": 250,
        "question_lift_semi": 2.9,
        "answer_focus_pct": 0.62,
        "answer_focus_semi": 1.6,
        "declination_semi": -1.15,
    },
    {
        "id": "s10_canvas",
        "time": 49.85,
        "rate": "+4%",
        "pitch": "+2Hz",
        "gain": 1.04,
        "focus_pct": 0.88,
        "focus_semi": 1.5,
        "declination_semi": -1.2,
        "text": "Geen installatie en geen inlog — het werkt op elk scherm, ook rechtstreeks in Canvas.",
        "spoken": "Geen installatie en geen inlog: het werkt op elk scherm, ook rechtstreeks in Canvas.",
    },
    {
        "id": "s11_outro",
        "time": 55.90,
        "rate": "-3%",
        "pitch": "-1Hz",
        "gain": 1.09,
        "breath": True,
        "text": "De Oefenwerkplaats — veilig oefenen, klaar voor het échte werk.",
        "spoken": "De oefenwerkplaats: veilig oefenen, klaar voor het echte werk.",
        "focus_pct": 0.79,
        "focus_semi": 1.8,
        "declination_semi": -1.5,
        "ritardando": True,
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
    cut_hz: float | None = None,
    cut_db: float = 0.0,
    presence_hz: float | None = None,
    presence_db: float = 0.0,
    air_hz: float | None = None,
    air_db: float = 0.0,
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
    if cut_hz is not None and abs(cut_db) > 0.01:
        linear_c = 10.0 ** (cut_db / 20.0) - 1.0
        bump_c = np.exp(-0.5 * ((freqs - cut_hz) / (cut_hz * 0.34)) ** 2)
        gain *= 1.0 + linear_c * bump_c
    if presence_hz is not None and abs(presence_db) > 0.01:
        linear = 10.0 ** (presence_db / 20.0) - 1.0
        bump = np.exp(-0.5 * ((freqs - presence_hz) / (presence_hz * 0.36)) ** 2)
        gain *= 1.0 + linear * bump
    if air_hz is not None and abs(air_db) > 0.01:
        linear_a = 10.0 ** (air_db / 20.0) - 1.0
        shelf = 1.0 / (1.0 + (air_hz / np.maximum(freqs, 1.0)) ** 4)
        gain *= 1.0 + linear_a * shelf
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


def _wsola_pitch_curve(segment: np.ndarray, semi_curve: np.ndarray, sr: int = SR) -> np.ndarray:
    """Artifact-free phase-aligned WSOLA time-preserving pitch contour shaper."""
    n_seg = len(segment)
    if n_seg < 400:
        return segment
    ratio = 2.0 ** (semi_curve / 12.0)
    win_len = int(0.028 * sr)
    hop = win_len // 4
    win = np.hanning(win_len)
    y = np.zeros(n_seg + win_len, dtype=np.float64)
    norm = np.zeros(n_seg + win_len, dtype=np.float64)
    padded = np.pad(segment, (0, win_len * 2))

    for pos in range(0, n_seg - hop, hop):
        r = float(ratio[min(pos + win_len // 2, n_seg - 1)])
        best_s = 0
        if pos > 0:
            ov = win_len - hop
            ref = y[pos : pos + ov]
            if float(np.max(np.abs(ref))) > 1e-4:
                max_shift = min(int(0.0045 * sr), pos)
                best_c = -1e18
                for sh in range(-max_shift, max_shift + 1, 4):
                    idx_s = np.clip((pos + sh) + np.arange(ov, dtype=np.float64) * r, 0, len(padded) - 2)
                    ii = idx_s.astype(np.int64)
                    fr = idx_s - ii
                    g_try = padded[ii] * (1.0 - fr) + padded[ii + 1] * fr
                    c = float(np.dot(ref, g_try))
                    if c > best_c:
                        best_c = c
                        best_s = sh
        idx = np.clip((pos + best_s) + np.arange(win_len, dtype=np.float64) * r, 0, len(padded) - 2)
        idx_i = idx.astype(np.int64)
        frac = idx - idx_i
        grain = (padded[idx_i] * (1.0 - frac) + padded[idx_i + 1] * frac) * win
        y[pos : pos + win_len] += grain
        norm[pos : pos + win_len] += win ** 2

    y_out = y[:n_seg] / np.maximum(norm[:n_seg], 1e-4)
    xf = min(int(0.022 * sr), n_seg // 4)
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out[:xf] = segment[:xf] * (1.0 - a) + y_out[:xf] * a
        y_out[-xf:] = segment[-xf:] * a + y_out[-xf:] * (1.0 - a)
    return y_out


def apply_question_lift(x: np.ndarray, tail_sec: float = 0.40, max_semitones: float = 3.0, sr: int = SR) -> np.ndarray:
    """Upward pitch contour on the final syllable(s) of a Dutch yes/no question."""
    n = len(x)
    n_tail = min(int(tail_sec * sr), int(n * 0.48))
    if n_tail < 400:
        return x
    head = x[:-n_tail]
    tail = x[-n_tail:]
    u = np.linspace(0.0, 1.0, n_tail)
    semi_curve = max_semitones * (np.sin(0.5 * math.pi * np.minimum(1.0, u / 0.84)) ** 1.65)
    # Note: for question lift we preserve the lifted end rather than crossfading back down at -xf
    ratio = 2.0 ** (semi_curve / 12.0)
    win_len = int(0.028 * sr)
    hop = win_len // 4
    win = np.hanning(win_len)
    y = np.zeros(n_tail + win_len, dtype=np.float64)
    norm = np.zeros(n_tail + win_len, dtype=np.float64)
    padded = np.pad(tail, (0, win_len * 2))
    for pos in range(0, n_tail - hop, hop):
        r = float(ratio[min(pos + win_len // 2, n_tail - 1)])
        best_s = 0
        if pos > 0:
            ov = win_len - hop
            ref = y[pos : pos + ov]
            if float(np.max(np.abs(ref))) > 1e-4:
                max_shift = min(int(0.0045 * sr), pos)
                best_c = -1e18
                for sh in range(-max_shift, max_shift + 1, 4):
                    idx_s = np.clip((pos + sh) + np.arange(ov, dtype=np.float64) * r, 0, len(padded) - 2)
                    ii = idx_s.astype(np.int64)
                    fr = idx_s - ii
                    g_try = padded[ii] * (1.0 - fr) + padded[ii + 1] * fr
                    c = float(np.dot(ref, g_try))
                    if c > best_c:
                        best_c = c
                        best_s = sh
        idx = np.clip((pos + best_s) + np.arange(win_len, dtype=np.float64) * r, 0, len(padded) - 2)
        idx_i = idx.astype(np.int64)
        frac = idx - idx_i
        grain = (padded[idx_i] * (1.0 - frac) + padded[idx_i + 1] * frac) * win
        y[pos : pos + win_len] += grain
        norm[pos : pos + win_len] += win ** 2
    y_out = y[:n_tail] / np.maximum(norm[:n_tail], 1e-4)
    xf = min(int(0.022 * sr), len(head), len(y_out))
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out[:xf] = tail[:xf] * (1.0 - a) + y_out[:xf] * a
    return np.concatenate([head, y_out])


def apply_focus_accent(
    x: np.ndarray,
    center_pct: float,
    width_sec: float = 0.34,
    peak_semitones: float = 1.8,
    sr: int = SR,
) -> np.ndarray:
    """Applies a subtle human prominence pitch-and-intensity bell on a key contrast word."""
    n = len(x)
    half_w = int(0.5 * width_sec * sr)
    center = int(np.clip(center_pct, 0.08, 0.92) * n)
    i0 = max(0, center - half_w)
    i1 = min(n, center + half_w)
    if i1 - i0 < 500:
        return x
    seg = x[i0:i1]
    u = np.linspace(0.0, 1.0, len(seg))
    bell = np.sin(math.pi * u) ** 2
    pitched = _wsola_pitch_curve(seg, peak_semitones * bell, sr=sr)
    boosted = pitched * (1.0 + 0.065 * bell)
    out = x.copy()
    out[i0:i1] = boosted
    return out


def apply_tail_ritardando(x: np.ndarray, tail_sec: float = 1.25, stretch: float = 1.09, sr: int = SR) -> np.ndarray:
    """Pitch-invariant WSOLA gentle slowdown on the final closing words ('...klaar voor het échte werk.')."""
    n = len(x)
    n_tail = min(int(tail_sec * sr), int(n * 0.45))
    if n_tail < 600:
        return x
    head = x[:-n_tail]
    tail = x[-n_tail:]
    out_len = int(round(n_tail * stretch))
    win_len = int(0.030 * sr)
    hop_out = win_len // 4
    win = np.hanning(win_len)
    y = np.zeros(out_len + win_len, dtype=np.float64)
    norm = np.zeros(out_len + win_len, dtype=np.float64)
    padded = np.pad(tail, (0, win_len * 2))

    for out_pos in range(0, out_len - hop_out, hop_out):
        prog = out_pos / max(1, out_len)
        # Progressive slowdown: 1.0x at start of tail -> stretch at end
        local_map = prog ** 1.06
        in_pos = int(round(local_map * (n_tail - win_len)))
        in_pos = max(0, min(in_pos, n_tail - 1))
        best_s = 0
        if out_pos > 0:
            ov = win_len - hop_out
            ref = y[out_pos : out_pos + ov]
            if float(np.max(np.abs(ref))) > 1e-4:
                max_shift = min(int(0.005 * sr), in_pos)
                best_c = -1e18
                for sh in range(-max_shift, max_shift + 1, 4):
                    g_try = padded[in_pos + sh : in_pos + sh + ov]
                    if len(g_try) == ov:
                        c = float(np.dot(ref, g_try))
                        if c > best_c:
                            best_c = c
                            best_s = sh
        st = max(0, in_pos + best_s)
        grain = padded[st : st + win_len] * win
        y[out_pos : out_pos + win_len] += grain
        norm[out_pos : out_pos + win_len] += win ** 2

    y_out = y[:out_len] / np.maximum(norm[:out_len], 1e-4)
    xf = min(int(0.024 * sr), len(head), len(y_out))
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out[:xf] = tail[:xf] * (1.0 - a) + y_out[:xf] * a
    return np.concatenate([head, y_out])


def apply_final_declination(
    x: np.ndarray,
    tail_sec: float = 0.44,
    drop_semitones: float = -1.2,
    sr: int = SR,
) -> np.ndarray:
    """Gentle natural Dutch declarative sentence-final pitch settle onto the chest fundamental."""
    n = len(x)
    n_tail = min(int(tail_sec * sr), int(n * 0.36))
    if n_tail < 500 or abs(drop_semitones) < 0.05:
        return x
    head = x[:-n_tail]
    tail = x[-n_tail:]
    u = np.linspace(0.0, 1.0, n_tail)
    semi_curve = drop_semitones * (np.sin(0.5 * math.pi * np.minimum(1.0, u / 0.88)) ** 1.55)
    ratio = 2.0 ** (semi_curve / 12.0)
    win_len = int(0.028 * sr)
    hop = win_len // 4
    win = np.hanning(win_len)
    y = np.zeros(n_tail + win_len, dtype=np.float64)
    norm = np.zeros(n_tail + win_len, dtype=np.float64)
    padded = np.pad(tail, (0, win_len * 2))
    for pos in range(0, n_tail - hop, hop):
        r = float(ratio[min(pos + win_len // 2, n_tail - 1)])
        best_s = 0
        if pos > 0:
            ov = win_len - hop
            ref = y[pos : pos + ov]
            if float(np.max(np.abs(ref))) > 1e-4:
                max_shift = min(int(0.0045 * sr), pos)
                best_c = -1e18
                for sh in range(-max_shift, max_shift + 1, 4):
                    idx_s = np.clip((pos + sh) + np.arange(ov, dtype=np.float64) * r, 0, len(padded) - 2)
                    ii = idx_s.astype(np.int64)
                    fr = idx_s - ii
                    g_try = padded[ii] * (1.0 - fr) + padded[ii + 1] * fr
                    c = float(np.dot(ref, g_try))
                    if c > best_c:
                        best_c = c
                        best_s = sh
        idx = np.clip((pos + best_s) + np.arange(win_len, dtype=np.float64) * r, 0, len(padded) - 2)
        idx_i = idx.astype(np.int64)
        frac = idx - idx_i
        grain = (padded[idx_i] * (1.0 - frac) + padded[idx_i + 1] * frac) * win
        y[pos : pos + win_len] += grain
        norm[pos : pos + win_len] += win ** 2
    y_out = y[:n_tail] / np.maximum(norm[:n_tail], 1e-4)
    xf = min(int(0.022 * sr), len(head), len(y_out))
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out[:xf] = tail[:xf] * (1.0 - a) + y_out[:xf] * a
    return np.concatenate([head, y_out])


def apply_list_stairstep_arc(x: np.ndarray, sr: int = SR) -> tuple[np.ndarray, list[int]]:
    """
    Shapes a seamless 3-item Dutch enumeration contour (↗ +1.75 st -> ↗ +2.15 st -> ↗ +2.65 st)
    across one coarticulated utterance by locating the 3 prosodic comma/colon valleys automatically,
    plus a brief 65 ms rhetorical suspension before the resolving payoff clause.
    Returns (shaped_audio, [valley1_ms, valley2_ms, valley3_ms]).
    """
    n = len(x)
    if n < sr * 2:
        return x, []
    win = max(1, int(0.032 * sr))
    env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same") + 1e-12)

    windows = [(0.19, 0.34), (0.37, 0.54), (0.64, 0.83)]
    lifts = [1.75, 2.15, 2.65]
    valleys: list[int] = []
    semi_curve = np.zeros(n, dtype=np.float64)

    for (w0, w1), peak_st in zip(windows, lifts):
        i0 = int(w0 * n)
        i1 = int(w1 * n)
        v_idx = i0 + int(np.argmin(env[i0:i1]))
        valleys.append(v_idx)
        rise_len = int(0.29 * sr)
        rel_len = int(0.055 * sr)
        r0 = max(0, v_idx - rise_len)
        if v_idx > r0 + 200:
            u = np.linspace(0.0, 1.0, v_idx - r0)
            semi_curve[r0:v_idx] = np.maximum(
                semi_curve[r0:v_idx],
                peak_st * (np.sin(0.5 * math.pi * u) ** 1.6),
            )
        r1 = min(n, v_idx + rel_len)
        if r1 > v_idx + 20:
            d = np.linspace(1.0, 0.0, r1 - v_idx)
            semi_curve[v_idx:r1] = np.maximum(semi_curve[v_idx:r1], peak_st * (d ** 1.5))

    shaped = _wsola_pitch_curve(x, semi_curve, sr=sr)
    # Add a subtle 65 ms rhetorical suspension pause at valley 3 (before "het zit er allemaal in.")
    v3 = valleys[2]
    extra_pause = int(0.065 * sr)
    xf = min(int(0.010 * sr), v3, len(shaped) - v3)
    head = shaped[:v3].copy()
    tail = shaped[v3:].copy()
    if xf > 0:
        head[-xf:] *= np.linspace(1.0, 0.0, xf)
        tail[:xf] *= np.linspace(0.0, 1.0, xf)
    out = np.concatenate([head, np.zeros(extra_pause, dtype=np.float64), tail])
    valley_ms = [
        int(round(valleys[0] * 1000.0 / sr)),
        int(round(valleys[1] * 1000.0 / sr)),
        int(round((valleys[2] + extra_pause) * 1000.0 / sr)),
    ]
    return out, valley_ms


def synth_intake_breath(
    rng: np.random.Generator,
    dur_sec: float = 0.142,
    peak: float = 0.0145,
    sr: int = SR,
) -> np.ndarray:
    """
    Synthesizes a warm, barely-conscious human studio intake breath (~ -28 dB below speech peak)
    using open-mouth vocal-tract formants (F1 ~540 Hz, F2 ~1480 Hz, palatal air ~2550 Hz)
    so major chapter transitions never start from sterile digital zero-silence.
    """
    n = int(round(dur_sec * sr))
    white = rng.standard_normal(n)
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(white)
    f1 = np.exp(-0.5 * ((freqs - 540.0) / 195.0) ** 2)
    f2 = 0.72 * np.exp(-0.5 * ((freqs - 1480.0) / 360.0) ** 2)
    f3 = 0.34 * np.exp(-0.5 * ((freqs - 2550.0) / 520.0) ** 2)
    low_cut = 1.0 / np.sqrt(1.0 + (230.0 / np.maximum(freqs, 1.0)) ** 4)
    low_cut[0] = 0.0
    high_cut = 1.0 / np.sqrt(1.0 + (freqs / 3900.0) ** 4)
    tract = (f1 + f2 + f3) * low_cut * high_cut
    air = np.fft.irfft(spec * tract, n=n)
    u = np.linspace(0.0, 1.0, n)
    env = (np.sin(math.pi * u) ** 1.35) * (0.78 + 0.22 * (1.0 - u))
    breath = air * env
    mx = max(float(np.max(np.abs(breath))), 1e-8)
    return breath / mx * peak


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

def synth_warm_pad(freqs: list[float], dur: float, vel: float = 0.045, release_s: float = 0.45) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    attack = np.minimum(1.0, t / 0.35)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / max(0.08, release_s)))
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


def synth_rhodes_note(freq: float, dur: float, vel: float = 0.2, pan: float = 0.0, decay_rate: float = 1.45) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    attack = np.minimum(1.0, t / 0.016)
    decay = np.exp(-t * decay_rate)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.12))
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


def synth_bass_note(freq: float, dur: float, vel: float = 0.26, decay_rate: float = 2.0) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    attack = np.minimum(1.0, t / 0.018)
    decay = np.exp(-t * decay_rate)
    release = np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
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
    dur = 0.028
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    pitch = float(rng.uniform(1350.0, 1680.0))
    snap = np.diff(rng.standard_normal(n), prepend=0.0) * 0.25 * np.exp(-t * 160.0)
    body = np.sin(2.0 * math.pi * pitch * t) * np.exp(-t * 135.0)
    sig = (body + snap) * vel
    return sig * 0.95, sig * 1.05


def synth_hydraulic_jack(rng: np.random.Generator, vel: float = 0.14) -> tuple[np.ndarray, np.ndarray]:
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


def synth_air_hiss(rng: np.random.Generator, vel: float = 0.085) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.62
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    hiss = fft_filter(rng.standard_normal(n), low_cut=1850.0, high_cut=6800.0)
    hiss = hiss / max(float(np.max(np.abs(hiss))), 1e-6)
    env = np.minimum(1.0, t / 0.06) * np.exp(-t * 3.4)
    bubbles = np.zeros(n, dtype=np.float64)
    for bt, bf in [(0.08, 1950.0), (0.19, 2320.0), (0.31, 2100.0), (0.44, 2480.0)]:
        bi = int(bt * SR)
        bn = min(int(0.022 * SR), n - bi)
        if bn > 0:
            tb = np.arange(bn, dtype=np.float64) / SR
            bubbles[bi : bi + bn] += np.sin(2.0 * math.pi * (bf + 600.0 * tb / 0.022) * tb) * np.exp(-tb * 150.0) * 0.35
    sig = (hiss * env * 0.72 + bubbles) * vel
    return sig * 1.04, sig * 0.96


def synth_obd_beep(vel: float = 0.105) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.20
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    b1 = np.sin(2.0 * math.pi * 2420.0 * t) * np.minimum(1.0, t / 0.004) * np.exp(-t * 42.0) * (t < 0.055)
    t2 = np.maximum(0.0, t - 0.072)
    b2 = np.sin(2.0 * math.pi * 2920.0 * t2) * np.minimum(1.0, t2 / 0.004) * np.exp(-t2 * 30.0) * (t >= 0.072)
    sig = (b1 + b2) * vel
    return sig * 0.94, sig * 1.06


def synth_shimmer(vel: float = 0.10) -> tuple[np.ndarray, np.ndarray]:
    """Soft crystalline certificate paper shimmer sweep chime."""
    dur = 0.85
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    for i, m in enumerate((79, 83, 86, 91)):
        sl, sr_ = synth_pluck(midi_to_hz(m), 0.55, vel=vel * (0.75 + 0.06 * i), pan=-0.35 + 0.23 * i)
        add_stereo(out_l, out_r, sl, sr_, i * 0.055)
    return out_l, out_r


def synth_engine_start(rng: np.random.Generator, vel: float = 0.12) -> tuple[np.ndarray, np.ndarray]:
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


def _decode_and_trim_mp3(mp3_path: Path) -> np.ndarray:
    wav_path = mp3_path.with_suffix(".wav")
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(mp3_path), "-ar", str(SR), "-ac", "1", str(wav_path), "-loglevel", "error"],
        check=True,
    )
    with wave.open(str(wav_path), "rb") as wf:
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
    return raw


def apply_multiband_vocal_pocket_ducking(
    music_l: np.ndarray,
    music_r: np.ndarray,
    smooth_speech: np.ndarray,
    sr: int = SR,
) -> tuple[np.ndarray, np.ndarray]:
    """
    Zero-phase 3-band complementary FFT crossover ducking:
      - Low Groove (< 260 Hz, warm bass & kick pulse): gentle -3.7 dB duck (factor 0.65) -> groove stays alive!
      - Vocal Presence Pocket (260 Hz – 3600 Hz, competing mids): deep -14.4 dB duck (factor 0.19) -> crystal-clear speech!
      - Top Shimmer (> 3600 Hz, soft shaker air): moderate -7.5 dB duck (factor 0.42).
    """
    n = len(music_l)
    if n == 0:
        return music_l, music_r
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    w_lo = 1.0 / (1.0 + (freqs / 260.0) ** 4)
    w_hi = 1.0 / (1.0 + (3600.0 / np.maximum(freqs, 1.0)) ** 4)
    w_mid = np.clip(1.0 - w_lo - w_hi, 0.0, 1.0)
    w_sum = np.maximum(w_lo + w_mid + w_hi, 1e-12)
    w_lo /= w_sum
    w_mid /= w_sum
    w_hi /= w_sum

    g_lo = 1.0 - 0.35 * smooth_speech
    g_mid = 1.0 - 0.81 * smooth_speech
    g_hi = 1.0 - 0.58 * smooth_speech

    out_channels = []
    for ch in (music_l, music_r):
        spec = np.fft.rfft(ch)
        b_lo = np.fft.irfft(spec * w_lo, n=n)
        b_mid = np.fft.irfft(spec * w_mid, n=n)
        b_hi = np.fft.irfft(spec * w_hi, n=n)
        out_channels.append(b_lo * g_lo + b_mid * g_mid + b_hi * g_hi)
    return out_channels[0], out_channels[1]


def _build_speech_pocket_envelope(vo_dry: np.ndarray, sr: int = SR) -> np.ndarray:
    """
    Tracks active voiced speech energy rather than flat block masks so the warm Rhodes harmony
    naturally blooms upward during inter-sentence breath transitions (> 0.35s) and rhetorical pauses,
    while holding steady across brief (< 0.19s) intra-sentence consonant closures.
    """
    n = len(vo_dry)
    rms_win = max(1, int(0.030 * sr))
    env = np.sqrt(np.convolve(vo_dry ** 2, np.ones(rms_win) / rms_win, mode="same") + 1e-12)
    active = (env > 0.016).astype(np.float64)
    # Bridge short consonant closures up to ~190 ms using max-hold convolution
    bridge_win = max(1, int(0.19 * sr))
    bridged = (np.convolve(active, np.ones(bridge_win), mode="same") > 0.5).astype(np.float64)
    # Slight 85 ms look-ahead shift so pocket opens right before consonant onset
    lead = int(0.055 * sr)
    if lead > 0 and lead < n:
        bridged = np.concatenate([bridged[lead:], np.zeros(lead, dtype=np.float64)])
    smooth_win = max(3, int(0.24 * sr))
    kernel = np.hanning(smooth_win)
    kernel /= np.sum(kernel)
    return np.clip(np.convolve(bridged, kernel, mode="same"), 0.0, 1.0)


def render_vo_track(vo_cues: list[dict], duration: float, voice: str, default_rate: str) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    n_samples = int(round(duration * SR))
    vo_dry = np.zeros(n_samples, dtype=np.float64)
    breath_rng = np.random.default_rng(20261270)

    with tempfile.TemporaryDirectory(prefix="btvmw_vo70_") as td:
        td_path = Path(td)

        async def synth_all():
            for idx, cue in enumerate(vo_cues):
                cue_rate = cue.get("rate", default_rate)
                cue_pitch = cue.get("pitch", "+0Hz")
                if cue.get("question_part") and cue.get("answer_part"):
                    await _tts_save_nl(cue["question_part"], td_path / f"vo_{idx:02d}_q.mp3", voice, "+0%", cue_pitch)
                    await _tts_save_nl(cue["answer_part"], td_path / f"vo_{idx:02d}_a.mp3", voice, cue_rate, "+0Hz")
                else:
                    spoken = cue.get("spoken") or cue["text"]
                    await _tts_save_nl(spoken, td_path / f"vo_{idx:02d}.mp3", voice, cue_rate, cue_pitch)

        asyncio.run(synth_all())

        cursor_end = 0.0
        for idx, cue in enumerate(vo_cues):
            prev_end = cursor_end
            if cue.get("question_part") and cue.get("answer_part"):
                q_raw = _decode_and_trim_mp3(td_path / f"vo_{idx:02d}_q.mp3")
                q_raw = apply_question_lift(
                    q_raw,
                    tail_sec=0.40,
                    max_semitones=float(cue.get("question_lift_semi", 3.0)),
                )
                a_raw = _decode_and_trim_mp3(td_path / f"vo_{idx:02d}_a.mp3")
                if cue.get("answer_focus_pct") is not None:
                    a_raw = apply_focus_accent(
                        a_raw,
                        center_pct=float(cue["answer_focus_pct"]),
                        peak_semitones=float(cue.get("answer_focus_semi", 1.7)),
                    )
                if cue.get("declination_semi") is not None:
                    a_raw = apply_final_declination(
                        a_raw,
                        tail_sec=0.42,
                        drop_semitones=float(cue["declination_semi"]),
                    )
                pause_samples = int(round(SR * float(cue.get("question_pause_ms", 260)) / 1000.0))
                raw = np.concatenate([q_raw, np.zeros(pause_samples, dtype=np.float64), a_raw])
            else:
                raw = _decode_and_trim_mp3(td_path / f"vo_{idx:02d}.mp3")
                if cue.get("stairstep_list"):
                    raw, valley_ms = apply_list_stairstep_arc(raw)
                    print(f"[audio/list] {cue.get('id', idx)} stair-step valleys at {valley_ms} ms")
                if cue.get("focus_pct") is not None:
                    raw = apply_focus_accent(
                        raw,
                        center_pct=float(cue["focus_pct"]),
                        peak_semitones=float(cue.get("focus_semi", 1.8)),
                    )
                if cue.get("declination_semi") is not None:
                    raw = apply_final_declination(
                        raw,
                        tail_sec=0.44,
                        drop_semitones=float(cue["declination_semi"]),
                    )
                if cue.get("ritardando"):
                    raw = apply_tail_ritardando(raw, tail_sec=1.20, stretch=1.06)

            raw = fft_filter(
                raw,
                low_cut=75.0,
                high_cut=12800.0,
                body_hz=165.0,
                body_db=1.75,
                cut_hz=355.0,
                cut_db=-1.45,
                presence_hz=3050.0,
                presence_db=1.35,
                air_hz=9200.0,
                air_db=0.85,
            )
            raw = soft_deesser(raw)

            rms = float(np.sqrt(np.mean(raw ** 2))) if len(raw) else 1.0
            cue_gain = float(cue.get("gain", 1.0))
            if rms > 1e-4:
                target_rms = 0.172 * ((rms / 0.172) ** 0.34)
                raw = raw * (target_rms / rms) * cue_gain

            start_s = max(float(cue["time"]), cursor_end + 0.25)
            seg_dur = len(raw) / SR
            if start_s + seg_dur > duration - 0.12:
                start_s = max(cursor_end + 0.12, duration - 0.12 - seg_dur)
            cursor_end = start_s + seg_dur

            # Place organic -28 dB studio intake breath right before chapter-transition cues
            if cue.get("breath") and (start_s - prev_end) >= 0.24:
                breath_dur = float(breath_rng.uniform(0.132, 0.152))
                breath_gap = 0.042
                b_start_s = start_s - breath_dur - breath_gap
                if b_start_s >= prev_end + 0.04 and b_start_s >= 0.0:
                    breath_sig = synth_intake_breath(breath_rng, dur_sec=breath_dur, peak=0.0145)
                    bs0 = int(round(b_start_s * SR))
                    bn = min(len(breath_sig), n_samples - bs0)
                    if bn > 0:
                        vo_dry[bs0 : bs0 + bn] += breath_sig[:bn]

            s0 = int(round(start_s * SR))
            n = min(len(raw), n_samples - s0)
            if n > 0 and s0 >= 0:
                vo_dry[s0 : s0 + n] += raw[:n]
            print(f"[audio/vo] {cue.get('id', idx):11s} {start_s:5.2f}s -> {cursor_end:5.2f}s ({seg_dur:4.2f}s)")

    smooth_speech = _build_speech_pocket_envelope(vo_dry)
    vo_l, vo_r = add_studio_booth_ambience(vo_dry)
    return vo_l, vo_r, smooth_speech


# -------------------- Main Master Generator --------------------

def generate_audio(
    out_path: str,
    duration: float = 60.0,
    manifest_path: str | None = None,
    voice: str = DEFAULT_VOICE,
    rate: str = DEFAULT_RATE,
    no_vo: bool = False,
) -> None:
    rng = np.random.default_rng(20261227)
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
    finale_start = 55.88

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

    for b in range(26):
        bar_t = b * bar
        root_midi, chord_notes = chords[3] if b == 25 else chords[b % 4]
        is_atm_intro = b < 2
        is_soft_intro = 2 <= b < 6
        is_trio_energy = 14 <= b <= 17
        bar_dur = min(bar, max(0.4, finale_start - bar_t))

        pad_freqs = [midi_to_hz(m) for m in chord_notes[:4]]
        pad_l, pad_r = synth_warm_pad(pad_freqs, bar_dur * 1.03, vel=0.056)
        add_stereo(music_l, music_r, pad_l, pad_r, bar_t)

        chord_vel = 0.080 if is_atm_intro else (0.098 if is_trio_energy else 0.088)
        for idx, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar_dur * 0.96, vel=chord_vel, pan=pan)
            add_stereo(music_l, music_r, sl, sr_, bar_t + idx * 0.016)

        if not is_atm_intro and bar_t + 2.6 * beat < finale_start:
            for idx, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.35, vel=0.048, pan=0.25 - 0.15 * idx)
                add_stereo(music_l, music_r, sl, sr_, bar_t + 2.5 * beat + idx * 0.01)

        bass_vel = 0.16 if is_atm_intro else (0.19 if is_soft_intro else 0.225)
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), min(beat * 1.9, bar_dur), vel=bass_vel)
        add_stereo(music_l, music_r, bl, br, bar_t)
        if not is_atm_intro and bar_t + 2.6 * beat < finale_start:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.25, vel=bass_vel * 0.8)
            add_stereo(music_l, music_r, bl2, br2, bar_t + 2.5 * beat)

        if not is_atm_intro:
            perc_scale = 0.68 if is_soft_intro else (1.12 if is_trio_energy else 0.96)
            for kb in (0.0, 2.0):
                if bar_t + kb * beat < finale_start - 0.12:
                    kl, kr = synth_kick(vel=0.21 * perc_scale)
                    add_stereo(music_l, music_r, kl, kr, bar_t + kb * beat)
            if not is_soft_intro:
                for rb in (1.0, 3.0):
                    if bar_t + rb * beat < finale_start - 0.12:
                        rl, rr = synth_rim(rng, vel=0.058 * perc_scale)
                        add_stereo(music_l, music_r, rl, rr, bar_t + rb * beat)
            for eighth in range(8):
                if bar_t + eighth * 0.5 * beat < finale_start - 0.10:
                    vel = (0.032 if eighth % 2 == 0 else 0.019) * perc_scale
                    sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                    add_stereo(music_l, music_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        if 3 <= b <= 24:
            mel_vel = 0.074 if is_trio_energy else 0.058
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                if t_note < finale_start - 0.2:
                    pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=mel_vel, pan=0.18)
                    add_stereo(music_l, music_r, pl_l, pl_r, t_note)
                    add_stereo(music_l, music_r, pl_r * 0.28, pl_l * 0.28, t_note + 0.5 * beat)

    # Act 3 Finale Resolution (55.88s -> 59.95s): Rolled Tonic Cmaj9 Sustained Studio Cadence
    fin_dur = max(1.5, duration - finale_start - 0.04)
    fin_pad_notes = [midi_to_hz(m) for m in (60, 64, 67, 71, 74)]
    fpad_l, fpad_r = synth_warm_pad(fin_pad_notes, fin_dur, vel=0.075, release_s=1.45)
    add_stereo(music_l, music_r, fpad_l, fpad_r, finale_start)

    fbass_l, fbass_r = synth_bass_note(midi_to_hz(36), fin_dur * 0.95, vel=0.23, decay_rate=0.72)
    add_stereo(music_l, music_r, fbass_l, fbass_r, finale_start)

    fin_rhodes = [60, 64, 67, 71, 74, 79]
    for idx, m in enumerate(fin_rhodes):
        pan = -0.45 + 0.18 * idx
        rl, rr = synth_rhodes_note(midi_to_hz(m), fin_dur - idx * 0.03, vel=0.092, pan=pan, decay_rate=0.68)
        add_stereo(music_l, music_r, rl, rr, finale_start + idx * 0.034)

    for idx, m in enumerate((83, 86)):
        bl_s, br_s = synth_pluck(midi_to_hz(m), 1.4, vel=0.052, pan=-0.2 + 0.4 * idx)
        add_stereo(music_l, music_r, bl_s, br_s, finale_start + 0.24 + idx * 0.09)

    music_l = fft_filter(music_l, high_cut=4600.0)
    music_r = fft_filter(music_r, high_cut=4600.0)

    vo_l = np.zeros(n_samples, dtype=np.float64)
    vo_r = np.zeros(n_samples, dtype=np.float64)
    if not no_vo:
        vo_cues = (manifest.get("voCues") if manifest else None) or DEFAULT_VO_CUES
        vo_l, vo_r, smooth_speech = render_vo_track(vo_cues, duration, voice, rate)
        music_l, music_r = apply_multiband_vocal_pocket_ducking(music_l, music_r, smooth_speech)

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
            elif kind == "air_hiss":
                sl, sr_ = synth_air_hiss(rng, vel=0.09)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "obd_beep":
                sl, sr_ = synth_obd_beep(vel=0.105)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "shimmer":
                sl, sr_ = synth_shimmer(vel=0.10)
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
    music_env = np.minimum(1.0, t_all / 0.30) * np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 0.95))
    music_l *= music_env
    music_r *= music_env

    mix_l = music_l * 0.62 + sfx_l * 0.88 + vo_l * 1.18
    mix_r = music_r * 0.62 + sfx_r * 0.88 + vo_r * 1.18

    master_tail = np.minimum(1.0, t_all / 0.15) * np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 0.20))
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
    ap = argparse.ArgumentParser(description="Generate BTVMW 60s Studio Audio Master v5.0")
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
