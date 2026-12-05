import * as THREE from "three";

export const PALETTE = {
  abyssIndigo: 0x070b19,
  glacialSlate: 0x131e3a,
  frostCyan: 0x38bdf8,
  paleIce: 0xbae6fd,
  beaconAmber: 0xf59e0b,
  burnishedBrass: 0xb45309,
  starlight: 0xf8fafc,
  darkIron: 0x1e293b,
};

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

export function createIceTexture(seed = 101) {
  const rng = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#8899aa";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const w = 12 + rng() * 64;
    const h = 2 + rng() * 6;
    const v = Math.floor(110 + rng() * 110);
    ctx.fillStyle = `rgba(${v},${v + 12},${v + 25},0.22)`;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rng() - 0.5) * 0.6);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

export function createMetalTexture(seed = 202) {
  const rng = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#999999";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = Math.floor(125 + rng() * 65);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(0, y, 256, 1 + rng() * 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createEnvironmentMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(PALETTE.abyssIndigo);

  const skyGeo = new THREE.SphereGeometry(20, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    color: 0x0f1c3d,
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  const cyanStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 5),
    new THREE.MeshBasicMaterial({ color: PALETTE.frostCyan, side: THREE.DoubleSide })
  );
  cyanStrip.position.set(0, 8, -10);
  cyanStrip.lookAt(0, 0, 0);
  envScene.add(cyanStrip);

  const amberGlow = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 12, 12),
    new THREE.MeshBasicMaterial({ color: PALETTE.beaconAmber })
  );
  amberGlow.position.set(6, 3, 6);
  envScene.add(amberGlow);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}
