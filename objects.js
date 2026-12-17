import * as THREE from 'three';

import * as TX from './textures.js';

const M = (c, r = 0.9, m = 0.0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

// Текстуры создаются один раз и переиспользуются всеми объектами
const TEX = {};
function tex(name, factory, rx, ry) {
  if (!TEX[name]) { TEX[name] = factory(); if (rx) TEX[name].repeat.set(rx, ry); }
  return TEX[name];
}
const T = {
  wood: () => tex('wood', () => TX.woodTexture('#a97544'), 2, 2),
  woodDark: () => tex('woodDark', () => TX.woodTexture('#8b6239'), 2, 2),
  gravel: () => tex('gravel', () => TX.gravelTexture(), 2, 4),
  roof: () => tex('roof', () => TX.roofTexture('#a8442f'), 2, 2),
  metal: () => tex('metal', () => TX.metalTexture('#8d9498'), 2, 2),
  plaster: () => tex('plaster', () => TX.plasterTexture('#e6ddcf'), 2, 2),
  brick: () => tex('brick', () => TX.brickTexture('#b4674e'), 2, 2),
  soil: () => tex('soil', () => TX.soilTexture('#6b4a2e'), 2, 2),
  bark: () => tex('bark', () => TX.barkTexture(), 1, 2),
  foliage: () => tex('foliage', () => TX.foliageTexture('#3f7f3a'), 2, 2),
  foliageDark: () => tex('foliageDark', () => TX.foliageTexture('#2f6b3a'), 2, 2),
  grass: () => tex('grass', () => TX.grassTexture(), 3, 3),
  water: () => tex('water', () => TX.waterTexture(), 5, 5),
  tile: () => tex('tile', () => TX.tileTexture('#d8cdb8'), 2, 2),
  fabric: () => tex('fabric', () => TX.fabricTexture('#8a6f5a'), 2, 2),
  rug: () => tex('rug', () => TX.rugTexture('#9c5b4a'), 1, 1),
};

function textured(map, color = 0xffffff, roughness = 0.9, metalness = 0) {
  return new THREE.MeshStandardMaterial({ map, color, roughness, metalness });
}

function trunk(h, r) {
  const g = new THREE.CylinderGeometry(r * 0.75, r, h, 8);
  const m = new THREE.Mesh(g, textured(T.bark(), 0x8a6142, 0.95));
  m.position.y = h / 2; m.castShadow = true; return m;
}

function conifer(s) {
  const g = new THREE.Group();
  g.add(trunk(1.6 * s, 0.16 * s));
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry((1.15 - i * 0.28) * s, 1.7 * s, 9), textured(T.foliageDark(), 0x4f8a4a, 0.95));
    cone.position.y = (1.6 + i * 0.85) * s; cone.castShadow = true; g.add(cone);
  }
  return g;
}

function deciduous(s, leafColor = 0x4f8f43) {
  const g = new THREE.Group();
  g.add(trunk(1.7 * s, 0.17 * s));
  const crown = new THREE.Group();
  const spec = [[0, 2.5, 0, 1.15], [0.62, 2.15, 0.2, 0.78], [-0.6, 2.2, -0.25, 0.82], [0.1, 2.05, 0.6, 0.7]];
  spec.forEach(([x, y, z, r]) => {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), textured(T.foliage(), leafColor, 0.95));
    b.position.set(x * s, y * s, z * s); b.castShadow = true; crown.add(b);
  });
  g.add(crown);
  return g;
}

function bush(s, color = 0x4b8b3f) {
  const g = new THREE.Group();
  [[0, 0.42, 0, 0.62], [0.5, 0.34, 0.15, 0.45], [-0.45, 0.36, -0.12, 0.5], [0.1, 0.32, -0.45, 0.4]]
    .forEach(([x, y, z, r]) => {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), textured(T.foliage(), color, 0.95));
      b.position.set(x * s, y * s, z * s); b.castShadow = true; g.add(b);
    });
  return g;
}

function flatPatch(color, r = 2.2, h = 0.06, rough = 1) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), textured(T.grass(), color, rough));
  m.position.y = h / 2; m.receiveShadow = true; return m;
}

function mound(color, r, h) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(color, 0.98));
  m.scale.y = h / r; m.position.y = -0.02; m.castShadow = true; m.receiveShadow = true; return m;
}

