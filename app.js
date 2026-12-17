import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CATALOG, INTERIOR } from './objects.js';
import { buildTerrain, buildWater, buildSky, heightAt, SITES } from './terrain.js';

const $ = (id) => document.getElementById(id);
const view = $('view');

let items = [];
let history = [];
let selected = -1;
let tool = null;
let before = false;
let site = 'river';
let dragging = null;
let pointerStart = null;
let moved = false;

// ── Сцена ────────────────────────────────────────────────────────────
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
view.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe0e6, 55, 135);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
camera.position.set(26, 22, 30);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 8;
controls.maxDistance = 95;
controls.maxPolarAngle = Math.PI * 0.48;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

scene.add(buildSky());

const hemi = new THREE.HemisphereLight(0xdff0ff, 0x4a5a3a, 1.05);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff3d6, 2.5);
sun.position.set(30, 42, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -42; sun.shadow.camera.right = 42;
sun.shadow.camera.top = 42; sun.shadow.camera.bottom = -42;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 140;
sun.shadow.bias = -0.0008;
scene.add(sun);

const fill = new THREE.DirectionalLight(0xa9c8e8, 0.55);
fill.position.set(-24, 16, -20);
scene.add(fill);

let terrainMesh = null;
let waterMesh = null;
const itemsGroup = new THREE.Group();
scene.add(itemsGroup);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(1.15, 0.07, 8, 40),
  new THREE.MeshStandardMaterial({ color: 0xffc04d, emissive: 0xffa000, emissiveIntensity: 0.9, roughness: 0.5 })
);
ring.rotation.x = -Math.PI / 2;
ring.visible = false;
scene.add(ring);

function rebuildTerrain() {
  if (terrainMesh) { scene.remove(terrainMesh); terrainMesh.geometry.dispose(); }
  if (waterMesh) { scene.remove(waterMesh); waterMesh.geometry.dispose(); }
  terrainMesh = buildTerrain(site);
  scene.add(terrainMesh);
  waterMesh = buildWater(site);
  if (waterMesh) scene.add(waterMesh);
  items.forEach(placeOnGround);
  drawSelection();
}

const UP = new THREE.Vector3(0, 1, 0);

function groundY(x, z) { return heightAt(site, x, z); }

// Нормаль поверхности — по конечным разностям высот
function terrainNormal(x, z) {
  const e = 0.7;
  const dx = groundY(x - e, z) - groundY(x + e, z);
  const dz = groundY(x, z - e) - groundY(x, z + e);
  return new THREE.Vector3(dx, 2 * e, dz).normalize();
}

// Насколько объект повторяет уклон: покрытия ложатся почти полностью,
// деревья и постройки стоят ровно, но чуть наклоняются на склоне.
const FLAT_TYPES = new Set(['soil', 'chernozem', 'peat', 'compost', 'lime', 'sand', 'geotextile',
  'grass', 'meadow', 'water', 'wetland', 'path', 'drain']);
const SINK = { tree: 0.1, conifer: 0.1, bush: 0.08, bench: 0.04, gazebo: 0.06, pergola: 0.06,
  bin: 0.03, lamp: 0.05, sign: 0.04, playground: 0.05, viewpoint: 0.05, bridge: 0.02,
  slope: 0.05, gabion: 0.05 };

function tiltFactor(type) {
  return FLAT_TYPES.has(type) ? 0.88 : 0.22;
}

function placeOnGround(wrap) {
  const x = wrap.position.x, z = wrap.position.z;
  const type = wrap.userData.type;
  const scale = wrap.userData.scale || 1;
  const sink = (SINK[type] !== undefined ? SINK[type] : 0.03) * scale;
  wrap.position.y = groundY(x, z) - sink;
  const target = new THREE.Quaternion().setFromUnitVectors(UP, terrainNormal(x, z));
  // считаем от «нулевого» поворота, чтобы наклон не накапливался при повторной посадке
  wrap.quaternion.copy(new THREE.Quaternion().slerp(target, tiltFactor(type)));
}

