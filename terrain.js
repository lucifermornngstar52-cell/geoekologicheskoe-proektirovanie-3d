import * as THREE from 'three';
import { detailTexture, waterTexture } from './textures.js';

const SIZE_X = 64, SIZE_Z = 44, SEG_X = 140, SEG_Z = 96;

function hash(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
}

function fbm(x, z) {
  let sum = 0, amp = 0.5, freq = 1;
  for (let i = 0; i < 4; i++) { sum += valueNoise(x * freq, z * freq) * amp; amp *= 0.5; freq *= 2.1; }
  return sum;
}

const smoothstep = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

export const SITES = {
  river: { name: 'Долина реки Талгар', water: -1.35, spawn: 2.0 },
  pit: { name: 'Промышленный карьер', water: null, spawn: 1.4 },
  local: { name: 'Местная территория', water: null, spawn: 1.6 },
};

export function heightAt(site, x, z) {
  const n = fbm(x * 0.09 + 10, z * 0.09 + 5);
  if (site === 'river') {
    const band = Math.abs(z);
    const channel = 1 - smoothstep(2.2, 7.2, band);
    const bed = -2.3 * channel;
    const banks = smoothstep(4, 17, band) * 1.9;
    const hills = (n - 0.5) * 1.6 * smoothstep(7, 19, band);
    return bed + banks + hills;
  }
  if (site === 'pit') {
    const d = Math.hypot(x * 0.82, z);
    const bowl = -4.4 * (1 - smoothstep(3, 24, d));
    const terrace = Math.sin(d * 0.95) * 0.28 * smoothstep(2, 20, d);
    const rim = smoothstep(18, 30, d) * 1.2;
    return bowl + terrace + rim + (n - 0.5) * 0.5;
  }
  const d = Math.hypot(x * 0.7, z * 0.9);
  return (n - 0.5) * 2.6 + smoothstep(8, 30, d) * 1.1 - 0.35;
}

const C_GRASS_LOW = new THREE.Color(0x5d8f45);
const C_GRASS_HIGH = new THREE.Color(0x86a95a);
const C_DRY = new THREE.Color(0xb8a878);
const C_MUD = new THREE.Color(0x6d6047);
const C_ROCK = new THREE.Color(0x8b8579);
const C_SAND = new THREE.Color(0xd6c49a);

export function buildTerrain(site) {
  const geo = new THREE.PlaneGeometry(SIZE_X, SIZE_Z, SEG_X, SEG_Z);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const waterLevel = SITES[site].water;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(site, x, z);
    pos.setY(i, y);
  }
  geo.computeVertexNormals();

  const normal = geo.attributes.normal;
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), y = pos.getY(i);
    const slope = 1 - normal.getY(i);
    const patch = fbm(x * 0.35 + 3, z * 0.35 + 7);

    tmp.copy(C_GRASS_LOW).lerp(C_GRASS_HIGH, patch);
    if (patch > 0.66) tmp.lerp(C_DRY, (patch - 0.66) * 1.6);
    if (slope > 0.35) tmp.lerp(C_ROCK, Math.min(1, (slope - 0.35) * 2.4));
    if (waterLevel !== null && y < waterLevel + 0.55) {
      tmp.lerp(C_MUD, smoothstep(waterLevel + 0.55, waterLevel - 0.4, y));
      if (y > waterLevel - 0.15) tmp.lerp(C_SAND, 0.45);
    }
    if (site === 'pit') {
      const d = Math.hypot(x * 0.82, z);
      if (d < 18) tmp.lerp(C_DRY, 0.28 * (1 - smoothstep(6, 18, d)));
    }
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: detailTexture(), roughness: 0.96, metalness: 0 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  return mesh;
}

export function buildWater(site) {
  const level = SITES[site].water;
  if (level === null) return null;
  const geo = new THREE.PlaneGeometry(SIZE_X, SIZE_Z, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const flow = waterTexture();
  flow.repeat.set(3, 9);
  const mat = new THREE.MeshStandardMaterial({
    map: flow, color: 0x9ad4e8, roughness: 0.08, metalness: 0.45, transparent: true, opacity: 0.88,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = level;
  mesh.name = 'water';
  mesh.userData.flowSpeed = 0.055;
  return mesh;
}

export function buildSky() {
  const geo = new THREE.SphereGeometry(300, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: {
      top: { value: new THREE.Color(0x2f6f9c) },
      mid: { value: new THREE.Color(0xa9d4e8) },
      bottom: { value: new THREE.Color(0xe6efdd) },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP;
      void main(){
        float h = normalize(vP).y;
        vec3 c = mix(bottom, mid, smoothstep(-0.1, 0.28, h));
        c = mix(c, top, smoothstep(0.2, 0.75, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  return new THREE.Mesh(geo, mat);
}

export { SIZE_X, SIZE_Z };