function bench(s) {
  const g = new THREE.Group();
  const wood = textured(T.wood(), 0xa97544, 0.85), metal = M(0x3d4a4d, 0.7, 0.35);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.52), wood);
  seat.position.y = 0.48; seat.castShadow = true; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.09), wood);
  back.position.set(0, 0.72, -0.22); back.rotation.x = -0.16; back.castShadow = true; g.add(back);
  [-0.78, 0.78].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.48, 0.44), metal);
    leg.position.set(x, 0.24, 0); leg.castShadow = true; g.add(leg);
  });
  return g;
}

function gazebo(s) {
  const g = new THREE.Group();
  const wood = textured(T.wood(), 0x9c6b3f, 0.85);
  [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), wood);
    p.position.set(x, 1.05, z); p.castShadow = true; g.add(p);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.05, 4), textured(T.roof(), 0xa8442f, 0.8));
  roof.position.y = 2.62; roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 2.2), M(0xb08a5c, 0.95));
  floor.position.y = 0.06; floor.receiveShadow = true; g.add(floor);
  return g;
}

function bin(s) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.75, 14), M(0x37635f, 0.8, 0.1));
  body.position.y = 0.38; body.castShadow = true; g.add(body);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.09, 14), M(0x224744, 0.8));
  lid.position.y = 0.79; lid.castShadow = true; g.add(lid);
  return g;
}

function lamp(s) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.1, 8), M(0x39413f, 0.7, 0.4));
  pole.position.y = 1.55; pole.castShadow = true; g.add(pole);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), new THREE.MeshStandardMaterial({
    color: 0xfff2c4, emissive: 0xffd98a, emissiveIntensity: 1.6, roughness: 0.4,
  }));
  head.position.y = 3.16; g.add(head);
  const light = new THREE.PointLight(0xffd9a0, 6, 7, 2);
  light.position.y = 3.1; g.add(light);
  return g;
}

function path(s) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 4.4), textured(T.gravel(), 0xd8c49a, 0.98));
  m.position.y = 0.04; m.receiveShadow = true; g.add(m);
  return g;
}

function bridge(s) {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 4.2), textured(T.wood(), 0xa5794a, 0.9));
  deck.position.y = 0.55; deck.castShadow = true; g.add(deck);
  [-0.62, 0.62].forEach((x) => {
    [-1.9, 1.9].forEach((z) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), M(0x8b6239, 0.9));
      post.position.set(x, 0.31, z); g.add(post);
    });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 4.0), M(0x8b6239, 0.9));
    rail.position.set(x, 0.98, 0); g.add(rail);
  });
  return g;
}

function pergola(s) {
  const g = new THREE.Group();
  const wood = textured(T.woodDark(), 0x9d7245, 0.88);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), wood);
    p.position.set(x, 1.1, z); p.castShadow = true; g.add(p);
  });
  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.07, 0.1), wood);
    slat.position.set(0, 2.2, i * 0.32); slat.castShadow = true; g.add(slat);
  }
  return g;
}

function viewpoint(s) {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.6), M(0xbb9364, 0.92));
  deck.position.y = 0.5; deck.castShadow = true; deck.receiveShadow = true; g.add(deck);
  [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), M(0x8a6a45, 0.9));
    leg.position.set(x, 0.25, z); g.add(leg);
  });
  for (const z of [-1.25, 1.25]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.07, 0.07), M(0x8a6a45, 0.9));
    rail.position.set(0, 1.05, z); g.add(rail);
  }
  return g;
}

function sign(s) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), M(0x6f5636, 0.9));
  post.position.y = 0.75; post.castShadow = true; g.add(post);
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.07), M(0xf2ead7, 0.95));
  board.position.y = 1.55; board.castShadow = true; g.add(board);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.02), M(0x2f7f6a, 0.9));
  strip.position.set(0, 1.66, 0.045); g.add(strip);
  return g;
}

function playground(s) {
  const g = new THREE.Group();
  const metal = M(0x9aa6a8, 0.5, 0.6);
  [[-1.1, -0.9], [1.1, -0.9], [-1.1, 0.9], [1.1, 0.9]].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 8), metal);
    p.position.set(x, 0.95, z); p.castShadow = true; g.add(p);
  });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 8), metal);
  bar.rotation.z = Math.PI / 2; bar.position.y = 1.9; bar.castShadow = true; g.add(bar);
  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 2.3), M(0xe0674a, 0.7));
  slide.position.set(0, 1.05, 0.2); slide.rotation.x = 0.45; slide.castShadow = true; g.add(slide);
  return g;
}