// ── Палитра ──────────────────────────────────────────────────────────
const groups = [...new Set(Object.values(CATALOG).map((d) => d.group))];
const pal = $('palette');
let interiorMode = false;
let interiorTarget = null;

function renderPalette() {
  pal.innerHTML = '';
  groups.forEach((group) => {
  const h = document.createElement('h3');
  h.textContent = group;
  pal.appendChild(h);
  const grid = document.createElement('div');
  grid.className = 'palette';
  Object.entries(CATALOG).filter(([, d]) => d.group === group).forEach(([id, def]) => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.dataset.id = id;
    b.innerHTML = `<span class="ico">${iconFor(id)}</span><span>${def.name}</span>`;
    b.onclick = () => {
      tool = id === tool ? null : id;
      document.querySelectorAll('.tile').forEach((t) => t.classList.toggle('active', t.dataset.id === tool));
      setStatus(tool ? `Выбрано: ${def.name}. Коснись земли, чтобы поставить.` : 'Объект не выбран.');
    };
    grid.appendChild(b);
  });
  pal.appendChild(grid);
  });
}

function renderInteriorPalette() {
  pal.innerHTML = '';
  const h = document.createElement('h3');
  h.textContent = 'Внутри дома';
  pal.appendChild(h);
  const grid = document.createElement('div');
  grid.className = 'palette';
  Object.entries(INTERIOR).forEach(([id, def]) => {
    const b = document.createElement('button');
    b.className = 'tile';
    b.dataset.id = id;
    b.innerHTML = `<span class="ico">${iconInterior(id)}</span><span>${def.name}</span>`;
    b.onclick = () => {
      tool = id === tool ? null : id;
      document.querySelectorAll('.tile').forEach((t) => t.classList.toggle('active', t.dataset.id === tool));
      setStatus(tool ? `Выбрано: ${def.name}. Тапни внутри дома.` : 'Мебель не выбрана.');
    };
    grid.appendChild(b);
  });
  pal.appendChild(grid);
  const back = document.createElement('button');
  back.className = 'tile';
  back.style.marginTop = '10px';
  back.innerHTML = '<span class="ico">↩</span><span>К объектам участка</span>';
  back.onclick = () => setInteriorMode(false);
  pal.appendChild(back);
}

function iconInterior(id) {
  const m = { rug: '🟥', table: '🪑', chair: '🪑', sofa: '🛋️', bed: '🛏️', wardrobe: '🚪',
    shelf: '📚', counter: '🍽️', tv: '📺', fireplace: '🔥', plant: '🪴', lamp: '🕯️' };
  return m[id] || '•';
}

function iconFor(id) {
  const map = {
    soil: '🟫', chernozem: '⬛', peat: '🟤', compost: '🪵', lime: '⚪', sand: '🟡', geotextile: '▦',
    drain: '🚰', slope: '🪜', gabion: '🧱',
    grass: '🟩', meadow: '🌼', tree: '🌳', conifer: '🌲', bush: '🌿', water: '💧', wetland: '🌾',
    path: '🛤️', bench: '🪑', gazebo: '⛱️', pergola: '🏛️', bin: '🗑️', lamp: '💡',
    bridge: '🌉', viewpoint: '🔭', playground: '🛝', sign: '🪧',
  };
  return map[id] || '•';
}

// ── Объекты ──────────────────────────────────────────────────────────
function createItem(type, custom) {
  const def = CATALOG[type];
  if (!def) return null;
  const model = def.build(custom);
  model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const wrap = new THREE.Group();
  wrap.add(model);
  wrap.userData.type = type;
  wrap.userData.model = model;
  wrap.userData.custom = def.custom ? { ...def.defaults, ...(custom || {}) } : null;
  wrap.userData.interior = [];
  return wrap;
}

