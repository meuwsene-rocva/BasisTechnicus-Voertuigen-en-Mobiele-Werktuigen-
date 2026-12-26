#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" Audio-First Studio Master Generator (v2.0)

Major v2.0 Vocal & Acoustic Upgrades ("Stemgebruik & Dynamiek"):
  1. Natural, idiomatic MBO-docent Nederlands: 100% grammatically complete conversational sentences
     (zero robotic telegram-Dutch fragments, zero "deel aa / deel beej", zero English homographs).
  2. Dual-Clause Expressive Teaching Synthesis (`two_part` & `question` cues):
     - Synthesizes the active *HANDELING* clause at an energetic teacher pace/register (+5%..+6%, +2Hz)
       and the *WAAROM* insight clause at a warm, grounded register (+2%..+3%, -1Hz..+0Hz),
       separated by an organic 220–280 ms rhetorical thinking pause where workshop foley shines.
  3. Rich Human Prosody Shaping (Phase-Aligned WSOLA):
     - Subtle -28 dB studio intake breaths (~140 ms formant-shaped airflow) at major transitions
     - +3.0 st rising Dutch question-intonation lifts (s2_c3, s5_c2, s6_c1)
     - WordBoundary-locked +1.85 st focus prominence accents on technical keywords
     - [+1.75, +2.15, +2.65] st rising enumeration stair-step arcs (s2_c1, s7_c2)
     - Natural declarative sentence-final declination (-1.15..-1.45 st) & closing tail ritardando (s8_c2)
  4. Open, Uncompressed Vocal Micro-Dynamics:
     - Removed the v1.0 `0.85 * tanh` crest squasher; gentle RMS balancing + per-cue expressive gain
       preserves natural consonant transients and human loudness range (LRA ~3.8–5.2 LU).
  5. Expanded 9-Effect Sample-Synced Workshop Foley Suite + 112 BPM Multiband Vocal-Pocket Music Bed:
     - `tire_air_hiss`, `soapy_bubbles`, `reamer_rasp`, `plug_loop_plop`, `knife_trim_slice`,
       `air_compressor`, `low_rpm_drill_buff`, `vacuum_clean`, `stitcher_roller`, `balancer_spin_lock`.
