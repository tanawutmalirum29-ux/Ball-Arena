"""Render Ball Arena's original score, Orbit Rally, to its in-game FLAC.

Run with Python, NumPy, SciPy and ffmpeg. All instruments are synthesised here.
The mixer wraps note releases and delay taps in sample space over the 16 bars.
"""
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
BEAT = 0.5
BARS = 16
LENGTH = round(BARS * 4 * BEAT * SR)
TAU = 2 * np.pi
rng = np.random.default_rng(7291)
drums, bass, keys, lead = [np.zeros((LENGTH, 2)) for _ in range(4)]


def place(bus, beat, samples, level, pan=0):
    """An event can start before bar one or ring beyond bar sixteen."""
    start = round(beat * BEAT * SR) % LENGTH
    gains = np.sqrt([(1 - pan) / 2, (1 + pan) / 2]) * level
    signal = samples[:, None] * gains
    n = min(len(signal), LENGTH - start)
    bus[start:start + n] += signal[:n]
    bus[:len(signal) - n] += signal[n:]


def time(seconds):
    return np.arange(round(seconds * SR)) / SR


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def gate(t, attack, hold, release):
    return np.minimum(1, t / attack) * np.exp(-np.maximum(0, t - hold) / release)


def clean_tail(wave):
    # Remove the tiny truncation edge of each synthesised voice, before mixing.
    n = min(len(wave), round(.007 * SR))
    wave[-n:] *= np.linspace(1, 0, n)
    return wave


def noise(t, lo, hi):
    sos = butter(2, (lo, hi), btype="bandpass", fs=SR, output="sos")
    return sosfilt(sos, rng.standard_normal(len(t)))


def kick():
    t = time(.37)
    phase = TAU * (49 * t + 3.65 * (1 - np.exp(-t / .028)))
    body = np.sin(phase) * np.exp(-t / .105)
    click = noise(t, 800, 4100) * np.exp(-t / .008) * .105
    return clean_tail(np.tanh(1.6 * (body + click)) * np.minimum(1, t / .0015))


def snare():
    t = time(.24)
    wires = noise(t, 1300, 9000) * np.exp(-t / .049)
    snap = sum(np.where(t > lag, np.exp(-np.maximum(0, t - lag) / .008), 0)
               for lag in (.001, .011, .020))
    body = np.sin(TAU * (174 * t + 1.25 * (1 - np.exp(-t / .017)))) * np.exp(-t / .042)
    return clean_tail((.50 * body + .66 * wires + .34 * wires * snap) * np.minimum(1, t / .001))


def hat(open_hat):
    t = time(.32 if open_hat else .12)
    metal = noise(t, 6100, 13800) + .12 * np.sin(TAU * 7103 * t) * np.sin(TAU * 5531 * t)
    return clean_tail(metal * np.exp(-t / (.073 if open_hat else .021)) * np.minimum(1, t / .003))


def bass_note(note, beats):
    t = time(beats * BEAT + .16)
    phase = TAU * hz(note) * t
    colour = np.exp(-t / .095)
    wave = np.sin(phase) + .32 * np.sin(2 * phase) + colour * (
        .31 * np.sin(3 * phase) + .14 * np.sin(5 * phase) + .07 * np.sin(7 * phase))
    return clean_tail(np.tanh(wave * 1.24) * gate(t, .005, beats * BEAT, .025))


def tine(note, length, attack=.006):
    t = time(length + .75)
    p = TAU * hz(note) * t
    wave = np.sin(p + .73 * np.exp(-t / .2) * np.sin(2 * p)) + .18 * np.sin(2 * p)
    return clean_tail(wave * (.36 + .64 * np.exp(-t / .29)) * gate(t, attack, length, .11))


def mallet(note, beats):
    t = time(beats * BEAT + .65)
    p = TAU * hz(note) * t
    body = np.sin(p + .65 * np.sin(2 * p) * np.exp(-t / .065)) * np.exp(-t / .37)
    overtones = .39 * np.sin(2.76 * p) * np.exp(-t / .058) + .13 * np.sin(5.4 * p) * np.exp(-t / .018)
    return clean_tail((body + overtones) * gate(t, .0035, beats * BEAT, .09))


def pad(note):
    t = time(2.75)
    p = TAU * hz(note) * t
    wave = .58 * np.sin(p) + .31 * np.sin(1.003 * p + .45) + .16 * np.sin(2 * p)
    return clean_tail(wave * gate(t, .16, 1.85, .17))


# Bass roots and compact keyboard voicings, in MIDI note numbers.
changes = [
    (38, (53, 57, 60, 64)), (38, (53, 57, 59, 64)),
    (34, (53, 57, 60, 62)), (36, (52, 55, 57, 62)),
    (41, (53, 57, 60, 64)), (31, (53, 57, 59, 62)),
    (34, (53, 57, 60, 62)), (33, (55, 57, 60, 62)),
    (38, (53, 57, 60, 64)), (33, (52, 55, 57, 60)),
    (31, (53, 57, 58, 62)), (36, (52, 55, 57, 62)),
    (34, (53, 57, 60, 62)), (35, (53, 55, 59, 62)),
    (33, (52, 55, 60, 62)), (36, (52, 55, 57, 62)),
]

