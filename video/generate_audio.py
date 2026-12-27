#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Studio Audio Master & 60fps Timeline Generator (v8.0 — Unified Sculta 3D & YouTube Series Edition)
Synthesizes a 60.0s 44.1 kHz stereo 16-bit WAV + `audio_timeline.json` combining:
  1. Ultra-natural Dutch storytelling voice-over (en-US-AvaMultilingualNeural via xml:lang='nl-NL' SSML):
       - Energetic YouTube-explainer cold-open hook + organic -28 dB studio intake breaths
       - Continuous WSOLA list stair-step intonation contour (↗ +1.75 st -> ↗ +2.15 st -> ↗ +2.65 st -> ↘ -1.4 st)
       - Phase-aligned WSOLA upward question-intonation lifts (+3.1 st & +2.9 st + thinking pauses)
       - Word-focus prominence accents + declarative sentence-final declination + tail ritardando
       - Studio condenser EQ + dynamic de-esser + booth reflections + 60fps 4-band speech RMS `waveEnv`
  2. Bar-1 112 BPM musical story arc with Multiband Vocal-Pocket Sidechain Ducking + Cmaj9 finale cadence.
  3. YouTube-Explainer Stingers (`synth_intro_slam`, stereo Doppler `synth_whoosh`, 2-note `synth_phase_stinger`)
     + millisecond-exact live UI & workshop foley SFX driven by `manifest.json`.