"""

import argparse
import asyncio
import json
import math
import os
import re
import subprocess
import tempfile
import unicodedata
import wave
from pathlib import Path

import edge_tts
import edge_tts.communicate as edge_comm
import numpy as np

SR = 44100
FPS = 60
DEFAULT_VOICE = "en-US-AvaMultilingualNeural"

CHAPTER_ORDER = [
    "0A", "0B",
    "A1", "A2", "A3", "A4", "A5", "A6",
    "B1", "B2", "B3", "B4", "B5", "B6",
]

SCENE_DEFS = [
    {
        "scene": 1,
        "id": "sc1_intro",
        "title": "Praktijkinstructie · Band proppen & combi-reparatie",
        "partBadge": "INTRO · OEFENING 3",
        "mood": "hero",
    },
    {
        "scene": 2,
        "id": "sc2_safety_zones",
        "title": "Vooraf · Veilig werken langs een 80 km/h-weg & Bandzones keuren",
        "partBadge": "VOORAF · STAP 0A–0B",
        "mood": "orange",
    },
    {
        "scene": 3,
        "id": "sc3_deel_a_plug",
        "title": "Deel A · Lek vinden, ruimen & veter op 2/3 tot borg-lus trekken",
        "partBadge": "DEEL A · STAP A1–A4",
        "mood": "orange",
    },
    {
        "scene": 4,
        "id": "sc4_deel_a_finish",
        "title": "Deel A · Afwerken op 3–4 mm, 2,3 bar & waarom dit tijdelijk blijft",
        "partBadge": "DEEL A · STAP A5–A6",
        "mood": "warn",
    },
    {
        "scene": 5,
        "id": "sc5_deel_b_inspect",
        "title": "Deel B · Krijtstreep bij ventiel, 0,0 bar drukloos & inner liner keuren",
        "partBadge": "DEEL B · STAP B1–B2",
        "mood": "green",
    },
    {
        "scene": 6,
        "id": "sc6_deel_b_prep",
        "title": "Deel B · 6 mm boren, ruwen op lage toeren, reinigen & MAT drogen",
        "partBadge": "DEEL B · STAP B3–B5a",
        "mood": "green",
    },
    {
        "scene": 7,
        "id": "sc7_deel_b_combi",
        "title": "Deel B · Combi-prop trekken, midden → buiten aanrollen & balanceren",
        "partBadge": "DEEL B · STAP B5b–B6",
        "mood": "green",
    },
    {
        "scene": 8,
        "id": "sc8_summary",
        "title": "Samenvatting · Noodprop vs. Combi-prop & Start Oefening 3",
        "partBadge": "SAMENVATTING · OEFENING 3",
        "mood": "summary",
    },
]

VO_CUES = [
    # ==================== SCENE 1: INTRO & PRAKTIJKCASUS ====================
    {
        "id": "s1_c1",
        "scene": 1,
        "stepId": "INTRO",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.05,
        "text": "Welkom bij MBO College Westpoort! Zo repareer je stap voor stap een lekke band.",
        "displayChunks": [
            "Welkom bij MBO College Westpoort!",
            "Zo repareer je stap voor stap een lekke band.",
        ],
        "part1": "Welkom bij MBO Colleezje Westpoort!",
        "part1_rate": "+4%",
        "part1_pitch": "+2Hz",
        "pause_ms": 230,
        "part2": "Zo repareer je stap voor stap een lekke band.",
        "part2_rate": "+10%",
        "part2_pitch": "+1Hz",
        "accentWords": ["stap voor stap"],
    },
    {
        "id": "s1_c2",
        "scene": 1,
        "stepId": "INTRO",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.03,
        "text": "Een schroef in het loopvlak op 1,4 bar: eerst een noodprop onderweg, daarna een blijvende combi-prop in de werkplaats.",
        "displayChunks": [
            "Een schroef in het loopvlak op 1,4 bar:",
            "eerst een noodprop onderweg,",
            "daarna een blijvende combi-prop in de werkplaats.",
        ],
        "part1": "Een schroef in het loopvlak op één komma vier bar:",
        "part1_rate": "+11%",
        "part1_pitch": "+1Hz",
        "pause_ms": 230,
        "part2": "eerst een noodprop onderweg, daarna een blijvende kombieprop in de werkplaats.",
        "part2_rate": "+9%",
        "part2_pitch": "+0Hz",
        "part2ChunkTriggers": [("daarna", 1)],
        "accentWords": ["een komma vier", "noodprop", "blijvende kombieprop"],
    },

    # ==================== SCENE 2: VEILIGHEID (0A) & BANDZONES (0B) ====================
    {
        "id": "s2_c1",
        "scene": 2,
        "stepId": "0A",
        "prosodyType": "list",
        "rate": "+12%",
        "pitch": "+2Hz",
        "breathBefore": True,
        "gain": 1.03,
        "text": "Op een 80 km/h-weg zet je alarmlichten aan, trek je je veiligheidsvest ín de auto aan en zet je de driehoek op 30 tot 50 meter.",
        "displayChunks": [
            "Op een 80 km/h-weg zet je alarmlichten aan,",
            "trek je je veiligheidsvest ín de auto aan",
            "en zet je de driehoek op 30 tot 50 meter.",
        ],
        "chunkTriggers": [("trek", 1), ("driehoek", 1)],
        "spoken": "Op een tachtig-kilometerweg zet je alarmlichten aan, trek je je veiligheidsvest in de auto aan, en zet je de driehoek op dertig tot vijftig meter.",
        "accentWords": ["dertig tot vijftig"],
    },
    {
        "id": "s2_c2",
        "scene": 2,
        "stepId": "0A",
        "prosodyType": "declarative",
        "rate": "+9%",
        "pitch": "-1Hz",
        "breathBefore": False,
        "gain": 1.04,
        "text": "Met 22 meter per seconde heeft verkeer dichterbij géén seconde reactietijd.",
        "displayChunks": [
            "Met 22 meter per seconde heeft verkeer dichterbij",
            "géén seconde reactietijd.",
        ],
        "chunkTriggers": [("geen", 1)],
        "spoken": "Met tweeëntwintig meter per seconde heeft verkeer dichterbij geen seconde reactietijd.",
        "accentWords": ["geen seconde"],
    },
    {
        "id": "s2_c3",
        "scene": 2,
        "stepId": "0B",
        "prosodyType": "question",
        "breathBefore": True,
        "gain": 1.05,
        "text": "Mag je overal proppen? Nee: alleen het loopvlak tot 6 mm, want schouder en zijwang veren een prop zo weer los.",
        "displayChunks": [
            "Mag je overal proppen?",
            "Nee: alleen het loopvlak tot 6 mm,",
            "want schouder en zijwang veren een prop zo weer los.",
        ],
        "question_part": "Mag je overal proppen?",
        "question_rate": "+8%",
        "question_pitch": "+2Hz",
        "question_lift_semi": 3.1,
        "pause_ms": 270,
        "answer_part": "Nee: alleen het loopvlak tot zes millimeter, want schouder en zijwang veren een prop zo weer los.",
        "answer_rate": "+10%",
        "answer_pitch": "+0Hz",
        "answerChunkTriggers": [("want", 1)],
        "accentWords": ["alleen het loopvlak", "zo weer los"],
    },

    # ==================== SCENE 3: DEEL A (A1–A4) ====================
    {
        "id": "s3_c1",
        "scene": 3,
        "stepId": "A1",
        "prosodyType": "declarative",
        "rate": "+12%",
        "pitch": "+2Hz",
        "breathBefore": True,
        "gain": 1.02,
        "text": "Spuit onderweg zeepsop op het lek, trek de schroef met de tang recht eruit en werk vlot door.",
        "displayChunks": [
            "Spuit onderweg zeepsop op het lek,",
            "trek de schroef met de tang recht eruit en werk vlot door.",
        ],
        "chunkTriggers": [("trek", 1)],
        "spoken": "Spuit onderweg zeepsop op het lek, trek de schroef met de tang recht eruit, en werk vlot door.",
        "accentWords": ["zeepsop", "recht eruit"],
    },
    {
        "id": "s3_c2",
        "scene": 3,
        "stepId": "A2",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.02,
        "text": "Rasp het kanaal met de ruimer recht in en uit. Zo verdwijnen staalbramen en hecht de veter goed.",
        "displayChunks": [
            "Rasp het kanaal met de ruimer recht in en uit.",
            "Zo verdwijnen staalbramen en hecht de veter goed.",
        ],
        "part1": "Rasp het kanaal met de ruimer recht in en uit.",
        "part1_rate": "+12%",
        "part1_pitch": "+2Hz",
        "pause_ms": 270,
        "part2": "Zo verdwijnen staalbramen, en hecht de veter goed.",
        "part2_rate": "+9%",
        "part2_pitch": "+0Hz",
        "accentWords": ["recht in en uit", "staalbramen"],
    },
    {
        "id": "s3_c3",
        "scene": 3,
        "stepId": "A3",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.03,
        "text": "Duw de veter half door het oog tot twéé derde diepte. Ondieper schiet hij los; dieper valt hij erin.",
        "displayChunks": [
            "Duw de veter half door het oog tot twéé derde diepte.",
            "Ondieper schiet hij los; dieper valt hij erin.",
        ],
        "part1": "Duw de veter half door het oog tot twee derde diepte.",
        "part1_rate": "+12%",
        "part1_pitch": "+2Hz",
        "pause_ms": 230,
        "part2": "Ondieper schiet hij los, en dieper valt hij erin.",
        "part2_rate": "+9%",
        "part2_pitch": "-1Hz",
        "accentWords": ["twee derde", "schiet hij los"],
    },
    {
        "id": "s3_c4",
        "scene": 3,
        "stepId": "A4",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.04,
        "text": "Trek de naald snel en recht terug, zónder te draaien. Binnenin vormt zich direct een stevige borg-lus.",
        "displayChunks": [
            "Trek de naald snel en recht terug, zónder te draaien.",
            "Binnenin vormt zich direct een stevige borg-lus.",
        ],
        "part1": "Trek de naald snel en recht terug, zonder te draaien.",
        "part1_rate": "+12%",
        "part1_pitch": "+2Hz",
        "pause_ms": 250,
        "part2": "Binnenin vormt zich direct een stevige borglus.",
        "part2_rate": "+9%",
        "part2_pitch": "+0Hz",
        "accentWords": ["zonder te draaien", "stevige borglus"],
    },

    # ==================== SCENE 4: DEEL A AFWERKEN & WAAROM TIJDELIJK (A5–A6) ====================
    {
        "id": "s4_c1",
        "scene": 4,
        "stepId": "A5",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.02,
        "text": "Snijd af op drie tot vier millimeter boven het loopvlak. Te vlak snijden laat de prop loswerken.",
        "displayChunks": [
            "Snijd af op drie tot vier millimeter boven het loopvlak.",
            "Te vlak snijden laat de prop loswerken.",
        ],
        "part1": "Snijd af op drie tot vier millimeter boven het loopvlak.",
        "part1_rate": "+12%",
        "part1_pitch": "+1Hz",
        "pause_ms": 220,
        "part2": "Te vlak snijden laat de prop loswerken.",
        "part2_rate": "+9%",
        "part2_pitch": "-1Hz",
        "accentWords": ["drie tot vier millimeter", "loswerken"],
    },
    {
        "id": "s4_c2",
        "scene": 4,
        "stepId": "A6",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.05,
        "text": "Pomp tot 2,3 bar en controleer met zeepsop. Dit blijft tijdelijk: vocht geeft roest in het staal en binnenschade zie je niet.",
        "displayChunks": [
            "Pomp tot 2,3 bar en controleer met zeepsop.",
            "Dit blijft tijdelijk: vocht geeft roest in het staal",
            "en binnenschade zie je niet.",
        ],
        "part1": "Pomp tot twee komma drie bar, en controleer met zeepsop.",
        "part1_rate": "+12%",
        "part1_pitch": "+2Hz",
        "pause_ms": 270,
        "part2": "Dit blijft tijdelijk: vocht geeft roest in het staal en binnenschade zie je niet.",
        "part2_rate": "+8%",
        "part2_pitch": "-1Hz",
        "part2ChunkTriggers": [("binnenschade", 1)],
        "accentWords": ["twee komma drie bar", "tijdelijk", "roest in het staal"],
    },

    # ==================== SCENE 5: DEEL B MARKEREN & INNER LINER KEUREN (B1–B2) ====================
    {
        "id": "s5_c1",
        "scene": 5,
        "stepId": "B1",
        "prosodyType": "declarative",
        "rate": "+12%",
        "pitch": "+2Hz",
        "breathBefore": True,
        "gain": 1.02,
        "text": "In de werkplaats zet je geel bandenkrijt bij het ventiel en draai je de ventielkern eruit tot 0 bar.",
        "displayChunks": [
            "In de werkplaats zet je geel bandenkrijt bij het ventiel",
            "en draai je de ventielkern eruit tot 0 bar.",
        ],
        "chunkTriggers": [("ventielkern", 1)],
        "spoken": "In de werkplaats zet je geel bandenkrijt bij het ventiel, en draai je de ventielkern eruit tot nul bar.",
        "accentWords": ["geel bandenkrijt", "nul bar"],
    },
    {
        "id": "s5_c2",
        "scene": 5,
        "stepId": "B2",
        "prosodyType": "question",
        "breathBefore": False,
        "gain": 1.06,
        "text": "Controleer de inner liner: zie je rubberkruimels of een donkere schuurring? Keur de band meteen af!",
        "displayChunks": [
            "Controleer de inner liner: zie je rubberkruimels of een donkere schuurring?",
            "Keur de band meteen af!",
        ],
        "question_part": "Controleer de innerlainer: zie je rubberkruimels of een donkere schuurring?",
        "question_rate": "+10%",
        "question_pitch": "+2Hz",
        "question_lift_semi": 3.0,
        "pause_ms": 250,
        "answer_part": "Keur de band meteen af!",
        "answer_rate": "+6%",
        "answer_pitch": "-1Hz",
        "answerChunkTriggers": [],
        "accentWords": ["donkere schuurring", "meteen af"],
    },

    # ==================== SCENE 6: DEEL B VOORBEREIDEN & MAT DROGEN (B3–B5a) ====================
    {
        "id": "s6_c1",
        "scene": 6,
        "stepId": "B3",
        "prosodyType": "question",
        "breathBefore": True,
        "gain": 1.03,
        "text": "Is hij gaaf? Boor uit met 6 mm en ruw op lage toeren tegen verbrand rubber.",
        "displayChunks": [
            "Is hij gaaf? Boor uit met 6 mm",
            "en ruw op lage toeren tegen verbrand rubber.",
        ],
        "question_part": "Is hij gaaf?",
        "question_rate": "+9%",
        "question_pitch": "+2Hz",
        "question_lift_semi": 2.7,
        "pause_ms": 210,
        "answer_part": "Boor uit met zes millimeter en ruw op lage toeren, tegen verbrand rubber.",
        "answer_rate": "+11%",
        "answer_pitch": "+0Hz",
        "answerChunkTriggers": [("ruw", 1)],
        "accentWords": ["lage toeren", "verbrand rubber"],
    },
    {
        "id": "s6_c2",
        "scene": 6,
        "stepId": "B4",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.03,
        "text": "Zuig het stof weg en ontvet met voorreiniger. Gebruik nooit perslucht of WD-40 door olie en vocht.",
        "displayChunks": [
            "Zuig het stof weg en ontvet met voorreiniger.",
            "Gebruik nooit perslucht of WD-40 door olie en vocht.",
        ],
        "part1": "Zuig het stof weg en ontvet met voorreiniger.",
        "part1_rate": "+12%",
        "part1_pitch": "+2Hz",
        "pause_ms": 230,
        "part2": "Gebruik nooit perslucht of wee-dee-veertig, door olie en vocht.",
        "part2_rate": "+9%",
        "part2_pitch": "-1Hz",
        "accentWords": ["voorreiniger", "nooit perslucht"],
    },
    {
        "id": "s6_c3",
        "scene": 6,
        "stepId": "B5",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.05,
        "text": "Smeer de lijm dun in en wacht tot hij helemaal mát is. Natte lijm sluit gasbellen op onder de patch.",
        "displayChunks": [
            "Smeer de lijm dun in en wacht tot hij helemaal mát is.",
            "Natte lijm sluit gasbellen op onder de patch.",
        ],
        "part1": "Smeer de lijm dun in, en wacht tot hij helemaal mat is.",
        "part1_rate": "+11%",
        "part1_pitch": "+2Hz",
        "pause_ms": 250,
        "part2": "Natte lijm sluit gasbellen op onder de petsj.",
        "part2_rate": "+9%",
        "part2_pitch": "+0Hz",
        "accentWords": ["helemaal mat", "gasbellen"],
    },

    # ==================== SCENE 7: DEEL B COMBI-PROP & AFMONTEREN (B5b–B6) ====================
    {
        "id": "s7_c1",
        "scene": 7,
        "stepId": "B5",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.03,
        "text": "Trek de combi-prop van binnenuit door en rol vanuit het midden naar buiten, zodat alle lucht verdwijnt.",
        "displayChunks": [
            "Trek de combi-prop van binnenuit door en rol vanuit het midden naar buiten,",
            "zodat alle lucht verdwijnt.",
        ],
        "part1": "Trek de kombieprop van binnenuit door, en rol vanuit het midden naar buiten,",
        "part1_rate": "+12%",
        "part1_pitch": "+2Hz",
        "pause_ms": 200,
        "part2": "zodat alle lucht verdwijnt.",
        "part2_rate": "+9%",
        "part2_pitch": "+0Hz",
        "accentWords": ["midden naar buiten", "alle lucht"],
    },
    {
        "id": "s7_c2",
        "scene": 7,
        "stepId": "B6",
        "prosodyType": "list",
        "rate": "+12%",
        "pitch": "+1Hz",
        "breathBefore": False,
        "gain": 1.03,
        "text": "Snijd de steel vlak af, plaats een nieuw ventiel, monteer op het krijt, pomp 2,3 bar en balanceer op 0 gram.",
        "displayChunks": [
            "Snijd de steel vlak af, plaats een nieuw ventiel, monteer op het krijt,",
            "pomp 2,3 bar en balanceer op 0 gram.",
        ],
        "chunkTriggers": [("pomp", 1)],
        "spoken": "Snijd de steel vlak af, plaats een nieuw ventiel, monteer op het krijt, pomp twee komma drie bar en balanceer op nul gram.",
        "accentWords": ["nieuw ventiel", "nul gram"],
    },

    # ==================== SCENE 8: SAMENVATTING & BRUG NAAR OEFENING 3 ====================
    {
        "id": "s8_c1",
        "scene": 8,
        "stepId": "SUMMARY",
        "prosodyType": "declarative",
        "rate": "+8%",
        "pitch": "+1Hz",
        "breathBefore": True,
        "gain": 1.05,
        "text": "Kortom: een noodprop helpt tijdelijk onderweg, en een combi-prop herstelt blijvend van binnenuit.",
        "displayChunks": [
            "Kortom: een noodprop helpt tijdelijk onderweg,",
            "en een combi-prop herstelt blijvend van binnenuit.",
        ],
        "chunkTriggers": [("kombieprop", 1)],
        "spoken": "Kortom: een noodprop helpt tijdelijk onderweg, en een kombieprop herstelt blijvend van binnenuit.",
        "accentWords": ["tijdelijk onderweg", "blijvend van binnenuit"],
    },
    {
        "id": "s8_c2",
        "scene": 8,
        "stepId": "SUMMARY",
        "prosodyType": "ritardando",
        "rate": "+3%",
        "pitch": "+0Hz",
        "breathBefore": False,
        "gain": 1.08,
        "text": "Nu weet jij wát je doet én waarom — start Oefening 3 in de Oefenwerkplaats en oefen het zelf!",
        "displayChunks": [
            "Nu weet jij wát je doet én waarom —",
            "start Oefening 3 in de Oefenwerkplaats en oefen het zelf!",
        ],
        "chunkTriggers": [("start", 1)],
        "spoken": "Nu weet jij wát je doet én waarom: start Oefening drie in de oefenwerkplaats, en oefen het zelf!",
        "accentWords": ["waarom", "Oefening drie"],
    },
]


# -------------------- Stateless Native Dutch SSML Patch --------------------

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


# -------------------- Text Normalization & WordBoundary Helpers --------------------

def _norm_tok(s: str) -> str:
    nfkd = unicodedata.normalize("NFKD", s.lower())
    no_acc = "".join(ch for ch in nfkd if not unicodedata.combining(ch))
    return re.sub(r"[^a-z0-9]+", "", no_acc)


def _split_norm_tokens(phrase: str) -> list[str]:
    raw_parts = re.split(r"[\s\-]+", phrase.strip())
    return [t for t in (_norm_tok(p) for p in raw_parts) if t]


def find_phrase_window(words: list[dict], phrase: str, trim_lead_sec: float, seg_dur: float) -> tuple[float, float] | None:
    """Finds (center_pct, width_sec) of `phrase` inside WordBoundary `words`."""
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
    """Finds the onset time (seconds relative to trimmed segment start) of the Nth occurrence (1-indexed)."""
    tgt = _norm_tok(target_word)
    seen = 0
    for w in words:
        sub_toks = _split_norm_tokens(w["text"])
        if tgt in sub_toks:
            seen += 1
            if seen == occurrence:
                return max(0.04, w["offsetSec"] - trim_lead_sec)
    return None


# -------------------- DSP & WSOLA Prosody Primitives --------------------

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
    n = len(x)
    win = max(1, int(0.008 * sr))
    if n < win:
        return x.copy()
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    spec = np.fft.rfft(x)
    sib_mask = np.exp(-0.5 * ((freqs - 7000.0) / 1600.0) ** 2)
    sib = np.fft.irfft(spec * sib_mask, n=n)
    env = np.sqrt(np.convolve(sib ** 2, np.ones(win) / win, mode="same") + 1e-12)
    thresh = 0.034
    red = np.where(env > thresh, (thresh / np.maximum(env, 1e-6)) ** 0.55, 1.0)
    return x - sib * (1.0 - red)


def _wsola_pitch_curve(segment: np.ndarray, semi_curve: np.ndarray, sr: int = SR) -> np.ndarray:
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
                shifts = np.arange(-max_shift, max_shift + 1, 4, dtype=np.int64)
                idx_s = np.clip(
                    (pos + shifts[:, None]) + np.arange(ov, dtype=np.float64)[None, :] * r,
                    0,
                    len(padded) - 2,
                )
                ii = idx_s.astype(np.int64)
                fr = idx_s - ii
                g_try = padded[ii] * (1.0 - fr) + padded[ii + 1] * fr
                best_s = int(shifts[int(np.argmax(g_try @ ref))])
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
    n = len(x)
    n_tail = min(int(tail_sec * sr), int(n * 0.48))
    if n_tail < 400:
        return x
    head = x[:-n_tail]
    tail = x[-n_tail:]
    u = np.linspace(0.0, 1.0, n_tail)
    semi_curve = max_semitones * (np.sin(0.5 * math.pi * np.minimum(1.0, u / 0.84)) ** 1.65)
    y_out = _wsola_pitch_curve(tail, semi_curve, sr=sr)
    xf = min(int(0.022 * sr), len(head), len(y_out))
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out = y_out.copy()
        y_out[:xf] = tail[:xf] * (1.0 - a) + y_out[:xf] * a
    return np.concatenate([head, y_out])


def apply_focus_accent(
    x: np.ndarray,
    center_pct: float,
    width_sec: float = 0.34,
    peak_semitones: float = 1.85,
    sr: int = SR,
) -> np.ndarray:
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
    boosted = pitched * (1.0 + 0.075 * bell)
    out = x.copy()
    out[i0:i1] = boosted
    return out


def apply_tail_ritardando(x: np.ndarray, tail_sec: float = 1.20, stretch: float = 1.08, sr: int = SR) -> np.ndarray:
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
    n = len(x)
    n_tail = min(int(tail_sec * sr), int(n * 0.36))
    if n_tail < 500 or abs(drop_semitones) < 0.05:
        return x
    head = x[:-n_tail]
    tail = x[-n_tail:]
    u = np.linspace(0.0, 1.0, n_tail)
    semi_curve = drop_semitones * (np.sin(0.5 * math.pi * np.minimum(1.0, u / 0.88)) ** 1.55)
    y_out = _wsola_pitch_curve(tail, semi_curve, sr=sr)
    xf = min(int(0.022 * sr), len(head), len(y_out))
    if xf > 0:
        a = np.linspace(0.0, 1.0, xf)
        y_out = y_out.copy()
        y_out[:xf] = tail[:xf] * (1.0 - a) + y_out[:xf] * a
    return np.concatenate([head, y_out])


def apply_list_stairstep_arc(x: np.ndarray, sr: int = SR) -> tuple[np.ndarray, int]:
    """
    Shapes a 3-item Dutch enumeration contour (↗ +1.75 st -> ↗ +2.15 st -> ↗ +2.65 st)
    plus a 65 ms rhetorical suspension pause at valley 3.
    """
    n = len(x)
    if n < sr * 2:
        return x, n
    win = max(1, int(0.032 * sr))
    env = np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode="same") + 1e-12)

    windows = [(0.19, 0.35), (0.38, 0.56), (0.63, 0.83)]
    lifts = [1.75, 2.15, 2.65]
    valleys: list[int] = []
    semi_curve = np.zeros(n, dtype=np.float64)

    for (w0, w1), peak_st in zip(windows, lifts):
        i0 = int(w0 * n)
        i1 = int(w1 * n)
        v_idx = i0 + int(np.argmin(env[i0:i1]))
        valleys.append(v_idx)
        rise_len = int(0.28 * sr)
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
    v3 = valleys[2]
    extra_pause = int(0.065 * sr)
    xf = min(int(0.010 * sr), v3, len(shaped) - v3)
    head = shaped[:v3].copy()
    tail = shaped[v3:].copy()
    if xf > 0:
        head[-xf:] *= np.linspace(1.0, 0.0, xf)
        tail[:xf] *= np.linspace(0.0, 1.0, xf)
    out = np.concatenate([head, np.zeros(extra_pause, dtype=np.float64), tail])
    return out, v3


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
        (11.5, 0.044, 0.029),
        (20.5, 0.026, 0.042),
        (32.0, 0.020, 0.016),
        (46.0, 0.012, 0.018),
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


def synth_whoosh(rng: np.random.Generator, vel: float = 0.052) -> tuple[np.ndarray, np.ndarray]:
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


def synth_fanfare(vel: float = 0.110) -> tuple[np.ndarray, np.ndarray]:
    dur = 1.45
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    notes = [72, 76, 79, 83, 86]
    for i, m in enumerate(notes):
        sl, sr_ = synth_rhodes_note(midi_to_hz(m), 1.05, vel=vel * (0.85 + 0.05 * i), pan=-0.35 + 0.18 * i)
        add_stereo(out_l, out_r, sl, sr_, i * 0.072)
    return out_l, out_r


# -------------------- Expanded Workshop Foley Synthesizers --------------------

def synth_tire_air_hiss(rng: np.random.Generator, dur: float = 0.78, vel: float = 0.105, decay: float = 3.0) -> tuple[np.ndarray, np.ndarray]:
    """1. Sissende bandlucht (puncture pressure drop, screw pulled, valve core 0 bar)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    noise = fft_filter(rng.standard_normal(n), low_cut=1750.0, high_cut=7200.0, body_hz=3400.0, body_db=4.5)
    noise = noise / max(float(np.max(np.abs(noise))), 1e-6)
    env = np.minimum(1.0, t / 0.035) * np.exp(-t * decay)
    sig = noise * env * vel
    return sig * 1.04, sig * 0.96


