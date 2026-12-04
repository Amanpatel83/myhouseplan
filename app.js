import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ============================================================================
// SCENE, RENDERER & CAMERA SETUP
// ============================================================================
const container = document.getElementById('canvas-container');
const labelsLayer = document.getElementById('labels-layer');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f172a);
scene.fog = new THREE.FogExp2(0x0f172a, 0.0045);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);
camera.position.set(28, 34, 42);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.minDistance = 8;
controls.maxDistance = 95;
controls.target.set(0, 2, 0);

// ============================================================================
// LIGHTING (DAY / EVENING TOGGLE)
// ============================================================================
const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
sunLight.position.set(28, 42, 26);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 5;
sunLight.shadow.camera.far = 110;
const d = 32;
sunLight.shadow.camera.left = -d;
sunLight.shadow.camera.right = d;
sunLight.shadow.camera.top = d;
sunLight.shadow.camera.bottom = -d;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.45);
fillLight.position.set(-25, 20, -20);
scene.add(fillLight);

// Interior warm point lights (dim in day, bright in evening)
const interiorLights = [];
function addInteriorLight(x, y, z, intensity = 0.35, distance = 18) {
  const pl = new THREE.PointLight(0xffedd5, intensity, distance, 1.5);
  pl.position.set(x, y, z);
  scene.add(pl);
  interiorLights.push(pl);
  return pl;
}

// ============================================================================
// HOUSE ROOT GROUP (CENTERED AT WORLD ORIGIN)
// Plot: X = 0..34.95 (South -> North), Z = 0..34.05 (West -> East)
// ============================================================================
const PLOT_W = 34.95;
const PLOT_D = 34.05;
const WALL_H = 10.5;
const CUTAWAY_H = 4.2;

const houseGroup = new THREE.Group();
houseGroup.position.set(-PLOT_W / 2, 0, -PLOT_D / 2);
scene.add(houseGroup);

// Ground & 30' East Road
const groundGeo = new THREE.PlaneGeometry(160, 160);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
ground.receiveShadow = true;
scene.add(ground);

// Lawn/Setback apron around house
const apronGeo = new THREE.BoxGeometry(PLOT_W + 6, 0.25, PLOT_D + 6);
const apronMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
const apron = new THREE.Mesh(apronGeo, apronMat);
apron.position.set(PLOT_W / 2, -0.125, PLOT_D / 2);
apron.receiveShadow = true;
houseGroup.add(apron);

// Plinth (1.0' high raised floor base)
const plinthGeo = new THREE.BoxGeometry(PLOT_W, 0.5, PLOT_D);
const plinthMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 });
const plinth = new THREE.Mesh(plinthGeo, plinthMat);
plinth.position.set(PLOT_W / 2, -0.25, PLOT_D / 2);
plinth.receiveShadow = true;
houseGroup.add(plinth);

// 30' East Road (at +Z side)
const roadGroup = new THREE.Group();
const roadGeo = new THREE.BoxGeometry(PLOT_W + 40, 0.12, 22);
const roadMat = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 });
const road = new THREE.Mesh(roadGeo, roadMat);
road.position.set(PLOT_W / 2, -0.06, PLOT_D + 14);
road.receiveShadow = true;
roadGroup.add(road);

// Road center dashed markings
for (let rx = -12; rx <= PLOT_W + 12; rx += 5) {
  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.02, 0.35),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.6 })
  );
  dash.position.set(rx, 0.01, PLOT_D + 14);
  roadGroup.add(dash);
}
// Front ramp from road to Car Porch
const rampGeo = new THREE.BoxGeometry(11.0, 0.2, 3.2);
const rampMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
const ramp = new THREE.Mesh(rampGeo, rampMat);
ramp.position.set(18.5, -0.05, PLOT_D + 1.6);
ramp.receiveShadow = true;
roadGroup.add(ramp);

houseGroup.add(roadGroup);

// ============================================================================
// MATERIALS
// ============================================================================
const mats = {
  outerWall: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.78 }),
  innerWall: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75 }),
  accentWall: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.75 }),
  woodDark: new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.55 }),
  woodMid: new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.5 }),
  woodLight: new THREE.MeshStandardMaterial({ color: 0xc89d6c, roughness: 0.5 }),
  metalDark: new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 }),
  metalSteel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.38,
    roughness: 0.1,
    metalness: 0.1
  }),
  granite: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.2 }),
  ceramic: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 }),
  fabricSofa: new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.85 }),
  fabricBed1: new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.85 }),
  fabricBed2: new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.85 }),
  fabricGuest: new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.85 }),
  stairStep: new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.5 }),
  gateMetal: new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7, roughness: 0.35 }),
  gateAccent: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.45 })
};

// ============================================================================
// FLOOR TILES PER ROOM
// ============================================================================
function addFloor(x1, z1, x2, z2, color, y = 0.02) {
  const w = x2 - x1;
  const d = z2 - z1;
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.04, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.65 })
  );
  mesh.position.set(x1 + w / 2, y, z1 + d / 2);
  mesh.receiveShadow = true;
  houseGroup.add(mesh);
}

// Left Column (South)
addFloor(0.75, 0.75, 12.75, 13.75, 0xd6cfc2); // MB1 (SW)
addFloor(0.75, 14.125, 6.55, 19.925, 0x99d5c9); // Att Lat-Bath 1
addFloor(6.925, 14.125, 12.75, 19.925, 0x99d5c9); // Att Lat-Bath 2
addFloor(0.75, 20.30, 12.75, 33.30, 0xd6cfc2); // MB2 (SE)

