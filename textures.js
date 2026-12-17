import * as THREE from 'three';

function canvas(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return { c, ctx: c.getContext('2d') };
}

function finish(c, repeatX = 1, repeatY = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 4;
  if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function rnd(a, b) { return a + Math.random() * (b - a); }

// Мелкая шумовая детализация — умножается на цвет вершин рельефа
export function detailTexture() {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26000; i++) {
    const v = Math.floor(rnd(198, 255));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, rnd(1, 3), rnd(1, 3));
  }
  return finish(c, 26, 18);
}

// Трава: короткие штрихи двух оттенков
export function grassTexture() {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = '#7ba85a';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * 256, y = Math.random() * 256;
    const g = Math.floor(rnd(120, 190));
    ctx.strokeStyle = `rgba(${Math.floor(g * 0.55)},${g},${Math.floor(g * 0.42)},0.85)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rnd(-2, 2), y - rnd(3, 7));
    ctx.stroke();
  }
  return finish(c, 3, 3);
}

// Земля/грунт: комья и камешки
export function soilTexture(base = '#6b4a2e') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const r = rnd(1, 4);
    const d = rnd(-26, 26);
    ctx.fillStyle = `rgba(${Math.max(0, 110 + d)},${Math.max(0, 78 + d)},${Math.max(0, 48 + d)},0.7)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(c, 2, 2);
}

// Гравий для дорожек
export function gravelTexture() {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = '#cdbb95';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = Math.floor(rnd(150, 215));
    ctx.fillStyle = `rgba(${v},${v - 12},${v - 34},0.85)`;
    ctx.beginPath();
    ctx.arc(Math.random() * 256, Math.random() * 256, rnd(1.2, 3.6), 0, Math.PI * 2);
    ctx.fill();
  }
  return finish(c, 3, 3);
}

// Дерево: доски со стыками
export function woodTexture(base = '#a97544') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    ctx.fillStyle = `rgba(0,0,0,${rnd(0.03, 0.1)})`;
    ctx.fillRect(0, y, 256, 30);
    ctx.strokeStyle = 'rgba(60,38,18,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y + 31);
    ctx.lineTo(256, y + 31);
    ctx.stroke();
    for (let i = 0; i < 26; i++) {
      ctx.strokeStyle = `rgba(90,60,30,${rnd(0.05, 0.16)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const yy = y + rnd(2, 28);
      ctx.moveTo(0, yy);
      ctx.bezierCurveTo(80, yy + rnd(-2, 2), 170, yy + rnd(-2, 2), 256, yy);
      ctx.stroke();
    }
  }
  return finish(c, 2, 2);
}

// Кирпич
export function brickTexture(base = '#b4674e') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = '#d9cdbd';
  ctx.fillRect(0, 0, 256, 256);
  const bh = 22, bw = 54;
  for (let row = 0; row < 12; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let x = -bw; x < 256 + bw; x += bw) {
      const d = rnd(-18, 18);
      ctx.fillStyle = `rgb(${180 + d},${103 + d * 0.6},${78 + d * 0.5})`;
      ctx.fillRect(x + off + 1, row * bh + 1, bw - 2, bh - 2);
    }
  }
  return finish(c, 2, 2);
}

// Штукатурка
export function plasterTexture(base = '#e6ddcf') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) {
    const v = Math.floor(rnd(-14, 14));
    ctx.fillStyle = `rgba(${230 + v},${221 + v},${207 + v},0.55)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, rnd(1, 3), rnd(1, 3));
  }
  return finish(c, 2, 2);
}

// Кровля: черепица полосами
export function roofTexture(base = '#a8442f') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 18) {
    for (let x = 0; x < 256; x += 26) {
      const d = rnd(-16, 16);
      ctx.fillStyle = `rgba(${168 + d},${68 + d * 0.6},${47 + d * 0.4},0.95)`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 26, y);
      ctx.lineTo(x + 26, y + 16);
      ctx.quadraticCurveTo(x + 13, y + 22, x, y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,20,10,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  return finish(c, 2, 2);
}

// Металл/профнастил
export function metalTexture(base = '#8d9498') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 12) {
    const g = ctx.createLinearGradient(x, 0, x + 12, 0);
    g.addColorStop(0, 'rgba(255,255,255,0.18)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.12)');
    g.addColorStop(1, 'rgba(255,255,255,0.10)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 12, 256);
  }
  return finish(c, 2, 2);
}

export function waterTexture() {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = '#2f7f9c';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    ctx.strokeStyle = `rgba(190,235,255,${rnd(0.05, 0.22)})`;
    ctx.lineWidth = rnd(1, 2.5);
    const y = Math.random() * 256, x = Math.random() * 256, w = rnd(10, 46);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - rnd(2, 5), x + w, y);
    ctx.stroke();
  }
  return finish(c, 6, 6);
}

// Кора: вертикальные волокна
export function barkTexture() {
  const { c, ctx } = canvas(128);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 128;
    const d = rnd(-30, 25);
    ctx.strokeStyle = `rgba(${110 + d},${76 + d},${46 + d},0.8)`;
    ctx.lineWidth = rnd(1, 3);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + rnd(-3, 3), 42, x + rnd(-3, 3), 84, x + rnd(-2, 2), 128);
    ctx.stroke();
  }
  return finish(c, 2, 2);
}

// Листва: пятна зелёного
export function foliageTexture(base = '#3f7f3a') {
  const { c, ctx } = canvas(128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2600; i++) {
    const g = Math.floor(rnd(90, 190));
    ctx.fillStyle = `rgba(${Math.floor(g * 0.42)},${g},${Math.floor(g * 0.36)},${rnd(0.25, 0.75)})`;
    ctx.beginPath();
    ctx.ellipse(Math.random() * 128, Math.random() * 128, rnd(1.2, 3.4), rnd(0.8, 2.2), Math.random() * 3.14, 0, 6.28);
    ctx.fill();
  }
  return finish(c, 2, 2);
}

// Плитка для пола
export function tileTexture(base = '#d8cdb8') {
  const { c, ctx } = canvas(256);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);
  const s = 64;
  for (let y = 0; y < 256; y += s) {
    for (let x = 0; x < 256; x += s) {
      const d = rnd(-10, 10);
      ctx.fillStyle = `rgb(${216 + d},${205 + d},${184 + d})`;
      ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
    }
  }
  ctx.strokeStyle = 'rgba(140,126,104,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += s) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  return finish(c, 3, 3);
}

// Ткань для мебели
export function fabricTexture(base = '#8a6f5a') {
  const { c, ctx } = canvas(128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2600; i++) {
    const d = rnd(-14, 14);
    ctx.fillStyle = `rgba(${138 + d},${111 + d},${90 + d},0.5)`;
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 1, rnd(1, 3));
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 128; i += 4) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(128, i); ctx.stroke();
  }
  return finish(c, 2, 2);
}

// Ковёр с орнаментом
export function rugTexture(base = '#9c5b4a') {
  const { c, ctx } = canvas(128);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(240,225,200,0.75)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 108, 108);
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 88, 88);
  ctx.fillStyle = 'rgba(240,225,200,0.5)';
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      ctx.beginPath();
      ctx.arc(28 + i * 18, 28 + j * 18, 3, 0, 6.28);
      ctx.fill();
    }
  }
  return finish(c, 1, 1);
}