function drainage(s) {
  const g = new THREE.Group();
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 4.6, 12), M(0x8f9490, 0.85));
  pipe.rotation.z = Math.PI / 2; pipe.position.y = 0.26; pipe.castShadow = true; g.add(pipe);
  const gravel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 0.95), M(0xa8a49a, 1));
  gravel.position.y = 0.08; gravel.receiveShadow = true; g.add(gravel);
  return g;
}

function slopeWall(s) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.34, 0.85), M(0x9a938a, 0.98));
    step.position.set(0, 0.17 + i * 0.34, -i * 0.75);
    step.castShadow = true; step.receiveShadow = true; g.add(step);
    const grass = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.06, 0.7), M(0x5f9a4c, 1));
    grass.position.set(0, 0.35 + i * 0.34, -i * 0.75); g.add(grass);
  }
  return g;
}

function geotextile(s) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 3.4), M(0x3f4a44, 0.95));
  base.position.y = 0.03; base.receiveShadow = true; g.add(base);
  const lines = new THREE.Group();
  for (let i = -2; i <= 2; i++) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.02, 0.04), M(0x8fb39a, 0.9));
    a.position.set(0, 0.07, i * 0.66); lines.add(a);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 3.3), M(0x8fb39a, 0.9));
    b.position.set(i * 0.66, 0.07, 0); lines.add(b);
  }
  g.add(lines);
  return g;
}

function waterBody(s) {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.12, 32), new THREE.MeshStandardMaterial({
    map: T.water(), color: 0x8fd4ea, roughness: 0.12, metalness: 0.3, transparent: true, opacity: 0.9,
  }));
  water.position.y = 0.06; water.receiveShadow = true; g.add(water);
  const shore = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.13, 8, 32), M(0xb5a882, 1));
  shore.rotation.x = Math.PI / 2; shore.position.y = 0.03; shore.receiveShadow = true; g.add(shore);
  g.userData.water = water;
  water.userData.isWater = true;
  return g;
}

function wetland(s) {
  const g = new THREE.Group();
  g.add(flatPatch(0x4e7d5a, 1.9, 0.06));
  for (let i = 0; i < 14; i++) {
    const h = 0.7 + Math.random() * 0.7;
    const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, h, 5), M(0x7f9b52, 0.95));
    const a = Math.random() * Math.PI * 2, r = Math.random() * 1.5;
    reed.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r);
    reed.rotation.z = (Math.random() - 0.5) * 0.25;
    g.add(reed);
  }
  return g;
}

function meadow(s) {
  const g = new THREE.Group();
  g.add(flatPatch(0x76a94f, 2.1, 0.06));
  const colors = [0xf2d24b, 0xe86a8a, 0xf4f0e2, 0xb07fd8];
  for (let i = 0; i < 40; i++) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), M(colors[i % colors.length], 0.9));
    const a = Math.random() * Math.PI * 2, r = Math.random() * 1.9;
    f.position.set(Math.cos(a) * r, 0.14 + Math.random() * 0.12, Math.sin(a) * r);
    g.add(f);
  }
  return g;
}


// ── Здания с настраиваемыми параметрами ─────────────────────────────
const WALL_TINTS = ['#e8e0d2', '#d9c9a8', '#c8b79b', '#a8b8a0', '#9fb0bd', '#c9a79a'];
const ROOF_TINTS = ['#a8442f', '#7a4a33', '#3f5a6b', '#4a5f43', '#8a3b52', '#5a5f66'];

function windowPane(w, h) {
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshStandardMaterial({
    color: 0x9fc8dd, roughness: 0.15, metalness: 0.5, emissive: 0x2a4653, emissiveIntensity: 0.35,
  }));
}