function addItem(type, x, z, rot = 0, scale = 1, silent = false, custom = null, pitch = 0, interior = null, roll = 0) {
  const wrap = createItem(type, custom);
  if (!wrap) return;
  if (interior && interior.length) wrap.userData.interior = interior.map((it) => ({ ...it }));
  wrap.userData.rot = rot;
  wrap.userData.pitch = pitch;
  wrap.userData.roll = roll;
  wrap.userData.scale = scale;
  wrap.scale.setScalar(scale);
  wrap.userData.model.rotation.y = rot;
  wrap.userData.model.rotation.x = pitch;
  wrap.userData.model.rotation.z = roll;
  if (wrap.userData.interior.length) restoreInterior(wrap);
  wrap.position.set(x, groundY(x, z), z);
  placeOnGround(wrap);
  itemsGroup.add(wrap);
  items.push(wrap);
  selected = items.length - 1;
  if (!silent) { snap(); drawSelection(); updateStatus(); }
}


// ── Правила реалистичной установки ───────────────────────────────────
const WATER_OK = new Set(['water', 'wetland', 'bridge']);
const SOLID = { tree: 1.0, conifer: 1.0, bush: 0.9, bench: 1.1, gazebo: 1.5, pergola: 1.3,
  bin: 0.45, lamp: 0.4, sign: 0.6, playground: 1.5, viewpoint: 1.5, bridge: 1.5, gabion: 1.3 };

function canPlace(type, x, z) {
  const level = SITES[site].water;
  if (level !== null && groundY(x, z) < level + 0.15 && !WATER_OK.has(type)) {
    return { ok: false, reason: 'Здесь вода. Выбери сушу или поставь мостик, биоплато или водоём.' };
  }
  const r = SOLID[type];
  if (r) {
    for (const other of items) {
      const or = SOLID[other.userData.type] || 0;
      if (!or) continue;
      const d = Math.hypot(other.position.x - x, other.position.z - z);
      const minD = (r + or) * 0.55 * Math.min(1, other.userData.scale || 1);
      if (d < minD) {
        return { ok: false, reason: `Слишком близко к объекту «${CATALOG[other.userData.type].name}».` };
      }
    }
  }
  // Лёгкий естественный разворот, чтобы объекты не стояли «по линейке»
  const jitter = type === 'path' || type === 'drain' || type === 'bridge' ? 0 : (Math.random() - 0.5) * 0.22;
  return { ok: true, rot: jitter };
}

function snap() {
  history.push(items.map((o) => ({
    type: o.userData.type, x: o.position.x, z: o.position.z,
    rot: o.userData.rot, pitch: o.userData.pitch || 0, roll: o.userData.roll || 0, scale: o.userData.scale,
    custom: o.userData.custom ? { ...o.userData.custom } : null,
    interior: o.userData.interior ? o.userData.interior.map((it) => ({ ...it })) : null,
  })));
  if (history.length > 60) history.shift();
}

function restore(state) {
  items.forEach((o) => itemsGroup.remove(o));
  items = [];
  state.forEach((s) => addItem(s.type, s.x, s.z, s.rot, s.scale, true, s.custom, s.pitch || 0, s.interior, s.roll || 0));
  selected = -1;
  drawSelection();
  updateStatus();
}

function drawSelection() {
  if (selected < 0 || selected >= items.length) { ring.visible = false; syncSliders(); return; }
  const o = items[selected];
  const s = o.userData.scale;
  ring.position.set(o.position.x, o.position.y + 0.06, o.position.z);
  ring.scale.setScalar(s * 0.95);
  ring.visible = !before;
  syncSliders();
}

function syncSliders() {
  if (selected < 0 || selected >= items.length) {
    $('rot').value = 0; $('rotv').textContent = '0°';
    $('pitch').value = 0; $('pitchv').textContent = '0°';
    $('roll').value = 0; $('rollv').textContent = '0°';
    $('scl').value = 100; $('sclv').textContent = '100%';
    $('selinfo').textContent = 'ничего не выбрано';
    $('customPanel').style.display = 'none';
    return;
  }
  const o = items[selected];
  const deg = Math.round((o.userData.rot * 180) / Math.PI) % 360;
  $('rot').value = deg < 0 ? deg + 360 : deg;
  $('rotv').textContent = $('rot').value + '°';
  const pitchDeg = Math.round(((o.userData.pitch || 0) * 180) / Math.PI);
  $('pitch').value = pitchDeg;
  $('pitchv').textContent = pitchDeg + '°';
  const rollDeg = Math.round(((o.userData.roll || 0) * 180) / Math.PI);
  $('roll').value = rollDeg;
  $('rollv').textContent = rollDeg + '°';
  $('scl').value = Math.round(o.userData.scale * 100);
  $('sclv').textContent = Math.round(o.userData.scale * 100) + '%';
  $('selinfo').textContent = CATALOG[o.userData.type].name;
  syncCustom(o);
}