// Middle Column (Center)
addFloor(13.125, 0.75, 17.625, 3.85, 0xa5f3fc); // Common WC
addFloor(13.125, 4.225, 17.625, 10.25, 0xa5f3fc); // Common Bath
addFloor(18.0, 0.75, 23.825, 10.25, 0xcbd5e1); // U-Staircase Lobby
addFloor(13.125, 10.625, 23.825, 23.50, 0xe7e5e4); // Dining Area
addFloor(13.125, 23.875, 23.825, 33.30, 0x64748b); // Car Porch

// Right Column (North)
addFloor(24.20, 0.75, 34.20, 10.75, 0xfde68a); // Kitchen
addFloor(24.20, 11.125, 34.20, 22.925, 0xe2e8f0); // Living Hall
addFloor(24.20, 23.30, 34.20, 33.30, 0xd6cfc2); // Guest Room

// ============================================================================
// WALL BUILDER WITH OPENINGS (DOORS, ARCHES, WINDOWS)
// ============================================================================
const wallMeshes = [];

function createWallSegment(x, y, z, w, h, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.fullH = h;
  mesh.userData.fullY = y;
  houseGroup.add(mesh);
  wallMeshes.push(mesh);
  return mesh;
}

/**
 * Build a wall along X or Z with rectangular openings:
 * openings: [{ start, end, bottom, top, type: 'door'|'window'|'arch' }]
 */
function buildWall({ axis, fixedCoord, thickness, start, end, openings = [], isOuter = false }) {
  const mat = isOuter ? mats.outerWall : mats.innerWall;
  const sorted = [...openings].sort((a, b) => a.start - b.start);
  let cursor = start;

  for (const op of sorted) {
    if (op.start > cursor) {
      const len = op.start - cursor;
      const mid = cursor + len / 2;
      if (axis === 'x') {
        createWallSegment(mid, WALL_H / 2, fixedCoord, len, WALL_H, thickness, mat);
      } else {
        createWallSegment(fixedCoord, WALL_H / 2, mid, thickness, WALL_H, len, mat);
      }
    }

    const opLen = op.end - op.start;
    const opMid = op.start + opLen / 2;

    // Sill below window
    if (op.bottom > 0.01) {
      if (axis === 'x') {
        createWallSegment(opMid, op.bottom / 2, fixedCoord, opLen, op.bottom, thickness, mat);
      } else {
        createWallSegment(fixedCoord, op.bottom / 2, opMid, thickness, op.bottom, opLen, mat);
      }
    }

    // Lintel above door/window/arch
    if (op.top < WALL_H - 0.01) {
      const lintelH = WALL_H - op.top;
      const lintelY = op.top + lintelH / 2;
      if (axis === 'x') {
        createWallSegment(opMid, lintelY, fixedCoord, opLen, lintelH, thickness, mat);
      } else {
        createWallSegment(fixedCoord, lintelY, opMid, thickness, lintelH, opLen, mat);
      }
    }

    // Glass pane + frame for windows
    if (op.type === 'window') {
      const winH = op.top - op.bottom;
      const winY = op.bottom + winH / 2;
      const glassGeo = axis === 'x'
        ? new THREE.BoxGeometry(opLen - 0.2, winH - 0.2, 0.08)
        : new THREE.BoxGeometry(0.08, winH - 0.2, opLen - 0.2);
      const glass = new THREE.Mesh(glassGeo, mats.glass);
      glass.position.set(axis === 'x' ? opMid : fixedCoord, winY, axis === 'x' ? fixedCoord : opMid);
      houseGroup.add(glass);

      const frameGeo = axis === 'x'
        ? new THREE.BoxGeometry(opLen, 0.14, thickness + 0.08)
        : new THREE.BoxGeometry(thickness + 0.08, 0.14, opLen);
      const sill = new THREE.Mesh(frameGeo, mats.metalDark);
      sill.position.set(axis === 'x' ? opMid : fixedCoord, op.bottom + 0.07, axis === 'x' ? fixedCoord : opMid);
      houseGroup.add(sill);
    }

    cursor = op.end;
  }

  if (cursor < end) {
    const len = end - cursor;
    const mid = cursor + len / 2;
    if (axis === 'x') {
      createWallSegment(mid, WALL_H / 2, fixedCoord, len, WALL_H, thickness, mat);
    } else {
      createWallSegment(fixedCoord, WALL_H / 2, mid, thickness, WALL_H, len, mat);
    }
  }
}

// ============================================================================
// INTERACTIVE DOORS & GATES SYSTEM
// ============================================================================
const interactiveDoors = [];