function pitchedRoof(w, d, rise, mat) {
  const g = new THREE.Group();
  const slope = Math.hypot(d / 2, rise);
  const angle = Math.atan2(rise, d / 2);
  [1, -1].forEach((side) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 0.12, slope + 0.2), mat);
    panel.position.set(0, rise / 2, (side * d) / 4);
    panel.rotation.x = -side * angle;
    panel.castShadow = true;
    panel.receiveShadow = true;
    panel.userData.part = 'roof';
    g.add(panel);
  });
  const gableMat = new THREE.MeshStandardMaterial({ color: 0xd8cfbe, roughness: 0.9 });
  [1, -1].forEach((side) => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false });
    const gable = new THREE.Mesh(geo, gableMat);
    gable.userData.part = 'roof';
    gable.position.set(0, 0, (side * d) / 2 - 0.04);
    gable.castShadow = true;
    g.add(gable);
  });
  return g;
}

function makeBuilding(custom) {
  const c = custom || {};
  const kind = c.kind || 'house';
  const floors = Math.max(1, Math.min(4, c.floors || 2));
  const wallTint = c.wall || WALL_TINTS[0];
  const roofTint = c.roof || ROOF_TINTS[0];
  const roofType = c.roofType || 'pitched';
  const g = new THREE.Group();

  const spec = {
    house: { w: 3.6, d: 3.0, fh: 1.6, wallMap: T.plaster, wallRough: 0.88 },
    school: { w: 6.2, d: 4.2, fh: 1.7, wallMap: T.brick, wallRough: 0.92 },
    workshop: { w: 4.0, d: 3.0, fh: 1.6, wallMap: T.brick, wallRough: 0.92 },
    barn: { w: 4.4, d: 3.2, fh: 1.5, wallMap: T.woodDark, wallRough: 0.9 },
    cafe: { w: 3.8, d: 3.2, fh: 1.6, wallMap: T.plaster, wallRough: 0.88 },
    guard: { w: 2.4, d: 2.2, fh: 1.5, wallMap: T.plaster, wallRough: 0.88 },
    greenhouse: { w: 4.0, d: 2.6, fh: 1.4, wallMap: null, wallRough: 0.3 },
  }[kind] || { w: 3.6, d: 3.0, fh: 1.6, wallMap: T.plaster, wallRough: 0.88 };

  const h = floors * spec.fh;
  const wallMat = spec.wallMap
    ? textured(spec.wallMap(), wallTint, spec.wallRough)
    : new THREE.MeshStandardMaterial({ color: 0xbfe0e6, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.42 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(spec.w, h, spec.d), wallMat);
  body.position.y = h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.part = 'wall';
  g.add(body);

  // пол — на него ставится мебель внутри
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w - 0.14, 0.1, spec.d - 0.14),
    textured(T.tile(), 0xffffff, 0.85)
  );
  floor.position.y = 0.05;
  floor.receiveShadow = true;
  floor.userData.part = 'floor';
  g.add(floor);

  // окна по этажам на двух фасадах
  const winW = Math.min(0.85, spec.w / 4);
  for (let f = 0; f < floors; f++) {
    const y = spec.fh * (f + 0.55);
    const count = Math.max(1, Math.round(spec.w / 1.8));
    for (let i = 0; i < count; i++) {
      const x = -spec.w / 2 + (spec.w / (count + 1)) * (i + 1);
      [1, -1].forEach((side) => {
        const win = windowPane(winW, 0.72);
        win.position.set(x, y, (side * spec.d) / 2 + side * 0.03);
        g.add(win);
      });
    }
  }

  // дверь
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.5, 0.1), textured(T.woodDark(), 0x6b4a2f, 0.85));
  door.position.set(0, 0.75, spec.d / 2 + 0.03);
  door.castShadow = true;
  g.add(door);

  // кровля
  const roofMat = textured(roofType === 'flat' ? T.metal() : T.roof(), roofTint, 0.8, roofType === 'flat' ? 0.45 : 0.05);
  if (roofType === 'flat') {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.4, 0.16, spec.d + 0.4), roofMat);
    slab.position.y = h + 0.08;
    slab.castShadow = true;
    slab.userData.part = 'roof';
    g.add(slab);
    const parapetMat = new THREE.MeshStandardMaterial({ color: 0xcfc7b8, roughness: 0.9 });
    [[0, spec.d / 2 + 0.18, spec.w + 0.4, 0.18], [0, -spec.d / 2 - 0.18, spec.w + 0.4, 0.18]].forEach(([x, z, w, d]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, d), parapetMat);
      p.position.set(x, h + 0.3, z);
      p.castShadow = true;
      g.add(p);
    });
  } else {
    const roof = pitchedRoof(spec.w, spec.d, Math.min(1.4, spec.w * 0.32), roofMat);
    roof.position.y = h;
    g.add(roof);
  }

  // индивидуальные детали
  if (kind === 'greenhouse') {
    const frameMat = textured(T.metal(), 0xc9d3d6, 0.5, 0.6);
    for (let i = 0; i <= 4; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.07), frameMat);
      rib.position.set(-spec.w / 2 + (spec.w / 4) * i, h / 2, spec.d / 2);
      g.add(rib);
      const rib2 = rib.clone();
      rib2.position.z = -spec.d / 2;
      g.add(rib2);
    }
    const beds = new THREE.Mesh(new THREE.BoxGeometry(spec.w - 0.6, 0.3, spec.d - 0.9), textured(T.soil(), 0x6b4a2e, 0.98));
    beds.position.y = 0.15;
    beds.receiveShadow = true;
    g.add(beds);
  }
  if (kind === 'cafe') {
    const awningMat = new THREE.MeshStandardMaterial({ color: 0xc85a4a, roughness: 0.85, side: THREE.DoubleSide });
    const awning = new THREE.Mesh(new THREE.BoxGeometry(spec.w - 0.2, 0.06, 1.0), awningMat);
    awning.position.set(0, 1.95, spec.d / 2 + 0.5);
    awning.rotation.x = -0.22;
    awning.castShadow = true;
    g.add(awning);
  }
  if (kind === 'school') {
    const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 8), M(0x9aa4a8, 0.6, 0.5));
    flagPole.position.set(spec.w / 2 - 0.4, 1.6, spec.d / 2 + 0.4);
    flagPole.castShadow = true;
    g.add(flagPole);
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.03), M(0x4aa3c8, 0.8));
    flag.position.set(spec.w / 2 - 0.05, 2.9, spec.d / 2 + 0.4);
    g.add(flag);
  }
  if (kind === 'barn') {
    const doorMat = textured(T.wood(), 0x8b5e34, 0.88);
    const big = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.7, 0.1), doorMat);
    big.position.set(0, 0.85, spec.d / 2 + 0.04);
    big.castShadow = true;
    g.add(big);
  }

  g.userData.footprint = { w: spec.w, d: spec.d, h };
  return g;
}