// ── Настройка здания ─────────────────────────────────────────────────
const WALL_TINTS = ['#e8e0d2', '#d9c9a8', '#c8b79b', '#a8b8a0', '#9fb0bd', '#c9a79a'];
const ROOF_TINTS = ['#a8442f', '#7a4a33', '#3f5a6b', '#4a5f43', '#8a3b52', '#5a5f66'];

function buildSwatches(container, colors, onPick) {
  container.innerHTML = '';
  colors.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'swatch';
    b.style.background = c;
    b.dataset.color = c;
    b.onclick = () => onPick(c);
    container.appendChild(b);
  });
}
buildSwatches($('wallSwatches'), WALL_TINTS, (c) => patchCustom({ wall: c }));
buildSwatches($('roofSwatches'), ROOF_TINTS, (c) => patchCustom({ roof: c }));

function syncCustom(o) {
  const panel = $('customPanel');
  if (!o.userData.custom) { panel.style.display = 'none'; return; }
  panel.style.display = 'block';
  const c = o.userData.custom;
  $('floorsVal').textContent = c.floors;
  $('roofPitched').classList.toggle('on', c.roofType !== 'flat');
  $('roofFlat').classList.toggle('on', c.roofType === 'flat');
  document.querySelectorAll('#wallSwatches .swatch').forEach((b) => {
    b.classList.toggle('sel', b.dataset.color === c.wall);
  });
  document.querySelectorAll('#roofSwatches .swatch').forEach((b) => {
    b.classList.toggle('sel', b.dataset.color === c.roof);
  });
}

function patchCustom(patch) {
  if (selected < 0) return;
  const o = items[selected];
  if (!o.userData.custom) return;
  snap();
  o.userData.custom = { ...o.userData.custom, ...patch };
  rebuildModel(o);
  drawSelection();
}

// Пересобрать модель здания с новыми параметрами, сохранив место и поворот
function rebuildModel(o) {
  const model = o.userData.model;
  o.remove(model);
  const fresh = CATALOG[o.userData.type].build(o.userData.custom);
  fresh.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  fresh.rotation.y = o.userData.rot;
  fresh.rotation.x = o.userData.pitch || 0;
  fresh.rotation.z = o.userData.roll || 0;
  o.add(fresh);
  o.userData.model = fresh;
  restoreInterior(o);
  if (interiorMode && interiorTarget === o) setWallsTransparent(o, true);
  placeOnGround(o);
}

$('floorsUp').onclick = () => {
  if (selected < 0) return;
  const o = items[selected];
  if (!o.userData.custom) return;
  patchCustom({ floors: Math.min(4, (o.userData.custom.floors || 1) + 1) });
};
$('floorsDown').onclick = () => {
  if (selected < 0) return;
  const o = items[selected];
  if (!o.userData.custom) return;
  patchCustom({ floors: Math.max(1, (o.userData.custom.floors || 1) - 1) });
};
$('interiorBtn').onclick = () => setInteriorMode(!interiorMode);
$('roofPitched').onclick = () => patchCustom({ roofType: 'pitched' });
$('roofFlat').onclick = () => patchCustom({ roofType: 'flat' });


// ── Интерьер ─────────────────────────────────────────────────────────
function setWallsTransparent(wrap, on) {
  wrap.userData.model.traverse((m) => {
    if (!m.isMesh) return;
    const part = m.userData.part;
    if (part !== 'wall' && part !== 'roof') return;
    const mat = m.material;
    if (!mat) return;
    if (on) {
      if (mat.userData.origOpacity === undefined) mat.userData.origOpacity = mat.opacity;
      mat.transparent = true;
      mat.opacity = part === 'wall' ? 0.16 : 0.1;
      mat.depthWrite = false;
    } else {
      mat.transparent = false;
      mat.opacity = mat.userData.origOpacity !== undefined ? mat.userData.origOpacity : 1;
      mat.depthWrite = true;
    }
    mat.needsUpdate = true;
  });
}