function createDoor({
  name,
  axis, // 'x' means wall runs along X; 'z' means wall runs along Z
  hingeX,
  hingeZ,
  width,
  height = 7.0,
  swingDir = 1, // 1 or -1
  isGate = false,
  isDouble = false,
  openAngle = Math.PI * 0.48
}) {
  const frameGroup = new THREE.Group();
  frameGroup.position.set(hingeX, 0, hingeZ);
  houseGroup.add(frameGroup);

  const leafMat = isGate ? mats.gateMetal : mats.woodDark;
  const trimMat = isGate ? mats.gateAccent : mats.woodLight;

  if (isDouble) {
    // Double gate / double door (two halves)
    const halfW = width / 2;
    const pivot1 = new THREE.Group();
    const pivot2 = new THREE.Group();

    const makeLeaf = (len, dir) => {
      const g = new THREE.Group();
      const geo = axis === 'x'
        ? new THREE.BoxGeometry(len, height, 0.16)
        : new THREE.BoxGeometry(0.16, height, len);
      const mesh = new THREE.Mesh(geo, leafMat);
      mesh.castShadow = true;
      mesh.position.set(
        axis === 'x' ? dir * (len / 2) : 0,
        height / 2,
        axis === 'x' ? 0 : dir * (len / 2)
      );
      g.add(mesh);

      // Decorative horizontal bars for gate
      if (isGate) {
        for (let barY = 1.2; barY < height - 0.5; barY += 1.2) {
          const barGeo = axis === 'x'
            ? new THREE.BoxGeometry(len - 0.2, 0.12, 0.22)
            : new THREE.BoxGeometry(0.22, 0.12, len - 0.2);
          const bar = new THREE.Mesh(barGeo, trimMat);
          bar.position.set(
            axis === 'x' ? dir * (len / 2) : 0,
            barY,
            axis === 'x' ? 0 : dir * (len / 2)
          );
          g.add(bar);
        }
      }
      return g;
    };

    pivot1.position.set(0, 0, 0);
    pivot1.add(makeLeaf(halfW, 1));
    frameGroup.add(pivot1);

    pivot2.position.set(axis === 'x' ? width : 0, 0, axis === 'x' ? 0 : width);
    pivot2.add(makeLeaf(halfW, -1));
    frameGroup.add(pivot2);

    const doorObj = {
      name,
      isOpen: false,
      current: 0,
      target: 0,
      openAngle,
      swingDir,
      update(dt) {
        this.current += (this.target - this.current) * Math.min(1, dt * 8);
        pivot1.rotation.y = this.current * this.swingDir;
        pivot2.rotation.y = -this.current * this.swingDir;
      }
    };
    pivot1.traverse((c) => { if (c.isMesh) c.userData.doorRef = doorObj; });
    pivot2.traverse((c) => { if (c.isMesh) c.userData.doorRef = doorObj; });
    interactiveDoors.push(doorObj);
    return doorObj;
  }

  // Single door leaf
  const pivot = new THREE.Group();
  frameGroup.add(pivot);

  const leafGeo = axis === 'x'
    ? new THREE.BoxGeometry(width - 0.08, height - 0.08, 0.15)
    : new THREE.BoxGeometry(0.15, height - 0.08, width - 0.08);
  const leaf = new THREE.Mesh(leafGeo, leafMat);
  leaf.castShadow = true;
  leaf.position.set(
    axis === 'x' ? width / 2 : 0,
    height / 2,
    axis === 'x' ? 0 : width / 2
  );
  pivot.add(leaf);

  // Door handle
  const handleGeo = new THREE.BoxGeometry(0.12, 0.45, 0.28);
  const handle = new THREE.Mesh(handleGeo, mats.metalSteel);
  handle.position.set(
    axis === 'x' ? width - 0.45 : 0,
    3.3,
    axis === 'x' ? 0 : width - 0.45
  );
  pivot.add(handle);

  // Frame posts
  const postGeo = new THREE.BoxGeometry(0.22, height, 0.22);
  const p1 = new THREE.Mesh(postGeo, trimMat);
  p1.position.set(0, height / 2, 0);
  const p2 = new THREE.Mesh(postGeo, trimMat);
  p2.position.set(axis === 'x' ? width : 0, height / 2, axis === 'x' ? 0 : width);
  frameGroup.add(p1, p2);

  const doorObj = {
    name,
    isOpen: false,
    current: 0,
    target: 0,
    openAngle,
    swingDir,
    update(dt) {
      this.current += (this.target - this.current) * Math.min(1, dt * 8);
      pivot.rotation.y = this.current * this.swingDir;
    }
  };
  pivot.traverse((c) => { if (c.isMesh) c.userData.doorRef = doorObj; });
  interactiveDoors.push(doorObj);
  return doorObj;
}

// ============================================================================
// BUILD ALL WALLS & DOORS / GATES
// ============================================================================

// 1. OUTER WEST WALL (z = 0.375, thickness 0.75)
buildWall({
  axis: 'x',
  fixedCoord: 0.375,
  thickness: 0.75,
  start: 0,
  end: PLOT_W,
  isOuter: true,
  openings: [
    { start: 4.5, end: 8.5, bottom: 3.0, top: 7.0, type: 'window' }, // MB1 West window
    { start: 14.2, end: 16.4, bottom: 5.5, top: 7.2, type: 'window' }, // Common WC vent
    { start: 19.2, end: 22.6, bottom: 0.0, top: 6.8, type: 'door' }, // BACK WEST GATE (under stairs!)
    { start: 27.5, end: 31.5, bottom: 3.5, top: 7.0, type: 'window' } // Kitchen West window
  ]
});
createDoor({
  name: 'Back West Gate (Under Stairs)',
  axis: 'x',
  hingeX: 19.2,
  hingeZ: 0.375,
  width: 3.4,
  height: 6.75,
  swingDir: -1,
  isGate: true
});