function waterTower() {
  const g = new THREE.Group();
  const metal = textured(T.metal(), 0x8d9498, 0.5, 0.5);
  [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), metal);
    leg.position.set(x, 1.6, z);
    leg.rotation.z = x > 0 ? -0.06 : 0.06;
    leg.castShadow = true;
    g.add(leg);
  });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.5, 18), textured(T.metal(), 0xa9b3b8, 0.45, 0.5));
  tank.position.y = 3.9;
  tank.castShadow = true;
  g.add(tank);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 0.5, 18), M(0x6f7a7f, 0.6, 0.4));
  cap.position.y = 4.9;
  cap.castShadow = true;
  g.add(cap);
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 8), metal);
  pipe.position.set(0.9, 1.6, 0.9);
  g.add(pipe);
  return g;
}

export const CATALOG = {
  soil:      { group: 'Почва и грунты', name: 'Плодородный грунт', build: () => mound(0x6b4a2e, 2.2, 0.45), base: 1.0 },
  chernozem: { group: 'Почва и грунты', name: 'Чернозём (гумус)', build: () => mound(0x33261b, 2.0, 0.5), base: 1.0 },
  peat:      { group: 'Почва и грунты', name: 'Торфяная смесь', build: () => mound(0x4a3527, 2.0, 0.4), base: 1.0 },
  compost:   { group: 'Почва и грунты', name: 'Компост', build: () => mound(0x3f2f20, 1.8, 0.42), base: 1.0 },
  lime:      { group: 'Почва и грунты', name: 'Известкование', build: () => flatPatch(0xe8e4d6, 2.1, 0.07), base: 1.0 },
  sand:      { group: 'Почва и грунты', name: 'Песчаная подушка', build: () => flatPatch(0xdcc9a2, 2.2, 0.08), base: 1.0 },
  geotextile:{ group: 'Почва и грунты', name: 'Геотекстиль', build: geotextile, base: 1.0 },

  drain:     { group: 'Инженерия', name: 'Дренаж', build: drainage, base: 1.0 },
  slope:     { group: 'Инженерия', name: 'Террасы склона', build: slopeWall, base: 1.0 },
  gabion:    { group: 'Инженерия', name: 'Габионы', build: () => {
      const g = new THREE.Group();
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.7), M(0x8d8b83, 0.98));
        b.position.set((i % 2) * 0.15, 0.28 + i * 0.56, -i * 0.15);
        b.castShadow = true; b.receiveShadow = true; g.add(b);
      }
      return g;
    }, base: 1.0 },

  grass:     { group: 'Биологическая рекультивация', name: 'Газон', build: () => flatPatch(0x6fa348, 2.2, 0.06), base: 1.0 },
  meadow:    { group: 'Биологическая рекультивация', name: 'Цветущий луг', build: meadow, base: 1.0 },
  tree:      { group: 'Биологическая рекультивация', name: 'Дерево (лиственное)', build: () => deciduous(1), base: 1.0 },
  conifer:   { group: 'Биологическая рекультивация', name: 'Дерево (хвойное)', build: () => conifer(1), base: 1.0 },
  bush:      { group: 'Биологическая рекультивация', name: 'Кустарники', build: () => bush(1), base: 1.0 },
  water:     { group: 'Биологическая рекультивация', name: 'Водоём', build: waterBody, base: 1.0 },
  wetland:   { group: 'Биологическая рекультивация', name: 'Биоплато (камыш)', build: wetland, base: 1.0 },

  path:      { group: 'Рекреационная зона', name: 'Дорожка', build: path, base: 1.0 },
  bench:     { group: 'Рекреационная зона', name: 'Скамейка', build: bench, base: 1.0 },
  gazebo:    { group: 'Рекреационная зона', name: 'Беседка', build: gazebo, base: 1.0 },
  pergola:   { group: 'Рекреационная зона', name: 'Пергола', build: pergola, base: 1.0 },
  bin:       { group: 'Рекреационная зона', name: 'Урна', build: bin, base: 1.0 },
  lamp:      { group: 'Рекреационная зона', name: 'Фонарь', build: lamp, base: 1.0 },
  bridge:    { group: 'Рекреационная зона', name: 'Мостик', build: bridge, base: 1.0 },
  viewpoint: { group: 'Рекреационная зона', name: 'Смотровая площадка', build: viewpoint, base: 1.0 },
  playground:{ group: 'Рекреационная зона', name: 'Детская площадка', build: playground, base: 1.0 },
  sign:      { group: 'Рекреационная зона', name: 'Информационный стенд', build: sign, base: 1.0 },

  house:      { group: 'Здания', name: 'Жилой дом', custom: true,
    defaults: { kind: 'house', floors: 2, wall: WALL_TINTS[0], roof: ROOF_TINTS[0], roofType: 'pitched' },
    build: (c) => makeBuilding({ ...{ kind: 'house', floors: 2, wall: WALL_TINTS[0], roof: ROOF_TINTS[0], roofType: 'pitched' }, ...(c || {}) }) },
  school:     { group: 'Здания', name: 'Школа', custom: true,
    defaults: { kind: 'school', floors: 2, wall: '#c8b79b', roof: '#5a5f66', roofType: 'flat' },
    build: (c) => makeBuilding({ ...{ kind: 'school', floors: 2, wall: '#c8b79b', roof: '#5a5f66', roofType: 'flat' }, ...(c || {}) }) },
  cafe:       { group: 'Здания', name: 'Кафе', custom: true,
    defaults: { kind: 'cafe', floors: 1, wall: '#d9c9a8', roof: '#7a4a33', roofType: 'pitched' },
    build: (c) => makeBuilding({ ...{ kind: 'cafe', floors: 1, wall: '#d9c9a8', roof: '#7a4a33', roofType: 'pitched' }, ...(c || {}) }) },
  workshop:   { group: 'Здания', name: 'Мастерская', custom: true,
    defaults: { kind: 'workshop', floors: 1, wall: '#9fb0bd', roof: '#3f5a6b', roofType: 'flat' },
    build: (c) => makeBuilding({ ...{ kind: 'workshop', floors: 1, wall: '#9fb0bd', roof: '#3f5a6b', roofType: 'flat' }, ...(c || {}) }) },
  barn:       { group: 'Здания', name: 'Амбар', custom: true,
    defaults: { kind: 'barn', floors: 1, wall: '#c8b79b', roof: '#7a4a33', roofType: 'pitched' },
    build: (c) => makeBuilding({ ...{ kind: 'barn', floors: 1, wall: '#c8b79b', roof: '#7a4a33', roofType: 'pitched' }, ...(c || {}) }) },
  greenhouse: { group: 'Здания', name: 'Теплица', custom: true,
    defaults: { kind: 'greenhouse', floors: 1, wall: '#bfe0e6', roof: '#bfe0e6', roofType: 'pitched' },
    build: (c) => makeBuilding({ ...{ kind: 'greenhouse', floors: 1, wall: '#bfe0e6', roof: '#bfe0e6', roofType: 'pitched' }, ...(c || {}) }) },
  guard:      { group: 'Здания', name: 'Сторожка', custom: true,
    defaults: { kind: 'guard', floors: 1, wall: '#e8e0d2', roof: '#8a3b52', roofType: 'pitched' },
    build: (c) => makeBuilding({ ...{ kind: 'guard', floors: 1, wall: '#e8e0d2', roof: '#8a3b52', roofType: 'pitched' }, ...(c || {}) }) },
  tower:      { group: 'Здания', name: 'Водонапорная башня', build: waterTower },
};