# The short opening answer follows the pickup written across the last barline.
melody = [
    [(.5, 69, .60), (1.5, 65, .32), (2.25, 64, .70)],
    [(.25, 62, .38), (1, 67, .6), (2.75, 69, .55)],
    [(.5, 72, .70), (1.75, 69, .35), (2.5, 65, .75)],
    [(1, 64, .5), (2.5, 67, .35), (3.25, 69, .6)],
    [(.5, 69, .45), (1.25, 72, .4), (2, 76, .85)],
    [(.75, 74, .45), (1.5, 71, .50), (3, 67, .60)],
    [(.5, 69, .65), (2.25, 65, .65)],
    [(.25, 64, .4), (1, 67, .55), (2.75, 62, .45), (3.5, 65, .45)],
    [(.5, 69, .60), (1.5, 65, .35), (2.25, 64, .6), (3.5, 62, .3)],
    [(.25, 64, .38), (1, 67, .6), (2.75, 72, .65)],
    [(.5, 74, .75), (1.75, 69, .35), (2.5, 65, .65)],
    [(1, 64, .5), (2.5, 67, .35), (3.25, 72, .65)],
    [(.5, 74, .45), (1.25, 72, .4), (2, 69, .85)],
    [(.75, 67, .45), (1.5, 71, .5), (3, 74, .60)],
    [(.5, 72, .50), (1.25, 67, .45), (2.25, 64, .55)],
    [(.5, 67, .45), (1.25, 64, .6), (2.75, 67, .45), (3.625, 72, .68)],
]

thump = kick()
for bar, (root, chord) in enumerate(changes):
    down = bar * 4
    # The same unbroken backbeat crosses every barline, including the wrap.
    for pos in ([0, 1.75, 2.5] if bar % 2 == 0 else [0, 1.5, 2.75]):
        place(drums, down + pos, thump, .81 if pos == 0 else .67)
    for pos in (1.012, 3.015):
        place(drums, down + pos, snare(), .49, -.055)
    if bar % 4 in (1, 3):
        place(drums, down + 2.78, snare(), .12, .13)
    for i in range(8):
        opened = i == 5 and bar % 2 == 1
        place(drums, down + i / 2 + (i % 2) * .023, hat(opened),
              (.20 if opened else .12 if i % 2 else .085), .32 if i % 2 else -.24)
    if bar % 4 in (0, 2):
        place(drums, down + 3.79, hat(False), .076, -.4)

    next_root = changes[(bar + 1) % BARS][0]
    bass_line = [(0, root, .62), (.79, root + 12, .17), (1.5, root + 7, .32),
                 (2.25, root, .5), (3.03, root + 12, .23), (3.65, next_root, .21)]
    for pos, note, length in bass_line:
        place(bass, down + pos, bass_note(note, length), .42 if pos % 1 == 0 else .34)

    for j, note in enumerate(chord):
        pan = (-.52, .35, -.17, .55)[j]
        place(keys, down - .125 + j * .012, pad(note), .055, pan)
        for pos, vel in ((.72, .105), (1.77, .078), (2.52, .095), (3.53, .060)):
            place(keys, down + pos + j * .012, tine(note + 12, .16), vel, pan)
    for i, (pos, note, length) in enumerate(melody[bar]):
        place(lead, down + pos, mallet(note, length), .225 if i == 0 else .19, -.08)
    if bar % 4 in (1, 2):
        place(lead, down + 3.28, tine(chord[2] + 12, .13), .09, .44)

# Circular stereo taps print the previous pass's room and echoes into frame zero.
space = np.zeros_like(keys)
for delay, level in ((.375, .27), (.750, .13), (1.125, .064), (1.500, .033)):
    echo = np.roll(lead, round(delay * SR), axis=0)
    space += echo[:, ::-1] * np.array([level * .66, level])
room = keys + lead * .48 + drums * .09
for i, delay in enumerate((.031, .047, .067, .091, .127, .163, .217, .283, .337, .419)):
    reflection = room[:, ::-1] if i % 2 else room
    space += np.roll(reflection, round(delay * SR), axis=0) * (.096 * .81**i)

phase = (np.arange(LENGTH) % round(SR * BEAT)) / SR
duck = 1 - .15 * np.exp(-phase / .075)
mix = drums + bass + (keys + space) * duck[:, None] + lead
master = np.tanh(1.15 * mix)
master *= .89 / np.max(np.abs(master))
pcm = np.rint(master * 32767).astype("<i2")
output = Path(__file__).resolve().parents[1] / "game/assets/audio/orbit-rally.flac"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(SR),
                "-ac", "2", "-i", "-", "-compression_level", "8", "-metadata",
                "title=Orbit Rally", "-metadata", "artist=Ball Arena", str(output)],
               input=pcm.tobytes(), check=True)