def synth_soapy_bubbles(rng: np.random.Generator, dur: float = 0.68, vel: float = 0.100, with_bubbles: bool = True) -> tuple[np.ndarray, np.ndarray]:
    """2. Borrelend zeepsop (spray mist + upward-chirping soap bubbles; mist-only when leak-free)."""
    n = int(round(dur * SR))
    mist_n = min(n, int(round(0.13 * SR)))
    mist = np.zeros(n, dtype=np.float64)
    if mist_n > 10:
        tm = np.arange(mist_n, dtype=np.float64) / max(1, mist_n - 1)
        m_raw = fft_filter(rng.standard_normal(mist_n), low_cut=2400.0, high_cut=8500.0)
        m_raw = m_raw / max(float(np.max(np.abs(m_raw))), 1e-6)
        mist[:mist_n] = m_raw * (np.sin(math.pi * np.clip(tm, 0.0, 1.0)) ** 1.5) * 0.76

    out_l = mist.copy()
    out_r = mist.copy()
    if with_bubbles:
        for k in range(11):
            bt = 0.09 + 0.046 * k + float(rng.uniform(-0.011, 0.011))
            bi = int(round(bt * SR))
            bn = min(int(round(0.024 * SR)), n - bi)
            if bi >= 0 and bn > 16:
                tb = np.arange(bn, dtype=np.float64) / SR
                f0 = float(rng.uniform(1450.0, 2650.0))
                phase = 2.0 * math.pi * np.cumsum(f0 + 680.0 * (tb / 0.024)) / SR
                pop = np.sin(phase) * np.exp(-tb * 145.0) * 0.48
                pan = float(rng.uniform(-0.16, 0.16))
                out_l[bi : bi + bn] += pop * (1.0 - pan)
                out_r[bi : bi + bn] += pop * (1.0 + pan)
    return out_l * vel, out_r * vel