// ── Мебель для интерьера ─────────────────────────────────────────────
function fTable() {
  const g = new THREE.Group();
  const wood = textured(T.wood(), 0xb98a55, 0.85);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.7), wood);
  top.position.y = 0.62; top.castShadow = true; g.add(top);
  [[-0.45, -0.28], [0.45, -0.28], [-0.45, 0.28], [0.45, 0.28]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.07), wood);
    leg.position.set(x, 0.3, z); leg.castShadow = true; g.add(leg);
  });
  return g;
}

function fChair() {
  const g = new THREE.Group();
  const wood = textured(T.woodDark(), 0x8b6239, 0.85);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.42), wood);
  seat.position.y = 0.44; seat.castShadow = true; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.06), wood);
  back.position.set(0, 0.7, -0.18); back.castShadow = true; g.add(back);
  [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), wood);
    leg.position.set(x, 0.22, z); g.add(leg);
  });
  return g;
}

function fSofa() {
  const g = new THREE.Group();
  const fab = textured(T.fabric(), 0x8a6f5a, 0.95);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.75), fab);
  base.position.y = 0.28; base.castShadow = true; g.add(base);
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.18), fab);
  back.position.set(0, 0.62, -0.28); back.castShadow = true; g.add(back);
  [-0.66, 0.66].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.35, 0.75), fab);
    arm.position.set(x, 0.55, 0); arm.castShadow = true; g.add(arm);
  });
  return g;
}