function setInteriorMode(on) {
  if (on) {
    if (selected < 0) { setStatus('Сначала выдели здание на участке.'); return; }
    const o = items[selected];
    if (!o.userData.custom) { setStatus('Интерьер доступен только для зданий.'); return; }
    if (interiorTarget && interiorTarget !== o) setWallsTransparent(interiorTarget, false);
    interiorTarget = o;
    interiorMode = true;
    setWallsTransparent(o, true);
    renderInteriorPalette();
    tool = null;
    $('interiorBtn').textContent = 'Выйти из интерьера';
    setStatus(`Внутри: ${CATALOG[o.userData.type].name}. Выбери мебель и тапни внутри дома.`);
  } else {
    if (interiorTarget) setWallsTransparent(interiorTarget, false);
    interiorTarget = null;
    interiorMode = false;
    tool = null;
    renderPalette();
    $('interiorBtn').textContent = 'Украсить внутри';
    setStatus('Режим интерьера выключен.');
  }
  drawSelection();
}

function placeInterior(wrap, worldPoint) {
  const model = wrap.userData.model;
  scene.updateMatrixWorld(true);
  const local = model.worldToLocal(worldPoint.clone());
  const fp = model.userData.footprint || { w: 3, d: 2.5 };
  const limX = Math.max(0.3, fp.w / 2 - 0.45);
  const limZ = Math.max(0.3, fp.d / 2 - 0.45);
  const x = Math.max(-limX, Math.min(limX, local.x));
  const z = Math.max(-limZ, Math.min(limZ, local.z));

  const def = INTERIOR[tool];
  if (!def) return;
  const piece = def.build();
  const rot = Math.random() * Math.PI * 2;
  piece.position.set(x, 0.1, z);
  piece.rotation.y = rot;
  piece.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  model.add(piece);

  if (!wrap.userData.interior) wrap.userData.interior = [];
  wrap.userData.interior.push({ type: tool, x, z, rot });
  setStatus(`Внутри поставлено: ${def.name}`);
}

function restoreInterior(wrap) {
  const model = wrap.userData.model;
  (wrap.userData.interior || []).forEach((it) => {
    const def = INTERIOR[it.type];
    if (!def) return;
    const piece = def.build();
    piece.position.set(it.x, 0.1, it.z);
    piece.rotation.y = it.rot || 0;
    piece.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    model.add(piece);
  });
}

// ── Указатель ────────────────────────────────────────────────────────
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function pick(event, targets) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.x = ((event.clientX - r.left) / r.width) * 2 - 1;
  ndc.y = -((event.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ndc, camera);
  return ray.intersectObjects(targets, true);
}