def synth_reamer_rasp(rng: np.random.Generator, dur: float = 0.92, vel: float = 0.115) -> tuple[np.ndarray, np.ndarray]:
    """3. Raspen van de ruimer (3 rhythmic push-pull steel-on-rubber rasp strokes)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    coarse = fft_filter(rng.standard_normal(n), low_cut=420.0, high_cut=3800.0, body_hz=1180.0, body_db=5.0)
    coarse = coarse / max(float(np.max(np.abs(coarse))), 1e-6)
    strokes = np.abs(np.sin(math.pi * 3.0 * t / dur)) ** 1.3
    teeth = 0.55 + 0.45 * (np.sin(2.0 * math.pi * 84.0 * t) ** 4)
    edge = np.minimum(1.0, t / 0.025) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.04))
    sig = coarse * strokes * teeth * edge * vel
    return sig * 1.03, sig * 0.97


def synth_plug_loop_plop(rng: np.random.Generator, dur: float = 0.18, vel: float = 0.165) -> tuple[np.ndarray, np.ndarray]:
    """4. Plop van de veter-lus (needle straight pull-out & internal mushroom borg-lus snap)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_thump = 132.0 + 215.0 * np.exp(-t * 58.0)
    thump = np.sin(2.0 * math.pi * np.cumsum(f_thump) / SR) * np.exp(-t * 26.0)
    pop = 0.45 * np.sin(2.0 * math.pi * (420.0 + 340.0 * np.minimum(1.0, t / 0.018)) * t) * np.exp(-t * 120.0)
    fric = fft_filter(rng.standard_normal(n), low_cut=260.0, high_cut=1800.0)
    fric = fric / max(float(np.max(np.abs(fric))), 1e-6) * np.exp(-t * 95.0) * 0.30
    sig = (thump + pop + fric) * np.minimum(1.0, t / 0.004) * vel
    return sig, sig


def synth_knife_trim_slice(rng: np.random.Generator, dur: float = 0.24, vel: float = 0.095) -> tuple[np.ndarray, np.ndarray]:
    """5. Stanleymes snede door taai butylrubber."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    shear = fft_filter(rng.standard_normal(n), low_cut=900.0, high_cut=4600.0, body_hz=2100.0, body_db=4.0)
    shear = shear / max(float(np.max(np.abs(shear))), 1e-6)
    env = np.sin(math.pi * t / dur) ** 1.6
    snap = np.sin(2.0 * math.pi * 320.0 * np.maximum(0.0, t - 0.14)) * np.exp(-np.maximum(0.0, t - 0.14) * 90.0) * (t > 0.14)
    sig = (shear * env * 0.72 + snap * 0.38) * vel
    return sig * 0.96, sig * 1.04


def synth_low_rpm_drill_buff(rng: np.random.Generator, dur: float = 0.94, vel: float = 0.105) -> tuple[np.ndarray, np.ndarray]:
    """6. Lage-toeren boor / ruwschijf (~1,800 RPM torque motor hum + rubber buffing texture)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_mot = 61.0 - 4.5 * np.sin(math.pi * t / dur)
    w = 2.0 * math.pi * np.cumsum(f_mot) / SR
    motor = (np.sin(w) + 0.45 * np.sin(2.0 * w) + 0.22 * np.sin(3.0 * w)) * 0.48
    rub = fft_filter(rng.standard_normal(n), low_cut=240.0, high_cut=1650.0)
    rub = rub / max(float(np.max(np.abs(rub))), 1e-6) * (0.72 + 0.28 * np.sin(2.0 * math.pi * 30.0 * t)) * 0.62
    env = np.minimum(1.0, t / 0.06) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.11))
    sig = (motor + rub) * env * vel
    return sig * 0.98, sig * 1.02


def synth_vacuum_clean(rng: np.random.Generator, dur: float = 0.70, vel: float = 0.088) -> tuple[np.ndarray, np.ndarray]:
    """7. Werkplaatsstofzuiger die los slijpstof wegzuigt."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    air = fft_filter(rng.standard_normal(n), low_cut=350.0, high_cut=2900.0, body_hz=820.0, body_db=3.5)
    air = air / max(float(np.max(np.abs(air))), 1e-6)
    turbine = 0.25 * np.sin(2.0 * math.pi * 235.0 * t)
    env = np.minimum(1.0, t / 0.07) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.09))
    sig = (air * 0.75 + turbine) * env * vel
    return sig * 1.02, sig * 0.98


def synth_stitcher_roller(rng: np.random.Generator, dur: float = 0.92, vel: float = 0.102) -> tuple[np.ndarray, np.ndarray]:
    """8. Drukroller (4 center-outward passes with rubber pressure rumble + toothed wheel micro-ticks)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    rumble = fft_filter(rng.standard_normal(n), low_cut=110.0, high_cut=480.0)
    rumble = rumble / max(float(np.max(np.abs(rumble))), 1e-6) * 0.55
    pass_env = np.abs(np.sin(math.pi * 4.0 * t / dur)) ** 1.15
    ticks = np.zeros(n, dtype=np.float64)
    tick_step = max(1, int(round(SR / 42.0)))
    for i0 in range(0, n, tick_step):
        tn = min(int(round(0.014 * SR)), n - i0)
        if tn > 8:
            dt = np.arange(tn, dtype=np.float64) / SR
            ticks[i0 : i0 + tn] += np.sin(2.0 * math.pi * 1450.0 * dt) * np.exp(-dt * 210.0) * 0.45
    sig = (rumble + ticks) * pass_env * vel
    pass_idx = np.floor(4.0 * t / dur)
    pass_prog = (4.0 * t / dur) - pass_idx
    pan = np.where(pass_idx % 2 == 0, 0.26 * pass_prog, -0.26 * pass_prog)
    return sig * (1.0 - pan), sig * (1.0 + pan)


