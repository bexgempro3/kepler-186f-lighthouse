import json
import os
import sys
import numpy as np

sys.path.insert(0, os.path.abspath("scripts/cinecode"))
from dsp import (
    SR,
    add,
    bp,
    bus,
    compress,
    duck,
    env_ar,
    env_exp,
    fade,
    hp,
    limit,
    load_wav,
    lp,
    make_rng,
    modal,
    noise,
    norm,
    pink,
    room,
    saturate,
    stereo_wide,
    sweep,
    swept_bp,
    time_axis,
)


def mix_layers(*parts):
    n = max(len(p) for p in parts)
    out = np.zeros(n, dtype=np.float64)
    for p in parts:
        out[: len(p)] += p
    return out


def build_event_sound(e, rng):
    etype = e["type"]
    if etype == "ice_creak":
        path = "assets/sfx/ice_crack_a.wav" if rng.random() < 0.5 else "assets/sfx/ice_crack_b.wav"
        if os.path.exists(path):
            sig = load_wav(path, pitch=rng.uniform(0.88, 1.06), mono=True)
            return fade(hp(sig, 80), 0.02, 0.25) * 0.75
        d = 1.4
        return fade(lp(modal(noise(d) * env_exp(d, 0.12), [(180, 0.4, 1.0), (420, 0.25, 0.6)]), 1800), 0.02, 0.2)

    if etype == "beacon_sweep":
        d = 2.6
        t = time_axis(d)
        f_curve = 180 + 340 * np.sin(np.pi * t / d) ** 2
        whoosh = swept_bp(pink(d), f_curve, bw_ratio=0.35) * env_ar(d, 0.9, 1.1)
        hum = sweep(np.full_like(t, 110.0)) * env_ar(d, 0.8, 1.2) * 0.22
        return norm(whoosh * 0.8 + hum) * 0.55

    if etype == "gear_tick":
        d = 0.55
        click = hp(noise(d), 900) * env_exp(d, 0.004)
        brass = modal(click, [(680, 0.18, 1.0), (1420, 0.11, 0.7), (2350, 0.06, 0.4)])
        return norm(mix_layers(click * 0.4, brass * 0.8)) * 0.6

    if etype == "gear_strain":
        d = 2.2
        t = time_axis(d)
        scrape = swept_bp(noise(d), 420 - 180 * (t / d), bw_ratio=0.22) * env_ar(d, 0.25, 1.2)
        groan = modal(scrape, [(145, 0.6, 1.0), (290, 0.4, 0.6)])
        return norm(mix_layers(scrape * 0.5, groan * 0.7)) * 0.75

    if etype == "crystal_pulse":
        d = 1.8
        exc = noise(d) * env_exp(d, 0.015)
        bell = modal(exc, [(523.25, 0.9, 1.0), (784.0, 0.7, 0.55), (1046.5, 0.5, 0.35)])
        return fade(bell, 0.01, 0.4) * 0.65

    if etype == "silence_drop":
        d = 0.6
        t = time_axis(d)
        sub = sweep(np.linspace(95, 38, len(t))) * env_exp(d, 0.18)
        return fade(sub, 0.01, 0.15) * 0.45

    if etype == "orbital_reply":
        d = 4.2
        t = time_axis(d)
        sub = sweep(np.linspace(130, 42, len(t))) * env_exp(d, 1.2)
        shimmer = modal(pink(d) * env_ar(d, 0.05, 2.2), [(440, 1.8, 0.8), (660, 1.5, 0.6), (880, 1.2, 0.5), (1320, 0.9, 0.35)])
        air = swept_bp(pink(d), np.linspace(2200, 380, len(t)), bw_ratio=0.4) * env_exp(d, 0.8)
        return norm(saturate(mix_layers(sub * 0.9, shimmer * 0.7, air * 0.4), 1.3)) * 0.95

    if etype == "crystal_flare":
        d = 3.0
        t = time_axis(d)
        rise = sweep(np.linspace(110, 440, len(t))) * env_ar(d, 1.2, 0.9)
        chime = modal(noise(d) * env_ar(d, 0.3, 1.5), [(523.25, 1.6, 1.0), (784.0, 1.4, 0.8), (1046.5, 1.2, 0.6)])
        return norm(mix_layers(rise * 0.5, chime * 0.8)) * 0.85

    if etype == "beam_clash":
        d = 5.5
        t = time_axis(d)
        boom = sweep(np.linspace(110, 34, len(t))) * env_exp(d, 1.6)
        roar = lp(pink(d), 1400) * env_ar(d, 0.08, 2.8)
        choir = modal(pink(d) * env_ar(d, 0.2, 3.0), [(261.6, 2.5, 1.0), (392.0, 2.2, 0.7), (523.25, 2.0, 0.6)])
        return norm(saturate(mix_layers(boom * 1.0, roar * 0.6, choir * 0.65), 1.4)) * 1.0

    if etype == "aurora_swell":
        d = 4.5
        pad = modal(pink(d) * env_ar(d, 1.4, 2.0), [(329.6, 2.2, 0.8), (493.9, 1.8, 0.6), (659.25, 1.6, 0.5)])
        return fade(pad, 0.4, 1.0) * 0.7

    if etype == "ship_descend":
        d = 6.5
        t = time_axis(d)
        turbine = sweep(np.linspace(88, 54, len(t))) * env_ar(d, 1.2, 2.5)
        air = swept_bp(pink(d), np.linspace(650, 240, len(t)), bw_ratio=0.35) * env_ar(d, 1.0, 2.5)
        return norm(turbine * 0.75 + air * 0.55) * 0.75

    return None