function pointerPos(event) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.x = ((event.clientX - r.left) / r.width) * 2 - 1;
  ndc.y = -((event.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObject(terrainMesh, false)[0];
  if (hit) return hit.point;
  // Тап мимо рельефа (небо, край участка) — прижимаем к границам территории
  const planePoint = new THREE.Vector3();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  if (ray.ray.intersectPlane(groundPlane, planePoint)) {
    planePoint.x = Math.max(-30, Math.min(30, planePoint.x));
    planePoint.z = Math.max(-20, Math.min(20, planePoint.z));
    planePoint.y = groundY(planePoint.x, planePoint.z);
    return planePoint;
  }
  return null;
}

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (before) return;
  pointerStart = { x: e.clientX, y: e.clientY };
  moved = false;
  // Если выбран инструмент — тап всегда ставит новый объект, даже поверх существующего
  if (tool) return;
  const hits = pick(e, itemsGroup.children);
  if (hits.length) {
    let node = hits[0].object;
    while (node && node.parent !== itemsGroup) node = node.parent;
    const idx = items.indexOf(node);
    if (idx >= 0) {
      selected = idx;
      dragging = { idx, off: new THREE.Vector3() };
      const p = pointerPos(e);
      if (p) dragging.off.set(node.position.x - p.x, 0, node.position.z - p.z);
      controls.enabled = false;
      snap();
      drawSelection();
      updateStatus();
    }
  }
}, true);

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!pointerStart) return;
  if (Math.hypot(e.clientX - pointerStart.x, e.clientY - pointerStart.y) > 5) moved = true;
  if (dragging) {
    const p = pointerPos(e);
    if (p) {
      const o = items[dragging.idx];
      const x = Math.max(-30, Math.min(30, p.x + dragging.off.x));
      const z = Math.max(-20, Math.min(20, p.z + dragging.off.z));
      o.position.set(x, groundY(x, z), z);
      placeOnGround(o);
      drawSelection();
    }
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (dragging) { dragging = null; controls.enabled = true; }
  else if (pointerStart && !moved && !before) {
    if (interiorMode && interiorTarget) {
      const p = pointerPos(e);
      if (p) {
        if (tool) placeInterior(interiorTarget, p);
        else setStatus('Выбери мебель в палитре слева.');
      }
      pointerStart = null;
      return;
    }
    if (tool) {
      const p = pointerPos(e);
      if (p) {
        const verdict = canPlace(tool, p.x, p.z);
        if (!verdict.ok) setStatus(verdict.reason);
        else {
          addItem(tool, p.x, p.z, verdict.rot, 1);
          setStatus(`Поставлено: ${CATALOG[tool].name}`);
        }
      }
    } else {
      const hits = pick(e, itemsGroup.children);
      if (!hits.length) { selected = -1; drawSelection(); updateStatus(); }
    }
  }
  pointerStart = null;
});