// 2. OUTER EAST WALL (z = 33.675, thickness 0.75) -> Faces 30' Road
buildWall({
  axis: 'x',
  fixedCoord: 33.675,
  thickness: 0.75,
  start: 0,
  end: PLOT_W,
  isOuter: true,
  openings: [
    { start: 4.5, end: 9.0, bottom: 3.0, top: 7.0, type: 'window' }, // MB2 East window
    { start: 13.3, end: 23.7, bottom: 0.0, top: 8.2, type: 'arch' }, // Car Porch Main Gate Opening
    { start: 27.2, end: 31.2, bottom: 3.0, top: 7.0, type: 'window' } // Guest Room East window
  ]
});
createDoor({
  name: 'Front Main Gate (30ft East Road)',
  axis: 'x',
  hingeX: 13.3,
  hingeZ: 33.675,
  width: 10.4,
  height: 5.8,
  swingDir: 1,
  isGate: true,
  isDouble: true,
  openAngle: Math.PI * 0.45
});

// 3. OUTER SOUTH WALL (x = 0.375, thickness 0.75)
buildWall({
  axis: 'z',
  fixedCoord: 0.375,
  thickness: 0.75,
  start: 0.75,
  end: 33.30,
  isOuter: true,
  openings: [
    { start: 5.0, end: 9.0, bottom: 3.0, top: 7.0, type: 'window' }, // MB1 South window
    { start: 14.8, end: 16.5, bottom: 5.5, top: 7.2, type: 'window' }, // Att Lat-Bath 1 vent
    { start: 17.5, end: 19.2, bottom: 5.5, top: 7.2, type: 'window' }, // Att Lat-Bath 2 vent
    { start: 24.5, end: 28.5, bottom: 3.0, top: 7.0, type: 'window' } // MB2 South window
  ]
});

// 4. OUTER NORTH WALL (x = 34.575, thickness 0.75)
buildWall({
  axis: 'z',
  fixedCoord: 34.575,
  thickness: 0.75,
  start: 0.75,
  end: 33.30,
  isOuter: true,
  openings: [
    { start: 3.5, end: 7.0, bottom: 3.5, top: 7.0, type: 'window' }, // Kitchen North window
    { start: 14.5, end: 19.5, bottom: 2.8, top: 7.2, type: 'window' }, // Living Hall North window
    { start: 26.5, end: 30.0, bottom: 3.0, top: 7.0, type: 'window' } // Guest Room North window
  ]
});

// 5. LEFT COLUMN INTERNAL WALLS (Between MB1, 2 Attached Lat-Baths, and MB2)
// Wall between MB1 & Attached Lat-Baths (z = 13.9375)
buildWall({
  axis: 'x',
  fixedCoord: 13.9375,
  thickness: 0.375,
  start: 0.75,
  end: 12.75,
  openings: [
    { start: 2.4, end: 4.9, bottom: 0, top: 7.0, type: 'door' } // Attached Lat-Bath 1 Door (for MB1)
  ]
});
createDoor({
  name: 'Attached Lat-Bath 1 Door (MB1)',
  axis: 'x',
  hingeX: 2.4,
  hingeZ: 13.9375,
  width: 2.5,
  swingDir: -1
});

// Divider wall between the 2 Attached Lat-Baths (x = 6.7375, z = 14.125..19.925)
buildWall({
  axis: 'z',
  fixedCoord: 6.7375,
  thickness: 0.375,
  start: 14.125,
  end: 19.925,
  openings: []
});

// Wall between Attached Lat-Baths & MB2 (z = 20.1125)
buildWall({
  axis: 'x',
  fixedCoord: 20.1125,
  thickness: 0.375,
  start: 0.75,
  end: 12.75,
  openings: [
    { start: 8.6, end: 11.1, bottom: 0, top: 7.0, type: 'door' } // Attached Lat-Bath 2 Door (for MB2)
  ]
});
createDoor({
  name: 'Attached Lat-Bath 2 Door (MB2)',
  axis: 'x',
  hingeX: 8.6,
  hingeZ: 20.1125,
  width: 2.5,
  swingDir: 1
});

// 6. COLUMN DIVIDER WALL 1 (x = 12.9375, between Left Column and Middle Column)
buildWall({
  axis: 'z',
  fixedCoord: 12.9375,
  thickness: 0.375,
  start: 0.75,
  end: 33.30,
  openings: [
    { start: 10.65, end: 13.65, bottom: 0, top: 7.2, type: 'door' }, // MB1 Door from Dining
    { start: 20.4, end: 23.4, bottom: 0, top: 7.2, type: 'door' } // MB2 Door from Dining
  ]
});
createDoor({
  name: 'Master Bedroom 1 Door',
  axis: 'z',
  hingeX: 12.9375,
  hingeZ: 10.65,
  width: 3.0,
  height: 7.2,
  swingDir: 1
});
createDoor({
  name: 'Master Bedroom 2 Door',
  axis: 'z',
  hingeX: 12.9375,
  hingeZ: 23.4,
  width: 3.0,
  height: 7.2,
  swingDir: 1
});

// 7. MIDDLE COLUMN INTERNAL WALLS (WC, Bath, U-Stairs, Dining, Car Porch)
// Divider between WC & Bath (z = 4.0375, x = 13.125..17.625)
buildWall({
  axis: 'x',
  fixedCoord: 4.0375,
  thickness: 0.375,
  start: 13.125,
  end: 17.625,
  openings: []
});

// Divider between (WC+Bath) and U-Staircase (x = 17.8125, z = 0.75..10.25)
buildWall({
  axis: 'z',
  fixedCoord: 17.8125,
  thickness: 0.375,
  start: 0.75,
  end: 10.25,
  openings: [
    { start: 1.1, end: 3.6, bottom: 0, top: 6.8, type: 'door' } // Common WC Door (under mid-landing)
  ]
});
createDoor({
  name: 'Common WC Door',
  axis: 'z',
  hingeX: 17.8125,
  hingeZ: 1.1,
  width: 2.5,
  height: 6.8,
  swingDir: 1
});