def build_living_ambience(dur, rng):
    bed = bus(dur)
    wind_path = "assets/sfx/arctic_wind.wav"
    if os.path.exists(wind_path):
        w = load_wav(wind_path, pitch=1.0, mono=False)
        w = fade(hp(w, 55), 0.8, 0.8)
        w_len = len(w) / SR
        pos = 0.0
        while pos < dur:
            add(bed, w, at_sec=pos, gain=0.85, pan=0.0)
            pos += max(4.0, w_len - 2.0)
    else:
        w = stereo_wide(lp(pink(dur), 900) * 0.5, delay_ms=14.0)
        add(bed, w, at_sec=0.0, gain=0.8)

    # Deliberate silence beat right before orbital reply (30.8s - 32.3s)
    s0 = int(30.8 * SR)
    s1 = int(32.35 * SR)
    ramp_out = np.linspace(1.0, 0.04, int(0.45 * SR))
    ramp_in = np.linspace(0.04, 1.0, int(0.25 * SR))
    bed[s0 : s0 + len(ramp_out)] *= ramp_out[:, None]
    bed[s0 + len(ramp_out) : s1] *= 0.04
    bed[s1 : s1 + len(ramp_in)] *= ramp_in[:, None]
    return fade(bed, 0.5, 1.2)


def main():
    ev_data = json.load(open("audio/events.json"))
    DUR, EV = ev_data["dur"], ev_data["ev"]
    rng = make_rng(7)
    vo, fx, amb = bus(DUR), bus(DUR), bus(DUR)

    narr = compress(load_wav("audio/narration.wav", mono=True), threshold=0.28, ratio=3.0)
    add(vo, narr, at_sec=0.35, gain=0.95, pan=0.0)

    matched = 0
    for e in EV:
        sig = build_event_sound(e, rng)
        if sig is not None:
            matched += 1
            sig = norm(sig, peak=0.38)
            add(
                fx,
                sig,
                at_sec=e["t"],
                gain=e.get("v", 1.0) * 0.42,
                pan=e.get("pan", float(rng.uniform(-0.3, 0.3))),
            )
    fx = room(fx, size=0.62, mix=0.28, damp=0.45)

    amb_bed = build_living_ambience(DUR, rng)
    amb = duck(amb_bed * 0.30, vo, amount=0.50, threshold=0.02, hold=0.22, smooth=0.18)

    mix = limit(vo + fx + amb, ceiling=0.94)
    os.makedirs("audio", exist_ok=True)
    save_wav = __import__("dsp").save_wav
    save_wav("audio/mix.wav", mix, SR)

    db = lambda b: 20 * np.log10(np.sqrt(np.mean(b**2)) + 1e-9)
    print(f"events {matched}/{len(EV)} | vo {db(vo):.1f}dB | fx {db(fx):.1f}dB | amb {db(amb):.1f}dB")


if __name__ == "__main__":
    main()