// ── Кнопки и слайдеры ────────────────────────────────────────────────
$('site').onchange = (e) => { site = e.target.value; before = false; rebuildTerrain(); updateStatus(); };
$('before').onclick = () => {
  before = !before;
  itemsGroup.visible = !before;
  ring.visible = false;
  $('before').textContent = before ? 'Показать проект' : 'До / после';
  updateStatus();
};
$('undo').onclick = () => {
  if (!history.length) return;
  restore(history.pop());
  setStatus('Шаг отменён.');
};
$('del').onclick = () => {
  if (selected < 0) return;
  snap();
  itemsGroup.remove(items[selected]);
  items.splice(selected, 1);
  selected = -1;
  drawSelection();
  updateStatus();
};
$('clear').onclick = () => {
  if (!items.length || !confirm('Очистить макет?')) return;
  snap();
  items.forEach((o) => itemsGroup.remove(o));
  items = [];
  selected = -1;
  drawSelection();
  updateStatus();
};
$('rot').oninput = (e) => {
  if (selected < 0) return;
  const o = items[selected];
  o.userData.rot = (Number(e.target.value) * Math.PI) / 180;
  o.userData.model.rotation.y = o.userData.rot;
  $('rotv').textContent = e.target.value + '°';
  drawSelection();
};
$('pitch').oninput = (e) => {
  if (selected < 0) return;
  const o = items[selected];
  o.userData.pitch = (Number(e.target.value) * Math.PI) / 180;
  o.userData.model.rotation.x = o.userData.pitch;
  $('pitchv').textContent = e.target.value + '°';
  drawSelection();
};
$('roll').oninput = (e) => {
  if (selected < 0) return;
  const o = items[selected];
  o.userData.roll = (Number(e.target.value) * Math.PI) / 180;
  o.userData.model.rotation.z = o.userData.roll;
  $('rollv').textContent = e.target.value + '°';
  drawSelection();
};
$('rollL').onclick = () => nudgeRoll(-15);
$('rollR').onclick = () => nudgeRoll(15);
function nudgeRoll(deg) {
  if (selected < 0) return;
  const o = items[selected];
  o.userData.roll = (o.userData.roll || 0) + (deg * Math.PI) / 180;
  o.userData.model.rotation.z = o.userData.roll;
  drawSelection();
}
$('rotl').onclick = () => nudgeRot(-15);
$('rotr').onclick = () => nudgeRot(15);
function nudgeRot(deg) {
  if (selected < 0) return;
  const o = items[selected];
  o.userData.rot += (deg * Math.PI) / 180;
  o.userData.model.rotation.y = o.userData.rot;
  drawSelection();
}
$('scl').oninput = (e) => {
  if (selected < 0) return;
  const o = items[selected];
  o.userData.scale = Number(e.target.value) / 100;
  o.scale.setScalar(o.userData.scale);
  placeOnGround(o);
  $('sclv').textContent = e.target.value + '%';
  drawSelection();
};
$('save').onclick = () => {
  const prevSel = selected;
  selected = -1; ring.visible = false;
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  selected = prevSel; drawSelection();
  download(url, 'Макет-3D.png');
};
$('export').onclick = () => {
  const data = {
    site,
    items: items.map((o) => ({
      type: o.userData.type, x: o.position.x, z: o.position.z,
      rot: o.userData.rot, pitch: o.userData.pitch || 0, roll: o.userData.roll || 0, scale: o.userData.scale,
      custom: o.userData.custom ? { ...o.userData.custom } : null,
      interior: o.userData.interior ? o.userData.interior.map((it) => ({ ...it })) : null,
    })),
    fields: Object.fromEntries(fields.map((k) => [k, $(k).value])),
  };
  const u = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  download(u, 'Геоэкологический проект 3D.json');
  setTimeout(() => URL.revokeObjectURL(u), 1200);
};
$('import').onchange = async (e) => {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(d.items) || !d.fields) throw new Error('bad');
    site = SITES[d.site] ? d.site : 'river';
    $('site').value = site;
    rebuildTerrain();
    items.forEach((o) => itemsGroup.remove(o));
    items = [];
    d.items.filter((o) => CATALOG[o.type]).forEach((o) => addItem(o.type, o.x, o.z, o.rot || 0, o.scale || 1, true, o.custom, o.pitch || 0, o.interior, o.roll || 0));
    fields.forEach((k) => { if (typeof d.fields[k] === 'string') $(k).value = d.fields[k]; });
    selected = -1; history = []; before = false; itemsGroup.visible = true;
    drawSelection(); score(); updateStatus();
    setStatus('Проект загружен.');
  } catch {
    alert('Не удалось открыть проект');
  }
  e.target.value = '';
};

function download(url, name) {
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
}

// ── Метрики проекта ──────────────────────────────────────────────────
function updateStatus() {
  const counts = {};
  items.forEach((o) => {
    const g = CATALOG[o.userData.type].group;
    counts[g] = (counts[g] || 0) + 1;
  });
  const parts = Object.entries(counts).map(([g, n]) => `${g}: ${n}`);
  $('counts').innerHTML = parts.length
    ? parts.map((p) => `<span class="chip">${p}</span>`).join('')
    : '<span class="chip muted">объектов пока нет</span>';
  $('status').textContent = before
    ? 'Показано исходное состояние территории.'
    : `Объектов на макете: ${items.length}. Тапни по объекту, чтобы двигать и поворачивать.`;
}
function setStatus(t) { $('status').textContent = t; }

// ── Пояснительная записка и дескриптор ───────────────────────────────
const prompts = [
  'Состояние нарушенной территории',
  'Причины нарушения ландшафта',
  'Мероприятия по технической рекультивации',
  'Мероприятия по биологической рекультивации',
  'Назначение восстановленной территории и экологическая значимость проекта',
];
prompts.forEach((p, i) => {
  $('notes').insertAdjacentHTML('beforeend',
    `<label for="n${i}">${p}</label><textarea id="n${i}" placeholder="Запишите обоснование"></textarea>`);
});