"""

import argparse
import asyncio
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
import wave
from pathlib import Path

sys.dont_write_bytecode = True

import edge_tts
import edge_tts.communicate as edge_comm
import numpy as np

SR = 44100
FPS = 60
DEFAULT_VOICE = "en-US-AvaMultilingualNeural"
DEFAULT_RATE = "+0%"

PHASES_SPEC = [
    {"id": "F1", "num": "1", "title": "7 Taken & Case", "sub": "Keuzemenu · Praktijkbriefing", "startSec": 0.00, "endSec": 13.65},
    {"id": "F2", "num": "2", "title": "Veilig & Feedback", "sub": "Zelf uitvoeren · Foutopsporing", "startSec": 13.65, "endSec": 24.50},
    {"id": "F3", "num": "3", "title": "Alle Domeinen", "sub": "3× Doorsnede · Motor · Elektra", "startSec": 24.50, "endSec": 36.95},
    {"id": "F4", "num": "4", "title": "Examen & Canvas", "sub": "OBD · PDF-certificaat · Mobiel", "startSec": 36.95, "endSec": 60.00},
]

SCENES_SPEC = [
    {
        "scene": 1,
        "startSec": 0.00,
        "endSec": 4.00,
        "phaseId": "F1",
        "partBadge": "INTRO · OEFENWERKPLAATS",
        "sceneTitle": "Digitale Oefenwerkplaats · Basistechnicus Voertuigen & Mobiele Werktuigen",
        "livePill": "<strong>7 Praktijktaken</strong>",
    },
    {
        "scene": 2,
        "startSec": 4.00,
        "endSec": 13.65,
        "phaseId": "F1",
        "partBadge": "FASE 1 · OVERZICHT & CASE",
        "sceneTitle": "Keuzemenu (1 t/m 7) & Praktijkgerichte Opdrachtbriefing",
        "livePill": "<strong>Taak 1 t/m 7</strong>",
        "clipZeroSec": 3.68,
    },
    {
        "scene": 3,
        "startSec": 13.65,
        "endSec": 18.30,
        "phaseId": "F2",
        "partBadge": "FASE 2 · TAAK 1 WIELWISSEL",
        "sceneTitle": "Veilig werken aan het onderstel · Krikpunt & Assteun",
        "livePill": "<strong>Arbo-borging</strong>",
        "clipZeroSec": 13.33,
    },
    {
        "scene": 4,
        "startSec": 18.30,
        "endSec": 24.50,
        "phaseId": "F2",
        "partBadge": "FASE 2 · DIRECTE VAKFEEDBACK",
        "sceneTitle": "Veilig fouten maken · Rode voortgangsfase & kruislings herstel",
        "livePill": "<strong>5-Bouts Sterpatroon</strong>",
        "clipZeroSec": 18.08,
    },
    {
        "scene": 5,
        "startSec": 24.50,
        "endSec": 30.35,
        "phaseId": "F3",
        "partBadge": "FASE 3 · TAAK 3 BAND PROPPEN",
        "sceneTitle": "Technische doorsnede-animatie · 3× rustig herhaald",
        "livePill": "<strong>3× Doorsnede</strong>",
        "clipZeroSec": 24.18,
    },
    {
        "scene": 6,
        "startSec": 30.35,
        "endSec": 36.95,
        "phaseId": "F3",
        "partBadge": "FASE 3 · BREEDTE VAN B1-K1",
        "sceneTitle": "Bandencheck (1,40 mm) · Vloeistoffen (5W-30) · Laadsysteem (14,12 V)",
        "livePill": "<strong>Band · Motor · Elektra</strong>",
        "clipZeroSec": 30.13,
    },
    {
        "scene": 7,
        "startSec": 36.95,
        "endSec": 42.65,
        "phaseId": "F4",
        "partBadge": "FASE 4 · TAAK 7 PRAKTIJKEXAMEN",
        "sceneTitle": "Volledige voertuiginspectie & OBD-II foutcode-diagnose (P0171)",
        "livePill": "<strong>OBD-II · P0171</strong>",
        "clipZeroSec": 36.63,
    },
    {
        "scene": 8,
        "startSec": 42.65,
        "endSec": 49.35,
        "phaseId": "F4",
        "partBadge": "FASE 4 · SCORE & CERTIFICAAT",
        "sceneTitle": "Score-overzicht per fase & officieel PDF-certificaat (≥ 80%)",
        "livePill": "<strong>Score: 94% · PDF</strong>",
        "clipZeroSec": 42.43,
    },
    {
        "scene": 9,
        "startSec": 49.35,
        "endSec": 55.25,
        "phaseId": "F4",
        "partBadge": "FASE 4 · CANVAS ELO & MOBIEL",
        "sceneTitle": "Direct inzetbaar zonder inlog · Laptop, tablet, smartphone & Canvas",
        "livePill": "<strong>?embed=true · Mobiel</strong>",
        "clipZeroSec": 49.13,
    },
    {
        "scene": 10,
        "startSec": 55.25,
        "endSec": 60.00,
        "phaseId": "F4",
        "partBadge": "SAMENVATTING · BTVMW",
        "sceneTitle": "MBO College Westpoort · Veilig oefenen, klaar voor het échte werk",
        "livePill": "<strong>100% Klaar voor de les</strong>",
    },
]

DEFAULT_VO_CUES = [
    {
        "id": "s01_open",
        "scene": 1,
        "phaseId": "F1",
        "stepTag": "INTRO · WESTPOORT",
        "time": 0.24,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.06,
        "text": "Welkom in de Oefenwerkplaats van MBO College Westpoort!",
        "spoken": "Welkom in de oefenwerkplaats van em-bee-oo Colleezje Westpoort!",
        "displayChunks": ["Welkom in de Oefenwerkplaats", "van MBO College Westpoort!"],
        "chunkTriggers": [("van", 1)],
        "accentWords": ["oefenwerkplaats", "Westpoort"],
    },
    {
        "id": "s02_menu",
        "scene": 2,
        "phaseId": "F1",
        "stepTag": "7 PRAKTIJKTAKEN",
        "time": 4.46,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.02,
        "breath": True,
        "text": "Zeven echte werkplaatstaken — van je eerste wielwissel tot het praktijkexamen.",
        "spoken": "Zeven echte werkplaatstaken: van je eerste wielwissel, tot het praktijkexamen.",
        "displayChunks": ["Zeven echte werkplaatstaken —", "van je eerste wielwissel tot het praktijkexamen."],
        "chunkTriggers": [("van", 1)],
        "accentWords": ["Zeven echte", "praktijkexamen"],
    },
    {
        "id": "s03_case",
        "scene": 2,
        "phaseId": "F1",
        "stepTag": "PRAKTIJKCASE",
        "time": 9.75,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.04,
        "breath": True,
        "text": "Geen droge theorie — meteen een echte praktijkklus.",
        "spoken": "Geen droge theorie: meteen een echte praktijkklus.",
        "displayChunks": ["Geen droge theorie —", "meteen een echte praktijkklus."],
        "chunkTriggers": [("meteen", 1)],
        "accentWords": ["echte praktijkklus"],
    },
    {
        "id": "s04_lift",
        "scene": 3,
        "phaseId": "F2",
        "stepTag": "TAAK 1 · KRIK & STEUN",
        "time": 14.12,
        "rate": "+1%",
        "pitch": "+1Hz",
        "gain": 1.03,
        "breath": True,
        "text": "Je kiest zélf je gereedschap en voert elke stap veilig uit.",
        "spoken": "Je kiest zelf je gereedschap, en voert elke stap veilig uit.",
        "displayChunks": ["Je kiest zélf je gereedschap", "en voert elke stap veilig uit."],
        "chunkTriggers": [("en", 1)],
        "accentWords": ["zelf", "veilig uit"],
    },
    {
        "id": "s05_err",
        "scene": 4,
        "phaseId": "F2",
        "stepTag": "DIRECTE FEEDBACK",
        "time": 18.52,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.05,
        "breath": True,
        "text": "En maak je onderweg een foutje? Geen probleem — je ziet meteen waarom, en lost het zélf op.",
        "question_part": "En maak je onderweg een foutje?",
        "answer_part": "Geen probleem: je ziet meteen waarom, en lost het zelf op.",
        "question_pause_ms": 280,
        "displayChunks": ["En maak je onderweg een foutje?", "Geen probleem — je ziet meteen waarom,", "en lost het zélf op."],
        "answerChunkTriggers": [("en", 1)],
        "accentWords": ["foutje", "meteen waarom", "zelf op"],
    },
    {
        "id": "s06_ex3",
        "scene": 5,
        "phaseId": "F3",
        "stepTag": "TAAK 3 · 3× DOORSNEDE",
        "time": 24.98,
        "rate": "+0%",
        "pitch": "+0Hz",
        "gain": 1.03,
        "breath": True,
        "text": "Lastige klussen, zoals een band proppen, zie je rustig dríé keer achter elkaar in doorsnede.",
        "spoken": "Lastige klussen, zoals een band proppen, zie je rustig drie keer achter elkaar in doorsnede.",
        "displayChunks": ["Lastige klussen, zoals een band proppen,", "zie je rustig dríé keer achter elkaar in doorsnede."],
        "chunkTriggers": [("zie", 1)],
        "accentWords": ["band proppen", "drie keer", "doorsnede"],
    },
    {
        "id": "s07_broad",
        "scene": 6,
        "phaseId": "F3",
        "stepTag": "BAND · MOTOR · ELEKTRA",
        "time": 30.56,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.04,
        "text": "Bandenprofiel meten, olie bijvullen of doormeten met de multimeter — het zit er allemaal in.",
        "spoken": "Bandenprofiel meten, olie bijvullen, of doormeten met de multimeter: het zit er allemaal in.",
        "displayChunks": ["Bandenprofiel meten,", "olie bijvullen", "of doormeten met de multimeter —", "het zit er allemaal in."],
        "chunkTriggers": [("olie", 1), ("of", 1), ("het", 1)],
        "listWords": ["Bandenprofiel meten", "olie bijvullen", "multimeter"],
        "accentWords": ["allemaal in"],
    },
    {
        "id": "s08_exam",
        "scene": 7,
        "phaseId": "F4",
        "stepTag": "TAAK 7 · OBD-II",
        "time": 37.42,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.03,
        "breath": True,
        "text": "In het praktijkexamen loop je de hele auto na en lees je zelf de OBD-foutcode uit.",
        "spoken": "In het praktijkexamen loop je de hele auto na, en lees je zelf de oo-bee-dee-foutcode uit.",
        "displayChunks": ["In het praktijkexamen loop je de hele auto na", "en lees je zelf de OBD-foutcode uit."],
        "chunkTriggers": [("en", 1)],
        "accentWords": ["praktijkexamen", "foutcode uit"],
    },
    {
        "id": "s09_cert",
        "scene": 8,
        "phaseId": "F4",
        "stepTag": "SCORE & CERTIFICAAT",
        "time": 42.85,
        "rate": "+1%",
        "pitch": "+1Hz",
        "gain": 1.06,
        "breath": True,
        "text": "En ben je geslaagd? Mooi — je ziet direct je score, én je PDF-certificaat rolt er zo uit.",
        "question_part": "En ben je geslaagd?",
        "answer_part": "Mooi: je ziet direct je score, en je pee-dee-ef-certificaat rolt er zo uit.",
        "question_pause_ms": 250,
        "displayChunks": ["En ben je geslaagd?", "Mooi — je ziet direct je score,", "én je PDF-certificaat rolt er zo uit."],
        "answerChunkTriggers": [("en", 1)],
        "accentWords": ["geslaagd", "direct je score", "certificaat"],
    },
    {
        "id": "s10_canvas",
        "scene": 9,
        "phaseId": "F4",
        "stepTag": "CANVAS & MOBIEL",
        "time": 49.62,
        "rate": "+2%",
        "pitch": "+1Hz",
        "gain": 1.04,
        "text": "Geen installatie en geen inlog — het werkt op elk scherm, ook rechtstreeks in Canvas.",
        "spoken": "Geen installatie en geen inlog: het werkt op elk scherm, ook rechtstreeks in Kanvas.",
        "displayChunks": ["Geen installatie en geen inlog —", "het werkt op elk scherm, ook rechtstreeks in Canvas."],
        "chunkTriggers": [("het", 1)],
        "accentWords": ["geen inlog", "elk scherm", "Kanvas"],
    },
    {
        "id": "s11_outro",
        "scene": 10,
        "phaseId": "F4",
        "stepTag": "KLAAR VOOR DE PRAKTIJK",
        "time": 55.60,
        "rate": "+2%",
        "pitch": "+0Hz",
        "gain": 1.08,
        "breath": True,
        "ritardando": True,
        "ritardandoStretch": 1.030,
        "text": "De Oefenwerkplaats — veilig oefenen, klaar voor het échte werk.",
        "spoken": "De oefenwerkplaats: veilig oefenen, klaar voor het echte werk.",
        "displayChunks": ["De Oefenwerkplaats —", "veilig oefenen, klaar voor het échte werk."],
        "chunkTriggers": [("veilig", 1)],
        "accentWords": ["oefenwerkplaats", "echte werk"],
    },
]


def _mkssml_nl(tc, escaped_text: str | bytes) -> str:
    if isinstance(escaped_text, bytes):
        escaped_text = escaped_text.decode("utf-8")
    return (
        "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='nl-NL'>"
        f"<voice name='{tc.voice}'>"
        f"<prosody pitch='{tc.pitch}' rate='{tc.rate}' volume='{tc.volume}'>"
        f"{escaped_text}"
        "</prosody></voice></speak>"
    )


edge_comm.mkssml = _mkssml_nl


def _norm_tok(s: str) -> str:
    nfkd = unicodedata.normalize("NFKD", s.lower())
    no_acc = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "", no_acc)


def _split_norm_tokens(phrase: str) -> list[str]:
    raw_parts = re.split(r"[\s\-]+", phrase.strip())
    return [t for t in (_norm_tok(p) for p in raw_parts) if t]


def find_phrase_window(words: list[dict], phrase: str, trim_lead_sec: float, seg_dur: float) -> tuple[float, float] | None:
    target = _split_norm_tokens(phrase)
    if not target or not words or seg_dur <= 0.05:
        return None
    flat_words: list[tuple[str, float, float]] = []
    for w in words:
        sub_toks = _split_norm_tokens(w["text"])
        s0 = max(0.0, w["offsetSec"] - trim_lead_sec)
        s1 = max(s0 + 0.03, w["offsetSec"] + w["durSec"] - trim_lead_sec)
        if not sub_toks:
            continue
        dt = (s1 - s0) / len(sub_toks)
        for k, st in enumerate(sub_toks):
            flat_words.append((st, s0 + k * dt, s0 + (k + 1) * dt))

    m = len(target)
    for i in range(len(flat_words) - m + 1):
        if [flat_words[i + j][0] for j in range(m)] == target:
            t0 = flat_words[i][1]
            t1 = flat_words[i + m - 1][2]
            center_pct = float(np.clip(0.5 * (t0 + t1) / seg_dur, 0.08, 0.92))
            width_sec = float(np.clip((t1 - t0) + 0.14, 0.28, 0.64))
            return center_pct, width_sec
    return None


def find_word_onset(words: list[dict], target_word: str, occurrence: int, trim_lead_sec: float) -> float | None:
    tgt = _norm_tok(target_word)
    seen = 0
    for w in words:
        sub_toks = _split_norm_tokens(w["text"])
        if tgt in sub_toks:
            seen += 1
            if seen == occurrence:
                return max(0.04, w["offsetSec"] - trim_lead_sec)
    return None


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
    n_fft = 1 << (n - 1).bit_length() if n > 2048 else n
    freqs = np.fft.rfftfreq(n_fft, d=1.0 / sr)
    spec = np.fft.rfft(x, n=n_fft)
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
    return np.fft.irfft(spec * gain, n=n_fft)[:n]


def soft_deesser(x: np.ndarray, thresh: float = 0.033, sr: int = SR) -> np.ndarray:
    n = len(x)
    win = max(1, int(0.008 * sr))
    if n < win:
        return x.copy()
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(x)
    sib_mask = np.exp(-0.5 * ((freqs - 7000.0) / 1600.0) ** 2)
    sib = np.fft.irfft(spec * sib_mask, n=n)
    env = np.sqrt(np.convolve(sib ** 2, np.ones(win) / win, mode="same") + 1e-12)
    red = np.where(env > thresh, (thresh / np.maximum(env, 1e-6)) ** 0.55, 1.0)
    return x - sib * (1.0 - red)


def _wsola_pitch_curve(segment: np.ndarray, semi_curve: np.ndarray, sr: int = SR) -> np.ndarray:
    """Single-pass WSOLA pitch micro-shaper with 1-sample correlation step and formant-safe clamp."""
    n_seg = len(segment)
    if n_seg < 400 or float(np.max(np.abs(semi_curve))) < 1e-4:
        return segment.copy()
    clamped = np.clip(semi_curve, -0.85, 1.25)
    ratio = 2.0 ** (clamped / 12.0)
    win_len = int(0.028 * sr)
    hop = win_len // 4
    win = np.hanning(win_len)
    y = np.zeros(n_seg + win_len, dtype=np.float64)
    norm = np.zeros(n_seg + win_len, dtype=np.float64)
    padded = np.pad(segment, (0, win_len * 2))
    ov = win_len - hop
    ov_idx = np.arange(ov, dtype=np.float64)[None, :]
    win_idx = np.arange(win_len, dtype=np.float64)

    for pos in range(0, n_seg - hop, hop):
        r = float(ratio[min(pos + win_len // 2, n_seg - 1)])
        best_s = 0
        if pos > 0 and abs(r - 1.0) > 1e-5:
            ref = y[pos : pos + ov]
            if float(np.max(np.abs(ref))) > 1e-4:
                max_shift = min(int(0.0042 * sr), pos)
                shifts = np.arange(-max_shift, max_shift + 1, 1, dtype=np.int64)
                idx_s = np.clip((pos + shifts[:, None]) + ov_idx * r, 0, len(padded) - 2)
                ii = idx_s.astype(np.int64)
                fr = idx_s - ii
                g_try = padded[ii] * (1.0 - fr) + padded[ii + 1] * fr
                best_s = int(shifts[int(np.argmax(g_try @ ref))])
        idx = np.clip((pos + best_s) + win_idx * r, 0, len(padded) - 2)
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


def compose_prosody_curve(
    x: np.ndarray,
    focus_windows: list[tuple[float, float, float]] | None = None,
    list_windows: list[tuple[float, float, float]] | None = None,
    tail_lift_st: float = 0.0,
    tail_sec: float = 0.40,
    sr: int = SR,
) -> np.ndarray:
    """Single-pass formant-safe WSOLA curve clamped strictly to [-0.85, +1.25] semitones."""
    n = len(x)
    if n < 500:
        return x.copy()
    semi_curve = np.zeros(n, dtype=np.float64)
    amp_curve = np.ones(n, dtype=np.float64)

    for c_pct, w_sec, pk_st in (focus_windows or []):
        half_w = int(0.5 * w_sec * sr)
        center = int(np.clip(c_pct, 0.08, 0.92) * n)
        i0 = max(0, center - half_w)
        i1 = min(n, center + half_w)
        if i1 - i0 >= 400:
            u = np.linspace(0.0, 1.0, i1 - i0)
            bell = np.sin(math.pi * u) ** 2
            semi_curve[i0:i1] += pk_st * bell
            amp_curve[i0:i1] += 0.055 * bell

    for c_pct, w_sec, pk_st in (list_windows or []):
        half_w = int(0.5 * w_sec * sr)
        center = int(np.clip(c_pct, 0.08, 0.90) * n)
        i0 = max(0, center - half_w)
        i1 = min(n, center + half_w)
        if i1 - i0 >= 400:
            u = np.linspace(0.0, 1.0, i1 - i0)
            arc = np.sin(math.pi * (u ** 0.85)) ** 1.6
            semi_curve[i0:i1] = np.maximum(semi_curve[i0:i1], pk_st * arc)

    if abs(tail_lift_st) > 0.02:
        n_tail = min(int(tail_sec * sr), int(n * 0.42))
        if n_tail >= 400:
            u = np.linspace(0.0, 1.0, n_tail)
            shape = np.sin(0.5 * math.pi * np.minimum(1.0, u / 0.86)) ** 1.6
            semi_curve[-n_tail:] += tail_lift_st * shape

    semi_curve = np.clip(semi_curve, -0.85, 1.25)
    assert float(np.max(np.abs(semi_curve))) <= 1.250001
    shaped = _wsola_pitch_curve(x, semi_curve, sr=sr)
    return shaped * amp_curve


def apply_tail_ritardando(x: np.ndarray, tail_sec: float = 1.20, stretch: float = 1.055, sr: int = SR) -> np.ndarray:
    """Gentle 1-sample-correlated phrase-final ritardando."""
    n = len(x)
    n_tail = min(int(tail_sec * sr), int(n * 0.44))
    if n_tail < 600 or stretch <= 1.005:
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
    ov = win_len - hop_out

    for out_pos in range(0, out_len - hop_out, hop_out):
        prog_u = out_pos / max(1, out_len)
        local_map = prog_u ** 1.04
        in_pos = max(0, min(int(round(local_map * (n_tail - win_len))), n_tail - 1))
        best_s = 0
        if out_pos > 0:
            ref = y[out_pos : out_pos + ov]
            if float(np.max(np.abs(ref))) > 1e-4:
                max_shift = min(int(0.0045 * sr), in_pos)
                shifts = np.arange(-max_shift, max_shift + 1, 1, dtype=np.int64)
                idx_s = (in_pos + shifts[:, None]) + np.arange(ov, dtype=np.int64)[None, :]
                g_try = padded[np.clip(idx_s, 0, len(padded) - 1)]
                best_s = int(shifts[int(np.argmax(g_try @ ref))])
        st = max(0, in_pos + best_s)
        grain = padded[st : st + win_len] * win
        y[out_pos : out_pos + win_len] += grain
        norm[out_pos : out_pos + win_len] += win ** 2

    y_out = y[:out_len] / np.maximum(norm[:out_len], 1e-4)
    xf = min(int(0.024 * sr), len(head), len(tail), len(y_out))
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out[:xf] = tail[:xf] * (1.0 - a) + y_out[:xf] * a
    return np.concatenate([head, y_out])


def synth_intake_breath(
    rng: np.random.Generator,
    dur_sec: float = 0.142,
    peak: float = 0.0150,
    sr: int = SR,
) -> np.ndarray:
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
    damped = fft_filter(vo_dry, low_cut=140.0, high_cut=3600.0, sr=sr)
    refl_l = np.zeros_like(vo_dry)
    refl_r = np.zeros_like(vo_dry)
    taps = [
        (11.5, 0.042, 0.028),
        (20.5, 0.025, 0.040),
        (32.0, 0.019, 0.015),
        (46.0, 0.011, 0.017),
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


def synth_whoosh(rng: np.random.Generator, vel: float = 0.064, dur: float = 0.34) -> tuple[np.ndarray, np.ndarray]:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise = rng.standard_normal(n)
    filtered = fft_filter(noise, low_cut=210.0, high_cut=2400.0, body_hz=580.0, body_db=3.5)
    sweep_freq = 160.0 + 340.0 * np.sin(math.pi * t / dur)
    doppler = np.sin(2.0 * math.pi * np.cumsum(sweep_freq) / SR) * 0.24
    env = np.sin(math.pi * t / dur) ** 1.85
    base = filtered / max(float(np.max(np.abs(filtered))), 1e-6) + doppler
    sig = base / max(float(np.max(np.abs(base))), 1e-6) * env * vel
    pan_l = np.linspace(1.08, 0.52, n)
    pan_r = np.linspace(0.52, 1.08, n)
    return sig * pan_l, sig * pan_r


def synth_intro_slam(rng: np.random.Generator, vel: float = 0.145) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.58
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    sub_f = 42.0 + 78.0 * np.exp(-t * 22.0)
    sub = np.sin(2.0 * math.pi * np.cumsum(sub_f) / SR) * np.minimum(1.0, t / 0.005) * np.exp(-t * 7.5)
    air = fft_filter(rng.standard_normal(n), low_cut=320.0, high_cut=3200.0)
    air = air / max(float(np.max(np.abs(air))), 1e-6) * np.minimum(1.0, t / 0.02) * np.exp(-t * 9.0) * 0.36
    sig = (sub + air) * vel
    pl1, pr1 = synth_pluck(midi_to_hz(72), 0.42, vel=vel * 0.32, pan=-0.22)
    pl2, pr2 = synth_pluck(midi_to_hz(79), 0.48, vel=vel * 0.34, pan=0.24)
    out_l = sig * 1.02
    out_r = sig * 0.98
    add_stereo(out_l, out_r, pl1, pr1, 0.02)
    add_stereo(out_l, out_r, pl2, pr2, 0.08)
    return out_l, out_r


def synth_phase_stinger(rng: np.random.Generator, vel: float = 0.088, emerald: bool = False) -> tuple[np.ndarray, np.ndarray]:
    dur = 0.52
    out_l, out_r = synth_whoosh(rng, vel=vel, dur=dur)
    kl, kr = synth_kick(vel=vel * 0.85)
    add_stereo(out_l, out_r, kl, kr, 0.16)
    n1, n2 = (76, 83) if emerald else (74, 79)
    p1l, p1r = synth_pluck(midi_to_hz(n1), 0.30, vel=vel * 0.28, pan=-0.20)
    p2l, p2r = synth_pluck(midi_to_hz(n2), 0.34, vel=vel * 0.30, pan=0.22)
    add_stereo(out_l, out_r, p1l, p1r, 0.15)
    add_stereo(out_l, out_r, p2l, p2r, 0.22)
    return out_l, out_r


def synth_torque_click(rng: np.random.Generator, vel: float = 0.145) -> tuple[np.ndarray, np.ndarray]:
    """Crisp mechanical 120 Nm ratchet-pawl torque-wrench click synced to Scene 1 3D stroke."""
    dur = 0.16
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    p1 = (
        np.sin(2.0 * math.pi * 1780.0 * t) * np.exp(-t * 165.0)
        + 0.65 * np.sin(2.0 * math.pi * 3240.0 * t) * np.exp(-t * 240.0)
    )
    t2 = np.maximum(0.0, t - 0.019)
    p2 = 0.72 * (
        np.sin(2.0 * math.pi * 1420.0 * t2) * np.exp(-t2 * 140.0)
        + 0.55 * np.sin(2.0 * math.pi * 2680.0 * t2) * np.exp(-t2 * 210.0)
    ) * (t >= 0.019)
    metal = fft_filter(rng.standard_normal(n), low_cut=1100.0, high_cut=5600.0)
    metal = metal / max(float(np.max(np.abs(metal))), 1e-6) * np.exp(-t * 120.0) * 0.30
    sig = (p1 + p2 + metal) * vel
    return sig * 0.88, sig * 1.12


# -------------------- WordBoundary Voice-Over Synthesis & Ducking --------------------

async def synth_cue_nl(spoken_text: str, out_mp3: Path, voice: str, rate: str, pitch: str = "+0Hz") -> list[dict]:
    last_err: Exception | None = None
    for attempt in range(3):
        try:
            async def _run_once() -> tuple[bytes, list[dict]]:
                comm = edge_tts.Communicate(spoken_text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
                words: list[dict] = []
                audio_buf = bytearray()
                async for chunk in comm.stream():
                    if chunk["type"] == "audio":
                        audio_buf.extend(chunk["data"])
                    elif chunk["type"] == "WordBoundary":
                        words.append({
                            "text": chunk["text"],
                            "offsetSec": chunk["offset"] / 1e7,
                            "durSec": chunk["duration"] / 1e7,
                        })
                if not audio_buf:
                    raise RuntimeError("Empty audio buffer from edge_tts")
                return bytes(audio_buf), words

            data, words = await asyncio.wait_for(_run_once(), timeout=22.0)
            out_mp3.write_bytes(data)
            return words
        except Exception as exc:
            last_err = exc
            if attempt < 2:
                await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"edge_tts failed after 3 attempts for '{spoken_text[:40]}...': {last_err}")


def _decode_and_trim_mp3(mp3_path: Path) -> tuple[np.ndarray, float]:
    wav_path = mp3_path.with_suffix(".wav")
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(mp3_path), "-ar", str(SR), "-ac", "1", str(wav_path), "-loglevel", "error"],
        check=True,
    )
    with wave.open(str(wav_path), "rb") as wf:
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    trim_lead_sec = 0.0
    nz = np.where(np.abs(raw) > 0.006)[0]
    if len(nz) > 0:
        i0 = max(0, int(nz[0]) - int(0.024 * SR))
        i1 = min(len(raw), int(nz[-1]) + int(0.050 * SR))
        trim_lead_sec = i0 / SR
        raw = raw[i0:i1]
    fade = min(int(0.014 * SR), len(raw) // 4)
    if fade > 0:
        raw[:fade] *= np.linspace(0.0, 1.0, fade)
        raw[-fade:] *= np.linspace(1.0, 0.0, fade)
    return raw, trim_lead_sec


def apply_multiband_vocal_pocket_ducking(
    music_l: np.ndarray,
    music_r: np.ndarray,
    smooth_speech: np.ndarray,
    sr: int = SR,
) -> tuple[np.ndarray, np.ndarray]:
    n = len(music_l)
    if n == 0:
        return music_l, music_r
    n_fft = 1 << (n - 1).bit_length()
    freqs = np.fft.rfftfreq(n_fft, d=1.0 / sr)
    w_lo = 1.0 / (1.0 + (freqs / 260.0) ** 4)
    w_hi = 1.0 / (1.0 + (3600.0 / np.maximum(freqs, 1.0)) ** 4)
    w_mid = np.clip(1.0 - w_lo - w_hi, 0.0, 1.0)
    w_sum = np.maximum(w_lo + w_mid + w_hi, 1e-12)
    w_lo /= w_sum
    w_mid /= w_sum
    w_hi /= w_sum

    g_lo = 1.0 - 0.36 * smooth_speech
    g_mid = 1.0 - 0.85 * smooth_speech
    g_hi = 1.0 - 0.60 * smooth_speech

    out_channels = []
    for ch in (music_l, music_r):
        spec = np.fft.rfft(ch, n=n_fft)
        b_lo = np.fft.irfft(spec * w_lo, n=n_fft)[:n]
        b_mid = np.fft.irfft(spec * w_mid, n=n_fft)[:n]
        b_hi = np.fft.irfft(spec * w_hi, n=n_fft)[:n]
        out_channels.append(b_lo * g_lo + b_mid * g_mid + b_hi * g_hi)
    return out_channels[0], out_channels[1]


def apply_speech_aware_foley_ducking(
    sfx_l: np.ndarray,
    sfx_r: np.ndarray,
    smooth_speech: np.ndarray,
    sr: int = SR,
) -> tuple[np.ndarray, np.ndarray]:
    n = len(sfx_l)
    if n == 0:
        return sfx_l, sfx_r
    n_fft = 1 << (n - 1).bit_length()
    freqs = np.fft.rfftfreq(n_fft, d=1.0 / sr)
    w_lo = 1.0 / (1.0 + (freqs / 1000.0) ** 4)
    w_hi = 1.0 / (1.0 + (6500.0 / np.maximum(freqs, 1.0)) ** 4)
    w_mid = np.clip(1.0 - w_lo - w_hi, 0.0, 1.0)
    w_sum = np.maximum(w_lo + w_mid + w_hi, 1e-12)
    w_lo /= w_sum
    w_mid /= w_sum
    w_hi /= w_sum

    speech_gate = np.clip((smooth_speech - 0.15) / 0.65, 0.0, 1.0)
    g_lo = 1.0 - 0.10 * speech_gate
    g_mid = 1.0 - 0.42 * speech_gate
    g_hi = 1.0 - 0.26 * speech_gate

    out = []
    for ch in (sfx_l, sfx_r):
        spec = np.fft.rfft(ch, n=n_fft)
        b_lo = np.fft.irfft(spec * w_lo, n=n_fft)[:n]
        b_mid = np.fft.irfft(spec * w_mid, n=n_fft)[:n]
        b_hi = np.fft.irfft(spec * w_hi, n=n_fft)[:n]
        out.append(b_lo * g_lo + b_mid * g_mid + b_hi * g_hi)
    return out[0], out[1]


def soft_knee_tame_sfx(sig: np.ndarray, knee: float = 0.135, ceiling: float = 0.215) -> np.ndarray:
    ax = np.abs(sig)
    over = np.maximum(0.0, ax - knee)
    span = max(1e-4, ceiling - knee)
    compressed = np.where(ax > knee, knee + span * np.tanh(over / span), ax)
    return np.sign(sig) * compressed


def _fast_boxcar_same(x: np.ndarray, w: int) -> np.ndarray:
    n = len(x)
    if n == 0 or w <= 1:
        return x.copy()
    pad_l = w // 2
    pad_r = w - 1 - pad_l
    xp = np.pad(x, (pad_l, pad_r), mode="constant")
    cs = np.concatenate([[0.0], np.cumsum(xp, dtype=np.float64)])
    return (cs[w : w + n] - cs[:n]) / float(w)


def _build_speech_pocket_envelope(vo_dry: np.ndarray, sr: int = SR) -> np.ndarray:
    n = len(vo_dry)
    if n == 0:
        return vo_dry.copy()
    rms_win = max(1, int(0.030 * sr))
    env = np.sqrt(np.maximum(0.0, _fast_boxcar_same(vo_dry ** 2, rms_win)) + 1e-12)
    active = (env > 0.016).astype(np.float64)
    bridge_win = max(1, int(0.15 * sr))
    bridged = ((_fast_boxcar_same(active, bridge_win) * bridge_win) > 0.5).astype(np.float64)
    lead = int(0.045 * sr)
    if lead > 0 and lead < n:
        bridged = np.concatenate([bridged[lead:], np.zeros(lead, dtype=np.float64)])
    smooth_win = max(3, int(0.20 * sr))
    kernel = np.hanning(smooth_win)
    kernel /= np.sum(kernel)
    n_fft = 1 << (n + smooth_win - 1).bit_length()
    conv_full = np.fft.irfft(np.fft.rfft(bridged, n=n_fft) * np.fft.rfft(kernel, n=n_fft), n=n_fft)
    off = smooth_win // 2
    return np.clip(conv_full[off : off + n], 0.0, 1.0)


def compute_wave_bars_60fps(
    vo_dry: np.ndarray,
    total_frames: int,
    cues_meta: list[dict],
    sr: int = SR,
) -> list[list[float]]:
    bands = [
        (110.0, 380.0),
        (380.0, 1100.0),
        (1100.0, 2800.0),
        (2800.0, 6000.0),
    ]
    n = len(vo_dry)
    half_win = int(round(0.016 * sr))
    raw_bars = np.zeros((total_frames, 4), dtype=np.float64)

    for b_idx, (lo, hi) in enumerate(bands):
        sub = fft_filter(vo_dry, low_cut=lo, high_cut=hi, sr=sr)
        sq = sub ** 2
        csum = np.concatenate([[0.0], np.cumsum(sq)])
        for f in range(total_frames):
            center = int(round(((f + 0.5) / FPS) * sr))
            i0 = max(0, center - half_win)
            i1 = min(n, center + half_win)
            if i1 > i0:
                raw_bars[f, b_idx] = math.sqrt(max(0.0, (csum[i1] - csum[i0]) / (i1 - i0)))

    voiced_mask = np.zeros(total_frames, dtype=bool)
    for cm in cues_meta:
        f0 = max(0, int(math.floor(cm["startSec"] * FPS)))
        f1 = min(total_frames, int(math.ceil(cm["endSec"] * FPS)))
        voiced_mask[f0:f1] = True
        pw = cm.get("pauseWinSec")
        if pw and len(pw) == 2:
            pf0 = max(0, int(math.floor(pw[0] * FPS)) + 1)
            pf1 = min(total_frames, int(math.ceil(pw[1] * FPS)) - 1)
            if pf1 > pf0:
                voiced_mask[pf0:pf1] = False

    out_bars = np.zeros((total_frames, 4), dtype=np.float64)
    for b_idx in range(4):
        col = raw_bars[:, b_idx]
        active_vals = col[voiced_mask]
        ref = float(np.percentile(active_vals, 98.5)) if len(active_vals) > 10 else float(np.max(col))
        ref = max(ref, 1e-5)
        norm = np.clip((col / ref - 0.045) / 0.955, 0.0, 1.0) ** 0.72
        norm = np.where(voiced_mask, norm, 0.0)
        ema = 0.0
        for f in range(total_frames):
            target = float(norm[f])
            alpha = 0.58 if target > ema else 0.28
            ema = ema + alpha * (target - ema)
            out_bars[f, b_idx] = round(float(np.clip(ema, 0.0, 1.0)), 3)

    return out_bars.tolist()


def render_vo_track(
    vo_cues: list[dict],
    duration: float,
    voice: str,
    default_rate: str,
    work_parent: Path,
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, list[dict]]:
    if str(work_parent.resolve()).startswith("/tmp"):
        raise ValueError(f"Disk hygiene violation: scratch parent must not be under /tmp ({work_parent})")
    work_parent.mkdir(parents=True, exist_ok=True)

    for c in vo_cues:
        assert " ".join(c["displayChunks"]) == c["text"], f"Cue {c['id']} displayChunks mismatch text"
        for field in ("text", "spoken", "question_part", "answer_part"):
            val = (c.get(field) or "").lower()
            assert "github" not in val and "http" not in val and ".io" not in val, f"Forbidden URL in {c['id']}.{field}"

    n_samples = int(round(duration * SR))
    vo_dry = np.zeros(n_samples, dtype=np.float64)
    breath_rng = np.random.default_rng(20261280)
    cues_meta: list[dict] = []

    with tempfile.TemporaryDirectory(prefix="btvmw_vo90_", dir=str(work_parent)) as td:
        td_path = Path(td)

        async def synth_all() -> dict[str, list[dict]]:
            sem = asyncio.Semaphore(5)
            word_map: dict[str, list[dict]] = {}

            async def _job(key: str, text: str, mp3_file: Path, rate_val: str, pitch_val: str) -> None:
                async with sem:
                    word_map[key] = await synth_cue_nl(text, mp3_file, voice=voice, rate=rate_val, pitch=pitch_val)

            tasks = []
            for idx, cue in enumerate(vo_cues):
                cid = cue["id"]
                cue_rate = cue.get("rate", default_rate)
                cue_pitch = cue.get("pitch", "+1Hz")
                if cue.get("question_part") and cue.get("answer_part"):
                    tasks.append(_job(f"{cid}_q", cue["question_part"], td_path / f"vo_{idx:02d}_q.mp3", "+1%", cue_pitch))
                    tasks.append(_job(f"{cid}_a", cue["answer_part"], td_path / f"vo_{idx:02d}_a.mp3", cue_rate, "+0Hz"))
                else:
                    spoken = cue.get("spoken") or cue["text"]
                    tasks.append(_job(cid, spoken, td_path / f"vo_{idx:02d}.mp3", cue_rate, cue_pitch))
            await asyncio.gather(*tasks)
            return word_map

        word_map = asyncio.run(synth_all())

        matched_accents = 0
        total_accents = 0
        cursor_end = 0.0

        for idx, cue in enumerate(vo_cues):
            cid = cue["id"]
            prev_end = cursor_end
            rel_splits: list[float] = []
            rel_pause: tuple[float, float] | None = None

            if cue.get("question_part") and cue.get("answer_part"):
                q_raw, q_trim = _decode_and_trim_mp3(td_path / f"vo_{idx:02d}_q.mp3")
                a_raw, a_trim = _decode_and_trim_mp3(td_path / f"vo_{idx:02d}_a.mp3")
                q_words = word_map[f"{cid}_q"]
                a_words = word_map[f"{cid}_a"]

                q_foci: list[tuple[float, float, float]] = []
                a_foci: list[tuple[float, float, float]] = []
                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    qw = find_phrase_window(q_words, phrase, q_trim, len(q_raw) / SR)
                    aw = find_phrase_window(a_words, phrase, a_trim, len(a_raw) / SR)
                    if qw is not None:
                        q_foci.append((qw[0], qw[1], 1.00))
                        matched_accents += 1
                    elif aw is not None:
                        a_foci.append((aw[0], aw[1], 1.08))
                        matched_accents += 1

                # Single-pass formant-safe WSOLA per clause!
                q_raw = compose_prosody_curve(q_raw, focus_windows=q_foci, tail_lift_st=0.68, tail_sec=0.36)
                a_raw = compose_prosody_curve(a_raw, focus_windows=a_foci, tail_lift_st=-0.62, tail_sec=0.40)

                pause_sec = float(cue.get("question_pause_ms", 260)) / 1000.0
                pause_samples = int(round(SR * pause_sec))
                q_dur = len(q_raw) / SR
                a_dur = len(a_raw) / SR
                rel_pause = (q_dur, q_dur + pause_sec)
                rel_splits.append(q_dur + pause_sec)
                for trig_word, occ in cue.get("answerChunkTriggers", []):
                    ans_on = find_word_onset(a_words, trig_word, occ, a_trim)
                    if ans_on is not None:
                        rel_splits.append(q_dur + pause_sec + ans_on)
                    else:
                        rel_splits.append(q_dur + pause_sec + 0.50 * a_dur)
                raw = np.concatenate([q_raw, np.zeros(pause_samples, dtype=np.float64), a_raw])
            else:
                raw, trim_lead = _decode_and_trim_mp3(td_path / f"vo_{idx:02d}.mp3")
                words = word_map[cid]
                seg_dur_now = len(raw) / SR

                foci: list[tuple[float, float, float]] = []
                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    fw = find_phrase_window(words, phrase, trim_lead, seg_dur_now)
                    if fw is not None:
                        foci.append((fw[0], fw[1], 1.08))
                        matched_accents += 1

                list_wins: list[tuple[float, float, float]] = []
                for l_idx, l_phrase in enumerate(cue.get("listWords", [])):
                    lw = find_phrase_window(words, l_phrase, trim_lead, seg_dur_now)
                    if lw is not None:
                        list_wins.append((lw[0], lw[1], 0.78 + 0.20 * l_idx))

                drop_st = -0.75 if cue.get("ritardando") else -0.62
                tail_d = 0.48 if cue.get("ritardando") else 0.40
                raw = compose_prosody_curve(
                    raw,
                    focus_windows=foci,
                    list_windows=list_wins,
                    tail_lift_st=drop_st,
                    tail_sec=tail_d,
                )

                pre_rit_dur = len(raw) / SR
                if cue.get("ritardando"):
                    rit_stretch = float(cue.get("ritardandoStretch", 1.055))
                    raw = apply_tail_ritardando(raw, tail_sec=1.20, stretch=rit_stretch)
                rit_scale = (len(raw) / SR) / max(pre_rit_dur, 1e-4)

                for trig_word, occ in cue.get("chunkTriggers", []):
                    onset = find_word_onset(words, trig_word, occ, trim_lead)
                    if onset is not None:
                        if cue.get("ritardando") and onset > pre_rit_dur - 1.20:
                            onset *= rit_scale
                        rel_splits.append(onset)
                    else:
                        rel_splits.append(0.5 * (len(raw) / SR))

            # Unified Condenser Voice Chain (identical across Video A v9.0 & Video B v5.0)
            raw = fft_filter(
                raw,
                low_cut=75.0,
                high_cut=13200.0,
                body_hz=165.0,
                body_db=1.70,
                cut_hz=355.0,
                cut_db=-1.55,
                presence_hz=3100.0,
                presence_db=1.35,
                air_hz=9400.0,
                air_db=0.90,
            )
            raw = soft_deesser(raw, thresh=0.033)

            rms = float(np.sqrt(np.mean(raw ** 2))) if len(raw) else 1.0
            cue_gain = float(cue.get("gain", 1.0))
            if rms > 1e-4:
                target_rms = 0.162 * ((rms / 0.162) ** 0.56) * cue_gain
                raw = raw * (target_rms / rms)
                raw = soft_knee_tame_sfx(raw, knee=target_rms * 2.15, ceiling=target_rms * 2.75)
            peak = float(np.max(np.abs(raw))) if len(raw) else 0.0
            if peak > 0.90:
                raw = raw * (0.90 / peak)

            start_s = max(float(cue["time"]), cursor_end + 0.24)
            seg_dur = len(raw) / SR
            if start_s + seg_dur > duration - 0.12:
                start_s = max(cursor_end + 0.12, duration - 0.12 - seg_dur)
            cursor_end = start_s + seg_dur

            breath_win: list[float] | None = None
            if cue.get("breath") and (start_s - prev_end) >= 0.24:
                breath_dur = float(breath_rng.uniform(0.136, 0.146))
                breath_gap = 0.045
                b_start_s = start_s - breath_dur - breath_gap
                if b_start_s >= prev_end + 0.04 and b_start_s >= 0.0:
                    breath_sig = synth_intake_breath(breath_rng, dur_sec=breath_dur, peak=0.0150)
                    bs0 = int(round(b_start_s * SR))
                    bn = min(len(breath_sig), n_samples - bs0)
                    if bn > 0:
                        vo_dry[bs0 : bs0 + bn] += breath_sig[:bn]
                    breath_win = [round(b_start_s, 3), round(b_start_s + breath_dur, 3)]

            s0 = int(round(start_s * SR))
            n = min(len(raw), n_samples - s0)
            if n > 0 and s0 >= 0:
                vo_dry[s0 : s0 + n] += raw[:n]

            d_chunks = cue.get("displayChunks") or [cue["text"]]
            splits = sorted(rel_splits)
            chunks_out = []
            for c_idx, c_txt in enumerate(d_chunks):
                ch_s = start_s if c_idx == 0 else (start_s + splits[min(c_idx - 1, len(splits) - 1)])
                if c_idx + 1 < len(d_chunks):
                    if c_idx == 0 and rel_pause is not None:
                        ch_e = start_s + rel_pause[0]
                    else:
                        ch_e = start_s + splits[min(c_idx, len(splits) - 1)]
                else:
                    ch_e = cursor_end
                ch_s = max(start_s, min(ch_s, cursor_end - 0.04))
                ch_e = max(ch_s + 0.04, min(ch_e, cursor_end))
                chunks_out.append({
                    "index": c_idx,
                    "text": c_txt,
                    "startSec": round(ch_s, 3),
                    "endSec": round(ch_e, 3),
                })

            cues_meta.append({
                "id": cid,
                "scene": cue.get("scene", 1),
                "phaseId": cue.get("phaseId", "F1"),
                "stepTag": cue.get("stepTag", "BTVMW"),
                "breathSec": breath_win,
                "text": cue["text"],
                "startSec": round(start_s, 3),
                "endSec": round(cursor_end, 3),
                "pauseWinSec": [round(start_s + rel_pause[0], 3), round(start_s + rel_pause[1], 3)] if rel_pause else None,
                "chunks": chunks_out,
            })
            print(f"[audio/vo] {cid:11s} {start_s:5.2f}s -> {cursor_end:5.2f}s ({seg_dur:4.2f}s)")

        print(f"[audio/vo] WordBoundary focus-accent alignment: {matched_accents}/{total_accents} phrases matched")
        assert matched_accents == total_accents, (
            f"Expected 100% WordBoundary phrase match, got {matched_accents}/{total_accents}"
        )
        assert cues_meta[-1]["endSec"] <= 59.55, (
            f"s11_outro endSec={cues_meta[-1]['endSec']:.3f}s too close to afade"
        )

    smooth_speech = _build_speech_pocket_envelope(vo_dry)
    vo_l, vo_r = add_studio_booth_ambience(vo_dry)
    return vo_l, vo_r, vo_dry, smooth_speech, cues_meta


# -------------------- Main Master Generator --------------------

def generate_audio(
    out_path: str,
    duration: float = 60.0,
    manifest_path: str | None = None,
    timeline_out: str | None = None,
    voice: str = DEFAULT_VOICE,
    rate: str = DEFAULT_RATE,
    no_vo: bool = False,
) -> None:
    out_wav_path = Path(out_path).resolve()
    out_wav_path.parent.mkdir(parents=True, exist_ok=True)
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
    finale_start = 55.33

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
        is_soft_intro = b < 4
        is_trio_energy = 14 <= b <= 17
        bar_dur = min(bar, max(0.4, finale_start - bar_t))

        pad_freqs = [midi_to_hz(m) for m in chord_notes[:4]]
        pad_l, pad_r = synth_warm_pad(pad_freqs, bar_dur * 1.03, vel=0.052)
        add_stereo(music_l, music_r, pad_l, pad_r, bar_t)

        chord_vel = 0.078 if is_soft_intro else (0.092 if is_trio_energy else 0.084)
        for idx, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar_dur * 0.96, vel=chord_vel, pan=pan)
            add_stereo(music_l, music_r, sl, sr_, bar_t + idx * 0.016)

        if bar_t + 2.6 * beat < finale_start:
            for idx, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.35, vel=0.044, pan=0.25 - 0.15 * idx)
                add_stereo(music_l, music_r, sl, sr_, bar_t + 2.5 * beat + idx * 0.01)

        bass_vel = 0.180 if is_soft_intro else 0.210
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), min(beat * 1.9, bar_dur), vel=bass_vel)
        add_stereo(music_l, music_r, bl, br, bar_t)
        if bar_t + 2.6 * beat < finale_start:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.25, vel=bass_vel * 0.8)
            add_stereo(music_l, music_r, bl2, br2, bar_t + 2.5 * beat)

        perc_scale = 0.72 if is_soft_intro else (1.08 if is_trio_energy else 0.92)
        for kb in (0.0, 2.0):
            if bar_t + kb * beat < finale_start - 0.12:
                kl, kr = synth_kick(vel=0.195 * perc_scale)
                add_stereo(music_l, music_r, kl, kr, bar_t + kb * beat)
        if not is_soft_intro:
            for rb in (1.0, 3.0):
                if bar_t + rb * beat < finale_start - 0.12:
                    rl, rr = synth_rim(rng, vel=0.052 * perc_scale)
                    add_stereo(music_l, music_r, rl, rr, bar_t + rb * beat)
        for eighth in range(8):
            if bar_t + eighth * 0.5 * beat < finale_start - 0.10:
                vel = (0.028 if eighth % 2 == 0 else 0.016) * perc_scale
                sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                add_stereo(music_l, music_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        if 2 <= b <= 24:
            mel_vel = 0.068 if is_trio_energy else 0.054
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                if t_note < finale_start - 0.2:
                    pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=mel_vel, pan=0.18)
                    add_stereo(music_l, music_r, pl_l, pl_r, t_note)
                    add_stereo(music_l, music_r, pl_r * 0.28, pl_l * 0.28, t_note + 0.5 * beat)

    # Act 3 Finale Resolution (55.33s -> 59.96s): Rolled Tonic Cmaj9 Sustained Studio Cadence
    fin_dur = max(1.5, duration - finale_start - 0.04)
    fin_pad_notes = [midi_to_hz(m) for m in (60, 64, 67, 71, 74)]
    fpad_l, fpad_r = synth_warm_pad(fin_pad_notes, fin_dur, vel=0.095, release_s=0.60)
    add_stereo(music_l, music_r, fpad_l, fpad_r, finale_start)

    fbass_l, fbass_r = synth_bass_note(midi_to_hz(36), fin_dur * 0.98, vel=0.23, decay_rate=0.44)
    add_stereo(music_l, music_r, fbass_l, fbass_r, finale_start)

    fin_rhodes = [60, 64, 67, 71, 74, 79]
    for idx, m in enumerate(fin_rhodes):
        pan = -0.45 + 0.18 * idx
        rl, rr = synth_rhodes_note(midi_to_hz(m), fin_dur - idx * 0.03, vel=0.104, pan=pan, decay_rate=0.38)
        add_stereo(music_l, music_r, rl, rr, finale_start + idx * 0.034)

    for idx, m in enumerate((83, 86)):
        bl_s, br_s = synth_pluck(midi_to_hz(m), 1.4, vel=0.048, pan=-0.2 + 0.4 * idx)
        add_stereo(music_l, music_r, bl_s, br_s, finale_start + 0.24 + idx * 0.09)

    music_l = fft_filter(music_l, high_cut=4600.0)
    music_r = fft_filter(music_r, high_cut=4600.0)

    vo_l = np.zeros(n_samples, dtype=np.float64)
    vo_r = np.zeros(n_samples, dtype=np.float64)
    vo_dry = np.zeros(n_samples, dtype=np.float64)
    smooth_speech = np.zeros(n_samples, dtype=np.float64)
    cues_meta: list[dict] = []
    if not no_vo:
        vo_cues = DEFAULT_VO_CUES
        vo_l, vo_r, vo_dry, smooth_speech, cues_meta = render_vo_track(
            vo_cues, duration, voice, rate, work_parent=out_wav_path.parent
        )
        music_l, music_r = apply_multiband_vocal_pocket_ducking(music_l, music_r, smooth_speech)

    # 1. YouTube Cold-Open Intro Slam (t = 0.04s) + 120 Nm 3D Torque-Wrench Click (t = 2.08s)
    isl, isr = synth_intro_slam(rng, vel=0.130)
    add_stereo(sfx_l, sfx_r, isl, isr, 0.04)
    tcl, tcr = synth_torque_click(rng, vel=0.145)
    add_stereo(sfx_l, sfx_r, tcl, tcr, 2.08)

    # 2. YouTube 14-deg Diagonal Speed-Slash Phase Stingers (major cuts: 4.00s, 13.65s, 24.50s, 36.95s, 55.25s)
    for t_slash, is_emr in [(4.00, False), (13.65, False), (24.50, True), (36.95, True), (55.25, False)]:
        psl, psr = synth_phase_stinger(rng, vel=0.084, emerald=is_emr)
        add_stereo(sfx_l, sfx_r, psl, psr, max(0.0, t_slash - 0.18))

    # 3. Internal Dolly / Whip-Pan Stereo Doppler Whooshes (18.30s, 30.35s, 42.65s, 49.35s)
    for t_whip in (18.30, 30.35, 42.65, 49.35):
        wl, wr = synth_whoosh(rng, vel=0.060)
        add_stereo(sfx_l, sfx_r, wl, wr, max(0.0, t_whip - 0.15))

    # 4. Live UI & Workshop Foley SFX from capture manifest
    if manifest and manifest.get("events"):
        for ev in manifest["events"]:
            t_ev = float(ev["time"])
            kind = ev["type"]
            if kind == "click":
                sl, sr_ = synth_ui_click(vel=0.095)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "type":
                sl, sr_ = synth_key_tick(rng, vel=0.062)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "jack":
                sl, sr_ = synth_hydraulic_jack(rng, vel=0.135)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "air_hiss":
                sl, sr_ = synth_air_hiss(rng, vel=0.088)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "obd_beep":
                sl, sr_ = synth_obd_beep(vel=0.100)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "shimmer":
                sl, sr_ = synth_shimmer(vel=0.095)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "engine":
                sl, sr_ = synth_engine_start(rng, vel=0.115)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "error":
                sl, sr_ = synth_ui_error(vel=0.19)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "success":
                sl, sr_ = synth_ui_success(vel=0.13)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "fanfare":
                sl, sr_ = synth_fanfare(vel=0.11)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
            elif kind == "whoosh":
                sl, sr_ = synth_whoosh(rng, vel=0.060)
                add_stereo(sfx_l, sfx_r, sl, sr_, t_ev)
        print(f"[audio/sfx] Placed {len(manifest['events'])} exact event-synced UI & foley SFX + 11 YouTube/3D stingers")

    # Speech-aware high-band foley ducking + SFX-only soft-knee transient taming
    sfx_l, sfx_r = apply_speech_aware_foley_ducking(sfx_l, sfx_r, smooth_speech)
    sfx_l = soft_knee_tame_sfx(sfx_l, knee=0.125, ceiling=0.195)
    sfx_r = soft_knee_tame_sfx(sfx_r, knee=0.125, ceiling=0.195)

    t_all = np.arange(n_samples, dtype=np.float64) / SR
    music_env = np.minimum(1.0, t_all / 0.22)
    music_l *= music_env
    music_r *= music_env

    # Natural pedagogical dynamic contour across 4 chapters so EBU R128 LRA sits in 4.0-5.8 LU
    vo_dyn = np.ones(n_samples, dtype=np.float64)
    cue_dyn_map = {
        "s01_open": 1.15,
        "s02_menu": 0.94, "s03_case": 0.80,
        "s04_lift": 0.86, "s05_err": 1.08,
        "s06_ex3": 0.78, "s07_broad": 0.96,
        "s08_exam": 0.84, "s09_cert": 1.10, "s10_canvas": 0.76,
        "s11_outro": 1.16,
    }
    for cm in cues_meta:
        i0 = max(0, int(round(cm["startSec"] * SR)))
        i1 = min(n_samples, int(round(cm["endSec"] * SR)))
        cg = cue_dyn_map.get(cm["id"], 0.95)
        vo_dyn[i0:i1] = cg
        rf = min(int(0.035 * SR), (i1 - i0) // 4)
        if rf > 4:
            vo_dyn[i0 : i0 + rf] = np.linspace(1.0, cg, rf)
            vo_dyn[i1 - rf : i1] = np.linspace(cg, 1.0, rf)

    mus_dyn = 0.56 + 0.14 * np.cos(2.0 * math.pi * t_all / 22.0)

    # Pure linear bus sum (ZERO whole-bus tanh/soft-clipping on voice!)
    mix_l = vo_l * vo_dyn + music_l * mus_dyn + sfx_l * 0.80
    mix_r = vo_r * vo_dyn + music_r * mus_dyn + sfx_r * 0.80

    # Attack fade-in (0.12s) + 15ms end-of-buffer anti-click guard ONLY (FFmpeg afade=t=out:st=59.65:d=0.35 handles tail!)
    master_tail = np.minimum(1.0, t_all / 0.12) * np.minimum(1.0, np.maximum(0.0, (duration - t_all) / 0.015))
    mix_l *= master_tail
    mix_r *= master_tail

    # Gentle outlier peak trim ONLY above 99.90th percentile for guaranteed 100% linear Pass-2 loudnorm
    abs_mix = np.maximum(np.abs(mix_l), np.abs(mix_r))
    p999 = max(float(np.percentile(abs_mix, 99.90)), 1e-4)
    rare_knee = p999 * 0.94
    rare_ceil = p999 * 1.04
    for arr in (mix_l, mix_r):
        ax = np.abs(arr)
        over = np.maximum(0.0, ax - rare_knee)
        sp = max(1e-5, rare_ceil - rare_knee)
        arr[:] = np.sign(arr) * np.where(ax > rare_knee, rare_knee + sp * np.tanh(over / sp), ax)

    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    target_peak = 10.0 ** (-4.0 / 20.0)
    mix_l = mix_l / peak * target_peak
    mix_r = mix_r / peak * target_peak

    interleaved = np.empty(n_samples * 2, dtype=np.int16)
    interleaved[0::2] = np.clip(mix_l * 32767.0, -32768, 32767).astype(np.int16)
    interleaved[1::2] = np.clip(mix_r * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(str(out_wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    total_frames = int(round(duration * FPS))
    wave_bars = compute_wave_bars_60fps(vo_dry, total_frames, cues_meta)
    if timeline_out:
        scenes_out = [dict(s) for s in SCENES_SPEC]
        if manifest and manifest.get("clips"):
            fc_by_sc = {int(c["scene"]): int(c.get("frameCount", 0)) for c in manifest["clips"]}
            for s in scenes_out:
                if s["scene"] in fc_by_sc:
                    s["frameCount"] = fc_by_sc[s["scene"]]
        tl_obj = {
            "version": "9.0",
            "fps": FPS,
            "totalFrames": total_frames,
            "totalDurationSec": round(duration, 3),
            "phases": PHASES_SPEC,
            "scenes": scenes_out,
            "cues": cues_meta,
            "waveBars60fps": wave_bars,
            "waveEnv": wave_bars,
        }
        Path(timeline_out).write_text(json.dumps(tl_obj, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"[audio] Exported 60fps timeline -> {timeline_out} ({total_frames} frames, {len(cues_meta)} cues)")

    print(f"[audio] Mastered {out_wav_path} ({duration:.2f}s, {SR}Hz stereo, voice={'off' if no_vo else voice})")


def main() -> None:
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
    ap = argparse.ArgumentParser(description="Generate BTVMW 60s Studio Audio Master & Timeline v9.0")
    ap.add_argument("--out", required=True, help="Output WAV file path")
    ap.add_argument("--manifest", default=None, help="Path to capture manifest.json")
    ap.add_argument("--timeline-out", default=None, help="Path to output audio_timeline.json")
    ap.add_argument("--duration", type=float, default=60.0, help="Duration in seconds")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="Multilingual/Dutch TTS voice")
    ap.add_argument("--rate", default=DEFAULT_RATE, help="Default speech rate")
    ap.add_argument("--no-vo", action="store_true", help="Disable voice-over")
    args = ap.parse_args()
    generate_audio(args.out, args.duration, args.manifest, args.timeline_out, args.voice, args.rate, args.no_vo)


if __name__ == "__main__":
    main()
