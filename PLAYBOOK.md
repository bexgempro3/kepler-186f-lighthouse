# PLAYBOOK — The Last Lighthouse of Kepler-186f

## Logline
Di planet lautan beku Kepler-186f, sebuah mercusuar mekanik tua terus memancarkan sinyal ke langit selama ribuan tahun setelah peradabannya punah—sampai suatu malam, sinyal balasan turun dari balik awan badai.

## Signature Shot
**Shot 4 (Climax Beacon & Orbital Convergence):** Kamera melakukan *crane-up* dari ruang lentera ke sudut lebar dramatis saat inti kristal mercusuar meledak dalam cahaya keemasan, menembakkan pilar cahaya vertikal menembus badai salju hingga bertabrakan dengan sinar sian dari orbit—memicu gelombang aurora raksasa di atas samudra es.

## Transition Grammar
- **Match-on-Light Sweep:** Sapuan berkas cahaya mercusuar melewati lensa kamera untuk berpindah dari lanskap luas ke interior mekanik.
- **Energy-Pulse Wipe:** Gelombang kejut cahaya/aurora yang mengembang untuk menjembatani klimaks ke resolusi cakrawala.

## Custom Asset & Material List
Shared between `src/` (3D geometry/materials) and `audio/mix.py` (foley):
1. **Frozen Ocean & Jagged Ice Floes (`ice_sheet`)** — Displaced procedural ice terrain + instanced jagged ice shards (`#131E3A` / `#BAE6FD`). Audio: deep glacial ice creaks & wind-swept snow.
2. **Basalt-Ice Cliff & Lighthouse Tower (`tower_stone`)** — Tapered octagonal stone/ice tower with buttresses, spiral exterior ribs, and snow caps. Audio: hollow stone wind resonance.
3. **Lantern Room & Brass Gearworks (`brass_gears`)** — Rotating Fresnel lens cage, interlocking toothed gears (`LatheGeometry`/`ExtrudeGeometry`), and iron struts (`#B45309`). Audio: rhythmic brass gear ticks, heavy mechanical ratchets.
4. **Star-Crystal Core (`star_crystal`)** — Multi-faceted octahedral crystal suspended in rotating gimbal rings (`#F59E0B` -> `#F8FAFC`). Audio: harmonic resonant crystal hum & power-up chime.
5. **Orbital Signal Beam & Explorer Vessel (`orbital_ship`)** — High-altitude cyan plasma beam + sleek twin-ring explorer silhouette descending from clouds (`#38BDF8`). Audio: deep sci-fi sub-bass descent & atmospheric shimmer.
6. **Arctic Snow & Aurora Ribbons (`weather_fx`)** — Seeded `InstancedMesh` snowstorm particles + vertex-displaced translucent aurora curtains. Audio: howling arctic wind bed.

## Sound Design Map
- **Living Ambience:** Continuous stereo arctic wind & distant glacial ice groan (`sfx.mjs` CC0 wind + `dsp.py` sub-glacial rumble), smoothly ducked (`amount=0.50`) under Indonesian narration.
- **Foley per Material:**
  - `beacon_sweep`: Doppler-filtered air whoosh + warm brass hum each time the beam sweeps past camera.
  - `gear_tick` / `gear_strain`: Crisp metallic transient + `modal()` brass resonance synced to gear teeth.
  - `crystal_pulse` / `crystal_flare`: Harmonic `modal()` crystal bell + sub-bass `sweep()`.
  - `orbital_reply` / `beam_clash`: Filtered sci-fi choir/pad sweep + deep sub impact.
  - `ship_descend`: Low turbine rumble + airy doppler shimmer.
- **Deliberate Silence Beat:** `~0.6s` sudden wind-drop & gear-halt stillness right before the orbital cyan signal pierces the clouds (Shot 3 turning point).

## Action Beat Sheet *(Locked to VTT + 0.35s narration offset; DUR = 62.0s)*
| Shot | Time (Film) | Framing & Camera | Subject Action | World Reaction | Ambient Motion | Audio |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `0.00 - 15.85s` | Wide 24mm, slow push-in toward cliff | Lighthouse lantern rotates steadily, sweeping warm amber beam across frozen ocean | Ice floes & cliff edges catch warm amber specular glints as beam passes | Swirling snowstorm particles, distant aurora shimmer | Wind bed, distant ice creak, `beacon_sweep` |
| 2 | `15.85 - 27.71s` | Medium-CU 50mm inside/beside lantern glass | Brass gimbal rings & gears turn; star-crystal pulses weakly, flickering under frost | Warm shadows of spinning gear teeth sweep across frost-covered glass struts | Snowflakes pelting outer glass, pulsing amber glow | `gear_tick`, `crystal_pulse`, muffled wind |
| 3 | `27.71 - 37.55s` | Low-angle MS 35mm looking up past tower | Beacon dims & gears stutter to a halt (`31.35s`); sudden cyan orbital beam pierces storm clouds (`32.35s`) | Cloud ceiling illuminates cyan; snow particles scatter along beam shockwave | Sudden stillness before shockwave, then violent snow swirl | *Silence beat (`31.35-32.35s`)*, `orbital_reply`, sub-bass thud |
| 4 | `37.55 - 49.15s` | Crane-up to Dramatic Wide 22mm | Star-crystal flares gold (`37.55s`); massive vertical beam shoots up to meet orbital cyan beam (`39.65s`) | Twin beams collide, igniting a huge cyan-gold aurora wave across the ice ocean | Rapidly swirling snow vortex, expanding aurora curtains | `crystal_flare`, `beam_clash`, roaring wind |
| 5 | `49.15 - 62.00s` | Wide horizon 35mm, gentle settle | Explorer vessel descends slowly (`49.15s`) into the aurora glow above the lighthouse | Soft cyan landing lights reflect across ice ridges; lighthouse beam steadies | Gentle drifting snow, calm undulating aurora | `ship_descend`, warm harmonic resolve, wind fade |
