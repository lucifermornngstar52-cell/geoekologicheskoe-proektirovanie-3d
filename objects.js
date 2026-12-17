import * as THREE from 'three';

const M = (c, r = 0.9, m = 0.0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

function trunk(h, r) {
  const g = new THREE.CylinderGeometry(r * 0.75, r, h, 8);
  const m = new THREE.Mesh(g, M(0x6b4a2f, 0.95));
  m.position.y = h / 2; m.castShadow = true; return m;
}

function conifer(s) {
  const g = new THREE.Group();
  g.add(trunk(1.6 * s, 0.16 * s));
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry((1.15 - i * 0.28) * s, 1.7 * s, 9), M(0x2f6b3a, 0.95));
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
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M(leafColor, 0.95));
    b.position.set(x * s, y * s, z * s); b.castShadow = true; crown.add(b);
  });
  g.add(crown);
  return g;
}

function bush(s, color = 0x4b8b3f) {
  const g = new THREE.Group();
  [[0, 0.42, 0, 0.62], [0.5, 0.34, 0.15, 0.45], [-0.45, 0.36, -0.12, 0.5], [0.1, 0.32, -0.45, 0.4]]
    .forEach(([x, y, z, r]) => {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), M(color, 0.95));
      b.position.set(x * s, y * s, z * s); b.castShadow = true; g.add(b);
    });
  return g;
}

function flatPatch(color, r = 2.2, h = 0.06, rough = 1) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), M(color, rough));
  m.position.y = h / 2; m.receiveShadow = true; return m;
}

function mound(color, r, h) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(color, 0.98));
  m.scale.y = h / r; m.position.y = -0.02; m.castShadow = true; m.receiveShadow = true; return m;
}

function bench(s) {
  const g = new THREE.Group();
  const wood = M(0xa97544, 0.85), metal = M(0x3d4a4d, 0.7, 0.35);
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
  const wood = M(0x9c6b3f, 0.85);
  [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.14), wood);
    p.position.set(x, 1.05, z); p.castShadow = true; g.add(p);
  });
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.05, 4), M(0xa8442f, 0.85));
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
  const m = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 4.4), M(0xd8c49a, 0.98));
  m.position.y = 0.04; m.receiveShadow = true; g.add(m);
  return g;
}

function bridge(s) {
  const g = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 4.2), M(0xa5794a, 0.9));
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
  const wood = M(0x9d7245, 0.88);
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
    color: 0x3f9fc4, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.88,
  }));
  water.position.y = 0.06; water.receiveShadow = true; g.add(water);
  const shore = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.13, 8, 32), M(0xb5a882, 1));
  shore.rotation.x = Math.PI / 2; shore.position.y = 0.03; shore.receiveShadow = true; g.add(shore);
  g.userData.water = water;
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
};