// Wall between (Bath + U-Stairs) and Dining Area (z = 10.4375)
buildWall({
  axis: 'x',
  fixedCoord: 10.4375,
  thickness: 0.375,
  start: 13.125,
  end: 23.825,
  openings: [
    { start: 14.1, end: 16.6, bottom: 0, top: 7.0, type: 'door' }, // Common Bath Door
    { start: 18.0, end: 23.825, bottom: 0, top: 8.8, type: 'arch' } // Open access to U-Stairs & Back Gate
  ]
});
createDoor({
  name: 'Common Bath Door',
  axis: 'x',
  hingeX: 14.1,
  hingeZ: 10.4375,
  width: 2.5,
  height: 7.0,
  swingDir: 1
});

// Wall between Dining Area and Car Porch (z = 23.6875)
buildWall({
  axis: 'x',
  fixedCoord: 23.6875,
  thickness: 0.375,
  start: 13.125,
  end: 23.825,
  openings: [
    { start: 14.0, end: 17.8, bottom: 0, top: 7.6, type: 'door' } // Main House Entrance Door
  ]
});
createDoor({
  name: 'Main House Entrance Door',
  axis: 'x',
  hingeX: 14.0,
  hingeZ: 23.6875,
  width: 3.8,
  height: 7.6,
  swingDir: 1,
  isDouble: true
});

// 8. COLUMN DIVIDER WALL 2 (x = 24.0125, between Middle Column and Right Column)
buildWall({
  axis: 'z',
  fixedCoord: 24.0125,
  thickness: 0.375,
  start: 0.75,
  end: 33.30,
  openings: [
    { start: 7.3, end: 10.4, bottom: 0, top: 7.4, type: 'door' }, // Kitchen Door
    { start: 13.0, end: 21.0, bottom: 0, top: 8.6, type: 'arch' } // Living Hall Wide Archway
  ]
});
createDoor({
  name: 'Kitchen Door',
  axis: 'z',
  hingeX: 24.0125,
  hingeZ: 7.3,
  width: 3.1,
  height: 7.4,
  swingDir: -1
});

// 9. RIGHT COLUMN INTERNAL WALLS (Kitchen, Living Hall, Guest Room)
// Wall between Kitchen & Living Hall (z = 10.9375)
buildWall({
  axis: 'x',
  fixedCoord: 10.9375,
  thickness: 0.375,
  start: 24.20,
  end: 34.20,
  openings: []
});

// Wall between Living Hall & Guest Room (z = 23.1125)
buildWall({
  axis: 'x',
  fixedCoord: 23.1125,
  thickness: 0.375,
  start: 24.20,
  end: 34.20,
  openings: [
    { start: 24.6, end: 27.8, bottom: 0, top: 7.2, type: 'door' } // Guest Room Door
  ]
});
createDoor({
  name: 'Guest Room Door',
  axis: 'x',
  hingeX: 24.6,
  hingeZ: 23.1125,
  width: 3.2,
  height: 7.2,
  swingDir: -1
});

// ============================================================================
// CLOCKWISE U-SHAPED (DOG-LEGGED) STAIRCASE + MID-LANDING OVER BACK WEST GATE
// X: 18.0 .. 23.825 (width 5.825'), Z: 0.75 .. 10.25 (depth 9.5')
// Flight 1 (Left, X=18.1..20.7): starts at Z=10.25 (y=0), goes UP towards West (Z=3.5, y=7.2)
// Mid-landing (चौकी): X=18.0..23.825, Z=0.75..3.5, y=7.2 (clear 6.9' headroom for Back West Gate!)
// Flight 2 (Right, X=21.1..23.7): turns CLOCKWISE, goes from Z=3.5 (y=7.2) towards East (Z=9.2, y=10.5)
// ============================================================================
function buildClockwiseUStairs() {
  const stairGroup = new THREE.Group();
  houseGroup.add(stairGroup);

  const f1Steps = 12;
  const f1StartZ = 10.0;
  const f1EndZ = 3.5;
  const midY = 7.2;
  const stepDepth1 = (f1StartZ - f1EndZ) / f1Steps;
  const stepRise1 = midY / f1Steps;

  for (let i = 0; i < f1Steps; i++) {
    const h = (i + 1) * stepRise1;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, stepRise1, stepDepth1 + 0.04),
      mats.stairStep
    );
    step.position.set(19.4, h - stepRise1 / 2, f1StartZ - (i + 0.5) * stepDepth1);
    step.castShadow = true;
    step.receiveShadow = true;
    stairGroup.add(step);
  }

  // Mid-Landing (चौकी) at y = 7.2 (underside y = 6.85, clear above Back West Gate!)
  const landing = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 0.35, 2.75),
    mats.stairStep
  );
  landing.position.set(20.91, midY - 0.175, 2.125);
  landing.castShadow = true;
  landing.receiveShadow = true;
  stairGroup.add(landing);

  // Flight 2 (Clockwise turn -> coming back towards East)
  const f2Steps = 6;
  const f2StartZ = 3.5;
  const f2EndZ = 8.9;
  const topY = WALL_H;
  const stepDepth2 = (f2EndZ - f2StartZ) / f2Steps;
  const stepRise2 = (topY - midY) / f2Steps;

  for (let i = 0; i < f2Steps; i++) {
    const h = midY + (i + 1) * stepRise2;
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, stepRise2, stepDepth2 + 0.04),
      mats.stairStep
    );
    step.position.set(22.45, h - stepRise2 / 2, f2StartZ + (i + 0.5) * stepDepth2);
    step.castShadow = true;
    step.receiveShadow = true;
    stairGroup.add(step);
  }

  // Sleek stainless steel handrails
  const railMat = mats.metalSteel;
  // Center divider handrail
  const postPositions = [
    [20.85, 0, f1StartZ],
    [20.85, midY, 3.5],
    [20.85, topY, f2EndZ]
  ];
  for (const [px, py, pz] of postPositions) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8), railMat);
    post.position.set(px, py + 1.4, pz);
    stairGroup.add(post);
  }

  // Clockwise directional arrow on mid-landing
  const arrowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 });
  const arrowBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.25), arrowMat);
  arrowBar.position.set(20.9, midY + 0.03, 2.1);
  stairGroup.add(arrowBar);
}
buildClockwiseUStairs();

