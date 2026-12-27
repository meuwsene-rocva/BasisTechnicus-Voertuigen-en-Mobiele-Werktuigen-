#!/usr/bin/env python3
"""
BTVMW Oefenwerkplaats — Exercise 3 "Band proppen" Audio-First Studio Master Generator (v5.0)

Major v5.0 Voice, Prosody, Pacing & Broadcast Mastering Upgrades:
  1. Calm, authoritative MBO-2 workshop mentor cadence (+0% to +3% across all 21 cues, ~116-118s <= 120.0s),
     structured into 4 clear pedagogical chapters:
       - Part 1 (Scène 1): 3D Intro connecting directly to de stappenkaart & Oefening 3
       - Part 2 (Scènes 2–4): Eerst langs de weg (veiligheid 80 km/h, loopvlak <= 6 mm, 3D noodprop A1–A6)
       - Part 3 (Scènes 5–7): Daarna in de werkplaats (geel krijt, 0 bar, inner liner, 6 mm lage toeren,
         voorreiniger zonder perslucht/WD-40, vulkanisatievloeistof 100% MAT, combi-prop van binnenuit,
         midden -> buiten, nieuw ventiel, 2,3 bar, 0 g balans & werkorder)
       - Part 4 (Scène 8): Korte tips & trucs (s8_c1) + Motiverende brug naar stappenkaart & Oefening 3 (s8_c2)
  2. 100% homograph-free Dutch SSML (`en-US-AvaMultilingualNeural` inside `xml:lang='nl-NL'`):
     `drie-dee`, `kombieprop`, `wee-dee-veertig`, `petsj`, `vulkanisatievloeistof`, grammatical `"van binnenuit"`,
     and lowercase `"dan"` on isolated clause starts.
  3. Single-pass formant-safe WSOLA (`compose_prosody_curve` + `_wsola_pitch_curve` with 1-sample correlation
     step, clamped strictly to `[-0.85, +1.25]` semitones, 0 multi-pass warble, 0 raw-zero 65 ms splices).
  4. Asymmetric scene-cut breath clearance (`sc.startSec = prev_end + 0.34s`, incoming speech at `sc.startSec + 0.58s`
     on major phase stingers so `-28 dB` intake breaths land cleanly after stinger decay).
  5. Speech-aware high-band foley ducking (`-42%` in `1.0–6.5 kHz` during active speech, `100%` in silence spotlights)
     + SFX-only soft-knee transient taming so pre-master WAV (`~ -16.2 LUFS`, `TP <= -3.5 dBTP`) masters via
     100% `normalization_type == "linear"` in FFmpeg Pass-2 `loudnorm`.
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

PHASE_DEFS = [
    {"id": "F1", "num": "1", "title": "Langs de weg · Veilig", "sub": "Stap 0A/0B · 80 km/h · Loopvlak ≤ 6 mm", "part": "A"},
    {"id": "F2", "num": "2", "title": "Deel A · Noodprop", "sub": "Stap A1–A6 · 3× Ruimen · 2/3 · 3–4 mm", "part": "A"},
    {"id": "F3", "num": "3", "title": "Werkplaats · Keuren & MAT", "sub": "Stap B1–B5a · Krijt · 0 bar · 100% MAT", "part": "B"},
    {"id": "F4", "num": "4", "title": "Deel B · Combi & Tips", "sub": "Stap B5b–B6 · Midden → buiten · 0 g", "part": "B"},
]

SCENE_DEFS = [
    {
        "scene": 1,
        "id": "sc1_intro",
        "title": "3D Praktijkinstructie · Band proppen met Stappenkaart & Oefening 3",
        "partBadge": "INTRO · LESMATERIAAL & 3D",
        "phaseId": "INTRO",
        "mood": "hero",
    },
    {
        "scene": 2,
        "id": "sc2_safety_zones",
        "title": "Eerst langs de weg (Stap 0A–0B) · 80 km/h veiligheid & alleen loopvlak ≤ 6 mm",
        "partBadge": "LANGS DE WEG · STAP 0A–0B",
        "phaseId": "F1",
        "mood": "orange",
    },
    {
        "scene": 3,
        "id": "sc3_deel_a_plug",
        "title": "Deel A (Stap A1–A4) · Zeepsop, schroef recht los, 3× ruimen & veter op 2/3",
        "partBadge": "DEEL A · STAP A1–A4",
        "phaseId": "F2",
        "mood": "orange",
    },
    {
        "scene": 4,
        "id": "sc4_deel_a_finish",
        "title": "Deel A (Stap A5–A6) · 3–4 mm laten staan, 2,3 bar & waarom noodhulp tijdelijk is",
        "partBadge": "DEEL A · STAP A5–A6",
        "phaseId": "F2",
        "mood": "warn",
    },
    {
        "scene": 5,
        "id": "sc5_deel_b_inspect",
        "title": "Daarna in de werkplaats (Stap B1–B2) · Geel krijt, 0 bar & inner liner keuren",
        "partBadge": "WERKPLAATS · STAP B1–B2",
        "phaseId": "F3",
        "mood": "green",
    },
    {
        "scene": 6,
        "id": "sc6_deel_b_prep",
        "title": "Deel B (Stap B3–B5a) · 6 mm boren, lage toeren, droog zuigen & 100% MAT drogen",
        "partBadge": "DEEL B · STAP B3–B5A",
        "phaseId": "F3",
        "mood": "green",
    },
    {
        "scene": 7,
        "id": "sc7_deel_b_combi",
        "title": "Deel B (Stap B5b–B6) · Combi-prop van binnenuit, midden → buiten & 0 g balans",
        "partBadge": "DEEL B · STAP B5B–B6",
        "phaseId": "F4",
        "mood": "green",
    },
    {
        "scene": 8,
        "id": "sc8_summary",
        "title": "Korte Tips & Trucs · Stappenkaart erbij & Start Oefening 3",
        "partBadge": "TIPS & TRUCS · OEFENING 3",
        "phaseId": "SUMMARY",
        "mood": "summary",
    },
]

VO_CUES = [
    # ==================== PART 1 (SCENE 1): 3D INTRO + LESMATERIAAL & OEFENING 3 ====================
    {
        "id": "s1_c1",
        "scene": 1,
        "phaseId": "INTRO",
        "stepTag": "CASUS & LESMATERIAAL",
        "prosodyType": "question",
        "breathBefore": False,
        "gain": 1.05,
        "gapAfterSec": 0.46,
        "text": "Schroef in je band en 1,4 bar? Met de stappenkaart en Oefening 3 zie je elke stap in 3D.",
        "displayChunks": [
            "Schroef in je band en 1,4 bar?",
            "Met de stappenkaart en Oefening 3 zie je elke stap in 3D.",
        ],
        "question_part": "Schroef in je band en één komma vier bar?",
        "question_rate": "+3%",
        "question_pitch": "+1Hz",
        "pause_ms": 260,
        "answer_part": "Met de stappenkaart en Oefening drie zie je elke stap in drie-dee.",
        "answer_rate": "+2%",
        "answer_pitch": "+0Hz",
        "answerChunkTriggers": [],
        "accentWords": ["een komma vier", "stappenkaart", "Oefening drie"],
    },
    {
        "id": "s1_c2",
        "scene": 1,
        "phaseId": "INTRO",
        "stepTag": "WEG · WERKPLAATS · TIPS",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.04,
        "gapAfterSec": 0.94,
        "text": "Eerst langs de weg met een noodprop, daarna in de werkplaats, plus korte tips en trucs!",
        "displayChunks": [
            "Eerst langs de weg met een noodprop,",
            "daarna in de werkplaats, plus korte tips en trucs!",
        ],
        "part1": "Eerst langs de weg met een noodprop,",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 250,
        "part2": "daarna in de werkplaats, plus korte tips en trucs!",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["langs de weg", "werkplaats", "tips en trucs"],
    },

    # ==================== PART 2 (SCENES 2–4): EERST LANGS DE WEG (DEEL A) ====================
    {
        "id": "s2_c1",
        "scene": 2,
        "phaseId": "F1",
        "stepTag": "STAP 0A · VEILIG LANGS DE WEG",
        "prosodyType": "list",
        "rate": "+3%",
        "pitch": "+1Hz",
        "breathBefore": True,
        "gain": 1.02,
        "gapAfterSec": 0.42,
        "text": "Langs een 80 km/h-weg: alarmlichten aan, vest ín de auto aan, en rechts uitstappen.",
        "displayChunks": [
            "Langs een 80 km/h-weg: alarmlichten aan,",
            "vest ín de auto aan,",
            "en rechts uitstappen.",
        ],
        "chunkTriggers": [("vest", 1), ("rechts", 1)],
        "listWords": ["alarmlichten aan", "in de auto"],
        "spoken": "Langs een tachtig-kilometerweg: alarmlichten aan, vest in de auto aan, en rechts uitstappen.",
        "accentWords": ["in de auto", "rechts uitstappen"],
    },
    {
        "id": "s2_c2",
        "scene": 2,
        "phaseId": "F1",
        "stepTag": "STAP 0A · DRIEHOEK 30–50 M",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.03,
        "gapAfterSec": 0.48,
        "text": "Zet de driehoek op 30 tot 50 meter. Met 22 meter per seconde is dichterbij te laat.",
        "displayChunks": [
            "Zet de driehoek op 30 tot 50 meter.",
            "Met 22 meter per seconde is dichterbij te laat.",
        ],
        "part1": "Zet de driehoek op dertig tot vijftig meter.",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 230,
        "part2": "Met tweeëntwintig meter per seconde is dichterbij te laat.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["dertig tot vijftig", "te laat"],
    },
    {
        "id": "s2_c3",
        "scene": 2,
        "phaseId": "F1",
        "stepTag": "STAP 0B · LOOPVLAK ≤ 6 MM",
        "prosodyType": "question",
        "breathBefore": True,
        "gain": 1.04,
        "gapAfterSec": 0.94,
        "text": "Mag je overal proppen? Nee: alleen het loopvlak tot 6 mm; de zijwang veert een prop los.",
        "displayChunks": [
            "Mag je overal proppen?",
            "Nee: alleen het loopvlak tot 6 mm;",
            "de zijwang veert een prop los.",
        ],
        "question_part": "Mag je overal proppen?",
        "question_rate": "+2%",
        "question_pitch": "+1Hz",
        "pause_ms": 270,
        "answer_part": "Nee: alleen het loopvlak tot zes millimeter; de zijwang veert een prop los.",
        "answer_rate": "+3%",
        "answer_pitch": "+0Hz",
        "answerChunkTriggers": [("de", 1)],
        "accentWords": ["alleen het loopvlak", "prop los"],
    },

    # -------------------- SCENE 3: STAP A1–A4 --------------------
    {
        "id": "s3_c1",
        "scene": 3,
        "phaseId": "F2",
        "stepTag": "STAP A1 · ZEEPSOP & TANG",
        "prosodyType": "declarative",
        "rate": "+3%",
        "pitch": "+1Hz",
        "breathBefore": True,
        "gain": 1.02,
        "gapAfterSec": 0.78,
        "text": "Check het lek met zeepsop en trek de schroef recht los.",
        "displayChunks": [
            "Check het lek met zeepsop",
            "en trek de schroef recht los.",
        ],
        "chunkTriggers": [("en", 1)],
        "spoken": "Check het lek met zeepsop, en trek de schroef recht los.",
        "accentWords": ["zeepsop", "recht los"],
    },
    {
        "id": "s3_c2",
        "scene": 3,
        "phaseId": "F2",
        "stepTag": "STAP A2 · 3× RUIMEN",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.03,
        "gapAfterSec": 0.46,
        "text": "Rasp driemaal recht op en neer: weg met staalbramen, zodat de veter dicht hecht.",
        "displayChunks": [
            "Rasp driemaal recht op en neer:",
            "weg met staalbramen, zodat de veter dicht hecht.",
        ],
        "part1": "Rasp driemaal recht op en neer:",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 780,
        "part2": "weg met staalbramen, zodat de veter dicht hecht.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["driemaal recht", "staalbramen"],
    },
    {
        "id": "s3_c3",
        "scene": 3,
        "phaseId": "F2",
        "stepTag": "STAP A3 · 2/3 DIEPTE",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.03,
        "gapAfterSec": 0.42,
        "text": "Duw de veter half door het oog tot twéé derde: ondieper schiet hij los, dieper valt hij erin.",
        "displayChunks": [
            "Duw de veter half door het oog tot twéé derde:",
            "ondieper schiet hij los, dieper valt hij erin.",
        ],
        "part1": "Duw de veter half door het oog tot twee derde:",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 220,
        "part2": "ondieper schiet hij los, dieper valt hij erin.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["twee derde", "schiet hij los"],
    },
    {
        "id": "s3_c4",
        "scene": 3,
        "phaseId": "F2",
        "stepTag": "STAP A4 · RECHT ERUIT",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.04,
        "gapAfterSec": 0.72,
        "text": "Trek snel en recht terug, zónder te draaien. Binnenin klapt nu een stevige borg-lus open.",
        "displayChunks": [
            "Trek snel en recht terug, zónder te draaien.",
            "Binnenin klapt nu een stevige borg-lus open.",
        ],
        "part1": "Trek snel en recht terug, zonder te draaien.",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 660,
        "part2": "Binnenin klapt nu een stevige borglus open.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["zonder te draaien", "borglus"],
    },

    # -------------------- SCENE 4: STAP A5–A6 --------------------
    {
        "id": "s4_c1",
        "scene": 4,
        "phaseId": "F2",
        "stepTag": "STAP A5–A6 · 3–4 MM & 2,3 BAR",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.02,
        "gapAfterSec": 0.44,
        "text": "Laat 3 tot 4 millimeter staan tegen loswerken, en pomp tot 2,3 bar.",
        "displayChunks": [
            "Laat 3 tot 4 millimeter staan tegen loswerken,",
            "en pomp tot 2,3 bar.",
        ],
        "part1": "Laat drie tot vier millimeter staan tegen loswerken,",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 420,
        "part2": "en pomp tot twee komma drie bar.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["drie tot vier millimeter", "twee komma drie bar"],
    },
    {
        "id": "s4_c2",
        "scene": 4,
        "phaseId": "F2",
        "stepTag": "KLANTADVIES · TIJDELIJK",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.04,
        "gapAfterSec": 0.94,
        "text": "Dit blijft noodhulp: vocht geeft roest en binnenschade zie je niet.",
        "displayChunks": [
            "Dit blijft noodhulp:",
            "vocht geeft roest en binnenschade zie je niet.",
        ],
        "part1": "Dit blijft noodhulp:",
        "part1_rate": "+2%",
        "part1_pitch": "+1Hz",
        "pause_ms": 240,
        "part2": "vocht geeft roest en binnenschade zie je niet.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["noodhulp", "vocht geeft roest"],
    },

    # ==================== PART 3 (SCENES 5–7): DAARNA IN DE WERKPLAATS (DEEL B) ====================
    {
        "id": "s5_c1",
        "scene": 5,
        "phaseId": "F3",
        "stepTag": "STAP B1 · KRIJT & 0 BAR",
        "prosodyType": "declarative",
        "rate": "+3%",
        "pitch": "+1Hz",
        "breathBefore": True,
        "gain": 1.02,
        "gapAfterSec": 0.74,
        "text": "Daarna in de werkplaats: geel krijt bij het ventiel en drukloos maken tot 0 bar.",
        "displayChunks": [
            "Daarna in de werkplaats: geel krijt bij het ventiel",
            "en drukloos maken tot 0 bar.",
        ],
        "chunkTriggers": [("en", 1)],
        "spoken": "Daarna in de werkplaats: geel krijt bij het ventiel, en drukloos maken tot nul bar.",
        "accentWords": ["geel krijt", "nul bar"],
    },
    {
        "id": "s5_c2",
        "scene": 5,
        "phaseId": "F3",
        "stepTag": "STAP B2 · INNER LINER",
        "prosodyType": "question",
        "breathBefore": False,
        "gain": 1.05,
        "gapAfterSec": 0.72,
        "text": "Zie je binnenin kruimels of een schuurring? Dan is er leeg gereden: direct afkeuren!",
        "displayChunks": [
            "Zie je binnenin kruimels of een schuurring?",
            "Dan is er leeg gereden: direct afkeuren!",
        ],
        "question_part": "Zie je binnenin kruimels of een schuurring?",
        "question_rate": "+2%",
        "question_pitch": "+1Hz",
        "pause_ms": 270,
        # Lowercase 'dan' avoids English proper-noun homograph "Dan" at clause onset!
        "answer_part": "dan is er leeg gereden: direct afkeuren!",
        "answer_rate": "+1%",
        "answer_pitch": "+0Hz",
        "answerChunkTriggers": [],
        "accentWords": ["schuurring", "direct afkeuren"],
    },

    # -------------------- SCENE 6: STAP B3–B5A --------------------
    {
        "id": "s6_c1",
        "scene": 6,
        "phaseId": "F3",
        "stepTag": "STAP B3 · 6 MM & LAGE TOEREN",
        "prosodyType": "question",
        "breathBefore": True,
        "gain": 1.03,
        "gapAfterSec": 0.74,
        "text": "Is hij gaaf? Boor op 6 mm en ruw op lage toeren tegen verbrand rubber.",
        "displayChunks": [
            "Is hij gaaf? Boor op 6 mm",
            "en ruw op lage toeren tegen verbrand rubber.",
        ],
        "question_part": "Is hij gaaf?",
        "question_rate": "+2%",
        "question_pitch": "+1Hz",
        "pause_ms": 220,
        "answer_part": "Boor op zes millimeter en ruw op lage toeren tegen verbrand rubber.",
        "answer_rate": "+3%",
        "answer_pitch": "+0Hz",
        "answerChunkTriggers": [("en", 1)],
        "accentWords": ["lage toeren", "verbrand rubber"],
    },
    {
        "id": "s6_c2",
        "scene": 6,
        "phaseId": "F3",
        "stepTag": "STAP B4 · DROOG & VETVRIJ",
        "prosodyType": "two_part",
        "breathBefore": False,
        "gain": 1.03,
        "gapAfterSec": 0.44,
        "text": "Zuig stof droog weg en ontvet met voorreiniger. Nooit perslucht of WD-40: olie laat de patch los.",
        "displayChunks": [
            "Zuig stof droog weg en ontvet met voorreiniger.",
            "Nooit perslucht of WD-40: olie laat de patch los.",
        ],
        "part1": "Zuig stof droog weg en ontvet met voorreiniger.",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 440,
        "part2": "Nooit perslucht of wee-dee-veertig: olie laat de petsj los.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["voorreiniger", "nooit perslucht"],
    },
    {
        "id": "s6_c3",
        "scene": 6,
        "phaseId": "F3",
        "stepTag": "STAP B5 · 100% MAT DROGEN",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.04,
        "gapAfterSec": 0.94,
        "text": "Breng dun vulkanisatievloeistof aan en wacht tot hij mát is: nat plakken geeft gasbellen.",
        "displayChunks": [
            "Breng dun vulkanisatievloeistof aan en wacht tot hij mát is:",
            "nat plakken geeft gasbellen.",
        ],
        "part1": "Breng dun vulkanisatievloeistof aan en wacht tot hij mat is:",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 260,
        "part2": "nat plakken geeft gasbellen.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["mat is", "gasbellen"],
    },

    # -------------------- SCENE 7: STAP B5B–B6 --------------------
    {
        "id": "s7_c1",
        "scene": 7,
        "phaseId": "F4",
        "stepTag": "STAP B5B · MIDDEN → BUITEN",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.04,
        "gapAfterSec": 0.46,
        "text": "Trek de combi-prop van binnenuit door en rol van midden naar buiten, zodat alle lucht verdwijnt.",
        "displayChunks": [
            "Trek de combi-prop van binnenuit door en rol van midden naar buiten,",
            "zodat alle lucht verdwijnt.",
        ],
        "part1": "Trek de kombieprop van binnenuit door, en rol van midden naar buiten,",
        "part1_rate": "+3%",
        "part1_pitch": "+1Hz",
        "pause_ms": 740,
        "part2": "zodat alle lucht verdwijnt.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "accentWords": ["van binnenuit", "midden naar buiten"],
    },
    {
        "id": "s7_c2",
        "scene": 7,
        "phaseId": "F4",
        "stepTag": "STAP B6 · VENTIEL & KRIJT",
        "prosodyType": "declarative",
        "rate": "+3%",
        "pitch": "+1Hz",
        "breathBefore": False,
        "gain": 1.03,
        "gapAfterSec": 0.42,
        "text": "Snijd buiten vlak af, plaats een nieuw ventiel en monteer met pasta op het krijt.",
        "displayChunks": [
            "Snijd buiten vlak af, plaats een nieuw ventiel",
            "en monteer met pasta op het krijt.",
        ],
        "chunkTriggers": [("en", 1)],
        "spoken": "Snijd buiten vlak af, plaats een nieuw ventiel, en monteer met pasta op het krijt.",
        "accentWords": ["nieuw ventiel", "op het krijt"],
    },
    {
        "id": "s7_c3",
        "scene": 7,
        "phaseId": "F4",
        "stepTag": "STAP B6 · 2,3 BAR & 0 G",
        "prosodyType": "declarative",
        "rate": "+3%",
        "pitch": "+1Hz",
        "breathBefore": False,
        "gain": 1.04,
        "gapAfterSec": 0.94,
        "text": "Pomp op 2,3 bar, balanceer op 0 gram en vul de werkorder in.",
        "displayChunks": [
            "Pomp op 2,3 bar, balanceer op 0 gram",
            "en vul de werkorder in.",
        ],
        "chunkTriggers": [("en", 1)],
        "spoken": "Pomp op twee komma drie bar, balanceer op nul gram, en vul de werkorder in.",
        "accentWords": ["twee komma drie bar", "nul gram"],
    },

    # ==================== PART 4 (SCENE 8): KORTE TIPS & TRUCS + BRUG NAAR OEFENING 3 ====================
    {
        "id": "s8_c1",
        "scene": 8,
        "phaseId": "SUMMARY",
        "stepTag": "KORTE TIPS & TRUCS",
        "prosodyType": "two_part",
        "breathBefore": True,
        "gain": 1.05,
        "gapAfterSec": 0.48,
        "text": "Korte tips en trucs: recht trekken zonder draaien, droog zuigen zonder perslucht, en pas plakken als hij mát is.",
        "displayChunks": [
            "Korte tips en trucs:",
            "recht trekken zonder draaien, droog zuigen zonder perslucht,",
            "en pas plakken als hij mát is.",
        ],
        "part1": "Korte tips en trucs:",
        "part1_rate": "+1%",
        "part1_pitch": "+1Hz",
        "pause_ms": 230,
        "part2": "recht trekken zonder draaien, droog zuigen zonder perslucht, en pas plakken als hij mat is.",
        "part2_rate": "+2%",
        "part2_pitch": "+0Hz",
        "part2ChunkTriggers": [("en", 1)],
        "accentWords": ["tips en trucs", "zonder draaien", "zonder perslucht", "mat is"],
    },
    {
        "id": "s8_c2",
        "scene": 8,
        "phaseId": "SUMMARY",
        "stepTag": "START OEFENING 3",
        "prosodyType": "ritardando",
        "rate": "+0%",
        "pitch": "+0Hz",
        "breathBefore": True,
        "gain": 1.06,
        "gapAfterSec": 0.86,
        "text": "Pak de stappenkaart, start Oefening 3 en voer beide reparaties zelf uit!",
        "displayChunks": [
            "Pak de stappenkaart, start Oefening 3",
            "en voer beide reparaties zelf uit!",
        ],
        "chunkTriggers": [("en", 1)],
        "spoken": "Pak de stappenkaart, start Oefening drie, en voer beide reparaties zelf uit!",
        "accentWords": ["stappenkaart", "Oefening drie", "zelf uit"],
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


# -------------------- DSP & Single-Pass Formant-Safe WSOLA Prosody --------------------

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
                # 1-sample step eliminates 4-sample phase quantization buzz!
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
    """
    Composes all focus accents, list continuation rises, supplemental question lift,
    and declarative tail settle into ONE single-pass formant-safe WSOLA curve
    strictly clamped to [-0.85, +1.25] semitones (never double-resampling!).
    """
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


def apply_tail_ritardando(x: np.ndarray, tail_sec: float = 1.25, stretch: float = 1.055, sr: int = SR) -> np.ndarray:
    """Gentle 1-sample-correlated phrase-final ritardando (pitch-neutral time-stretch)."""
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


def synth_whoosh(rng: np.random.Generator, vel: float = 0.060, dur: float = 0.34) -> tuple[np.ndarray, np.ndarray]:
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


def synth_intro_slam(rng: np.random.Generator, vel: float = 0.125) -> tuple[np.ndarray, np.ndarray]:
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


def synth_phase_stinger(rng: np.random.Generator, vel: float = 0.082, emerald: bool = False) -> tuple[np.ndarray, np.ndarray]:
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


def synth_fanfare(vel: float = 0.100) -> tuple[np.ndarray, np.ndarray]:
    dur = 1.45
    n = int(dur * SR)
    out_l = np.zeros(n, dtype=np.float64)
    out_r = np.zeros(n, dtype=np.float64)
    notes = [72, 76, 79, 83, 86]
    for i, m in enumerate(notes):
        sl, sr_ = synth_rhodes_note(midi_to_hz(m), 1.05, vel=vel * (0.85 + 0.05 * i), pan=-0.35 + 0.18 * i)
        add_stereo(out_l, out_r, sl, sr_, i * 0.072)
    return out_l, out_r


# -------------------- Spotlight Workshop Foley Synthesizers --------------------

def synth_tire_air_hiss(rng: np.random.Generator, dur: float = 0.85, vel: float = 0.130, decay: float = 2.8) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    noise = fft_filter(rng.standard_normal(n), low_cut=1750.0, high_cut=7200.0, body_hz=3400.0, body_db=4.5)
    noise = noise / max(float(np.max(np.abs(noise))), 1e-6)
    env = np.minimum(1.0, t / 0.035) * np.exp(-t * decay)
    sig = noise * env * vel
    return sig * 1.04, sig * 0.96


def synth_soapy_bubbles(rng: np.random.Generator, dur: float = 0.70, vel: float = 0.120, with_bubbles: bool = True) -> tuple[np.ndarray, np.ndarray]:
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
                pop = np.sin(phase) * np.exp(-tb * 145.0) * 0.50
                pan = float(rng.uniform(-0.16, 0.16))
                out_l[bi : bi + bn] += pop * (1.0 - pan)
                out_r[bi : bi + bn] += pop * (1.0 + pan)
    return out_l * vel, out_r * vel


def synth_reamer_rasp(rng: np.random.Generator, dur: float = 0.80, vel: float = 0.150) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    coarse = fft_filter(rng.standard_normal(n), low_cut=420.0, high_cut=3800.0, body_hz=1180.0, body_db=5.0)
    coarse = coarse / max(float(np.max(np.abs(coarse))), 1e-6)
    strokes = np.abs(np.sin(math.pi * 3.0 * t / dur)) ** 1.25
    teeth = 0.55 + 0.45 * (np.sin(2.0 * math.pi * 84.0 * t) ** 4)
    edge = np.minimum(1.0, t / 0.025) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.04))
    sig = coarse * strokes * teeth * edge * vel
    return sig * 1.03, sig * 0.97


def synth_plug_loop_plop(rng: np.random.Generator, dur: float = 0.22, vel: float = 0.180) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_thump = 132.0 + 215.0 * np.exp(-t * 55.0)
    thump = np.sin(2.0 * math.pi * np.cumsum(f_thump) / SR) * np.exp(-t * 24.0)
    pop = 0.48 * np.sin(2.0 * math.pi * (420.0 + 340.0 * np.minimum(1.0, t / 0.018)) * t) * np.exp(-t * 115.0)
    fric = fft_filter(rng.standard_normal(n), low_cut=260.0, high_cut=1800.0)
    fric = fric / max(float(np.max(np.abs(fric))), 1e-6) * np.exp(-t * 90.0) * 0.30
    sig = (thump + pop + fric) * np.minimum(1.0, t / 0.004) * vel
    return sig, sig


def synth_knife_trim_slice(rng: np.random.Generator, dur: float = 0.28, vel: float = 0.128) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    shear = fft_filter(rng.standard_normal(n), low_cut=900.0, high_cut=4600.0, body_hz=2100.0, body_db=4.0)
    shear = shear / max(float(np.max(np.abs(shear))), 1e-6)
    env = np.sin(math.pi * t / dur) ** 1.6
    snap = np.sin(2.0 * math.pi * 320.0 * np.maximum(0.0, t - 0.16)) * np.exp(-np.maximum(0.0, t - 0.16) * 85.0) * (t > 0.16)
    sig = (shear * env * 0.72 + snap * 0.38) * vel
    return sig * 0.96, sig * 1.04


def synth_low_rpm_drill_buff(rng: np.random.Generator, dur: float = 0.86, vel: float = 0.135) -> tuple[np.ndarray, np.ndarray]:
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


def synth_vacuum_clean(rng: np.random.Generator, dur: float = 0.46, vel: float = 0.115) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    air = fft_filter(rng.standard_normal(n), low_cut=350.0, high_cut=2900.0, body_hz=820.0, body_db=3.5)
    air = air / max(float(np.max(np.abs(air))), 1e-6)
    turbine = 0.25 * np.sin(2.0 * math.pi * 235.0 * t)
    env = np.minimum(1.0, t / 0.06) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
    sig = (air * 0.75 + turbine) * env * vel
    return sig * 1.02, sig * 0.98


def synth_stitcher_roller(rng: np.random.Generator, dur: float = 0.76, vel: float = 0.138) -> tuple[np.ndarray, np.ndarray]:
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
            ticks[i0 : i0 + tn] += np.sin(2.0 * math.pi * 1450.0 * dt) * np.exp(-dt * 210.0) * 0.48
    sig = (rumble + ticks) * pass_env * vel
    pass_idx = np.floor(4.0 * t / dur)
    pass_prog = (4.0 * t / dur) - pass_idx
    pan = np.where(pass_idx % 2 == 0, 0.28 * pass_prog, -0.28 * pass_prog)
    return sig * (1.0 - pan), sig * (1.0 + pan)


def synth_air_compressor(rng: np.random.Generator, dur: float = 0.72, vel: float = 0.125) -> tuple[np.ndarray, np.ndarray]:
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
        chuck[ci:] = (np.sin(2.0 * math.pi * 1920.0 * dt) + 0.6 * np.sin(2.0 * math.pi * 3100.0 * dt)) * np.exp(-dt * 130.0) * 0.45
    sig = ((piston + hose) * np.clip(env, 0.0, 1.0) + chuck) * vel
    return sig * 1.02, sig * 0.98


def synth_balancer_spin_lock(dur: float = 0.78, vel: float = 0.118) -> tuple[np.ndarray, np.ndarray]:
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float64) / SR
    f_spin = 128.0 * np.exp(-t * 1.5) + 42.0
    whir = np.sin(2.0 * math.pi * np.cumsum(f_spin) / SR) * np.minimum(1.0, t / 0.05) * np.exp(-t * 2.6) * 0.45
    beep = np.zeros(n, dtype=np.float64)
    bi = int(round(0.48 * SR))
    if bi < n - 20:
        tb = np.arange(n - bi, dtype=np.float64) / SR
        beep[bi:] = np.sin(2.0 * math.pi * 1046.5 * tb) * np.exp(-tb * 13.0) * 0.58
    sig = (whir + beep) * vel
    return sig * 0.97, sig * 1.03


# -------------------- Edge-TTS Synthesis, Multiband Music & Speech-Aware Foley Ducking --------------------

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
    """
    Preserves 100% foley punch inside silence spotlights (`smooth_speech < 0.15`)
    while gently ducking `1.0–6.5 kHz` by `-42%` during active speech so broadband
    air hiss, bubbles, and compressor SFX never mask Dutch voiceless consonants.
    """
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
    """Transparent soft-knee transient tamer applied ONLY to `sfx` (never crushing voice dynamics)."""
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


def build_speech_pocket_envelope(vo_dry: np.ndarray, sr: int = SR) -> np.ndarray:
    n = len(vo_dry)
    if n == 0:
        return vo_dry.copy()
    rms_win = max(1, int(0.030 * sr))
    env = np.sqrt(np.maximum(0.0, _fast_boxcar_same(vo_dry ** 2, rms_win)) + 1e-12)
    active = (env > 0.016).astype(np.float64)
    bridge_win = max(1, int(0.14 * sr))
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
    if str(work_parent.resolve()).startswith("/tmp"):
        raise ValueError(f"Disk hygiene violation: scratch_dir must not be under /tmp ({work_parent})")
    work_parent.mkdir(parents=True, exist_ok=True)

    for c in VO_CUES:
        assert len(c["text"]) <= 135, f"Cue {c['id']} exceeds 135 chars ({len(c['text'])})"
        assert " ".join(c["displayChunks"]) == c["text"], f"Cue {c['id']} displayChunks mismatch text"
        for field in ("text", "spoken", "question_part", "answer_part", "part1", "part2"):
            val = (c.get(field) or "").lower()
            assert "github" not in val and "http" not in val and ".io" not in val, f"Forbidden URL in {c['id']}.{field}"

    processed_segments: list[dict] = []

    with tempfile.TemporaryDirectory(prefix="bp3_v5_tts_", dir=str(work_parent)) as td:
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
                        cue.get("question_rate", "+2%"),
                        cue.get("question_pitch", "+1Hz"),
                    ))
                    tasks.append(_job(
                        f"{cue['id']}_a",
                        cue["answer_part"],
                        td_path / f"vo_{idx:02d}_a.mp3",
                        cue.get("answer_rate", "+2%"),
                        cue.get("answer_pitch", "+0Hz"),
                    ))
                elif ptype == "two_part":
                    tasks.append(_job(
                        f"{cue['id']}_p1",
                        cue["part1"],
                        td_path / f"vo_{idx:02d}_p1.mp3",
                        cue.get("part1_rate", "+3%"),
                        cue.get("part1_pitch", "+1Hz"),
                    ))
                    tasks.append(_job(
                        f"{cue['id']}_p2",
                        cue["part2"],
                        td_path / f"vo_{idx:02d}_p2.mp3",
                        cue.get("part2_rate", "+2%"),
                        cue.get("part2_pitch", "+0Hz"),
                    ))
                else:
                    tasks.append(_job(
                        cue["id"],
                        cue["spoken"],
                        td_path / f"vo_{idx:02d}.mp3",
                        cue.get("rate", "+2%"),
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

                q_foci: list[tuple[float, float, float]] = []
                a_foci: list[tuple[float, float, float]] = []
                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    q_win = find_phrase_window(q_words, phrase, q_trim, len(q_raw) / SR)
                    a_win = find_phrase_window(a_words, phrase, a_trim, len(a_raw) / SR)
                    if q_win is not None:
                        q_foci.append((q_win[0], q_win[1], 1.00))
                        matched_accents += 1
                    elif a_win is not None:
                        a_foci.append((a_win[0], a_win[1], 1.08))
                        matched_accents += 1

                # Single-pass formant-safe WSOLA per segment!
                q_raw = compose_prosody_curve(q_raw, focus_windows=q_foci, tail_lift_st=0.68, tail_sec=0.36)
                a_raw = compose_prosody_curve(a_raw, focus_windows=a_foci, tail_lift_st=-0.62, tail_sec=0.40)

                pause_sec = float(cue.get("pause_ms", 260)) / 1000.0
                pause_samples = int(round(pause_sec * SR))
                q_dur = len(q_raw) / SR
                rel_pause_win = (q_dur, q_dur + pause_sec)
                raw = np.concatenate([q_raw, np.zeros(pause_samples, dtype=np.float64), a_raw])

                if cid == "s6_c1":
                    for trig_word, occ in cue.get("answerChunkTriggers", []):
                        ans_on = find_word_onset(a_words, trig_word, occ, a_trim)
                        if ans_on is not None:
                            rel_chunk_splits.append(q_dur + pause_sec + ans_on)
                        else:
                            rel_chunk_splits.append(q_dur + pause_sec + 0.45 * (len(a_raw) / SR))
                else:
                    rel_chunk_splits.append(q_dur + pause_sec)
                    for trig_word, occ in cue.get("answerChunkTriggers", []):
                        ans_on = find_word_onset(a_words, trig_word, occ, a_trim)
                        if ans_on is not None:
                            rel_chunk_splits.append(q_dur + pause_sec + ans_on)
                        else:
                            rel_chunk_splits.append(q_dur + pause_sec + 0.50 * (len(a_raw) / SR))

            elif ptype == "two_part":
                p1_raw, p1_trim = decode_and_trim_mp3(td_path / f"vo_{idx:02d}_p1.mp3")
                p2_raw, p2_trim = decode_and_trim_mp3(td_path / f"vo_{idx:02d}_p2.mp3")
                p1_words = word_map[f"{cid}_p1"]
                p2_words = word_map[f"{cid}_p2"]

                p1_foci: list[tuple[float, float, float]] = []
                p2_foci: list[tuple[float, float, float]] = []
                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    w1 = find_phrase_window(p1_words, phrase, p1_trim, len(p1_raw) / SR)
                    w2 = find_phrase_window(p2_words, phrase, p2_trim, len(p2_raw) / SR)
                    if w1 is not None:
                        p1_foci.append((w1[0], w1[1], 1.05))
                        matched_accents += 1
                    elif w2 is not None:
                        p2_foci.append((w2[0], w2[1], 1.05))
                        matched_accents += 1

                p1_tail = 0.48 if cue["part1"].rstrip().endswith((",", ":")) else -0.45
                p1_raw = compose_prosody_curve(p1_raw, focus_windows=p1_foci, tail_lift_st=p1_tail, tail_sec=0.30)
                p2_raw = compose_prosody_curve(p2_raw, focus_windows=p2_foci, tail_lift_st=-0.65, tail_sec=0.42)
                p2_raw = p2_raw * 0.988

                pause_sec = float(cue.get("pause_ms", 250)) / 1000.0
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
                        rel_chunk_splits.append(p1_dur + pause_sec + 0.55 * (len(p2_raw) / SR))

            else:
                raw, trim_lead = decode_and_trim_mp3(td_path / f"vo_{idx:02d}.mp3")
                words = word_map[cid]
                seg_dur_now = len(raw) / SR

                foci: list[tuple[float, float, float]] = []
                for phrase in cue.get("accentWords", []):
                    total_accents += 1
                    win_found = find_phrase_window(words, phrase, trim_lead, seg_dur_now)
                    if win_found is not None:
                        foci.append((win_found[0], win_found[1], 1.08))
                        matched_accents += 1

                list_wins: list[tuple[float, float, float]] = []
                if ptype == "list":
                    for l_idx, l_phrase in enumerate(cue.get("listWords", [])):
                        lw = find_phrase_window(words, l_phrase, trim_lead, seg_dur_now)
                        if lw is not None:
                            list_wins.append((lw[0], lw[1], 0.80 + 0.22 * l_idx))

                drop_st = -0.75 if ptype == "ritardando" else -0.62
                tail_d = 0.48 if ptype == "ritardando" else 0.40
                # Single-pass WSOLA (no 65 ms raw-zero splices!)
                raw = compose_prosody_curve(
                    raw,
                    focus_windows=foci,
                    list_windows=list_wins,
                    tail_lift_st=drop_st,
                    tail_sec=tail_d,
                )

                pre_rit_dur = len(raw) / SR
                if ptype == "ritardando":
                    raw = apply_tail_ritardando(raw, tail_sec=1.25, stretch=1.055)
                rit_scale = (len(raw) / SR) / max(pre_rit_dur, 1e-4)

                for trig_word, occ in cue.get("chunkTriggers", []):
                    onset = find_word_onset(words, trig_word, occ, trim_lead)
                    if onset is not None:
                        if ptype == "ritardando" and onset > pre_rit_dur - 1.25:
                            onset *= rit_scale
                        rel_chunk_splits.append(onset)
                    else:
                        rel_chunk_splits.append(0.5 * (len(raw) / SR))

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
            if rms > 1e-4:
                target_rms = 0.162 * ((rms / 0.162) ** 0.56) * float(cue.get("gain", 1.0))
                raw = raw * (target_rms / rms)
                # Transparent studio condenser micro-plosive ceiling (~8.8 dB above cue RMS)
                raw = soft_knee_tame_sfx(raw, knee=target_rms * 2.15, ceiling=target_rms * 2.75)
            peak = float(np.max(np.abs(raw))) if len(raw) else 0.0
            if peak > 0.90:
                raw = raw * (0.90 / peak)

            processed_segments.append({
                "cue": cue,
                "raw": raw,
                "durSec": len(raw) / SR,
                "relPauseWin": rel_pause_win,
                "relChunkSplits": rel_chunk_splits,
            })

        print(f"[audio/vo] WordBoundary focus-accent alignment: {matched_accents}/{total_accents} phrases matched")
        assert matched_accents == total_accents, (
            f"Expected 100% WordBoundary phrase match, got {matched_accents}/{total_accents}"
        )

    major_phase_scenes = {2, 3, 5, 7, 8}
    intro_lead = 0.30

    def _effective_gap(seg_idx: int, scale: float) -> float:
        cue = processed_segments[seg_idx]["cue"]
        base_g = float(cue.get("gapAfterSec", 0.50)) * scale
        if seg_idx + 1 < len(processed_segments):
            next_sc = int(processed_segments[seg_idx + 1]["cue"]["scene"])
            if next_sc != int(cue["scene"]):
                # Asymmetric breath clearance floor: 0.34s pre-cut + 0.58s post-cut = 0.92s on major stingers!
                min_gap = 0.92 if next_sc in major_phase_scenes else 0.72
                return max(min_gap, base_g)
        return base_g

    def _compute_total(scale: float) -> float:
        t = intro_lead * max(0.80, scale)
        for s_i, seg in enumerate(processed_segments):
            t += seg["durSec"]
            t += _effective_gap(s_i, scale)
        return t

    speech_sum = sum(s["durSec"] for s in processed_segments)
    est_total = _compute_total(1.0)
    print(f"[audio/timing] Segments sum (incl. silence spotlights)={speech_sum:.2f}s, natural 1.0x timeline={est_total:.2f}s")
    gap_scale = 1.0
    if est_total > 118.20:
        for try_s in np.linspace(0.99, 0.45, 109):
            if _compute_total(float(try_s)) <= 118.10:
                gap_scale = float(try_s)
                break
        else:
            gap_scale = 0.45
        print(f"[audio/guard] Scaling inter-cue gaps by {gap_scale:.3f} to keep totalDurationSec <= 118.2s")

    raw_total_dur = _compute_total(gap_scale)
    total_frames = int(math.ceil(raw_total_dur * FPS))
    max_allowed_frames = int(119.0 * FPS)
    assert total_frames <= max_allowed_frames, f"Duration {total_frames / FPS:.3f}s exceeds 119.0s (< 120.0s) guard"
    assert total_frames >= int(112.0 * FPS), f"Duration {total_frames / FPS:.3f}s shorter than 112.0s floor"
    total_duration_sec = round(total_frames / float(FPS), 6)
    n_samples = total_frames * (SR // FPS)

    vo_dry = np.zeros(n_samples, dtype=np.float64)
    breath_rng = np.random.default_rng(20261270)

    cues_out: list[dict] = []
    cursor = intro_lead * max(0.80, gap_scale)
    prev_end = 0.0

    for idx, seg in enumerate(processed_segments):
        cue = seg["cue"]
        sc = cue["scene"]
        start_s = cursor
        raw = seg["raw"]
        end_s = start_s + len(raw) / SR
        gap_after = _effective_gap(idx, gap_scale)
        cursor = end_s + gap_after

        breath_win: list[float] | None = None
        if cue["breathBefore"] and (start_s - prev_end) >= 0.22:
            b_dur = float(breath_rng.uniform(0.136, 0.146))
            b_gap = 0.045
            b_start = start_s - b_dur - b_gap
            if b_start >= prev_end + 0.025 and b_start >= 0.0:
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
            "phaseId": cue["phaseId"],
            "stepTag": cue["stepTag"],
            "prosodyType": cue["prosodyType"],
            "breathSec": breath_win,
            "startSec": round(start_s, 3),
            "endSec": round(end_s, 3),
            "pauseWinSec": pause_win_sec,
            "text": cue["text"],
            "chunks": chunks_meta,
        })
        gap_before = (start_s - prev_end) if idx > 0 else start_s
        pw_info = f" [spotlight {pause_win_sec[1]-pause_win_sec[0]:.2f}s]" if pause_win_sec and (pause_win_sec[1]-pause_win_sec[0]) >= 0.40 else ""
        print(
            f"[audio/cue] {cue['id']:6s} Sc{sc} [{cue['phaseId']:7s}] "
            f"(+{gap_before:4.2f}s gap) {start_s:6.2f}s -> {end_s:6.2f}s ({end_s - start_s:4.2f}s){pw_info}"
        )
        prev_end = end_s

    # Asymmetric Scene Boundaries: sc.startSec = prev_end + 0.34s so speech starts at sc.startSec + 0.58s
    # on major phase stingers (stinger chime decays by +0.28s, leaving quiet pocket [+0.39..+0.53s] for breath!)
    scenes_out: list[dict] = []
    sc_start_frames: list[int] = [0]
    for s_idx in range(1, len(SCENE_DEFS)):
        sc_num = SCENE_DEFS[s_idx]["scene"]
        prev_sc_cues = [c for c in cues_out if c["scene"] == SCENE_DEFS[s_idx - 1]["scene"]]
        cur_sc_cues = [c for c in cues_out if c["scene"] == sc_num]
        prev_e = prev_sc_cues[-1]["endSec"]
        cur_s = cur_sc_cues[0]["startSec"]
        if sc_num in major_phase_scenes:
            cut_sec = min(cur_s - 0.56, prev_e + 0.34)
            cut_sec = max(prev_e + 0.24, cut_sec)
        else:
            cut_sec = min(cur_s - 0.38, prev_e + 0.32)
            cut_sec = max(prev_e + 0.20, cut_sec)
        sc_start_frames.append(int(round(cut_sec * FPS)))

    for s_idx, s_def in enumerate(SCENE_DEFS):
        sc_num = s_def["scene"]
        sc_cues = [c for c in cues_out if c["scene"] == sc_num]
        sc_start_frame = sc_start_frames[s_idx]
        sc_end_frame = total_frames if s_idx == len(SCENE_DEFS) - 1 else sc_start_frames[s_idx + 1]
        scenes_out.append({
            "scene": sc_num,
            "id": s_def["id"],
            "title": s_def["title"],
            "partBadge": s_def["partBadge"],
            "phaseId": s_def["phaseId"],
            "mood": s_def["mood"],
            "startSec": round(sc_start_frame / float(FPS), 4),
            "endSec": round(sc_end_frame / float(FPS), 4),
            "startFrame": sc_start_frame,
            "endFrame": sc_end_frame,
            "xfadeInSec": 0.0 if s_idx == 0 else 0.32,
            "cueIds": [c["id"] for c in sc_cues],
        })

    phases_out: list[dict] = []
    for p_def in PHASE_DEFS:
        pid = p_def["id"]
        p_scenes = [s for s in scenes_out if s["phaseId"] == pid]
        phases_out.append({
            **p_def,
            "startSec": p_scenes[0]["startSec"],
            "endSec": p_scenes[-1]["endSec"],
        })

    wave_bars = compute_wave_bars_60fps(vo_dry, total_frames, cues_out)
    smooth_speech = build_speech_pocket_envelope(vo_dry)
    vo_l, vo_r = add_studio_booth_ambience(vo_dry)

    # 112 BPM Musical Bed with multiband vocal-pocket ducking
    rng = np.random.default_rng(20261227)
    music_l = np.zeros(n_samples, dtype=np.float64)
    music_r = np.zeros(n_samples, dtype=np.float64)

    bpm = 112.0
    beat = 60.0 / bpm
    bar = 4.0 * beat
    finale_start = float(cues_out[-1]["startSec"])
    num_bars = int(math.ceil(finale_start / bar))

    chords = [
        (48, [60, 64, 67, 71, 74]),
        (45, [57, 60, 64, 67, 71]),
        (41, [53, 57, 60, 64, 67]),
        (43, [55, 59, 62, 64, 69]),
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
        is_soft_intro = b < 2
        is_workshop_lift = 24 <= b <= 44
        bar_dur = min(bar, max(0.35, finale_start - bar_t))

        pad_freqs = [midi_to_hz(m) for m in chord_notes[:4]]
        pad_l, pad_r = synth_warm_pad(pad_freqs, bar_dur * 1.03, vel=0.048)
        add_stereo(music_l, music_r, pad_l, pad_r, bar_t)

        chord_vel = 0.075 if is_soft_intro else (0.085 if is_workshop_lift else 0.080)
        for idx_n, m in enumerate(chord_notes):
            pan = -0.35 + 0.175 * idx_n
            sl, sr_ = synth_rhodes_note(midi_to_hz(m), bar_dur * 0.96, vel=chord_vel, pan=pan)
            add_stereo(music_l, music_r, sl, sr_, bar_t + idx_n * 0.016)

        if bar_t + 2.6 * beat < finale_start:
            for idx_n, m in enumerate(chord_notes[1:]):
                sl, sr_ = synth_rhodes_note(midi_to_hz(m), beat * 1.35, vel=0.042, pan=0.25 - 0.15 * idx_n)
                add_stereo(music_l, music_r, sl, sr_, bar_t + 2.5 * beat + idx_n * 0.01)

        bass_vel = 0.180 if is_soft_intro else 0.205
        bl, br = synth_bass_note(midi_to_hz(root_midi - 12), min(beat * 1.9, bar_dur), vel=bass_vel)
        add_stereo(music_l, music_r, bl, br, bar_t)
        if bar_t + 2.6 * beat < finale_start:
            bl2, br2 = synth_bass_note(midi_to_hz(root_midi - 12), beat * 1.25, vel=bass_vel * 0.8)
            add_stereo(music_l, music_r, bl2, br2, bar_t + 2.5 * beat)

        perc_scale = 0.76 if is_soft_intro else (1.00 if is_workshop_lift else 0.88)
        for kb in (0.0, 2.0):
            if bar_t + kb * beat < finale_start - 0.12:
                kl, kr = synth_kick(vel=0.185 * perc_scale)
                add_stereo(music_l, music_r, kl, kr, bar_t + kb * beat)
        for rb in (1.0, 3.0):
            if bar_t + rb * beat < finale_start - 0.12:
                rl, rr = synth_rim(rng, vel=0.048 * perc_scale)
                add_stereo(music_l, music_r, rl, rr, bar_t + rb * beat)
        for eighth in range(8):
            if bar_t + eighth * 0.5 * beat < finale_start - 0.10:
                vel = (0.026 if eighth % 2 == 0 else 0.015) * perc_scale
                sh_l, sh_r = synth_shaker(rng, vel=vel, pan=0.22 if eighth % 2 == 0 else -0.18)
                add_stereo(music_l, music_r, sh_l, sh_r, bar_t + eighth * 0.5 * beat)

        if 1 <= b < num_bars - 1:
            mel_vel = 0.058 if is_workshop_lift else 0.050
            for step_b, note_m in melody_patterns[b % 4]:
                t_note = bar_t + step_b * beat
                if t_note < finale_start - 0.2:
                    pl_l, pl_r = synth_pluck(midi_to_hz(note_m), 0.55, vel=mel_vel, pan=0.18)
                    add_stereo(music_l, music_r, pl_l, pl_r, t_note)
                    add_stereo(music_l, music_r, pl_r * 0.28, pl_l * 0.28, t_note + 0.5 * beat)

    fin_dur = max(1.5, total_duration_sec - finale_start - 0.04)
    fin_pad_notes = [midi_to_hz(m) for m in (60, 64, 67, 71, 74)]
    fpad_l, fpad_r = synth_warm_pad(fin_pad_notes, fin_dur, vel=0.068, release_s=1.35)
    add_stereo(music_l, music_r, fpad_l, fpad_r, finale_start)
    fbass_l, fbass_r = synth_bass_note(midi_to_hz(36), fin_dur * 0.95, vel=0.200, decay_rate=0.72)
    add_stereo(music_l, music_r, fbass_l, fbass_r, finale_start)

    for idx_n, m in enumerate([60, 64, 67, 71, 74, 79]):
        pan = -0.45 + 0.18 * idx_n
        rl, rr = synth_rhodes_note(midi_to_hz(m), max(0.5, fin_dur - idx_n * 0.03), vel=0.082, pan=pan, decay_rate=0.68)
        add_stereo(music_l, music_r, rl, rr, finale_start + idx_n * 0.034)

    for idx_n, m in enumerate((83, 86)):
        bl_s, br_s = synth_pluck(midi_to_hz(m), 1.4, vel=0.048, pan=-0.2 + 0.4 * idx_n)
        add_stereo(music_l, music_r, bl_s, br_s, finale_start + 0.24 + idx_n * 0.09)

    music_l = fft_filter(music_l, high_cut=4600.0)
    music_r = fft_filter(music_r, high_cut=4600.0)
    music_l, music_r = apply_multiband_vocal_pocket_ducking(music_l, music_r, smooth_speech)

    # Spotlight-Aligned Workshop Foley Suite
    cue_by_id = {c["id"]: c for c in cues_out}
    sfx_l = np.zeros(n_samples, dtype=np.float64)
    sfx_r = np.zeros(n_samples, dtype=np.float64)

    def _pw_start(cid: str) -> float:
        pw = cue_by_id[cid].get("pauseWinSec")
        return round(pw[0] + 0.02, 3) if pw else round(cue_by_id[cid]["startSec"] + 1.4, 3)

    foley_events = [
        {"type": "tire_air_hiss", "scene": 1, "startSec": round(cue_by_id["s1_c1"]["startSec"] + 1.15, 3), "durSec": 0.78, "gain": 0.125},
        {"type": "soapy_bubbles", "scene": 2, "startSec": _pw_start("s2_c3"), "durSec": 0.64, "gain": 0.115, "bubbles": True},
        {"type": "soapy_bubbles", "scene": 3, "startSec": round(cue_by_id["s3_c1"]["startSec"] + 0.45, 3), "durSec": 0.62, "gain": 0.115, "bubbles": True},
        # Spotlight 1: Post-A1 air hiss
        {"type": "tire_air_hiss", "scene": 3, "startSec": round(cue_by_id["s3_c1"]["endSec"] + 0.03, 3), "durSec": 0.74, "gain": 0.138},
        # Spotlight 2: Mid-A2 silence -> 3x rhythmic reamer rasps
        {"type": "reamer_rasp", "scene": 3, "startSec": _pw_start("s3_c2"), "durSec": 0.76, "gain": 0.155},
        # Spotlight 3: Mid-A4 silence -> crisp borg-lus snap PLOP + post-cue echo
        {"type": "plug_loop_plop", "scene": 3, "startSec": _pw_start("s3_c4"), "durSec": 0.22, "gain": 0.185},
        {"type": "plug_loop_plop", "scene": 3, "startSec": round(cue_by_id["s3_c4"]["endSec"] + 0.08, 3), "durSec": 0.20, "gain": 0.150},
        # Spotlight 4: Mid-A5 knife trim slice + compressor inflation
        {"type": "knife_trim_slice", "scene": 4, "startSec": _pw_start("s4_c1"), "durSec": 0.26, "gain": 0.130},
        {"type": "air_compressor", "scene": 4, "startSec": round(cue_by_id["s4_c1"]["endSec"] - 0.55, 3), "durSec": 0.68, "gain": 0.122},
        {"type": "soapy_bubbles", "scene": 4, "startSec": _pw_start("s4_c2"), "durSec": 0.46, "gain": 0.095, "bubbles": False},
        # Spotlight 5: Post-B1 valve core 0 bar deflation hiss
        {"type": "tire_air_hiss", "scene": 5, "startSec": round(cue_by_id["s5_c1"]["endSec"] - 0.06, 3), "durSec": 0.76, "gain": 0.138},
        # Spotlight 6: Post-B3 low-RPM buffing motor
        {"type": "low_rpm_drill_buff", "scene": 6, "startSec": round(cue_by_id["s6_c1"]["endSec"] - 0.08, 3), "durSec": 0.80, "gain": 0.138},
        # Spotlight 7: Mid-B4 dry vacuum suction
        {"type": "vacuum_clean", "scene": 6, "startSec": _pw_start("s6_c2"), "durSec": 0.44, "gain": 0.120},
        # Spotlight 8: Mid-B5b 4x stitcher roller passes
        {"type": "stitcher_roller", "scene": 7, "startSec": _pw_start("s7_c1"), "durSec": 0.74, "gain": 0.145},
        # Spotlight 9: B6b compressor + post-B6b balancer spin-down & 0g beep
        {"type": "air_compressor", "scene": 7, "startSec": round(cue_by_id["s7_c3"]["startSec"] + 0.20, 3), "durSec": 0.66, "gain": 0.112},
        {"type": "balancer_spin_lock", "scene": 7, "startSec": round(cue_by_id["s7_c3"]["endSec"] + 0.02, 3), "durSec": 0.76, "gain": 0.126},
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

    # Cold-Open 3D Wheel Slam + Intro Split Wipe
    isl_l, isl_r = synth_intro_slam(foley_rng, vel=0.125)
    add_stereo(sfx_l, sfx_r, isl_l, isl_r, 0.02)
    iw_l, iw_r = synth_whoosh(foley_rng, vel=0.072, dur=0.34)
    add_stereo(sfx_l, sfx_r, iw_l, iw_r, max(0.0, cue_by_id["s1_c2"]["startSec"] - 0.18))

    # Major Phase Diagonal Speed-Slash Stingers vs Internal Camera Whip-Pan Whooshes
    for sc in scenes_out[1:]:
        sc_num = int(sc["scene"])
        if sc_num in major_phase_scenes:
            stl, str_ = synth_phase_stinger(foley_rng, vel=0.082, emerald=(sc_num >= 5))
            add_stereo(sfx_l, sfx_r, stl, str_, max(0.0, sc["startSec"] - 0.24))
        else:
            wl, wr = synth_whoosh(foley_rng, vel=0.058, dur=0.30)
            add_stereo(sfx_l, sfx_r, wl, wr, max(0.0, sc["startSec"] - 0.15))

    for whip_cid in ("s2_c3", "s5_c2", "s7_c2"):
        wl, wr = synth_whoosh(foley_rng, vel=0.052, dur=0.26)
        add_stereo(sfx_l, sfx_r, wl, wr, max(0.0, cue_by_id[whip_cid]["startSec"] - 0.20))

    fan_l, fan_r = synth_fanfare(vel=0.098)
    add_stereo(sfx_l, sfx_r, fan_l, fan_r, scenes_out[-1]["startSec"] + 0.06)

    # Speech-aware high-band foley ducking + SFX-only soft-knee transient taming
    sfx_l, sfx_r = apply_speech_aware_foley_ducking(sfx_l, sfx_r, smooth_speech)
    sfx_l = soft_knee_tame_sfx(sfx_l, knee=0.125, ceiling=0.195)
    sfx_r = soft_knee_tame_sfx(sfx_r, knee=0.125, ceiling=0.195)

    # Natural pedagogical dynamic contour across chapters, WAAROM reflections & spotlights (LRA ~ 4.5-5.2 LU!)
    t_axis = np.arange(n_samples, dtype=np.float64) / SR
    vo_dyn = np.ones(n_samples, dtype=np.float64)
    cue_dyn_map = {
        "s1_c1": 1.14, "s1_c2": 1.10,
        "s2_c1": 0.94, "s2_c2": 0.78, "s2_c3": 0.84,
        "s3_c1": 1.04, "s3_c2": 0.98, "s3_c3": 0.80, "s3_c4": 1.06,
        "s4_c1": 0.82, "s4_c2": 0.73,
        "s5_c1": 0.92, "s5_c2": 1.10,
        "s6_c1": 0.86, "s6_c2": 0.75, "s6_c3": 0.78,
        "s7_c1": 1.10, "s7_c2": 0.94, "s7_c3": 1.02,
        "s8_c1": 1.06, "s8_c2": 1.14,
    }
    for cm in cues_out:
        i0 = max(0, int(round(cm["startSec"] * SR)))
        i1 = min(n_samples, int(round(cm["endSec"] * SR)))
        cg = cue_dyn_map.get(cm["id"], 0.95)
        vo_dyn[i0:i1] = cg
        # Smooth 35ms ramp at edges
        rf = min(int(0.035 * SR), (i1 - i0) // 4)
        if rf > 4:
            vo_dyn[i0 : i0 + rf] = np.linspace(1.0, cg, rf)
            vo_dyn[i1 - rf : i1] = np.linspace(cg, 1.0, rf)

    mus_dyn = 0.56 + 0.16 * np.cos(2.0 * math.pi * t_axis / max(24.0, total_duration_sec))

    # Pure linear bus sum (ZERO whole-bus tanh/soft-clipping on voice!)
    mix_l = vo_l * vo_dyn + music_l * mus_dyn + sfx_l * 0.80
    mix_r = vo_r * vo_dyn + music_r * mus_dyn + sfx_r * 0.80

    # Gentle outlier peak trim ONLY above 99.90th percentile so crest factor stays <= 12.2 dB (100% linear loudnorm!)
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
    scale = target_peak / peak
    mix_l = mix_l * scale
    mix_r = mix_r * scale

    interleaved = np.empty(n_samples * 2, dtype=np.int16)
    interleaved[0::2] = (mix_l * 32767.0).astype(np.int16)
    interleaved[1::2] = (mix_r * 32767.0).astype(np.int16)

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())

    timeline = {
        "version": "5.0",
        "title": "Oefening 3 — Band proppen & Combi-reparatie (v5.0 Full 3D Step-by-Step, Lesmateriaal & Tips)",
        "fps": FPS,
        "sampleRate": SR,
        "totalFrames": total_frames,
        "totalDurationSec": total_duration_sec,
        "phases": phases_out,
        "scenes": scenes_out,
        "cues": cues_out,
        "foleyEvents": foley_events,
        "waveBars60fps": wave_bars,
        "waveEnv": wave_bars,
    }
    out_timeline.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(
        f"[audio/master] Wrote {out_wav} & {out_timeline} "
        f"({total_duration_sec:.3f}s, {total_frames} frames @ {FPS}fps, {len(cues_out)} cues, {len(foley_events)} foley events)"
    )
    return timeline


def main() -> None:
    os.environ["PYTHONDONTWRITEBYTECODE"] = "1"
    ap = argparse.ArgumentParser(description="Generate Exercise 3 Band Proppen Studio Audio Master & Timeline JSON (v5.0)")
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