const criteria = [
  ['Характеризует состояние нарушенной территории', 1],
  ['Определяет причины нарушения ландшафта', 1],
  ['Предлагает мероприятия по технической рекультивации', 2],
  ['Предлагает мероприятия по биологической рекультивации', 2],
  ['Разрабатывает эскиз проекта восстановления территории', 2],
  ['Обосновывает экологическую значимость проекта', 1],
  ['Презентует проект', 1],
];
criteria.forEach(([t, m], i) => {
  $('rubric').insertAdjacentHTML('beforeend',
    `<tr><td>${t}</td><td>${m}</td><td><select id="r${i}">${Array.from({ length: m + 1 }, (_, j) => `<option>${j}</option>`).join('')}</select></td></tr>`);
});
function score() { $('total').textContent = criteria.reduce((a, _, i) => a + Number($('r' + i).value), 0); }
$('rubric').onchange = score;

const fields = ['student', 'klass', 'date', 'project', 'site', ...prompts.map((_, i) => 'n' + i), ...criteria.map((_, i) => 'r' + i)];

// ── Ресайз и анимация ────────────────────────────────────────────────
function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / Math.max(h, 1);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (waterMesh) {
    waterMesh.position.y = SITES[site].water + Math.sin(t * 1.1) * 0.035;
    const map = waterMesh.material && waterMesh.material.map;
    if (map) {
      const speed = waterMesh.userData.flowSpeed || 0.05;
      map.offset.y -= dt * speed;          // течение вдоль русла
      map.offset.x += dt * speed * 0.25;   // лёгкий снос
    }
  }
  items.forEach((o) => {
    if (o.userData.type !== 'water') return;
    const wm = o.userData.model.userData.water;
    if (wm && wm.material && wm.material.map) {
      wm.material.map.offset.y -= dt * 0.03;
      wm.material.map.offset.x += dt * 0.012;
    }
  });
  items.forEach((o, i) => {
    const type = o.userData.type;
    if (type === 'tree' || type === 'conifer' || type === 'bush' || type === 'wetland' || type === 'meadow') {
      o.userData.model.rotation.z = Math.sin(t * 1.3 + i) * 0.012;
    }
  });
  if (ring.visible && selected >= 0 && selected < items.length) {
    const o = items[selected];
    ring.position.set(o.position.x, o.position.y + 0.06, o.position.z);
    ring.rotation.z = t * 0.6;
  }
  controls.update();
  renderer.render(scene, camera);
}

window.__geo = {
  count: () => items.length,
  types: () => items.map((o) => o.userData.type),
  tool: () => tool,
  add: (t, x, z) => addItem(t, x, z, 0, 1),
  pos: (i) => items[i] ? [items[i].position.x, items[i].position.z] : null,
  y: (i) => items[i] ? items[i].position.y : null,
  tiltDeg: (i) => {
    if (!items[i]) return null;
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(items[i].quaternion);
    return +(Math.acos(Math.min(1, up.y)) * 180 / Math.PI).toFixed(2);
  },
  rotDeg: (i) => items[i] ? +(items[i].userData.rot * 180 / Math.PI).toFixed(1) : null,
  pitchDeg: (i) => items[i] ? +(((items[i].userData.pitch || 0) * 180) / Math.PI).toFixed(1) : null,
  rollDeg: (i) => items[i] ? +(((items[i].userData.roll || 0) * 180) / Math.PI).toFixed(1) : null,
  custom: (i) => items[i] ? items[i].userData.custom : null,
  mats: () => items.map((w) => {
    let withMap = 0, total = 0;
    w.userData.model.traverse((m) => {
      if (m.isMesh) { total++; if (m.material && m.material.map) withMap++; }
    });
    return `${w.userData.type}: ${withMap}/${total}`;
  }),
  terrainMap: () => !!(terrainMesh && terrainMesh.material && terrainMesh.material.map),
  interiorCount: (i) => (items[i] && items[i].userData.interior ? items[i].userData.interior.length : null),
  waterOffset: () => (waterMesh && waterMesh.material.map)
    ? [+waterMesh.material.map.offset.x.toFixed(4), +waterMesh.material.map.offset.y.toFixed(4)] : null,
};

$('date').valueAsDate = new Date();
renderPalette();
rebuildTerrain();
resize();
updateStatus();
animate();