// ============================================================================
// FURNITURE & FIXTURES
// ============================================================================
function addBed(cx, cz, rotY, bedMat) {
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = rotY;

  // Frame
  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 6.6), mats.woodMid);
  frame.position.set(0, 0.55, 0);
  frame.castShadow = true;
  g.add(frame);

  // Mattress
  const matt = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.5, 6.2), mats.ceramic);
  matt.position.set(0, 1.35, 0.1);
  g.add(matt);

  // Blanket
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(5.35, 0.52, 4.0), bedMat);
  blanket.position.set(0, 1.36, 1.15);
  g.add(blanket);

  // Headboard
  const head = new THREE.Mesh(new THREE.BoxGeometry(5.8, 3.2, 0.35), mats.woodDark);
  head.position.set(0, 1.6, -3.15);
  head.castShadow = true;
  g.add(head);

  // Pillows
  for (const px of [-1.3, 1.3]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.35, 1.1), mats.ceramic);
    pil.position.set(px, 1.75, -2.2);
    g.add(pil);
  }

  // Side tables
  for (const sx of [-3.6, 3.6]) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.5, 1.3), mats.woodDark);
    st.position.set(sx, 0.75, -2.5);
    st.castShadow = true;
    g.add(st);
  }
  houseGroup.add(g);
}

function addWardrobe(cx, cz, w, d, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);
  g.rotation.y = rotY;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, 6.8, d), mats.woodDark);
  body.position.set(0, 3.4, 0);
  body.castShadow = true;
  g.add(body);
  houseGroup.add(g);
}

function addWashroomFixtures(cx, cz, wcPos, basinPos) {
  // Toilet (WC)
  const wc = new THREE.Group();
  wc.position.set(wcPos.x, 0, wcPos.z);
  wc.rotation.y = wcPos.rot || 0;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 1.3, 14), mats.ceramic);
  bowl.position.set(0, 0.65, 0.25);
  const tank = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.2, 0.65), mats.ceramic);
  tank.position.set(0, 1.2, -0.55);
  wc.add(bowl, tank);
  houseGroup.add(wc);

  // Washbasin + mirror
  const wb = new THREE.Group();
  wb.position.set(basinPos.x, 0, basinPos.z);
  wb.rotation.y = basinPos.rot || 0;
  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.3, 1.3), mats.ceramic);
  counter.position.set(0, 2.6, 0);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 2.5, 10), mats.ceramic);
  ped.position.set(0, 1.25, 0);
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.08), mats.glass);
  mirror.position.set(0, 4.4, -0.55);
  wb.add(counter, ped, mirror);
  houseGroup.add(wb);
}

// Master Bedroom 1 (SW)
addBed(6.75, 4.8, 0, mats.fabricBed1);
addWardrobe(6.75, 12.8, 6.0, 1.6);
addInteriorLight(6.75, 8.5, 7.0);

// Master Bedroom 2 (SE)
addBed(6.75, 24.4, 0, mats.fabricBed2);
addWardrobe(6.75, 32.3, 6.0, 1.6);
addInteriorLight(6.75, 8.5, 27.0);

// Attached Lat-Bath 1 (between MB1 & MB2, left)
addWashroomFixtures(3.65, 17.0, { x: 2.2, z: 17.8, rot: Math.PI / 2 }, { x: 5.2, z: 18.8, rot: Math.PI });
// Attached Lat-Bath 2 (between MB1 & MB2, right)
addWashroomFixtures(9.8, 17.0, { x: 8.3, z: 16.0, rot: Math.PI / 2 }, { x: 11.4, z: 15.2, rot: 0 });

// Common WC & Common Bath
addWashroomFixtures(15.3, 2.3, { x: 14.8, z: 1.9, rot: 0 }, { x: 16.6, z: 3.1, rot: Math.PI });
addWashroomFixtures(15.3, 7.2, { x: 14.3, z: 6.2, rot: Math.PI / 2 }, { x: 16.4, z: 5.1, rot: 0 });

