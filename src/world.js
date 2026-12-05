import * as THREE from "three";
import {
  PALETTE,
  mulberry32,
  createIceTexture,
  createMetalTexture,
  createEnvironmentMap,
} from "./palette.js";

function createGearMesh(outerR, innerR, teeth, thickness, mat) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.72;
    const r0 = innerR;
    const r1 = outerR;
    if (i === 0) shape.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
    else shape.lineTo(Math.cos(a0) * r0, Math.sin(a0) * r0);
    shape.lineTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
    shape.lineTo(Math.cos(a2) * r1, Math.sin(a2) * r1);
    shape.lineTo(Math.cos(a3) * r0, Math.sin(a3) * r0);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR * 0.42, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.03,
    bevelThickness: 0.03,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildWorld(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.abyssIndigo);
  scene.fog = new THREE.FogExp2(PALETTE.abyssIndigo, 0.0085);
  scene.environment = createEnvironmentMap(renderer);

  const iceTex = createIceTexture(101);
  const metalTex = createMetalTexture(202);

  // Materials
  const iceMat = new THREE.MeshStandardMaterial({
    color: PALETTE.glacialSlate,
    roughness: 0.42,
    metalness: 0.15,
    bumpMap: iceTex,
    bumpScale: 0.28,
  });
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x1b2d52,
    roughness: 0.25,
    metalness: 0.2,
    emissive: PALETTE.frostCyan,
    emissiveIntensity: 0.14,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x1a243b,
    roughness: 0.85,
    metalness: 0.12,
    bumpMap: iceTex,
    bumpScale: 0.35,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: PALETTE.darkIron,
    roughness: 0.48,
    metalness: 0.78,
    roughnessMap: metalTex,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: PALETTE.burnishedBrass,
    roughness: 0.28,
    metalness: 0.88,
    roughnessMap: metalTex,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: PALETTE.paleIce,
    roughness: 0.12,
    metalness: 0.05,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: PALETTE.beaconAmber,
    emissive: PALETTE.beaconAmber,
    emissiveIntensity: 3.2,
    roughness: 0.15,
    metalness: 0.1,
  });

  // 1. Lighting
  const hemi = new THREE.HemisphereLight(0x3b6ca8, 0x070b19, 0.45);
  scene.add(hemi);

  const moonKey = new THREE.DirectionalLight(PALETTE.paleIce, 1.35);
  moonKey.position.set(-45, 65, -35);
  moonKey.castShadow = true;
  moonKey.shadow.mapSize.set(2048, 2048);
  moonKey.shadow.camera.near = 10;
  moonKey.shadow.camera.far = 180;
  moonKey.shadow.camera.left = -45;
  moonKey.shadow.camera.right = 45;
  moonKey.shadow.camera.top = 45;
  moonKey.shadow.camera.bottom = -45;
  moonKey.shadow.bias = -0.0004;
  moonKey.shadow.normalBias = 0.025;
  scene.add(moonKey);

  const crystalLight = new THREE.PointLight(PALETTE.beaconAmber, 22, 65, 1.4);
  crystalLight.position.set(0, 22.8, 0);
  scene.add(crystalLight);

  const orbitalLight = new THREE.PointLight(PALETTE.frostCyan, 0, 120, 1.2);
  orbitalLight.position.set(0, 48, 0);
  scene.add(orbitalLight);

  // 2. Frozen Ocean & Cliff
  const oceanGeo = new THREE.PlaneGeometry(360, 360, 96, 96);
  oceanGeo.rotateX(-Math.PI / 2);
  const pos = oceanGeo.attributes.position;
  const rng = mulberry32(4242);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x, z);
    const wave =
      Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.75 +
      Math.sin((x + z) * 0.18) * 0.28 +
      (rng() - 0.5) * 0.15;
    const cliffLift = Math.max(0, 1 - dist / 24) * 6.5;
    pos.setY(i, wave + cliffLift);
  }
  oceanGeo.computeVertexNormals();
  const ocean = new THREE.Mesh(oceanGeo, iceMat);
  ocean.receiveShadow = true;
  scene.add(ocean);

  // Instanced jagged ice shards
  const shardGeo = new THREE.ConeGeometry(1.1, 4.2, 5);
  const shardCount = 160;
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
  shards.castShadow = true;
  shards.receiveShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < shardCount; i++) {
    const angle = rng() * Math.PI * 2;
    const radius = 14 + rng() * 88;
    const sx = 0.6 + rng() * 1.9;
    const sy = 0.5 + rng() * 2.4;
    dummy.position.set(Math.cos(angle) * radius, sy * 0.8 - 0.3, Math.sin(angle) * radius);
    dummy.rotation.set((rng() - 0.5) * 0.45, rng() * Math.PI * 2, (rng() - 0.5) * 0.45);
    dummy.scale.set(sx, sy, sx * (0.7 + rng() * 0.5));
    dummy.updateMatrix();
    shards.setMatrixAt(i, dummy.matrix);
  }
  shards.instanceMatrix.needsUpdate = true;
  scene.add(shards);

  // Basalt-Ice Cliff Pedestal
  const cliffGeo = new THREE.CylinderGeometry(7.2, 12.5, 8.2, 8);
  const cliff = new THREE.Mesh(cliffGeo, stoneMat);
  cliff.position.y = 4.0;
  cliff.castShadow = true;
  cliff.receiveShadow = true;
  scene.add(cliff);

  // 3. Lighthouse Tower & Mechanical Lantern
  const lighthouse = new THREE.Group();
  scene.add(lighthouse);

  const towerGeo = new THREE.CylinderGeometry(2.6, 4.4, 14.2, 8);
  const tower = new THREE.Mesh(towerGeo, stoneMat);
  tower.position.y = 14.5;
  tower.castShadow = true;
  tower.receiveShadow = true;
  lighthouse.add(tower);

  // 4 Structural Buttresses + Brass Rings
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bGeo = new THREE.BoxGeometry(0.75, 11.5, 1.4);
    const buttress = new THREE.Mesh(bGeo, ironMat);
    buttress.position.set(Math.cos(a) * 3.7, 13.0, Math.sin(a) * 3.7);
    buttress.rotation.y = -a;
    buttress.rotation.z = 0.11;
    buttress.castShadow = true;
    lighthouse.add(buttress);
  }
  for (const ry of [10.5, 15.5, 20.2]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.8 - (ry - 10) * 0.12, 0.14, 10, 24), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = ry;
    lighthouse.add(ring);
  }

  // Gallery Deck
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.0, 0.65, 16), ironMat);
  deck.position.y = 21.3;
  deck.castShadow = true;
  deck.receiveShadow = true;
  lighthouse.add(deck);

  // Lantern Room Glass + Mullions
  const lanternY = 22.9;
  const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 2.9, 12, 1, true), glassMat);
  glassCyl.position.y = lanternY;
  lighthouse.add(glassCyl);

  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI * 2) / 8;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.0, 8), brassMat);
    strut.position.set(Math.cos(a) * 2.38, lanternY, Math.sin(a) * 2.38);
    strut.castShadow = true;
    lighthouse.add(strut);
  }

  // Cupola Dome & Spire
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.55, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55),
    ironMat
  );
  dome.position.y = 24.3;
  dome.castShadow = true;
  lighthouse.add(dome);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.6, 8), brassMat);
  spire.position.y = 27.6;
  lighthouse.add(spire);

  // Internal Gears & Gimbal Assembly
  const gearA = createGearMesh(1.15, 0.92, 16, 0.18, brassMat);
  gearA.position.set(-0.95, 21.95, 0.45);
  gearA.rotation.x = Math.PI / 2;
  lighthouse.add(gearA);

  const gearB = createGearMesh(0.78, 0.58, 12, 0.18, brassMat);
  gearB.position.set(0.88, 21.95, 0.45);
  gearB.rotation.x = Math.PI / 2;
  lighthouse.add(gearB);

  const gearC = createGearMesh(0.62, 0.46, 10, 0.16, ironMat);
  gearC.position.set(0.0, 22.35, -1.15);
  lighthouse.add(gearC);

  const gimbalOuter = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.07, 12, 36), brassMat);
  gimbalOuter.position.y = lanternY;
  lighthouse.add(gimbalOuter);

  const gimbalInner = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.06, 12, 32), brassMat);
  gimbalInner.position.y = lanternY;
  lighthouse.add(gimbalInner);

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), crystalMat);
  crystal.position.y = lanternY;
  lighthouse.add(crystal);

  // Rotating Beacon Sweeper
  const beaconRig = new THREE.Group();
  beaconRig.position.y = lanternY;
  lighthouse.add(beaconRig);

  const coneGeo = new THREE.ConeGeometry(7.5, 58, 24, 1, true);
  coneGeo.translate(0, -29, 0);
  coneGeo.rotateX(Math.PI / 2);

  // Soft longitudinal fade texture so the volumetric cone never shows a hard far-end rim
  const coneCanvas = document.createElement("canvas");
  coneCanvas.width = 16;
  coneCanvas.height = 128;
  const cctx = coneCanvas.getContext("2d");
  const grad = cctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0.0, "rgba(255,255,255,0.0)");
  grad.addColorStop(0.65, "rgba(255,255,255,0.35)");
  grad.addColorStop(1.0, "rgba(255,255,255,1.0)");
  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, 16, 128);
  const coneAlphaTex = new THREE.CanvasTexture(coneCanvas);

  const coneMat = new THREE.MeshBasicMaterial({
    color: PALETTE.beaconAmber,
    alphaMap: coneAlphaTex,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beaconConeA = new THREE.Mesh(coneGeo, coneMat);
  beaconRig.add(beaconConeA);

  const beaconConeB = new THREE.Mesh(coneGeo, coneMat);
  beaconConeB.rotation.y = Math.PI;
  beaconRig.add(beaconConeB);

  // Vertical Climax Pillar
  const pillarGeo = new THREE.CylinderGeometry(1.8, 0.85, 130, 24, 1, true);
  const pillarMat = new THREE.MeshBasicMaterial({
    color: PALETTE.beaconAmber,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const climaxPillar = new THREE.Mesh(pillarGeo, pillarMat);
  climaxPillar.position.y = lanternY + 65;
  lighthouse.add(climaxPillar);

  // 4. Orbital Cyan Signal Beam & Explorer Vessel
  const orbitalBeamMat = new THREE.MeshBasicMaterial({
    color: PALETTE.frostCyan,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const orbitalBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 2.8, 140, 24, 1, true),
    orbitalBeamMat
  );
  orbitalBeam.position.set(0, 95, 0);
  scene.add(orbitalBeam);

  // Explorer Ship
  const ship = new THREE.Group();
  const hullPoints = [
    new THREE.Vector2(0.0, -3.5),
    new THREE.Vector2(0.9, -2.0),
    new THREE.Vector2(1.4, 0.2),
    new THREE.Vector2(0.8, 2.4),
    new THREE.Vector2(0.0, 3.6),
  ];
  const hullGeo = new THREE.LatheGeometry(hullPoints, 20);
  hullGeo.rotateX(Math.PI / 2);
  const hull = new THREE.Mesh(hullGeo, ironMat);
  ship.add(hull);

  const shipRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.22, 12, 36), brassMat);
  ship.add(shipRing);

  const shipCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 16, 12),
    new THREE.MeshBasicMaterial({ color: PALETTE.frostCyan })
  );
  shipCore.position.set(0, -0.4, 0);
  ship.add(shipCore);
  const shipGlow = new THREE.PointLight(PALETTE.frostCyan, 16, 32, 1.4);
  shipGlow.position.set(0, -1.0, 0);
  ship.add(shipGlow);
  ship.scale.setScalar(1.65);
  ship.position.set(18, 80, -36);
  ship.visible = false;
  scene.add(ship);

  // 5. Aurora Ribbons
  const auroraGroup = new THREE.Group();
  scene.add(auroraGroup);
  const auroraMeshes = [];
  for (let i = 0; i < 3; i++) {
    const aGeo = new THREE.PlaneGeometry(180, 28, 36, 4);
    const aMat = new THREE.MeshBasicMaterial({
      color: i === 1 ? PALETTE.beaconAmber : PALETTE.frostCyan,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(aGeo, aMat);
    m.position.set((i - 1) * 26, 62 + i * 7, -75 - i * 14);
    m.rotation.x = 0.22;
    auroraGroup.add(m);
    auroraMeshes.push({ mesh: m, basePos: aGeo.attributes.position.array.slice(), phase: i * 1.7 });
  }

  // 6. Seeded Snowstorm Particles (InstancedMesh)
  const snowCount = 700;
  const snowGeo = new THREE.OctahedronGeometry(0.09, 0);
  const snowMat = new THREE.MeshBasicMaterial({
    color: PALETTE.paleIce,
    transparent: true,
    opacity: 0.72,
  });
  const snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
  scene.add(snowMesh);
  const snowSeeds = Array.from({ length: snowCount }, () => ({
    x: (rng() - 0.5) * 90,
    y: rng() * 44,
    z: (rng() - 0.5) * 90,
    speed: 4.5 + rng() * 5.5,
    drift: 0.6 + rng() * 1.4,
    phase: rng() * Math.PI * 2,
    scale: 0.5 + rng() * 1.2,
  }));

  return {
    scene,
    crystalLight,
    orbitalLight,
    crystalMat,
    crystal,
    gimbalOuter,
    gimbalInner,
    gearA,
    gearB,
    gearC,
    beaconRig,
    coneMat,
    climaxPillar,
    pillarMat,
    orbitalBeam,
    orbitalBeamMat,
    ship,
    shipRing,
    auroraMeshes,
    snowMesh,
    snowSeeds,
    dummy,
  };
}