function fBed() {
  const g = new THREE.Group();
  const wood = textured(T.woodDark(), 0x8b6239, 0.9);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.75), wood);
  frame.position.y = 0.18; frame.castShadow = true; g.add(frame);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 1.7), textured(T.fabric(), 0xe6e0d2, 0.95));
  mattress.position.y = 0.4; mattress.castShadow = true; g.add(mattress);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.0), textured(T.fabric(), 0x6f8ba0, 0.95));
  blanket.position.set(0, 0.5, 0.28); g.add(blanket);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.32), textured(T.fabric(), 0xf2ece0, 0.95));
  pillow.position.set(0, 0.53, -0.62); g.add(pillow);
  return g;
}

function fWardrobe() {
  const g = new THREE.Group();
  const wood = textured(T.wood(), 0x9d7245, 0.88);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.9, 0.55), wood);
  body.position.y = 0.95; body.castShadow = true; g.add(body);
  const metal = M(0x5b6165, 0.5, 0.6);
  [-0.06, 0.06].forEach((x) => {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 6), metal);
    handle.position.set(x, 1.0, 0.3); g.add(handle);
  });
  return g;
}

function fShelf() {
  const g = new THREE.Group();
  const wood = textured(T.woodDark(), 0x8b6239, 0.88);
  [-0.5, 0.5].forEach((x) => {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.32), wood);
    side.position.set(x, 0.8, 0); side.castShadow = true; g.add(side);
  });
  for (let i = 0; i < 4; i++) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.32), wood);
    board.position.set(0, 0.3 + i * 0.42, 0); g.add(board);
  }
  const colors = [0xb8564a, 0x4a7b9c, 0xd9b45a, 0x5f8a5a];
  for (let i = 0; i < 8; i++) {
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.2), M(colors[i % 4], 0.9));
    book.position.set(-0.42 + (i % 4) * 0.1, 0.44 + Math.floor(i / 4) * 0.42, 0.02);
    g.add(book);
  }
  return g;
}