// Dining Area (Center / Brahmasthan)
const diningTable = new THREE.Group();
diningTable.position.set(18.5, 0, 16.8);
const dTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 6.4), mats.woodMid);
dTop.position.set(0, 2.5, 0);
dTop.castShadow = true;
diningTable.add(dTop);
for (const [lx, lz] of [[-1.7, -2.7], [1.7, -2.7], [-1.7, 2.7], [1.7, 2.7]]) {
  const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 0.22), mats.woodDark);
  leg.position.set(lx, 1.2, lz);
  diningTable.add(leg);
}
for (const cz of [-1.7, 0, 1.7]) {
  for (const cx of [-2.6, 2.6]) {
    const chair = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.5, 1.2), mats.woodLight);
    chair.position.set(cx, 0.75, cz);
    diningTable.add(chair);
  }
}
houseGroup.add(diningTable);
addInteriorLight(18.5, 9.0, 16.8, 0.45);

// Kitchen (NW)
const kCounter1 = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.8, 2.1), mats.granite);
kCounter1.position.set(29.2, 1.4, 1.85);
kCounter1.castShadow = true;
const kCounter2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.8, 7.2), mats.granite);
kCounter2.position.set(25.25, 1.4, 6.4);
kCounter2.castShadow = true;
// Stove
const stove = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 1.5), mats.metalDark);
stove.position.set(25.25, 2.88, 5.2);
// Fridge
const fridge = new THREE.Mesh(new THREE.BoxGeometry(2.3, 5.8, 2.3), mats.metalSteel);
fridge.position.set(32.8, 2.9, 9.2);
fridge.castShadow = true;
houseGroup.add(kCounter1, kCounter2, stove, fridge);
addInteriorLight(29.2, 8.8, 5.8);

// Living Hall (North)
// L-Shaped Sofa
const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.6, 2.6), mats.fabricSofa);
sofa1.position.set(29.2, 0.8, 12.7);
sofa1.castShadow = true;
const sofa2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.6, 5.5), mats.fabricSofa);
sofa2.position.set(32.3, 0.8, 16.6);
sofa2.castShadow = true;
// Coffee Table
const cTable = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.1, 2.0), mats.woodLight);
cTable.position.set(28.5, 0.55, 16.4);
// TV Unit on Guest Room wall
const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.6, 1.2), mats.woodDark);
tvUnit.position.set(29.2, 0.8, 22.1);
const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.5, 0.12), mats.metalDark);
tvScreen.position.set(29.2, 3.6, 22.55);
houseGroup.add(sofa1, sofa2, cTable, tvUnit, tvScreen);
addInteriorLight(29.2, 9.0, 17.0, 0.45);

// Guest Room (NE)
addBed(29.8, 26.8, 0, mats.fabricGuest);
const desk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.4, 1.6), mats.woodMid);
desk.position.set(26.2, 1.2, 32.0);
houseGroup.add(desk);
addInteriorLight(29.2, 8.5, 28.0);

// Car Porch (Parking) — Stylish Sedan/SUV
function addParkedCar(cx, cz) {
  const car = new THREE.Group();
  car.position.set(cx, 0, cz);
  const carBodyMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.65, roughness: 0.25 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 8.4), carBodyMat);
  chassis.position.set(0, 1.2, 0);
  chassis.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.3, 4.4), mats.glass);
  cabin.position.set(0, 2.5, -0.3);
  car.add(chassis, cabin);

  for (const [wx, wz] of [[-2.7, -2.6], [2.7, -2.6], [-2.7, 2.6], [2.7, 2.6]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.6, 16), mats.metalDark);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.95, wz);
    car.add(wheel);
  }
  houseGroup.add(car);
}
addParkedCar(18.5, 28.6);

// ============================================================================
// FLOATING 3D LABELS
// ============================================================================
const labelsData = [
  { name: 'Master Bedroom 1', sub: "12' × 13' (SW)", x: 6.75, y: 6.5, z: 7.0 },
  { name: 'Att. Lat-Bath 1', sub: "5.8' × 5.8'", x: 3.65, y: 6.5, z: 17.0 },
  { name: 'Att. Lat-Bath 2', sub: "5.8' × 5.8'", x: 9.8, y: 6.5, z: 17.0 },
  { name: 'Master Bedroom 2', sub: "12' × 13' (SE)", x: 6.75, y: 6.5, z: 26.8 },
  { name: 'Common WC', sub: "4.6' × 3'", x: 15.3, y: 6.5, z: 2.3 },
  { name: 'Common Bath', sub: "4.5' × 6.3'", x: 15.3, y: 6.5, z: 7.2 },
  { name: 'Clockwise U-Stairs', sub: "6' × 9.5'", x: 20.9, y: 9.5, z: 6.0 },
  { name: 'Back West Gate', sub: 'Under Mid-Landing', x: 20.9, y: 4.5, z: 0.2, isGate: true },
  { name: 'Dining Area', sub: "10.7' × 12.1'", x: 18.5, y: 6.5, z: 16.8 },
  { name: 'Car Porch', sub: "10.7' × 10'", x: 18.5, y: 6.5, z: 28.6 },
  { name: 'Main East Gate', sub: "30' Road Front", x: 18.5, y: 5.5, z: 34.0, isGate: true },
  { name: 'Kitchen', sub: "10' × 10' (NW)", x: 29.2, y: 6.5, z: 5.8 },
  { name: 'Living Hall', sub: "10' × 11.7' (N)", x: 29.2, y: 6.5, z: 17.0 },
  { name: 'Guest Room', sub: "10' × 10' (NE)", x: 29.2, y: 6.5, z: 28.3 }
];

const labelEls = labelsData.map((item) => {
  const el = document.createElement('div');
  el.className = 'room-label' + (item.isGate ? ' gate-label' : '');
  el.innerHTML = `<div class="name">${item.name}</div><div class="sub">${item.sub}</div>`;
  labelsLayer.appendChild(el);
  return { ...item, el };
});

