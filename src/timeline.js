import * as THREE from "three";
import { clamp, lerp, smoothstep, easeInOutCubic, easeOutCubic } from "./palette.js";

export const DUR = 62.0;

export function buildEvents() {
  return [
    { t: 0.5, type: "ice_creak", v: 0.65, pan: -0.3 },
    { t: 3.2, type: "beacon_sweep", v: 0.75, pan: -0.25 },
    { t: 9.8, type: "beacon_sweep", v: 0.8, pan: 0.25 },
    { t: 14.5, type: "ice_creak", v: 0.55, pan: 0.35 },
    { t: 16.0, type: "gear_tick", v: 0.8, pan: -0.15 },
    { t: 17.8, type: "gear_tick", v: 0.75, pan: 0.15 },
    { t: 19.6, type: "gear_tick", v: 0.8, pan: -0.1 },
    { t: 21.4, type: "gear_tick", v: 0.7, pan: 0.12 },
    { t: 22.8, type: "crystal_pulse", v: 0.85, pan: 0.0 },
    { t: 25.4, type: "crystal_pulse", v: 0.6, pan: 0.0 },
    { t: 28.0, type: "gear_strain", v: 0.9, pan: 0.0 },
    { t: 30.8, type: "silence_drop", v: 0.7, pan: 0.0 },
    { t: 32.35, type: "orbital_reply", v: 1.0, pan: 0.0 },
    { t: 37.55, type: "crystal_flare", v: 1.0, pan: 0.0 },
    { t: 39.65, type: "beam_clash", v: 1.0, pan: 0.0 },
    { t: 44.8, type: "aurora_swell", v: 0.9, pan: 0.2 },
    { t: 49.15, type: "ship_descend", v: 0.95, pan: 0.25 },
    { t: 55.0, type: "ice_creak", v: 0.5, pan: -0.2 },
  ];
}

const camPos = new THREE.Vector3();
const camTarget = new THREE.Vector3();

function evalCamera(t, camera) {
  // Shot 1 (0 - 15.85): Wide 24mm push-in toward cliff
  if (t < 15.85) {
    const u = easeInOutCubic(t / 15.85);
    camPos.set(lerp(-36, -18, u), lerp(14, 19, u), lerp(48, 28, u));
    camTarget.set(0, lerp(14, 21, u), 0);
    camera.fov = lerp(52, 46, u);
  }
  // Shot 2 (15.85 - 27.71): Medium-CU inside/beside lantern room
  else if (t < 27.71) {
    const u = easeInOutCubic((t - 15.85) / (27.71 - 15.85));
    const angle = lerp(-0.5, 0.85, u);
    camPos.set(Math.sin(angle) * 4.6, lerp(22.4, 23.1, u), Math.cos(angle) * 4.6);
    camTarget.set(0, 22.6, 0);
    camera.fov = lerp(32, 28, u);
  }
  // Shot 3 (27.71 - 37.55): Low-angle MS looking up past tower at orbital strike
  else if (t < 37.55) {
    const u = easeOutCubic((t - 27.71) / (37.55 - 27.71));
    camPos.set(lerp(9, 13, u), lerp(11, 13.5, u), lerp(15, 19, u));
    camTarget.set(0, lerp(24, 34, u), 0);
    camera.fov = lerp(42, 48, u);
  }
  // Shot 4 (37.55 - 49.15): Signature Shot crane-up to Dramatic Wide 22mm
  else if (t < 49.15) {
    const u = easeInOutCubic((t - 37.55) / (49.15 - 37.55));
    camPos.set(lerp(13, -30, u), lerp(13.5, 28, u), lerp(19, 54, u));
    camTarget.set(0, lerp(26, 36, u), 0);
    camera.fov = lerp(48, 56, u);
  }
  // Shot 5 (49.15 - 62.0): Wide horizon settle watching explorer vessel descend
  else {
    const u = easeOutCubic((t - 49.15) / (DUR - 49.15));
    camPos.set(lerp(-30, -24, u), lerp(28, 22, u), lerp(54, 46, u));
    camTarget.set(lerp(0, 5, u), lerp(32, 27, u), lerp(0, -10, u));
    camera.fov = lerp(52, 46, u);
  }
  camera.position.copy(camPos);
  camera.lookAt(camTarget);
  camera.updateProjectionMatrix();
}

