# Visual & Acoustic Style — Arctic Bioluminescent Sci-Fi

## Medium & Render Technique
- **Medium:** Real-time 3D WebGL2 via vanilla Three.js (`ACESFilmicToneMapping`, `PMREMGenerator` procedural sky/ice environment, exponential distance fog) layered under a crisp SVG/DOM cinema HUD & subtitle overlay.
- **Format:** `1280x720` at `24 fps`, deterministic `window.render(t)` driven by seeded PRNG (`mulberry32`).

## Hex Palette & Roles
| Role | Hex | Usage |
| :--- | :--- | :--- |
| Deep Abyssal Indigo | `#070B19` | Night sky dome, distant horizon fog, deep shadow troughs |
| Glacial Slate | `#131E3A` | Basalt/ice cliff faces, secondary structural silhouettes |
| Frost Cyan | `#38BDF8` | Bioluminescent ice veins, orbital answer beam, aurora accents |
| Pale Ice Mist | `#BAE6FD` | Rim highlights on snowdrifts, specular ice glints, snow particles |
| Beacon Amber | `#F59E0B` | Warm tungsten/crystal core light, volumetric beacon cone |
| Burnished Brass | `#B45309` | Mechanical gears, lantern frame, weathered metalwork |
| Pure Starlight | `#F8FAFC` | Core emission hotspots, clean UI & subtitle text |

## Lighting, Contrast & Post-FX
- **Low-Key Nocturnal Contrast:** Deep shadow falloff with low ambient fill (`0.18`), strong cool moonlight/starlight rim (`#38BDF8`) separating dark silhouettes from the sky, and warm localized point/spot illumination (`#F59E0B`) from hero light sources.
- **Atmospheric Depth:** `THREE.FogExp2` tuned for crisp foreground-to-midground separation while dissolving distant peaks into arctic mist.
- **Selective Glow:** Additive volumetric light cones and soft sprite halos on true emission sources (no heavy per-frame noise/grain overlays).

## Surface, Material & Line Craft
- **Procedural Tactility:** Seeded offscreen `<canvas>` roughness/bump textures for weathered stone/ice strata and brushed metal.
- **Layered Silhouettes:** Multi-part mechanical assemblies combining matte stone/ice (`roughness: 0.85`), brushed dark iron (`metalness: 0.75, roughness: 0.45`), burnished brass (`metalness: 0.88, roughness: 0.28`), and refractive/emissive crystal (`emissiveIntensity` animated).

## Typography & Subtitle Styling
- **Font:** Clean geometric sans-serif (`Inter` / system clean sans fallback) in `#F8FAFC` with subtle `0 2px 10px rgba(7,11,25,0.92)` drop shadow, centered in the lower safe margin (`bottom: 42px`), `max-width: 78%`, clear of primary focal action.

## Acoustic & Reverb Aesthetic
- **Space:** Vast frozen outdoor expanse (`room size 0.65`, `damp 0.45`, long airy tail) contrasting with intimate mechanical close-ups (tighter, drier metallic resonance).
- **Texture:** Sub-zero arctic wind bed, deep glacial ice creaks, crisp brass gear ticks, resonant crystal hums, and warm sub-bass swells.