// Build Room Navigator Buttons
const roomListEl = document.getElementById('room-list');
labelsData.forEach((item) => {
  const btn = document.createElement('button');
  btn.className = 'room-btn';
  btn.innerHTML = `<span>${item.name}</span><span class="dim">${item.sub}</span>`;
  btn.onclick = () => {
    const wx = item.x - PLOT_W / 2;
    const wz = item.z - PLOT_D / 2;
    animateCamera(
      new THREE.Vector3(wx + 9, 14, wz + 11),
      new THREE.Vector3(wx, 2.2, wz)
    );
  };
  roomListEl.appendChild(btn);
});

// ============================================================================
// CAMERA PRESETS & UI ACTIONS
// ============================================================================
let camAnim = null;
function animateCamera(pos, target) {
  camAnim = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: pos,
    endTarget: target,
    t: 0
  };
}

function setActiveCamBtn(id) {
  ['btn-iso', 'btn-top', 'btn-east', 'btn-west'].forEach((b) => {
    document.getElementById(b).classList.toggle('active', b === id);
  });
}

document.getElementById('btn-iso').onclick = () => {
  setActiveCamBtn('btn-iso');
  animateCamera(new THREE.Vector3(28, 34, 42), new THREE.Vector3(0, 2, 0));
};
document.getElementById('btn-top').onclick = () => {
  setActiveCamBtn('btn-top');
  animateCamera(new THREE.Vector3(0, 52, 0.5), new THREE.Vector3(0, 0, 0));
};
document.getElementById('btn-east').onclick = () => {
  setActiveCamBtn('btn-east');
  animateCamera(new THREE.Vector3(0, 14, 42), new THREE.Vector3(0, 3, 6));
};
document.getElementById('btn-west').onclick = () => {
  setActiveCamBtn('btn-west');
  animateCamera(new THREE.Vector3(4, 15, -36), new THREE.Vector3(3, 4, -12));
};

// Low Walls / Cutaway Toggle
let cutaway = false;
document.getElementById('btn-cutaway').onclick = (e) => {
  cutaway = !cutaway;
  e.target.textContent = `Low Walls: ${cutaway ? 'ON' : 'OFF'}`;
  e.target.classList.toggle('active', cutaway);
  for (const m of wallMeshes) {
    if (cutaway) {
      const h = Math.min(m.userData.fullH, CUTAWAY_H);
      const scaleY = h / m.userData.fullH;
      m.scale.y = scaleY;
      // Only clamp walls that start near floor
      if (m.userData.fullY - m.userData.fullH / 2 < 1.0) {
        m.position.y = h / 2;
      } else {
        m.visible = false;
      }
    } else {
      m.visible = true;
      m.scale.y = 1;
      m.position.y = m.userData.fullY;
    }
  }
};

// Open / Close All Doors
let allOpen = false;
document.getElementById('btn-doors').onclick = (e) => {
  allOpen = !allOpen;
  e.target.textContent = allOpen ? 'Close All Doors' : 'Open All Doors';
  e.target.classList.toggle('active', allOpen);
  for (const d of interactiveDoors) {
    d.isOpen = allOpen;
    d.target = allOpen ? d.openAngle : 0;
  }
};

// Labels Toggle
let showLabels = true;
document.getElementById('btn-labels').onclick = (e) => {
  showLabels = !showLabels;
  e.target.textContent = `Labels: ${showLabels ? 'ON' : 'OFF'}`;
  labelsLayer.style.display = showLabels ? 'block' : 'none';
};

// Evening Mode Toggle
let evening = false;
document.getElementById('btn-night').onclick = (e) => {
  evening = !evening;
  e.target.classList.toggle('active', evening);
  if (evening) {
    scene.background.setHex(0x020617);
    sunLight.intensity = 0.35;
    hemiLight.intensity = 0.3;
    interiorLights.forEach((l) => (l.intensity = 1.4));
  } else {
    scene.background.setHex(0x0f172a);
    sunLight.intensity = 1.8;
    hemiLight.intensity = 0.85;
    interiorLights.forEach((l) => (l.intensity = 0.35));
  }
};

// Click on 3D Doors / Gates to toggle individually
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 6) return; // Ignore drags
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(houseGroup.children, true);
  for (const hit of hits) {
    if (hit.object.userData.doorRef) {
      const door = hit.object.userData.doorRef;
      door.isOpen = !door.isOpen;
      door.target = door.isOpen ? door.openAngle : 0;
      break;
    }
  }
});

// ============================================================================
// RENDER LOOP
// ============================================================================
const clock = new THREE.Clock();
const tempV = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt * 2.2);
    const ease = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, ease);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, ease);
    if (camAnim.t >= 1) camAnim = null;
  }

  for (const d of interactiveDoors) d.update(dt);
  controls.update();

  // Update 2D projected room labels
  if (showLabels) {
    for (const item of labelEls) {
      tempV.set(item.x - PLOT_W / 2, item.y, item.z - PLOT_D / 2);
      tempV.project(camera);
      if (tempV.z > 1) {
        item.el.style.opacity = '0';
      } else {
        const sx = (tempV.x * 0.5 + 0.5) * window.innerWidth;
        const sy = (-tempV.y * 0.5 + 0.5) * window.innerHeight;
        item.el.style.left = `${sx}px`;
        item.el.style.top = `${sy}px`;
        item.el.style.opacity = '1';
      }
    }
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