export function renderAt(t, world, renderer, camera) {
  evalCamera(t, camera);

  // Mechanical rotation with Shot 3 stutter & halt (30.2 - 32.35s)
  let spinFactor = 1.0;
  if (t >= 29.0 && t < 31.0) {
    spinFactor = 1.0 - smoothstep(29.0, 31.0, t);
  } else if (t >= 31.0 && t < 37.55) {
    spinFactor = 0.0;
  } else if (t >= 37.55) {
    spinFactor = lerp(0.0, 1.45, smoothstep(37.55, 39.5, t));
  }

  // Deterministic integrated angle approximation
  const activeTime =
    t < 29.0
      ? t
      : t < 37.55
      ? 29.0 + Math.max(0, Math.min(2.0, t - 29.0)) * 0.4
      : 29.8 + (t - 37.55) * 1.35;

  world.gearA.rotation.z = activeTime * 1.1;
  world.gearB.rotation.z = -activeTime * 1.1 * (16 / 12);
  world.gearC.rotation.z = activeTime * 1.6;

  world.gimbalOuter.rotation.x = activeTime * 0.7;
  world.gimbalOuter.rotation.y = activeTime * 0.4;
  world.gimbalInner.rotation.y = -activeTime * 1.1;
  world.gimbalInner.rotation.z = activeTime * 0.6;
  world.crystal.rotation.y = activeTime * 0.9;

  // Beacon sweep
  world.beaconRig.rotation.y = activeTime * 0.95;

  // Crystal intensity & beacon opacity across story beats
  let crystalGlow = 3.0 + Math.sin(t * 2.5) * 0.4;
  let coneOpacity = 0.16;
  if (t >= 22.0 && t < 27.71) {
    crystalGlow = 1.8 + Math.sin(t * 4.2) * 0.7;
    coneOpacity = 0.11;
  } else if (t >= 27.71 && t < 32.35) {
    const dim = 1.0 - smoothstep(28.5, 31.0, t);
    crystalGlow = 0.35 + dim * 1.8;
    coneOpacity = 0.12 * dim;
  } else if (t >= 32.35 && t < 37.55) {
    crystalGlow = 0.6 + smoothstep(34.5, 37.55, t) * 2.0;
    coneOpacity = 0.04;
  } else if (t >= 37.55) {
    const flare = smoothstep(37.55, 39.2, t);
    crystalGlow = lerp(3.0, 7.5, flare) + Math.sin(t * 6.0) * 0.5;
    coneOpacity = lerp(0.16, 0.24, flare);
  }
  world.crystalMat.emissiveIntensity = crystalGlow;
  world.crystalLight.intensity = crystalGlow * 7.5;
  world.coneMat.opacity = coneOpacity;

  // Climax vertical amber pillar (Shot 4: 38.0 - 52.0s)
  const pillarIn = smoothstep(38.0, 39.8, t);
  const pillarOut = 1.0 - smoothstep(48.5, 53.5, t);
  const pillarAlpha = pillarIn * pillarOut;
  world.pillarMat.opacity = pillarAlpha * 0.52;
  world.climaxPillar.scale.set(
    0.7 + pillarAlpha * 0.8,
    0.2 + pillarIn * 0.8,
    0.7 + pillarAlpha * 0.8
  );

  // Orbital Cyan Signal Beam (32.35 - 48.0s)
  const orbIn = smoothstep(32.35, 33.1, t);
  const orbOut = 1.0 - smoothstep(45.5, 49.0, t);
  const orbAlpha = orbIn * orbOut;
  world.orbitalBeamMat.opacity = orbAlpha * 0.55;
  world.orbitalBeam.position.y = lerp(145, 92, orbIn);
  world.orbitalLight.intensity = orbAlpha * 42;

  // Explorer Ship descent (49.15 - 62.0s)
  if (t >= 48.5) {
    world.ship.visible = true;
    const su = easeOutCubic((t - 48.5) / (DUR - 48.5));
    world.ship.position.set(lerp(24, 9.5, su), lerp(68, 29.5, su), lerp(-42, -16, su));
    world.ship.rotation.y = lerp(-0.5, -0.25, su);
    world.shipRing.rotation.z = t * 1.8;
  } else {
    world.ship.visible = false;
  }

  // Aurora ribbons
  const auroraBoost = smoothstep(39.5, 43.0, t);
  for (const a of world.auroraMeshes) {
    const pos = a.mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = a.basePos[i * 3];
      const by = a.basePos[i * 3 + 1];
      const bz = a.basePos[i * 3 + 2];
      pos.setZ(i, bz + Math.sin(bx * 0.05 + t * 0.85 + a.phase) * 7.5);
      pos.setY(i, by + Math.cos(bx * 0.04 + t * 0.55 + a.phase) * 2.5);
    }
    pos.needsUpdate = true;
    a.mesh.material.opacity = lerp(0.07, 0.34, auroraBoost);
  }

  // Snowstorm particles (Freeze-Camera Test: always moving, slows in silence beat)
  const snowSpeed = t >= 31.0 && t < 32.35 ? 0.18 : t >= 37.55 && t < 48.0 ? 1.55 : 1.0;
  for (let i = 0; i < world.snowSeeds.length; i++) {
    const s = world.snowSeeds[i];
    const y = ((s.y - t * s.speed * snowSpeed) % 44 + 44) % 44;
    const x = ((s.x + t * 3.8 * snowSpeed + Math.sin(t * 1.4 + s.phase) * s.drift + 45) % 90) - 45;
    const z = ((s.z + Math.cos(t * 1.1 + s.phase) * s.drift + 45) % 90) - 45;
    world.dummy.position.set(x, y, z);
    world.dummy.scale.setScalar(s.scale);
    world.dummy.updateMatrix();
    world.snowMesh.setMatrixAt(i, world.dummy.matrix);
  }
  world.snowMesh.instanceMatrix.needsUpdate = true;

  renderer.render(world.scene, camera);
}