def synth_air_compressor(rng: np.random.Generator, dur: float = 0.86, vel: float = 0.104) -> tuple[np.ndarray, np.ndarray]:
    """9. Compressor (28 Hz piston pump + hose fill hiss + brass chuck release tick)."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    pulse = (0.5 + 0.5 * np.sin(2.0 * math.pi * 28.0 * t)) ** 3
    piston = pulse * (np.sin(2.0 * math.pi * 88.0 * t) + 0.4 * np.sin(2.0 * math.pi * 176.0 * t)) * 0.52
    hose = fft_filter(rng.standard_normal(n), low_cut=1200.0, high_cut=5400.0)
    hose = hose / max(float(np.max(np.abs(hose))), 1e-6) * 0.38
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, np.maximum(0.0, (dur - 0.07 - t) / 0.05))
    chuck = np.zeros(n, dtype=np.float64)
    ci = max(0, int(round((dur - 0.08) * SR)))
    if ci < n - 10:
        dt = np.arange(n - ci, dtype=np.float64) / SR
        chuck[ci:] = (np.sin(2.0 * math.pi * 1920.0 * dt) + 0.6 * np.sin(2.0 * math.pi * 3100.0 * dt)) * np.exp(-dt * 130.0) * 0.42
    sig = ((piston + hose) * np.clip(env, 0.0, 1.0) + chuck) * vel
    return sig * 1.02, sig * 0.98


def synth_balancer_spin_lock(dur: float = 0.72, vel: float = 0.085) -> tuple[np.ndarray, np.ndarray]:
    """10. Balanceermachine spin-down + 0g digital confirmation chime."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_spin = 128.0 * np.exp(-t * 1.5) + 42.0
    whir = np.sin(2.0 * math.pi * np.cumsum(f_spin) / SR) * np.minimum(1.0, t / 0.05) * np.exp(-t * 2.8) * 0.45
    beep = np.zeros(n, dtype=np.float64)
    bi = int(round(0.46 * SR))
    if bi < n - 20:
        tb = np.arange(n - bi, dtype=np.float64) / SR
        beep[bi:] = np.sin(2.0 * math.pi * 1046.5 * tb) * np.exp(-tb * 14.0) * 0.55
    sig = (whir + beep) * vel
    return sig * 0.97, sig * 1.03


# -------------------- Edge-TTS Synthesis & Multiband Ducking --------------------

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

            data, words = await asyncio.wait_for(_run_once(), timeout=20.0)
            out_mp3.write_bytes(data)
            return words
        except Exception as exc:
            last_err = exc
            if attempt < 2:
                await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"edge_tts failed after 3 attempts for '{spoken_text[:40]}...': {last_err}")


def decode_and_trim_mp3(mp3_path: Path) -> tuple[np.ndarray, float]:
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
    freqs = np.fft.rfftfreq(n, d=1.0 / sr)
    w_lo = 1.0 / (1.0 + (freqs / 260.0) ** 4)
    w_hi = 1.0 / (1.0 + (3600.0 / np.maximum(freqs, 1.0)) ** 4)
    w_mid = np.clip(1.0 - w_lo - w_hi, 0.0, 1.0)
    w_sum = np.maximum(w_lo + w_mid + w_hi, 1e-12)
    w_lo /= w_sum
    w_mid /= w_sum
    w_hi /= w_sum

    g_lo = 1.0 - 0.34 * smooth_speech
    g_mid = 1.0 - 0.82 * smooth_speech
    g_hi = 1.0 - 0.58 * smooth_speech

    out_channels = []
    for ch in (music_l, music_r):
        spec = np.fft.rfft(ch)
        b_lo = np.fft.irfft(spec * w_lo, n=n)
        b_mid = np.fft.irfft(spec * w_mid, n=n)
        b_hi = np.fft.irfft(spec * w_hi, n=n)
        out_channels.append(b_lo * g_lo + b_mid * g_mid + b_hi * g_hi)
    return out_channels[0], out_channels[1]


def build_speech_pocket_envelope(vo_dry: np.ndarray, sr: int = SR) -> np.ndarray:
    n = len(vo_dry)
    rms_win = max(1, int(0.030 * sr))
    env = np.sqrt(np.convolve(vo_dry ** 2, np.ones(rms_win) / rms_win, mode="same") + 1e-12)
    active = (env > 0.016).astype(np.float64)
    bridge_win = max(1, int(0.16 * sr))
    bridged = (np.convolve(active, np.ones(bridge_win), mode="same") > 0.5).astype(np.float64)
    lead = int(0.050 * sr)
    if lead > 0 and lead < n:
        bridged = np.concatenate([bridged[lead:], np.zeros(lead, dtype=np.float64)])
    smooth_win = max(3, int(0.22 * sr))
    kernel = np.hanning(smooth_win)
    kernel /= np.sum(kernel)
    return np.clip(np.convolve(bridged, kernel, mode="same"), 0.0, 1.0)


def compute_wave_bars_60fps(
    vo_dry: np.ndarray,
    total_frames: int,
    cues_meta: list[dict],
    sr: int = SR,
) -> list[list[float]]:
    """Computes 4-subband 60Hz voice waveform bars [total_frames][4] in [0.0, 1.0]."""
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


# -------------------- Full Pipeline Synthesis --------------------