function fRug() {
  const g = new THREE.Group();
  const rug = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.03, 1.3), textured(T.rug(), 0xffffff, 0.98));
  rug.position.y = 0.12; rug.receiveShadow = true; g.add(rug);
  return g;
}

function fPlant() {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 12), M(0xa5644a, 0.9));
  pot.position.y = 0.14; pot.castShadow = true; g.add(pot);
  [[0, 0.5, 0, 0.24], [0.1, 0.42, 0.08, 0.16], [-0.1, 0.44, -0.06, 0.15]].forEach(([x, y, z, r]) => {
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), textured(T.foliage(), 0x4f8f43, 0.95));
    leaf.position.set(x, y, z); leaf.castShadow = true; g.add(leaf);
  });
  return g;
}

function fLamp() {
  const g = new THREE.Group();
  const metal = M(0x4a5054, 0.6, 0.5);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 8), metal);
  stand.position.y = 0.75; stand.castShadow = true; g.add(stand);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.28, 14), new THREE.MeshStandardMaterial({
    color: 0xfff2cc, emissive: 0xffd98a, emissiveIntensity: 1.2, roughness: 0.6,
  }));
  shade.position.y = 1.55; g.add(shade);
  const light = new THREE.PointLight(0xffd9a0, 3.5, 5, 2);
  light.position.y = 1.5; g.add(light);
  return g;
}

function fCounter() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.6), textured(T.wood(), 0xc9a074, 0.88));
  body.position.y = 0.43; body.castShadow = true; g.add(body);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.64), M(0x8f9498, 0.4, 0.4));
  top.position.y = 0.88; top.castShadow = true; g.add(top);
  const sink = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.34), M(0xb9c0c3, 0.3, 0.6));
  sink.position.set(-0.35, 0.92, 0); g.add(sink);
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.24, 6), M(0xb9c0c3, 0.3, 0.6));
  tap.position.set(-0.35, 1.02, -0.22); g.add(tap);
  return g;
}

function fTv() {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.35), textured(T.woodDark(), 0x7a5a3a, 0.9));
  stand.position.y = 0.25; stand.castShadow = true; g.add(stand);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.06), new THREE.MeshStandardMaterial({
    color: 0x1c2a30, roughness: 0.2, metalness: 0.4, emissive: 0x0e2a38, emissiveIntensity: 0.5,
  }));
  panel.position.set(0, 0.85, 0); panel.castShadow = true; g.add(panel);
  return g;
}

function fFireplace() {
  const g = new THREE.Group();
  const brick = textured(T.brick(), 0xa86a52, 0.95);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.5), brick);
  body.position.y = 0.5; body.castShadow = true; g.add(body);
  const hole = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.1), new THREE.MeshStandardMaterial({
    color: 0x2a1a12, emissive: 0xff7a2a, emissiveIntensity: 0.9, roughness: 0.9,
  }));
  hole.position.set(0, 0.42, 0.24); g.add(hole);
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.9, 0.4), brick);
  chimney.position.set(0, 1.4, 0); chimney.castShadow = true; g.add(chimney);
  const light = new THREE.PointLight(0xff8a3a, 3, 4, 2);
  light.position.set(0, 0.5, 0.5); g.add(light);
  return g;
}

export const INTERIOR = {
  rug:      { name: 'Ковёр', build: fRug },
  table:    { name: 'Стол', build: fTable },
  chair:    { name: 'Стул', build: fChair },
  sofa:     { name: 'Диван', build: fSofa },
  bed:      { name: 'Кровать', build: fBed },
  wardrobe: { name: 'Шкаф', build: fWardrobe },
  shelf:    { name: 'Стеллаж', build: fShelf },
  counter:  { name: 'Кухонная тумба', build: fCounter },
  tv:       { name: 'Телевизор', build: fTv },
  fireplace:{ name: 'Камин', build: fFireplace },
  plant:    { name: 'Растение', build: fPlant },
  lamp:     { name: 'Торшер', build: fLamp },
};