def generate_band_proppen_audio(
    out_wav: Path,
    out_timeline: Path,
    voice: str = DEFAULT_VOICE,
    scratch_dir: Path | None = None,
) -> dict:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    out_timeline.parent.mkdir(parents=True, exist_ok=True)
    work_parent = scratch_dir if scratch_dir is not None else out_wav.parent
    work_parent.mkdir(parents=True, exist_ok=True)

    for c in VO_CUES:
        assert len(c["text"]) <= 155, f"Cue {c['id']} exceeds 155 chars ({len(c['text'])})"
        assert " ".join(c["displayChunks"]) == c["text"], f"Cue {c['id']} displayChunks mismatch text"
        low = c["text"].lower()
        assert "github" not in low and "http" not in low, f"Forbidden URL in {c['id']}"

    processed_segments: list[dict] = []

    with tempfile.TemporaryDirectory(prefix="bp3_v2_tts_", dir=str(work_parent)) as td:
        td_path = Path(td)

        async def synth_all_cues() -> dict[str, list[dict]]:
            sem = asyncio.Semaphore(5)
            word_map: dict[str, list[dict]] = {}

            async def _job(key: str, text: str, mp3_file: Path, rate: str, pitch: str) -> None:
                async with sem:
                    word_map[key] = await synth_cue_nl(text, mp3_file, voice=voice, rate=rate, pitch=pitch)

            tasks = []
            for idx, cue in enumerate(VO_CUES):
                ptype = cue["prosodyType"]
                if ptype == "question":
                    tasks.append(_job(
                        f"{cue['id']}_q",
                        cue["question_part"],
                        td_path / f"vo_{idx:02d}_q.mp3",
                        cue.get("question_rate", "+3%"),
                        cue.get("question_pitch", "+2Hz"),
                    ))
                    tasks.append(_job(
                        f"{cue['id']}_a",
                        cue["answer_part"],
                        td_path / f"vo_{idx:02d}_a.mp3",
                        cue.get("answer_rate", "+3%"),
                        cue.get("answer_pitch", "+0Hz"),
                    ))
                elif ptype == "two_part":
                    tasks.append(_job(
                        f"{cue['id']}_p1",
                        cue["part1"],
                        td_path / f"vo_{idx:02d}_p1.mp3",
                        cue.get("part1_rate", "+6%"),
                        cue.get("part1_pitch", "+2Hz"),
                    ))
                    tasks.append(_job(
                        f"{cue['id']}_p2",
                        cue["part2"],
                        td_path / f"vo_{idx:02d}_p2.mp3",
                        cue.get("part2_rate", "+3%"),
                        cue.get("part2_pitch", "+0Hz"),
                    ))
                else:
                    tasks.append(_job(
                        cue["id"],
                        cue["spoken"],
                        td_path / f"vo_{idx:02d}.mp3",
                        cue.get("rate", "+4%"),
                        cue.get("pitch", "+1Hz"),
                    ))
            await asyncio.gather(*tasks)
            return word_map

        word_map = asyncio.run(synth_all_cues())

        matched_accents = 0
        total_accents = 0

        for idx, cue in enumerate(VO_CUES):
            cid = cue["id"]
            ptype = cue["prosodyType"]
            rel_pause_win: tuple[float, float] | None = None
            rel_chunk_splits: list[float] = []

            if ptype == "question":
                q_raw, q_trim = decode_and_trim_mp3(td_path / f"vo_{idx:02d}_q.mp3")
                a_raw, a_trim = decode_and_trim_mp3(td_path / f"vo_{idx:02d}_a.mp3")
                q_words = word_map[f"{cid}_q"]
                a_words = word_map[f"{cid}_a"]

                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    q_win = find_phrase_window(q_words, phrase, q_trim, len(q_raw) / SR)
                    a_win = find_phrase_window(a_words, phrase, a_trim, len(a_raw) / SR)
                    if q_win is not None:
                        q_raw = apply_focus_accent(q_raw, center_pct=q_win[0], width_sec=q_win[1], peak_semitones=1.85)
                        matched_accents += 1
                    elif a_win is not None:
                        a_raw = apply_focus_accent(a_raw, center_pct=a_win[0], width_sec=a_win[1], peak_semitones=1.85)
                        matched_accents += 1

                q_raw = apply_question_lift(q_raw, tail_sec=0.40, max_semitones=float(cue.get("question_lift_semi", 3.0)))
                a_raw = apply_final_declination(a_raw, tail_sec=0.42, drop_semitones=-1.20)

                pause_sec = float(cue.get("pause_ms", 260)) / 1000.0
                pause_samples = int(round(pause_sec * SR))
                q_dur = len(q_raw) / SR
                rel_pause_win = (q_dur, q_dur + pause_sec)
                raw = np.concatenate([q_raw, np.zeros(pause_samples, dtype=np.float64), a_raw])

                if cue["id"] == "s6_c1":
                    # Chunk 0 includes short question + first half of answer; split at answerChunkTriggers
                    for trig_word, occ in cue.get("answerChunkTriggers", []):
                        ans_on = find_word_onset(a_words, trig_word, occ, a_trim)
                        if ans_on is not None:
                            rel_chunk_splits.append(q_dur + pause_sec + ans_on)
                        else:
                            rel_chunk_splits.append(q_dur + pause_sec + 0.50 * (len(a_raw) / SR))
                else:
                    rel_chunk_splits.append(q_dur + pause_sec)
                    for trig_word, occ in cue.get("answerChunkTriggers", []):
                        ans_on = find_word_onset(a_words, trig_word, occ, a_trim)
                        if ans_on is not None:
                            rel_chunk_splits.append(q_dur + pause_sec + ans_on)
                        else:
                            rel_chunk_splits.append(q_dur + pause_sec + 0.52 * (len(a_raw) / SR))

            elif ptype == "two_part":
                p1_raw, p1_trim = decode_and_trim_mp3(td_path / f"vo_{idx:02d}_p1.mp3")
                p2_raw, p2_trim = decode_and_trim_mp3(td_path / f"vo_{idx:02d}_p2.mp3")
                p1_words = word_map[f"{cid}_p1"]
                p2_words = word_map[f"{cid}_p2"]

                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    w1 = find_phrase_window(p1_words, phrase, p1_trim, len(p1_raw) / SR)
                    w2 = find_phrase_window(p2_words, phrase, p2_trim, len(p2_raw) / SR)
                    if w1 is not None:
                        p1_raw = apply_focus_accent(p1_raw, center_pct=w1[0], width_sec=w1[1], peak_semitones=1.85)
                        matched_accents += 1
                    elif w2 is not None:
                        p2_raw = apply_focus_accent(p2_raw, center_pct=w2[0], width_sec=w2[1], peak_semitones=1.85)
                        matched_accents += 1

                # Subtle continuation suspension (+0.45 st) if part1 ends with comma/colon, else soft -0.55 st mid-cadence
                if cue["part1"].rstrip().endswith((",", ":")):
                    p1_raw = apply_question_lift(p1_raw, tail_sec=0.30, max_semitones=0.65)
                else:
                    p1_raw = apply_final_declination(p1_raw, tail_sec=0.32, drop_semitones=-0.55)

                p2_raw = apply_final_declination(p2_raw, tail_sec=0.44, drop_semitones=-1.22)
                # Warm grounded contrast on the WAAROM explanation clause
                p2_raw = p2_raw * 0.985

                pause_sec = float(cue.get("pause_ms", 240)) / 1000.0
                pause_samples = int(round(pause_sec * SR))
                p1_dur = len(p1_raw) / SR
                rel_pause_win = (p1_dur, p1_dur + pause_sec)
                raw = np.concatenate([p1_raw, np.zeros(pause_samples, dtype=np.float64), p2_raw])

                rel_chunk_splits.append(p1_dur + pause_sec)
                for trig_word, occ in cue.get("part2ChunkTriggers", []):
                    p2_on = find_word_onset(p2_words, trig_word, occ, p2_trim)
                    if p2_on is not None:
                        rel_chunk_splits.append(p1_dur + pause_sec + p2_on)
                    else:
                        rel_chunk_splits.append(p1_dur + pause_sec + 0.50 * (len(p2_raw) / SR))

            else:
                raw, trim_lead = decode_and_trim_mp3(td_path / f"vo_{idx:02d}.mp3")
                words = word_map[cid]
                list_shift_after: float | None = None

                if ptype == "list":
                    raw, v3_idx = apply_list_stairstep_arc(raw)
                    list_shift_after = v3_idx / SR

                seg_dur_now = len(raw) / SR
                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    win_found = find_phrase_window(words, phrase, trim_lead, seg_dur_now)
                    if win_found is not None:
                        c_pct, w_sec = win_found
                        if list_shift_after is not None and (c_pct * seg_dur_now) > list_shift_after:
                            c_pct = min(0.92, (c_pct * seg_dur_now + 0.065) / seg_dur_now)
                        raw = apply_focus_accent(raw, center_pct=c_pct, width_sec=w_sec, peak_semitones=1.85)
                        matched_accents += 1

                drop_st = -1.35 if ptype == "list" else (-1.45 if ptype == "ritardando" else -1.18)
                tail_d = 0.48 if ptype == "ritardando" else 0.44
                raw = apply_final_declination(raw, tail_sec=tail_d, drop_semitones=drop_st)

                pre_rit_dur = len(raw) / SR
                if ptype == "ritardando":
                    raw = apply_tail_ritardando(raw, tail_sec=1.25, stretch=1.08)
                rit_scale = (len(raw) / SR) / max(pre_rit_dur, 1e-4)

                for trig_word, occ in cue.get("chunkTriggers", []):
                    onset = find_word_onset(words, trig_word, occ, trim_lead)
                    if onset is not None:
                        if list_shift_after is not None and onset > list_shift_after:
                            onset += 0.065
                        if ptype == "ritardando" and onset > pre_rit_dur - 1.25:
                            onset *= rit_scale
                        rel_chunk_splits.append(onset)
                    else:
                        rel_chunk_splits.append(0.5 * (len(raw) / SR))

            # Studio condenser EQ + gentle dynamic de-esser + open micro-dynamic balancing (NO 0.85*tanh squash!)
            raw = fft_filter(
                raw,
                low_cut=75.0,
                high_cut=13200.0,
                body_hz=165.0,
                body_db=1.70,
                cut_hz=355.0,
                cut_db=-1.55,
                presence_hz=3050.0,
                presence_db=1.40,
                air_hz=9400.0,
                air_db=0.95,
            )
            raw = soft_deesser(raw)
            rms = float(np.sqrt(np.mean(raw ** 2))) if len(raw) else 1.0
            if rms > 1e-4:
                # Preserve 55% of natural phrase loudness variation + explicit per-cue expressive gain
                target_rms = 0.158 * ((rms / 0.158) ** 0.55) * float(cue.get("gain", 1.0))
                raw = raw * (target_rms / rms)
            peak = float(np.max(np.abs(raw))) if len(raw) else 0.0
            if peak > 0.94:
                raw = raw * (0.94 / peak)

            processed_segments.append({
                "cue": cue,
                "raw": raw,
                "durSec": len(raw) / SR,
                "relPauseWin": rel_pause_win,
                "relChunkSplits": rel_chunk_splits,
            })

        print(f"[audio/vo] WordBoundary focus-accent alignment: {matched_accents}/{total_accents} phrases matched")

    # Generous natural teacher pacing + foley-spotlight gaps (guaranteed <= 118.8s)
    intro_lead = 0.28
    inter_scene_gap = 0.68
    intra_scene_gap = 0.46
    breath_extra_gap = 0.08
    outro_tail = 0.72

    def _compute_total(scale: float) -> float:
        t = intro_lead * scale
        prev_sc = None
        for idx, seg in enumerate(processed_segments):
            sc = seg["cue"]["scene"]
            if idx > 0:
                gap = (inter_scene_gap if sc != prev_sc else intra_scene_gap) * scale
                if seg["cue"]["breathBefore"] and sc == prev_sc:
                    gap += breath_extra_gap * scale
                t += gap
            t += seg["durSec"]
            prev_sc = sc
        return t + outro_tail * scale

    speech_sum = sum(s["durSec"] for s in processed_segments)
    est_total = _compute_total(1.0)
    print(f"[audio/timing] Voiced segments sum={speech_sum:.2f}s, natural 1.0x timeline={est_total:.2f}s")
    gap_scale = 1.0
    if est_total > 118.40:
        avail_gaps = max(2.4, 118.20 - speech_sum)
        cur_gaps = max(0.1, est_total - speech_sum)
        gap_scale = max(0.45, min(1.0, avail_gaps / cur_gaps))
        print(f"[audio/guard] Scaling gaps by {gap_scale:.3f} to keep totalDurationSec <= 118.5s (was {est_total:.3f}s)")

    raw_total_dur = _compute_total(gap_scale)
    total_frames = int(math.ceil(raw_total_dur * FPS))
    max_allowed_frames = int(119.0 * FPS)
    assert total_frames <= max_allowed_frames, f"Duration {total_frames / FPS:.3f}s exceeds 119.0s guard"
    total_duration_sec = round(total_frames / float(FPS), 6)
    n_samples = total_frames * (SR // FPS)

    vo_dry = np.zeros(n_samples, dtype=np.float64)
    breath_rng = np.random.default_rng(20261270)

    cues_out: list[dict] = []
    completed_steps: list[str] = []
    seen_steps: set[str] = set()
    active_step_prev: str | None = None

    cursor = intro_lead * gap_scale
    prev_sc: int | None = None
    prev_end = 0.0

    for idx, seg in enumerate(processed_segments):
        cue = seg["cue"]
        sc = cue["scene"]
        if idx > 0:
            gap = (inter_scene_gap if sc != prev_sc else intra_scene_gap) * gap_scale
            if cue["breathBefore"] and sc == prev_sc:
                gap += breath_extra_gap * gap_scale
            cursor += gap

        step_id = cue["stepId"]
        if active_step_prev and active_step_prev in CHAPTER_ORDER and active_step_prev != step_id:
            if active_step_prev not in seen_steps:
                completed_steps.append(active_step_prev)
                seen_steps.add(active_step_prev)
        if step_id == "SUMMARY":
            for ch_s in CHAPTER_ORDER:
                if ch_s not in seen_steps:
                    completed_steps.append(ch_s)
                    seen_steps.add(ch_s)

        start_s = cursor
        raw = seg["raw"]
        end_s = start_s + len(raw) / SR
        cursor = end_s

        breath_win: list[float] | None = None
        if cue["breathBefore"] and (start_s - prev_end) >= 0.20:
            b_dur = float(breath_rng.uniform(0.136, 0.148))
            b_gap = 0.044 * max(0.75, gap_scale)
            b_start = start_s - b_dur - b_gap
            if b_start >= prev_end + 0.020 and b_start >= 0.0:
                b_sig = synth_intake_breath(breath_rng, dur_sec=b_dur, peak=0.0150)
                bs0 = int(round(b_start * SR))
                bn = min(len(b_sig), n_samples - bs0)
                if bn > 0:
                    vo_dry[bs0 : bs0 + bn] += b_sig[:bn]
                breath_win = [round(b_start, 3), round(b_start + b_dur, 3)]

        s0 = int(round(start_s * SR))
        nn = min(len(raw), n_samples - s0)
        if nn > 0 and s0 >= 0:
            vo_dry[s0 : s0 + nn] += raw[:nn]

        pause_win_sec: list[float] | None = None
        if seg["relPauseWin"] is not None:
            pause_win_sec = [
                round(start_s + seg["relPauseWin"][0], 3),
                round(start_s + seg["relPauseWin"][1], 3),
            ]

        disp_chunks = cue["displayChunks"]
        splits = sorted(seg["relChunkSplits"])
        chunks_meta: list[dict] = []
        for c_i, ch_txt in enumerate(disp_chunks):
            ch_s = start_s if c_i == 0 else (start_s + splits[min(c_i - 1, len(splits) - 1)])
            if c_i + 1 < len(disp_chunks):
                if c_i == 0 and pause_win_sec is not None and cue["id"] != "s6_c1":
                    ch_e = pause_win_sec[0]
                else:
                    ch_e = start_s + splits[min(c_i, len(splits) - 1)]
            else:
                ch_e = end_s
            ch_s = max(start_s, min(ch_s, end_s - 0.04))
            ch_e = max(ch_s + 0.04, min(ch_e, end_s))
            chunks_meta.append({
                "index": c_i,
                "text": ch_txt,
                "startSec": round(ch_s, 3),
                "endSec": round(ch_e, 3),
            })

        cues_out.append({
            "id": cue["id"],
            "scene": sc,
            "stepId": step_id,
            "completedStepsBefore": list(completed_steps),
            "prosodyType": cue["prosodyType"],
            "breathSec": breath_win,
            "startSec": round(start_s, 3),
            "endSec": round(end_s, 3),
            "pauseWinSec": pause_win_sec,
            "text": cue["text"],
            "chunks": chunks_meta,
        })
        gap_before = (start_s - prev_end) if idx > 0 else start_s
        print(
            f"[audio/cue] {cue['id']:6s} Sc{sc} [{step_id:7s}] "
            f"(+{gap_before:4.2f}s gap) {start_s:6.2f}s -> {end_s:6.2f}s ({end_s - start_s:4.2f}s)"
        )
        prev_end = end_s
        prev_sc = sc
        active_step_prev = step_id

    scenes_out: list[dict] = []
    for s_idx, s_def in enumerate(SCENE_DEFS):
        sc_num = s_def["scene"]
        sc_cues = [c for c in cues_out if c["scene"] == sc_num]
        if s_idx == 0:
            sc_start_frame = 0
        else:
            prev_sc_cues = [c for c in cues_out if c["scene"] == SCENE_DEFS[s_idx - 1]["scene"]]
            mid_sec = 0.5 * (prev_sc_cues[-1]["endSec"] + sc_cues[0]["startSec"])
            sc_start_frame = int(round(mid_sec * FPS))
        if s_idx == len(SCENE_DEFS) - 1:
            sc_end_frame = total_frames
        else:
            next_sc_cues = [c for c in cues_out if c["scene"] == SCENE_DEFS[s_idx + 1]["scene"]]
            mid_next = 0.5 * (sc_cues[-1]["endSec"] + next_sc_cues[0]["startSec"])
            sc_end_frame = int(round(mid_next * FPS))

        scenes_out.append({
            "scene": sc_num,
            "id": s_def["id"],
            "title": s_def["title"],
            "partBadge": s_def["partBadge"],
            "mood": s_def["mood"],
            "startSec": round(sc_start_frame / float(FPS), 4),
            "endSec": round(sc_end_frame / float(FPS), 4),
            "startFrame": sc_start_frame,
            "endFrame": sc_end_frame,
            "xfadeInSec": 0.0 if s_idx == 0 else 0.30,
            "cueIds": [c["id"] for c in sc_cues],
        })

    wave_bars = compute_wave_bars_60fps(vo_dry, total_frames, cues_out)

    smooth_speech = build_speech_pocket_envelope(vo_dry)
    vo_l, vo_r = add_studio_booth_ambience(vo_dry)

    # Scaled 112 BPM Musical Bed resolving into rolled tonic Cmaj9 cadence at s8_c2
    rng = np.random.default_rng(20261227)
    music_l = np.zeros(n_samples, dtype=np.float64)
    music_r = np.zeros(n_samples, dtype=np.float64)

    bpm = 112.0
    beat = 60.0 / bpm
    bar = 4.0 * beat
    finale_start = float(cues_out[-1]["startSec"])
    num_bars = int(math.ceil(finale_start / bar))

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

    for b in range(num_bars):
        bar_t = b * bar
        if bar_t >= finale_start - 0.05:
            break
        root_midi, chord_notes = chords[3] if b == num_bars - 1 else chords[b % 4]
        is_atm_intro = b < 2
        is_soft_intro = 2 <= b < 6
        is_workshop_lift = 26 <= b <= 44
        bar_dur = min(bar, max(0.35, finale_start - bar_t))

        pad_freqs = [midi_to_hz(m) for m in chord_notes[:4]]
        pad_l, pad_r = synth_warm_pad(pad_freqs, bar_dur * 1.03, vel=0.052)
        add_stereo(music_l, music_r, pad_l, pad_r, bar_t)

        chord_vel = 0.076 if is_atm_intro else (0.092 if is_workshop_lift else 0.084)
        for idx_n, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx_n
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar_dur * 0.96, vel=chord_vel, pan=pan)
            add_stereo(music_l, music_r, sl, sr_, bar_t + idx_n * 0.016)

        if not is_atm_intro and bar_t + 2.6 * beat < finale_start:
            for idx_n, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.35, vel=0.045, pan=0.25 - 0.15 * idx_n)
                add_stereo(music_l, music_r, sl, sr_, bar_t + 2.5 * beat + idx_n * 0.01)

        bass_vel = 0.150 if is_atm_intro else (0.180 if is_soft_intro else 0.215)
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), min(beat * 1.9, bar_dur), vel=bass_vel)
        add_stereo(music_l, music_r, bl, br, bar_t)
        if not is_atm_intro and bar_t + 2.6 * beat < finale_start:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.25, vel=bass_vel * 0.8)
            add_stereo(music_l, music_r, bl2, br2, bar_t + 2.5 * beat)

        if not is_atm_intro:
            perc_scale = 0.66 if is_soft_intro else (1.05 if is_workshop_lift else 0.92)
            for kb in (0.0, 2.0):
                if bar_t + kb * beat < finale_start - 0.12:
                    kl, kr = synth_kick(vel=0.200 * perc_scale)
                    add_stereo(music_l, music_r, kl, kr, bar_t + kb * beat)
            if not is_soft_intro:
                for rb in (1.0, 3.0):
                    if bar_t + rb * beat < finale_start - 0.12:
                        rl, rr = synth_rim(rng, vel=0.052 * perc_scale)
                        add_stereo(music_l, music_r, rl, rr, bar_t + rb * beat)
            for eighth in range(8):
                if bar_t + eighth * 0.5 * beat < finale_start - 0.10:
                    vel = (0.029 if eighth % 2 == 0 else 0.017) * perc_scale
                    sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                    add_stereo(music_l, music_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        if 3 <= b < num_bars - 1:
            mel_vel = 0.066 if is_workshop_lift else 0.053
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                if t_note < finale_start - 0.2:
                    pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=mel_vel, pan=0.18)
                    add_stereo(music_l, music_r, pl_l, pl_r, t_note)
                    add_stereo(music_l, music_r, pl_r * 0.28, pl_l * 0.28, t_note + 0.5 * beat)

    fin_dur = max(1.5, total_duration_sec - finale_start - 0.04)
    fin_pad_notes = [midi_to_hz(m) for m in (60, 64, 67, 71, 74)]
    fpad_l, fpad_r = synth_warm_pad(fin_pad_notes, fin_dur, vel=0.072, release_s=1.35)
    add_stereo(music_l, music_r, fpad_l, fpad_r, finale_start)

    fbass_l, fbass_r = synth_bass_note(midi_to_hz(36), fin_dur * 0.95, vel=0.215, decay_rate=0.72)
    add_stereo(music_l, music_r, fbass_l, fbass_r, finale_start)

    for idx_n, m in enumerate([60, 64, 67, 71, 74, 79]):
        pan = -0.45 + 0.18 * idx_n
        rl, rr = synth_rhodes_note(midi_to_hz(m), max(0.5, fin_dur - idx_n * 0.03), vel=0.088, pan=pan, decay_rate=0.68)
        add_stereo(music_l, music_r, rl, rr, finale_start + idx_n * 0.034)

    for idx_n, m in enumerate((83, 86)):
        bl_s, br_s = synth_pluck(midi_to_hz(m), 1.4, vel=0.050, pan=-0.2 + 0.4 * idx_n)
        add_stereo(music_l, music_r, bl_s, br_s, finale_start + 0.24 + idx_n * 0.09)

    music_l = fft_filter(music_l, high_cut=4600.0)
    music_r = fft_filter(music_r, high_cut=4600.0)
    music_l, music_r = apply_multiband_vocal_pocket_ducking(music_l, music_r, smooth_speech)

    # Sample-Synced Workshop Foley Events — timed to land across rhetorical pauses & tool peaks!
    cue_by_id = {c["id"]: c for c in cues_out}
    sfx_l = np.zeros(n_samples, dtype=np.float64)
    sfx_r = np.zeros(n_samples, dtype=np.float64)

    def _pause_or_offset(cid: str, fallback_off: float) -> float:
        c = cue_by_id[cid]
        pw = c.get("pauseWinSec")
        if pw and len(pw) == 2:
            return round(max(0.0, pw[0] - 0.18), 3)
        return round(c["startSec"] + fallback_off, 3)

    foley_events = [
        {
            "type": "tire_air_hiss",
            "scene": 1,
            "stepId": "INTRO",
            "startSec": round(cue_by_id["s1_c2"]["startSec"] + 0.55, 3),
            "durSec": 0.78,
            "gain": 0.105,
        },
        {
            "type": "soapy_bubbles",
            "scene": 2,
            "stepId": "0B",
            "startSec": _pause_or_offset("s2_c3", 1.25),
            "durSec": 0.68,
            "gain": 0.100,
            "bubbles": True,
        },
        {
            "type": "soapy_bubbles",
            "scene": 3,
            "stepId": "A1",
            "startSec": round(cue_by_id["s3_c1"]["startSec"] + 0.75, 3),
            "durSec": 0.68,
            "gain": 0.102,
            "bubbles": True,
        },
        {
            "type": "tire_air_hiss",
            "scene": 3,
            "stepId": "A1",
            "startSec": round(cue_by_id["s3_c1"]["startSec"] + 2.35, 3),
            "durSec": 0.78,
            "gain": 0.108,
        },
        {
            "type": "reamer_rasp",
            "scene": 3,
            "stepId": "A2",
            "startSec": _pause_or_offset("s3_c2", 1.35),
            "durSec": 0.92,
            "gain": 0.118,
        },
        {
            "type": "plug_loop_plop",
            "scene": 3,
            "stepId": "A4",
            "startSec": round((cue_by_id["s3_c4"]["pauseWinSec"] or [cue_by_id["s3_c4"]["startSec"] + 2.2])[0] + 0.03, 3),
            "durSec": 0.18,
            "gain": 0.168,
        },
        {
            "type": "knife_trim_slice",
            "scene": 4,
            "stepId": "A5",
            "startSec": round((cue_by_id["s4_c1"]["pauseWinSec"] or [cue_by_id["s4_c1"]["startSec"] + 2.4])[0] - 0.05, 3),
            "durSec": 0.24,
            "gain": 0.098,
        },
        {
            "type": "air_compressor",
            "scene": 4,
            "stepId": "A6",
            "startSec": round(cue_by_id["s4_c2"]["startSec"] + 0.22, 3),
            "durSec": 0.86,
            "gain": 0.105,
        },
        {
            "type": "soapy_bubbles",
            "scene": 4,
            "stepId": "A6",
            "startSec": _pause_or_offset("s4_c2", 2.0),
            "durSec": 0.58,
            "gain": 0.088,
            "bubbles": False,  # Leak-free mist check!
        },
        {
            "type": "tire_air_hiss",
            "scene": 5,
            "stepId": "B1",
            "startSec": round(cue_by_id["s5_c1"]["endSec"] - 0.95, 3),
            "durSec": 0.92,
            "gain": 0.105,
        },
        {
            "type": "low_rpm_drill_buff",
            "scene": 6,
            "stepId": "B3",
            "startSec": round((cue_by_id["s6_c1"]["pauseWinSec"] or [cue_by_id["s6_c1"]["startSec"] + 1.1])[1] + 0.25, 3),
            "durSec": 0.94,
            "gain": 0.106,
        },
        {
            "type": "vacuum_clean",
            "scene": 6,
            "stepId": "B4",
            "startSec": _pause_or_offset("s6_c2", 1.5),
            "durSec": 0.70,
            "gain": 0.092,
        },
        {
            "type": "stitcher_roller",
            "scene": 7,
            "stepId": "B5",
            "startSec": round(cue_by_id["s7_c1"]["startSec"] + 2.15, 3),
            "durSec": 0.92,
            "gain": 0.105,
        },
        {
            "type": "air_compressor",
            "scene": 7,
            "stepId": "B6",
            "startSec": round(cue_by_id["s7_c2"]["startSec"] + 3.45, 3),
            "durSec": 0.80,
            "gain": 0.096,
        },
        {
            "type": "balancer_spin_lock",
            "scene": 7,
            "stepId": "B6",
            "startSec": round(cue_by_id["s7_c2"]["endSec"] - 0.82, 3),
            "durSec": 0.72,
            "gain": 0.088,
        },
    ]

    foley_rng = np.random.default_rng(20261288)
    for fe in foley_events:
        ft = fe["type"]
        st = float(fe["startSec"])
        du = float(fe["durSec"])
        gn = float(fe["gain"])
        if ft == "tire_air_hiss":
            fl, fr = synth_tire_air_hiss(foley_rng, dur=du, vel=gn)
        elif ft == "soapy_bubbles":
            fl, fr = synth_soapy_bubbles(foley_rng, dur=du, vel=gn, with_bubbles=bool(fe.get("bubbles", True)))
        elif ft == "reamer_rasp":
            fl, fr = synth_reamer_rasp(foley_rng, dur=du, vel=gn)
        elif ft == "plug_loop_plop":
            fl, fr = synth_plug_loop_plop(foley_rng, dur=du, vel=gn)
        elif ft == "knife_trim_slice":
            fl, fr = synth_knife_trim_slice(foley_rng, dur=du, vel=gn)
        elif ft == "low_rpm_drill_buff":
            fl, fr = synth_low_rpm_drill_buff(foley_rng, dur=du, vel=gn)
        elif ft == "vacuum_clean":
            fl, fr = synth_vacuum_clean(foley_rng, dur=du, vel=gn)
        elif ft == "stitcher_roller":
            fl, fr = synth_stitcher_roller(foley_rng, dur=du, vel=gn)
        elif ft == "air_compressor":
            fl, fr = synth_air_compressor(foley_rng, dur=du, vel=gn)
        elif ft == "balancer_spin_lock":
            fl, fr = synth_balancer_spin_lock(dur=du, vel=gn)
        else:
            raise ValueError(f"Unknown foley type: {ft}")
        add_stereo(sfx_l, sfx_r, fl, fr, st)

    for sc in scenes_out[1:]:
        wl, wr = synth_whoosh(foley_rng, vel=0.050)
        add_stereo(sfx_l, sfx_r, wl, wr, max(0.0, sc["startSec"] - 0.14))

    fan_l, fan_r = synth_fanfare(vel=0.105)
    add_stereo(sfx_l, sfx_r, fan_l, fan_r, scenes_out[-1]["startSec"] + 0.06)

    mix_l = vo_l + music_l + sfx_l
    mix_r = vo_r + music_r + sfx_r

    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    target_peak = 10.0 ** (-1.8 / 20.0)
    scale = min(1.18, target_peak / peak)
    mix_l = np.clip(mix_l * scale, -0.985, 0.985)
    mix_r = np.clip(mix_r * scale, -0.985, 0.985)

    interleaved = np.empty(n_samples * 2, dtype=np.int16)
    interleaved[0::2] = (mix_l * 32767.0).astype(np.int16)
    interleaved[1::2] = (mix_r * 32767.0).astype(np.int16)

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    timeline = {
        "version": "2.0",
        "title": "Oefening 3 — Band proppen & Combi-reparatie",
        "fps": FPS,
        "sampleRate": SR,
        "totalFrames": total_frames,
        "totalDurationSec": total_duration_sec,
        "chapterOrder": CHAPTER_ORDER,
        "scenes": scenes_out,
        "cues": cues_out,
        "foleyEvents": foley_events,
        "waveBars60fps": wave_bars,
    }
    out_timeline.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"[audio/master] Wrote {out_wav} & {out_timeline} "
        f"({total_duration_sec:.3f}s, {total_frames} frames @ {FPS}fps, {len(cues_out)} cues, {len(foley_events)} foley events)"
    )
    return timeline


def main() -> None:
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
    ap = argparse.ArgumentParser(description="Generate Exercise 3 Band Proppen Studio Audio Master & Timeline JSON (v2.0)")
    ap.add_argument("--out-wav", required=True, help="Output 44.1 kHz stereo 16-bit WAV path")
    ap.add_argument("--out-timeline", required=True, help="Output timeline.json path")
    ap.add_argument("--voice", default=DEFAULT_VOICE, help="Edge-TTS neural voice")
    ap.add_argument("--tmp-dir", default=None, help="Optional scratch parent directory")
    args = ap.parse_args()

    scratch = Path(args.tmp_dir).resolve() if args.tmp_dir else None
    generate_band_proppen_audio(
        out_wav=Path(args.out_wav).resolve(),
        out_timeline=Path(args.out_timeline).resolve(),
        voice=args.voice,
        scratch_dir=scratch,
    )


if __name__ == "__main__":
    main()
