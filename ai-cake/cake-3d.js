// Procedural 3D cake: turns a normalized cake spec (see cake-spec.js) into a Three.js scene.
// Units are inches, so an 8" tier has a radius of 4.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { HEIGHTS } from './cake-spec.js?v=20261207k';
import { characterParts } from './characters.js?v=20261207k';

const BEVEL = 0.32;
// Bold digits for number candles, loaded once from the Three.js font set.
let digitFont = null;
const fontReady = new FontLoader().loadAsync('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/fonts/helvetiker_bold.typeface.json')
  .then((font) => { digitFont = font; return font; })
  .catch((error) => { console.warn('[cake-3d] Number candle font failed to load', error); return null; });
const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---------- Shared materials and textures ----------

function buttercreamBump() {
  const size = 256, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  const random = rand(7);
  for (let i = 0; i < 900; i += 1) {
    const shade = 110 + random() * 40;
    ctx.fillStyle = `rgba(${shade},${shade},${shade},.18)`;
    ctx.beginPath();
    ctx.ellipse(random() * size, random() * size, 6 + random() * 18, 2 + random() * 5, random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  return texture;
}
let bumpTexture;
const cache = new Map();
function frosting(color) {
  const key = 'frost' + color;
  if (!cache.has(key)) {
    bumpTexture ||= buttercreamBump();
    cache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, bumpMap: bumpTexture, bumpScale: 0.6 }));
  }
  return cache.get(key);
}
// Semi-naked: sponge layers showing through a thin scrape of cream.
function nakedTexture(cream) {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const random = rand(23);
  // Three sponge layers with cream between them (the texture runs from the bottom of the tier to the top).
  ctx.fillStyle = cream; ctx.fillRect(0, 0, 256, 512);
  for (let layer = 0; layer < 3; layer += 1) {
    const y = 40 + layer * 158;
    ctx.fillStyle = '#dfa863'; ctx.fillRect(0, y, 256, 118);
    for (let i = 0; i < 120; i += 1) { ctx.fillStyle = 'rgba(150,96,40,.3)'; ctx.fillRect(random() * 256, y + random() * 116, 2 + random() * 3, 2); }
  }
  // A thin scrape of cream left over the sponge in long horizontal streaks.
  for (let i = 0; i < 46; i += 1) {
    ctx.globalAlpha = 0.25 + random() * 0.4;
    ctx.fillStyle = cream;
    ctx.fillRect(random() * 256 - 60, random() * 512, 120 + random() * 200, 3 + random() * 9);
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function marbleTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const random = rand(41);
  ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512);
  const vein = (width, alpha, shade) => {
    ctx.strokeStyle = shade; ctx.globalAlpha = alpha; ctx.lineWidth = width;
    ctx.beginPath();
    let x = random() * 512, y = 0;
    ctx.moveTo(x, y);
    while (y < 512) { x += (random() - 0.5) * 70; y += 20 + random() * 40; ctx.lineTo(x, y); }
    ctx.stroke();
  };
  for (let i = 0; i < 7; i += 1) vein(1 + random() * 3, 0.35, '#6f6a72');
  for (let i = 0; i < 3; i += 1) vein(2, 0.8, '#d4a73c');
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1 / 6, 1 / 6);
  return texture;
}

// The material for a tier's body: [caps, sides] (ExtrudeGeometry's two groups).
function finishMaterials(tier, height) {
  const color = tier.color;
  if (tier.finish === 'naked') {
    const sides = nakedTexture(color);
    sides.repeat.set(1 / 6, 1 / height);
    return [frosting(color), new THREE.MeshStandardMaterial({ map: sides, roughness: 0.85 })];
  }
  if (tier.finish === 'shimmer') {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, metalness: 0.35, iridescence: 0.8, iridescenceIOR: 1.6, sheen: 1, sheenColor: new THREE.Color('#ffffff'), sheenRoughness: 0.4 });
    return [m, m];
  }
  if (tier.finish === 'mirror') {
    const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 2.2 });
    return [m, m];
  }
  if (tier.finish === 'marble') {
    const m = new THREE.MeshStandardMaterial({ map: marbleTexture(color), roughness: 0.4 });
    return [m, m];
  }
  return null;
}

function glossy(color, roughness = 0.28, extra = {}) {
  const key = 'gloss' + color + roughness + JSON.stringify(extra);
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness: extra.metalness || 0, ...extra }));
  return cache.get(key);
}

// ---------- Tier outlines ----------

// `nominal` is the tier's own radius: proportions come from it, and any difference (radius - nominal) is
// added as an even offset all round, so a band 0.1" bigger is 0.1" bigger on the long sides too.
function outlinePoints(shape, radius, count = 160, nominal = radius) {
  if (shape === 'square' || shape === 'rectangle') {
    // A sheet cake is as wide as the size and about two thirds as deep.
    const grow = radius - nominal;
    const hx = nominal * (shape === 'rectangle' ? 0.95 : 0.9) + grow, hy = nominal * (shape === 'rectangle' ? 0.64 : 0.9) + grow, corner = Math.max(0.05, nominal * 0.2 + grow);
    const s = new THREE.Shape();
    s.moveTo(-hx + corner, -hy);
    s.lineTo(hx - corner, -hy); s.quadraticCurveTo(hx, -hy, hx, -hy + corner);
    s.lineTo(hx, hy - corner); s.quadraticCurveTo(hx, hy, hx - corner, hy);
    s.lineTo(-hx + corner, hy); s.quadraticCurveTo(-hx, hy, -hx, hy - corner);
    s.lineTo(-hx, -hy + corner); s.quadraticCurveTo(-hx, -hy, -hx + corner, -hy);
    return s.getSpacedPoints(count).slice(0, count);
  }
  if (shape === 'heart') {
    const pts = [];
    for (let i = 0; i < count; i += 1) {
      const t = (i / count) * Math.PI * 2;
      pts.push(new THREE.Vector2(16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)));
    }
    const box = new THREE.Box2().setFromPoints(pts);
    const center = box.getCenter(new THREE.Vector2());
    const scale = (radius * 2.08) / (box.max.x - box.min.x);
    return pts.map((p) => p.sub(center).multiplyScalar(scale)).reverse();
  }
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius);
  });
}

// Shape coordinates (x, y) map to world (x, -y) on the floor, so the heart's point faces the viewer.
const toWorld = (p, y) => new THREE.Vector3(p.x, y, -p.y);

function perimeter(points, y, offset = 0) {
  const n = points.length;
  const world = points.map((p) => toWorld(p, y));
  return world.map((p, i) => {
    const prev = world[(i - 1 + n) % n], next = world[(i + 1) % n];
    const tangent = next.clone().sub(prev).normalize();
    let normal = new THREE.Vector3(tangent.z, 0, -tangent.x);
    const out = new THREE.Vector3(p.x, 0, p.z);
    if (out.lengthSq() > 1e-6 && normal.dot(out) < 0) normal.negate();
    return { position: p.clone().addScaledVector(normal, offset), normal, tangent };
  });
}

function evenlyAlong(ring, spacing) {
  const lengths = [0];
  for (let i = 1; i <= ring.length; i += 1) lengths.push(lengths[i - 1] + ring[i % ring.length].position.distanceTo(ring[i - 1].position));
  const total = lengths[lengths.length - 1];
  const count = Math.max(6, Math.round(total / spacing));
  const result = [];
  let j = 0;
  for (let k = 0; k < count; k += 1) {
    const target = (k / count) * total;
    while (lengths[j + 1] < target) j += 1;
    result.push(ring[j % ring.length]);
  }
  return result;
}

function orient(object, position, normal) {
  object.position.copy(position);
  object.lookAt(position.clone().add(normal));
}

function instanced(geometry, material, placements) {
  const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
  const dummy = new THREE.Object3D();
  placements.forEach((place, i) => {
    dummy.position.copy(place.position);
    dummy.quaternion.copy(place.quaternion || new THREE.Quaternion());
    dummy.scale.copy(place.scale || new THREE.Vector3(1, 1, 1));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  });
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const facing = (normal) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), normal.clone().negate(), new THREE.Vector3(0, 1, 0)));

// ---------- Text ----------

function textTexture(content, color, { width = 1024, height = 320, background = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (background) { ctx.fillStyle = background; ctx.fillRect(0, 0, width, height); }
  const words = content.split(' ');
  let lines = [content];
  if (content.length > 16 && words.length > 1) {
    let best = 1, bestDiff = Infinity;
    for (let i = 1; i < words.length; i += 1) {
      const diff = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
      if (diff < bestDiff) { best = i; bestDiff = diff; }
    }
    lines = [words.slice(0, best).join(' '), words.slice(best).join(' ')];
  }
  const family = 'italic 600 {size}px Fraunces, Georgia, serif';
  let size = height / lines.length * 0.78;
  ctx.font = family.replace('{size}', size);
  const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
  if (widest > width * 0.92) size *= (width * 0.92) / widest;
  ctx.font = family.replace('{size}', size);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  lines.forEach((line, i) => {
    const y = height / 2 + (i - (lines.length - 1) / 2) * size * 1.08;
    ctx.lineWidth = size * 0.16;
    ctx.strokeStyle = 'rgba(255,250,243,.95)';
    ctx.strokeText(line, width / 2, y);
    ctx.fillStyle = color;
    ctx.fillText(line, width / 2, y);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const decal = (texture) => new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });

// ---------- Toppings (each sits on y = 0, roughly 1 inch across) ----------

function stem(points, radius, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, radius, 6), glossy(color, 0.6));
  mesh.castShadow = true;
  return mesh;
}

function leaves(count, length, color, tilt = 0.5) {
  const group = new THREE.Group();
  const geometry = new THREE.SphereGeometry(1, 10, 6);
  for (let i = 0; i < count; i += 1) {
    const leaf = new THREE.Mesh(geometry, glossy(color, 0.55));
    leaf.scale.set(length * 0.28, length * 0.06, length * 0.5);
    leaf.position.set(0, 0, length * 0.38);
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / count) * Math.PI * 2;
    pivot.rotation.x = 0;
    leaf.rotation.x = -tilt;
    pivot.add(leaf);
    group.add(pivot);
  }
  return group;
}

function slice(colorRim, colorFlesh, kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = colorRim; ctx.beginPath(); ctx.arc(128, 128, 128, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = kind === 'banana' ? '#fff3c4' : '#fbf3dc'; ctx.beginPath(); ctx.arc(128, 128, 116, 0, Math.PI * 2); ctx.fill();
  if (kind === 'banana') {
    ctx.fillStyle = '#f6e3a1'; ctx.beginPath(); ctx.arc(128, 128, 100, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b39b5c';
    for (let i = 0; i < 3; i += 1) { const a = i * 2.09; ctx.beginPath(); ctx.ellipse(128 + Math.cos(a) * 16, 128 + Math.sin(a) * 16, 5, 9, a, 0, Math.PI * 2); ctx.fill(); }
  } else if (kind === 'kiwi') {
    ctx.fillStyle = colorFlesh; ctx.beginPath(); ctx.arc(128, 128, 108, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4f6d8'; ctx.beginPath(); ctx.arc(128, 128, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#231a12';
    for (let i = 0; i < 36; i += 1) { const a = (i / 36) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52, 3, 7, a, 0, Math.PI * 2); ctx.fill(); }
  } else {
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.fillStyle = colorFlesh;
      ctx.beginPath(); ctx.moveTo(128, 128); ctx.arc(128, 128, 106, a + 0.06, a + (Math.PI * 2) / 10 - 0.06); ctx.closePath(); ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 });
  const side = glossy(colorRim, 0.5);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 40), [side, face, face]);
  disc.castShadow = true;
  return disc;
}

function heartShape(size) {
  const s = new THREE.Shape();
  s.moveTo(0, -size * 0.55);
  s.bezierCurveTo(-size * 0.2, -size * 0.35, -size * 0.62, -size * 0.1, -size * 0.55, size * 0.2);
  s.bezierCurveTo(-size * 0.48, size * 0.55, -size * 0.05, size * 0.55, 0, size * 0.25);
  s.bezierCurveTo(size * 0.05, size * 0.55, size * 0.48, size * 0.55, size * 0.55, size * 0.2);
  s.bezierCurveTo(size * 0.62, -size * 0.1, size * 0.2, -size * 0.35, 0, -size * 0.55);
  return s;
}
function starShape(size) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? size * 0.24 : size * 0.55, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}
const extrude = (shape, depth) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3, curveSegments: 16 }).center();

const BUILDERS = {
  strawberry(color) {
    const g = new THREE.Group();
    const profile = [[0, 0], [0.3, 0.06], [0.44, 0.3], [0.42, 0.6], [0.28, 0.92], [0.08, 1.12], [0, 1.15]].map(([x, y]) => new THREE.Vector2(x, y));
    const berry = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), glossy(color || '#d92d3f', 0.25));
    berry.castShadow = true;
    g.add(berry);
    const seeds = [];
    const random = rand(3);
    for (let i = 0; i < 22; i += 1) {
      const y = 0.18 + random() * 0.8, a = random() * Math.PI * 2;
      const r = y < 0.6 ? 0.44 : 0.44 - (y - 0.6) * 0.65;
      seeds.push({ position: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), scale: new THREE.Vector3(0.025, 0.04, 0.025) });
    }
    g.add(instanced(new THREE.SphereGeometry(1, 6, 4), glossy('#f6d36b', 0.4), seeds));
    const calyx = leaves(6, 0.5, '#4f8a3c', 0.25);
    calyx.position.y = 0.04;
    g.add(calyx);
    return g;
  },
  cherry(color) {
    const g = new THREE.Group();
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), glossy(color || '#a3122a', 0.18));
    fruit.scale.y = 0.92; fruit.position.y = 0.39; fruit.castShadow = true;
    g.add(fruit, stem([[0, 0.72, 0], [0.08, 1.05, 0], [0.28, 1.35, 0.05]], 0.035, '#5c7a2d'));
    return g;
  },
  blueberry(color) {
    const g = new THREE.Group();
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), glossy(color || '#34406f', 0.55));
    berry.position.y = 0.24; berry.castShadow = true;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.025, 6, 10), glossy('#232a4d', 0.7));
    crown.rotation.x = Math.PI / 2; crown.position.y = 0.49;
    g.add(berry, crown);
    return g;
  },
  raspberry(color) {
    const g = new THREE.Group();
    const placements = [];
    for (let row = 0; row < 5; row += 1) {
      const y = 0.12 + row * 0.17, r = Math.sin(((row + 0.6) / 5.4) * Math.PI) * 0.3 + 0.05;
      const n = Math.max(4, Math.round(r * 26));
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2 + row * 0.4;
        placements.push({ position: new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r), scale: new THREE.Vector3(0.1, 0.1, 0.1) });
      }
    }
    g.add(instanced(new THREE.SphereGeometry(1, 10, 8), glossy(color || '#c4234a', 0.3), placements));
    return g;
  },
  banana() {
    // A tapered, curved tube with brown tips.
    const curve = new THREE.CatmullRomCurve3([[-1.7, 0.5, 0], [-1.0, 0.18, 0.2], [0, 0.05, 0.32], [1.0, 0.18, 0.2], [1.75, 0.55, 0]].map((p) => new THREE.Vector3(...p)));
    const tubular = 64, radial = 14;
    const geometry = new THREE.TubeGeometry(curve, tubular, 0.42, radial);
    const position = geometry.attributes.position;
    const colors = [];
    const yellow = new THREE.Color('#f5cf3a'), tip = new THREE.Color('#5d4222'), green = new THREE.Color('#9fb93b');
    for (let i = 0; i <= tubular; i += 1) {
      const t = i / tubular;
      const center = curve.getPointAt(t);
      const taper = Math.max(0.12, Math.sin(Math.PI * t) ** 0.55);
      for (let j = 0; j <= radial; j += 1) {
        const index = i * (radial + 1) + j;
        const v = new THREE.Vector3().fromBufferAttribute(position, index).sub(center);
        // Slightly squarish cross-section like a real banana.
        const angle = (j / radial) * Math.PI * 2;
        const ridge = 1 + 0.06 * Math.cos(angle * 4);
        v.multiplyScalar(taper * ridge);
        position.setXYZ(index, center.x + v.x, center.y + v.y, center.z + v.z);
        const c = t < 0.06 || t > 0.95 ? tip : t < 0.14 ? green.clone().lerp(yellow, (t - 0.06) / 0.08) : yellow;
        colors.push(c.r, c.g, c.b);
      }
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }));
    mesh.castShadow = true;
    mesh.position.y = 0.15;
    const g = new THREE.Group();
    g.add(mesh);
    g.userData.footprint = 3.6;
    return g;
  },
  'banana-slice'() {
    const disc = slice('#f1dc8f', '#fff3c4', 'banana');
    disc.scale.setScalar(0.78);
    disc.rotation.x = -0.35;
    disc.position.y = 0.3;
    const g = new THREE.Group(); g.add(disc); return g;
  },
  'orange-slice'(color) {
    const g = new THREE.Group();
    const disc = slice(color || '#f08a1c', '#f7a845', 'citrus');
    disc.rotation.x = Math.PI / 2 - 0.25; disc.position.y = 0.56;
    g.add(disc); return g;
  },
  'lemon-slice'(color) {
    const g = new THREE.Group();
    const disc = slice(color || '#f2d02b', '#f8e67a', 'citrus');
    disc.rotation.x = Math.PI / 2 - 0.25; disc.position.y = 0.56;
    g.add(disc); return g;
  },
  'kiwi-slice'() {
    const g = new THREE.Group();
    const disc = slice('#7a5b33', '#8fc045', 'kiwi');
    disc.rotation.x = Math.PI / 2 - 0.25; disc.position.y = 0.56;
    g.add(disc); return g;
  },
  rosette(color) {
    // A piped swirl: a tube following a shrinking spiral.
    const points = [];
    for (let i = 0; i <= 90; i += 1) {
      const t = i / 90, a = t * Math.PI * 2 * 2.6;
      const r = 0.42 * (1 - t * 0.85);
      points.push(new THREE.Vector3(Math.cos(a) * r, 0.12 + t * 0.6, Math.sin(a) * r));
    }
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 160, 0.15, 10), frosting(color || '#fff4e6'));
    mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  macaron(color) {
    const g = new THREE.Group();
    const shell = glossy(color || '#f2a7c3', 0.7);
    const geometry = new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const top = new THREE.Mesh(geometry, shell); top.scale.y = 0.42; top.position.y = 0.42;
    const bottom = new THREE.Mesh(geometry, shell); bottom.scale.y = -0.42; bottom.position.y = 0.3;
    const filling = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 24), frosting('#fff6ea'));
    filling.position.y = 0.36;
    [top, bottom, filling].forEach((m) => { m.castShadow = true; g.add(m); });
    g.rotation.z = 0.5; g.position.y = 0.2;
    const holder = new THREE.Group(); holder.add(g); return holder;
  },
  candle(color) {
    const g = new THREE.Group();
    const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color || '#f49ab8'; ctx.fillRect(0, 0, 64, 256);
    ctx.strokeStyle = '#fff8f2'; ctx.lineWidth = 14;
    for (let y = -64; y < 320; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(64, y + 40); ctx.stroke(); }
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.7, 16), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.5 }));
    body.position.y = 0.85; body.castShadow = true;
    const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), glossy('#2f2522', 0.8)); wick.position.y = 1.78;
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffc94a' }));
    flame.scale.set(1, 2.1, 1); flame.position.y = 1.98;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff7d6' }));
    core.scale.set(1, 2, 1); core.position.y = 1.94;
    g.add(body, wick, flame, core);
    g.userData.flame = flame;
    return g;
  },
  flower(color) {
    const g = new THREE.Group();
    const petal = new THREE.SphereGeometry(1, 16, 10);
    for (let i = 0; i < 6; i += 1) {
      const p = new THREE.Mesh(petal, glossy(color || '#f7b6c8', 0.5));
      p.scale.set(0.2, 0.07, 0.34);
      p.position.set(0, 0, 0.3);
      p.rotation.x = -0.35;
      const pivot = new THREE.Group(); pivot.rotation.y = (i / 6) * Math.PI * 2; pivot.position.y = 0.16; pivot.add(p);
      p.castShadow = true;
      g.add(pivot);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), glossy('#f3c34d', 0.6));
    center.position.y = 0.24; center.scale.y = 0.7;
    g.add(center);
    return g;
  },
  heart(color) {
    const mesh = new THREE.Mesh(extrude(heartShape(1.1), 0.22), glossy(color || '#e0457b', 0.3));
    mesh.rotation.z = Math.PI; mesh.position.y = 0.62; mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  star(color) {
    const mesh = new THREE.Mesh(extrude(starShape(1.2), 0.2), glossy(color || '#e6b93f', 0.25, { metalness: color ? 0 : 0.55 }));
    mesh.position.y = 0.66; mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  chocolate(color) {
    const g = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.1), glossy(color || '#4a2a20', 0.3));
    mesh.rotation.set(-0.25, 0, 0.35); mesh.position.y = 0.5; mesh.castShadow = true;
    g.add(mesh); return g;
  },
  cookie(color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.57, 0.16, 28), glossy(color || '#c9935a', 0.8));
    body.castShadow = true;
    const chips = [];
    const random = rand(11);
    for (let i = 0; i < 7; i += 1) {
      const a = random() * Math.PI * 2, r = random() * 0.42;
      chips.push({ position: new THREE.Vector3(Math.cos(a) * r, 0.08, Math.sin(a) * r), scale: new THREE.Vector3(0.07, 0.05, 0.07) });
    }
    body.add(instanced(new THREE.SphereGeometry(1, 8, 6), glossy('#3b2119', 0.4), chips));
    body.rotation.x = -0.9; body.position.y = 0.45;
    g.add(body); return g;
  },
  bow(color) {
    // Coquette ribbon bow: two loops, a knot and two tails, standing upright.
    const g = new THREE.Group();
    const material = glossy(color || '#f29bb6', 0.42);
    for (const side of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 12, 28), material);
      loop.scale.set(1.15, 0.75, 0.5);
      loop.position.set(side * 0.38, 0.95, 0);
      loop.rotation.z = side * 0.25;
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.7, 0.07), material);
      tail.position.set(side * 0.2, 0.45, 0.02);
      tail.rotation.z = side * 0.42;
      g.add(loop, tail);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), material);
    knot.scale.set(1, 1.1, 0.8); knot.position.y = 0.95;
    g.add(knot);
    g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  butterfly(color) {
    const g = new THREE.Group();
    const material = new THREE.MeshStandardMaterial({ color: color || '#9ccbf0', roughness: 0.4, side: THREE.DoubleSide });
    const wing = (w, h) => { const s = new THREE.Shape(); s.absellipse(0, 0, w, h, 0, Math.PI * 2); return new THREE.ShapeGeometry(s, 24); };
    for (const side of [-1, 1]) {
      const upper = new THREE.Mesh(wing(0.38, 0.3), material);
      upper.position.set(side * 0.32, 0.28, 0.12);
      const lower = new THREE.Mesh(wing(0.26, 0.22), material);
      lower.position.set(side * 0.24, 0.24, -0.26);
      const pair = new THREE.Group();
      upper.rotation.x = lower.rotation.x = -Math.PI / 2;
      pair.add(upper, lower);
      pair.rotation.z = side * 0.55;
      pair.position.y = 0.2;
      g.add(pair);
    }
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.55, 4, 8), glossy('#3b2a2a', 0.5));
    body.rotation.x = Math.PI / 2; body.position.y = 0.38;
    g.add(body);
    g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  ferrero() {
    const g = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), glossy('#d9a83a', 0.32, { metalness: 0.75, flatShading: true }));
    ball.position.y = 0.48;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.34, 0.3, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#5a3a24', roughness: 0.8, side: THREE.DoubleSide }));
    cup.position.y = 0.15;
    g.add(ball, cup);
    g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  oreo() {
    const g = new THREE.Group();
    const wafer = glossy('#241a1a', 0.75);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 28), wafer);
    const bottom = top.clone();
    const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.1, 28), glossy('#fbf6ec', 0.6));
    top.position.y = 0.11; bottom.position.y = -0.11;
    const cookie = new THREE.Group();
    cookie.add(top, bottom, cream);
    cookie.rotation.x = Math.PI / 2 - 0.3; cookie.position.y = 0.55;
    cookie.traverse((o) => { o.castShadow = true; });
    g.add(cookie);
    return g;
  },
  crown(color) {
    const g = new THREE.Group();
    const gold = glossy(color || '#e2b64a', 0.28, { metalness: 0.8 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.8, 0.45, 32, 1, true), new THREE.MeshStandardMaterial({ color: color || '#e2b64a', roughness: 0.28, metalness: 0.8, side: THREE.DoubleSide }));
    band.position.y = 0.22;
    g.add(band);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 12), gold);
      spike.position.set(Math.cos(a) * 0.8, 0.7, Math.sin(a) * 0.8);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), glossy('#fff6ea', 0.2));
      pearl.position.set(Math.cos(a) * 0.8, 1.02, Math.sin(a) * 0.8);
      g.add(spike, pearl);
    }
    g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  'number-candle'(color, item) {
    // Digit-shaped candles ("18" → a 1 and an 8), each with its own flame.
    const g = new THREE.Group();
    const label = String(item?.label || '1');
    if (!digitFont) {
      // The 3D digit font is still loading: show plain candles until it arrives.
      [...label].forEach((_, i) => { const c = BUILDERS.candle(color); c.position.x = (i - (label.length - 1) / 2) * 0.5; g.add(c); });
      g.userData.waitingForFont = true;
      return g;
    }
    const material = glossy(color || '#f2c14e', 0.3, { metalness: color ? 0.1 : 0.55 });
    const height = 1.9;
    let x = 0;
    const digits = [...label].map((ch) => {
      const geometry = new TextGeometry(ch, { font: digitFont, size: height, depth: 0.32, curveSegments: 8, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 2 });
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      geometry.translate(-box.min.x, -box.min.y, -0.16);
      const width = box.max.x - box.min.x;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.position.x = x;
      x += width + 0.15;
      return { mesh, width, top: box.max.y - box.min.y };
    });
    const total = x - 0.15;
    digits.forEach(({ mesh, width, top }) => {
      mesh.position.x -= total / 2;
      g.add(mesh);
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.16, 6), glossy('#2f2522', 0.8));
      wick.position.set(mesh.position.x + width / 2, top + 0.08, 0);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffc94a' }));
      flame.scale.set(1, 2.1, 1); flame.position.set(wick.position.x, top + 0.28, 0);
      g.add(wick, flame);
      (g.userData.flames ||= []).push(flame);
    });
    g.userData.footprint = total;
    return g;
  },
  sparkler(color) {
    // A tall metallic stick with a spinning burst of sparks on top.
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.6, 8), glossy(color || '#c9c9cf', 0.25, { metalness: 0.9 }));
    stick.position.y = 1.3;
    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.1, 10), glossy('#6b6670', 0.8));
    coat.position.y = 2.05;
    const burst = new THREE.Group();
    const random = rand(19);
    const rays = [];
    for (let i = 0; i < 26; i += 1) {
      const dir = new THREE.Vector3(random() - 0.5, random() - 0.3, random() - 0.5).normalize();
      const length = 0.25 + random() * 0.45;
      rays.push({ position: dir.clone().multiplyScalar(length / 2), quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), scale: new THREE.Vector3(1, length, 1) });
    }
    burst.add(instanced(new THREE.CylinderGeometry(0.012, 0.012, 1, 4), new THREE.MeshBasicMaterial({ color: '#fff3b0' }), rays));
    burst.add(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({ color: '#fffbe6' })));
    burst.position.y = 2.65;
    g.add(stick, coat, burst);
    g.userData.spark = burst;
    return g;
  },
  balloon(color) {
    // A shiny balloon on a thin stick; balloons without a colour cycle through party colours.
    const palette = ['#f4a7bb', '#a9cfee', '#f7d54a', '#c3aee6', '#a8dcc0'];
    const g = new THREE.Group();
    const tint = color || palette[(BUILDERS.balloon.next = ((BUILDERS.balloon.next || 0) + 1)) % palette.length];
    const chrome = ['#d4a73c', '#c9c9cf'].includes(tint);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 20), glossy(tint, chrome ? 0.12 : 0.18, { metalness: chrome ? 0.9 : 0.05 }));
    ball.scale.set(1, 1.15, 1); ball.position.y = 3;
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 10), glossy(tint, 0.3));
    knot.position.y = 2.25; knot.rotation.x = Math.PI;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 6), glossy('#f6efe4', 0.5));
    stick.position.y = 1.1;
    g.add(ball, knot, stick);
    g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  gem(color) {
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), new THREE.MeshPhysicalMaterial({ color: color || '#9fd3f0', roughness: 0.05, metalness: 0.1, clearcoat: 1, flatShading: true, envMapIntensity: 3 }));
    mesh.scale.set(1, 0.75, 1); mesh.position.y = 0.24; mesh.rotation.y = 0.4; mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  meringue(color) {
    // A piped kiss: a ridged teardrop.
    const profile = [[0, 0], [0.36, 0.02], [0.4, 0.14], [0.3, 0.4], [0.14, 0.66], [0.03, 0.86], [0, 0.9]].map(([x, y]) => new THREE.Vector2(x, y));
    const geometry = new THREE.LatheGeometry(profile, 32);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i), z = position.getZ(i), a = Math.atan2(z, x), y = position.getY(i);
      const ridge = 1 + 0.12 * Math.cos(a * 8 + y * 6);
      position.setX(i, x * ridge); position.setZ(i, z * ridge);
    }
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, glossy(color || '#fff7ee', 0.7));
    mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  coin(color) {
    const g = new THREE.Group();
    const gold = glossy(color || '#f3cd5e', 0.38, { metalness: 0.55, emissive: new THREE.Color(color || '#f3cd5e'), emissiveIntensity: 0.12 });
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.07, 32), gold);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.035, 8, 32), gold);
    rim.rotation.x = Math.PI / 2;
    coin.add(rim);
    coin.rotation.x = Math.PI / 2 - 0.35; coin.position.y = 0.46;
    coin.castShadow = true;
    g.add(coin); return g;
  },
  money(color) {
    // A fan of banknotes standing behind the centre, like a money topper.
    const g = new THREE.Group();
    const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color || '#8fc3a0'; ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = 'rgba(30,70,50,.55)'; ctx.lineWidth = 5; ctx.strokeRect(8, 8, 240, 112);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(190, 64, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(30,70,50,.85)'; ctx.font = 'bold 40px Georgia, serif'; ctx.fillText('RM', 26, 56); ctx.font = 'bold 30px Georgia, serif'; ctx.fillText('100', 26, 100);
    const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i += 1) {
      const note = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.05), face);
      note.position.y = 1.05;
      const pivot = new THREE.Group();
      pivot.rotation.z = (i - 3) * 0.28;
      pivot.position.z = -i * 0.012;
      pivot.add(note);
      g.add(pivot);
    }
    g.traverse((o) => { o.castShadow = true; });
    g.position.y = 0.05;
    const holder = new THREE.Group(); holder.add(g); return holder;
  },
  bear(color) {
    const g = new THREE.Group();
    const fur = glossy(color || '#c98a4b', 0.75);
    const light = glossy('#f1d7b4', 0.75);
    const dark = glossy('#2b1d18', 0.3);
    const part = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; g.add(m); return m; };
    const ball = new THREE.SphereGeometry(1, 24, 18);
    part(ball, fur, 0, 0.55, 0, 0.55, 0.6, 0.48);
    part(ball, light, 0, 0.5, 0.33, 0.3, 0.33, 0.18);
    part(ball, fur, 0, 1.38, 0, 0.45, 0.42, 0.42);
    part(ball, light, 0, 1.3, 0.36, 0.2, 0.15, 0.12);
    part(ball, dark, 0, 1.36, 0.47, 0.07, 0.05, 0.04);
    for (const s of [-1, 1]) {
      part(ball, fur, s * 0.33, 1.72, 0, 0.16, 0.16, 0.1);
      part(ball, light, s * 0.33, 1.72, 0.06, 0.09, 0.09, 0.06);
      part(ball, dark, s * 0.15, 1.46, 0.38, 0.045, 0.055, 0.03);
      part(ball, fur, s * 0.46, 0.7, 0.12, 0.16, 0.28, 0.16).rotation.z = s * 0.6;
      part(ball, fur, s * 0.28, 0.16, 0.3, 0.17, 0.15, 0.24);
    }
    return g;
  },
  unicorn(color) {
    // Gold spiral horn, two ears and closed lashes, as on a unicorn cake.
    const g = new THREE.Group();
    const gold = glossy(color || '#e2b64a', 0.25, { metalness: 0.85 });
    const geometry = new THREE.ConeGeometry(0.32, 2.1, 32, 24);
    const position = geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
      const x = position.getX(i), z = position.getZ(i), y = position.getY(i);
      const a = Math.atan2(z, x), r = Math.hypot(x, z) * (1 + 0.16 * Math.sin(a * 2 + y * 9));
      position.setX(i, Math.cos(a) * r); position.setZ(i, Math.sin(a) * r);
    }
    geometry.computeVertexNormals();
    const horn = new THREE.Mesh(geometry, gold);
    horn.position.y = 1.05;
    g.add(horn);
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.75, 16), glossy('#fbf3ea', 0.6));
      ear.scale.z = 0.45; ear.position.set(s * 0.75, 0.36, -0.1); ear.rotation.z = -s * 0.35;
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.5, 16), glossy('#f6b6c8', 0.6));
      inner.scale.z = 0.3; inner.position.set(s * 0.73, 0.33, 0.02); inner.rotation.z = -s * 0.35;
      g.add(ear, inner);
    }
    g.traverse((o) => { o.castShadow = true; });
    // Unicorn toppers are the star of the cake, so they stand taller than other centrepieces.
    g.scale.setScalar(1.55);
    const holder = new THREE.Group(); holder.add(g); holder.userData.footprint = 3;
    return holder;
  },
  marshmallow(color) {
    const palette = ['#fbe1ea', '#fffaf3', '#e6f2fb', '#fdf2c9'];
    const tint = color || palette[(BUILDERS.marshmallow.next = ((BUILDERS.marshmallow.next || 0) + 1)) % palette.length];
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.42, 20), glossy(tint, 0.85));
    mesh.position.y = 0.21; mesh.rotation.z = 0.08; mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  'mint-leaf'(color) {
    const g = new THREE.Group();
    const pair = leaves(3, 0.9, color || '#4f9a4a', 0.15);
    pair.position.y = 0.06;
    g.add(pair); return g;
  },
  grape(color) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), glossy(color || '#9ec25a', 0.2));
    mesh.scale.set(0.9, 1.05, 0.9); mesh.position.y = 0.3; mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  mango(color) {
    const geometry = new THREE.BoxGeometry(0.5, 0.42, 0.5, 2, 2, 2);
    const mesh = new THREE.Mesh(geometry, glossy(color || '#f7a928', 0.3));
    mesh.position.y = 0.22; mesh.rotation.set(0.1, 0.6, 0.05); mesh.castShadow = true;
    const g = new THREE.Group(); g.add(mesh); return g;
  },
  pocky(color) {
    // A biscuit stick dipped in chocolate, standing up at a slight lean.
    const g = new THREE.Group();
    const biscuit = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 10), glossy('#e2b06c', 0.8));
    biscuit.position.y = 0.27;
    const dip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1.55, 10), glossy(color || '#4a2a20', 0.35));
    dip.position.y = 1.32;
    const stick = new THREE.Group(); stick.add(biscuit, dip);
    stick.rotation.z = 0.18;
    stick.traverse((o) => { o.castShadow = true; });
    g.add(stick); return g;
  }
};

// ---------- The cake ----------

function buildTier(spec, tier, index, base) {
  const group = new THREE.Group();
  const height = HEIGHTS[tier.height];
  const radius = tier.size / 2;
  // Outlines of this tier grown or shrunk by a fixed distance, so bands, drips and borders hug the body on every shape.
  const shapeAt = (r) => outlinePoints(spec.shape, r, 160, radius);
  const outline = shapeAt(radius - BEVEL);
  const shape = new THREE.Shape(outline);
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height - BEVEL * 2, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 5, curveSegments: 1, steps: 1 });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, base + BEVEL, 0);
  const body = new THREE.Mesh(geometry, finishMaterials(tier, height) || frosting(tier.color));
  body.castShadow = true; body.receiveShadow = true;
  group.add(body);

  const outer = shapeAt(radius);
  const top = base + height;
  const side = (y, offset = 0) => perimeter(outer, y, offset);

  // Ombré: blend from the tier colour at the bottom to the ombré colour at the top.
  if (tier.ombre) {
    const from = new THREE.Color(tier.color), to = new THREE.Color(tier.ombre);
    const position = geometry.attributes.position;
    const colors = [];
    for (let i = 0; i < position.count; i += 1) {
      const t = Math.min(1, Math.max(0, (position.getY(i) - base) / height));
      const c = from.clone().lerp(to, t * t * (3 - 2 * t));
      colors.push(c.r, c.g, c.b);
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    bumpTexture ||= buttercreamBump();
    body.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, bumpMap: bumpTexture, bumpScale: 0.6 });
  }

  // KitKat wall: chocolate fingers standing all the way round the tier.
  if (tier.wall === 'kitkat') {
    const fingers = evenlyAlong(side(base + (height + 0.9) / 2, 0.16), 0.62).map((spot) => ({ position: spot.position, quaternion: facing(spot.normal) }));
    const finger = new THREE.BoxGeometry(0.5, height + 0.9, 0.3);
    group.add(instanced(finger, glossy('#5a3020', 0.38), fingers));
  }

  // Ribbon band round the lower part of the tier (over the KitKats if there are any).
  if (tier.ribbon) {
    const offset = tier.wall === 'kitkat' ? 0.36 : 0.05;
    const ring = new THREE.Shape(shapeAt(radius + offset + 0.04));
    ring.holes.push(new THREE.Path(shapeAt(radius + offset - 0.12).reverse()));
    const bandHeight = Math.min(1.1, height * 0.28);
    const band = new THREE.Mesh(new THREE.ExtrudeGeometry(ring, { depth: bandHeight, bevelEnabled: false, curveSegments: 1 }), glossy(tier.ribbon, 0.35));
    band.geometry.rotateX(-Math.PI / 2);
    band.position.y = base + height * 0.34 - bandHeight / 2;
    band.castShadow = true;
    group.add(band);
    // Bow on the front.
    // The middle of the front face (on a sheet cake the whole long side is "front").
    const front = side(base + height * 0.34, offset + 0.1).reduce((best, spot) => (spot.position.z - Math.abs(spot.position.x) * 0.01 > best.position.z - Math.abs(best.position.x) * 0.01 ? spot : best));
    const bow = BUILDERS.bow(tier.ribbon);
    bow.scale.setScalar(Math.min(1.3, radius / 3.4));
    bow.position.copy(front.position).add(new THREE.Vector3(0, -0.95 * bow.scale.y, 0));
    bow.lookAt(bow.position.clone().add(front.normal));
    group.add(bow);
  }

  // Side pattern
  const pattern = tier.pattern;
  if (pattern.type === 'swags') {
    // Vintage garlands: piped drapes hanging between little rosettes just under the top edge.
    const hang = top - Math.min(0.75, height * 0.2);
    const anchors = evenlyAlong(side(hang, 0.06), 1.7);
    const material = frosting(pattern.color);
    anchors.forEach((a, i) => {
      const b = anchors[(i + 1) % anchors.length];
      const mid = a.position.clone().add(b.position).multiplyScalar(0.5);
      const out = a.normal.clone().add(b.normal).normalize();
      mid.addScaledVector(out, 0.12).setY(hang - 0.55);
      const curve = new THREE.QuadraticBezierCurve3(a.position, mid, b.position);
      const drape = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.09, 8), material);
      drape.castShadow = true;
      group.add(drape);
    });
    group.add(instanced(new THREE.SphereGeometry(0.17, 12, 10), material, anchors.map((a) => ({ position: a.position.clone().addScaledVector(a.normal, 0.06) }))));
  } else if (pattern.type === 'confetti') {
    // Funfetti: flat multicolour sprinkles pressed into the sides.
    const palette = ['#e8488a', '#4fa3e0', '#f7d54a', '#6fc27a', '#f39a3d', '#b07ae0'];
    const random = rand(index * 17 + 3);
    const byColor = palette.map(() => []);
    const ring = side(0, 0.02);
    const amount = Math.round(ring.length * height * 0.9);
    for (let i = 0; i < amount; i += 1) {
      const spot = ring[Math.floor(random() * ring.length)];
      const y = base + 0.35 + random() * (height - 0.7);
      const q = facing(spot.normal).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), random() * Math.PI));
      byColor[i % palette.length].push({ position: spot.position.clone().setY(y), quaternion: q, scale: new THREE.Vector3(1, 1, 1) });
    }
    const geometryConfetti = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 10);
    geometryConfetti.rotateX(Math.PI / 2);
    byColor.forEach((placements, i) => placements.length && group.add(instanced(geometryConfetti, glossy(palette[i], 0.45), placements)));
  } else if (pattern.type !== 'none') {
    const spacing = pattern.type === 'dots' ? 0.95 : pattern.type === 'stripes' ? 1.05 : 1.6;
    const rows = pattern.type === 'stripes' ? [base + height / 2] : [];
    if (!rows.length) {
      const count = Math.max(1, Math.floor((height - 1.1) / spacing) + 1);
      for (let r = 0; r < count; r += 1) rows.push(base + 0.75 + (count === 1 ? (height - 1.5) / 2 : (r * (height - 1.5)) / (count - 1)));
    }
    const placements = [];
    rows.forEach((y, row) => {
      const ring = evenlyAlong(side(y), spacing);
      ring.forEach((spot, i) => {
        if (pattern.type !== 'stripes' && row % 2 === 1 && i % 2 === 0 && spacing > 1.2) return;
        const shift = row % 2 ? spot.tangent.clone().multiplyScalar(spacing / 2) : new THREE.Vector3();
        placements.push({ position: spot.position.clone().add(shift), quaternion: facing(spot.normal) });
      });
    });
    let geometryPattern, scale;
    if (pattern.type === 'dots') { geometryPattern = new THREE.SphereGeometry(1, 16, 12); scale = new THREE.Vector3(0.2, 0.2, 0.09); }
    else if (pattern.type === 'stripes') { geometryPattern = new THREE.CapsuleGeometry(0.11, height - 1.2, 4, 8); scale = new THREE.Vector3(1, 1, 0.45); }
    else { geometryPattern = extrude(pattern.type === 'stars' ? starShape(1) : heartShape(1), 0.08); if (pattern.type === 'hearts') geometryPattern.rotateZ(Math.PI); scale = new THREE.Vector3(0.55, 0.55, 0.55); }
    placements.forEach((p) => { p.scale = scale; });
    group.add(instanced(geometryPattern, glossy(pattern.color, 0.35), placements));
  }

  // Drip glaze
  if (tier.drip) {
    const glaze = glossy(tier.drip, 0.18);
    const capShape = new THREE.Shape(shapeAt(radius + 0.04));
    const cap = new THREE.Mesh(new THREE.ExtrudeGeometry(capShape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 1 }), glaze);
    cap.geometry.rotateX(-Math.PI / 2);
    cap.position.y = top - 0.06;
    cap.castShadow = true;
    group.add(cap);
    const random = rand(index * 31 + 5);
    const drips = evenlyAlong(side(top, 0.05), 0.55).map((spot) => {
      const length = 0.35 + random() ** 1.6 * Math.min(1.9, height * 0.45);
      return { position: spot.position.clone().setY(top - length / 2), quaternion: facing(spot.normal), scale: new THREE.Vector3(1, length / 0.9, 0.7) };
    });
    group.add(instanced(new THREE.CapsuleGeometry(0.17, 0.6, 4, 10), glaze, drips));
  }

  // Borders at the bottom and the top edge
  const border = tier.border;
  if (border.type !== 'none') {
    const material = glossy(border.color, border.type === 'pearls' ? 0.18 : 0.6, border.type === 'pearls' ? { metalness: 0.08 } : {});
    const bottomRing = evenlyAlong(side(base + 0.2, 0.06), border.type === 'pearls' ? 0.42 : 0.5);
    const topRing = tier.drip ? [] : evenlyAlong(perimeter(shapeAt(radius - 0.3), top + 0.02), border.type === 'pearls' ? 0.36 : 0.45);
    if (border.type === 'pearls') {
      const pearls = [...bottomRing.map((s) => ({ position: s.position, scale: new THREE.Vector3(0.21, 0.21, 0.21) })), ...topRing.map((s) => ({ position: s.position, scale: new THREE.Vector3(0.16, 0.16, 0.16) }))];
      group.add(instanced(new THREE.SphereGeometry(1, 16, 12), material, pearls));
    } else {
      const shell = (s, size) => ({ position: s.position, quaternion: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), s.tangent, new THREE.Vector3(0, 1, 0))), scale: new THREE.Vector3(size * 0.8, size * 0.7, size * 1.25) });
      const shells = [...bottomRing.map((s) => shell(s, 0.3)), ...topRing.map((s) => shell(s, 0.24))];
      const geometryShell = new THREE.SphereGeometry(1, 14, 10);
      geometryShell.translate(0, 0.35, 0);
      group.add(instanced(geometryShell, frosting(border.color), shells));
    }
  }
  // A drip glaze adds a thin layer on top; toppings and writing sit on it.
  return { group, top: top + (tier.drip ? 0.17 : 0), outline: outer, height };
}

const SIZES = { small: 0.7, regular: 1, big: 1.8 };
const FACING_OUT = ['heart', 'star', 'chocolate', 'orange-slice', 'lemon-slice', 'kiwi-slice', 'macaron', 'cookie', 'oreo', 'bow', 'number-candle', 'coin', 'money', 'bear', 'unicorn'];
// Centrepieces always take the middle of the top tier, one of each.
const FEATURES = ['number-candle', 'crown', 'money', 'unicorn'];

// Is there a "feature" in the middle of this tier's top (a whole banana or a centred topping)?
function centreFeature(spec, tierIndex) {
  return spec.toppings.some((t) => t.tier === tierIndex && (t.position === 'center' || FEATURES.includes(t.type) || (t.type === 'banana' && t.count === 1)));
}

function placeToppings(spec, tierInfo, tierIndex, root, flames, boardRadius = 0) {
  const items = spec.toppings.filter((t) => t.tier === tierIndex);
  const textOnTop = !boardRadius && spec.text && spec.text.placement === 'top' && spec.text.tier === tierIndex;
  const hasTopper = !boardRadius && spec.text?.placement === 'topper' && spec.text.tier === tierIndex;
  const { top, outline } = tierInfo;
  const radius = boardRadius || spec.tiers[tierIndex].size / 2;
  // Lower tiers are mostly covered by the tier above, so only the outer ledge is free.
  const above = spec.tiers[tierIndex + 1];
  const inner = boardRadius ? radius * 0.7 : above ? Math.min(radius - 0.6, above.size / 2 + 0.35) : 0;
  const ledge = above ? (inner + radius - 0.25) / 2 / radius : null;
  const random = rand(tierIndex * 97 + 13);
  const add = (object, item) => {
    root.add(object);
    if (object.userData.flame) flames.push(object.userData.flame);
    if (object.userData.flames) flames.push(...object.userData.flames);
    if (object.userData.spark) (root.userData.sparks ||= []).push(object.userData.spark);
    if (object.userData.waitingForFont) root.userData.waitingForFont = true;
  };
  const ringItems = [];
  const centreItems = [];

  for (const item of items) {
    const size = SIZES[item.size] || 1;
    if (item.type === 'sprinkles' || item.type === 'pearls' || item.type === 'gold-leaf') {
      const leaf = item.type === 'gold-leaf';
      const palette = item.color ? [item.color] : item.type === 'sprinkles' ? ['#e8488a', '#4fa3e0', '#f7d54a', '#6fc27a', '#f39a3d', '#ffffff'] : leaf ? ['#e0b44c', '#f1cf72'] : ['#ffffff', '#f3e5c8'];
      const byColor = new Map(palette.map((c) => [c, []]));
      const area = radius * radius - inner * inner;
      const amount = Math.round(area * (item.type === 'sprinkles' ? 22 : leaf ? 2.2 : 7) * Math.min(3, item.count));
      const minK = inner / radius;
      for (let i = 0; i < amount; i += 1) {
        const p = outline[Math.floor(random() * outline.length)];
        const k = Math.sqrt(minK * minK + random() * (0.88 * 0.88 - minK * minK));
        if ((textOnTop && Math.abs(p.x * k) < radius * 0.62 && Math.abs(p.y * k) < radius * 0.3) ||
          (boardRadius && spec.text && -p.y * k > radius * 0.61 && Math.abs(p.x * k) < radius * 0.48)) continue;
        const position = toWorld(new THREE.Vector2(p.x * k, p.y * k), top + (leaf ? 0.05 + random() * 0.04 : 0.04));
        const quaternion = new THREE.Quaternion().setFromEuler(leaf ? new THREE.Euler(-Math.PI / 2 + (random() - 0.5) * 0.5, (random() - 0.5) * 0.4, random() * Math.PI) : new THREE.Euler(Math.PI / 2, 0, random() * Math.PI));
        const scale = leaf ? new THREE.Vector3(0.6 + random() * 0.8, 0.4 + random() * 0.7, 1) : new THREE.Vector3(1, 1, 1).multiplyScalar(item.type === 'sprinkles' ? 1 : 1.4);
        byColor.get(palette[i % palette.length]).push({ position, quaternion, scale: scale.multiplyScalar(size) });
      }
      const geometry = item.type === 'sprinkles' ? new THREE.CapsuleGeometry(0.045, 0.2, 2, 6) : leaf ? new THREE.PlaneGeometry(0.42, 0.36) : new THREE.SphereGeometry(0.07, 10, 8);
      byColor.forEach((placements, color) => placements.length && root.add(instanced(geometry,
        leaf ? new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }) : glossy(color, item.type === 'pearls' ? 0.15 : 0.45, item.type === 'pearls' ? { metalness: 0.3 } : {}), placements)));
      continue;
    }
    const feature = FEATURES.includes(item.type) || (item.type === 'banana' && item.count === 1 && item.position !== 'ring');
    if (!above && !boardRadius && (item.position === 'center' || feature)) centreItems.push(item);
    else for (let i = 0; i < item.count; i += 1) ringItems.push(item);
  }
  // With nothing else in the middle, a single topping on the top tier becomes the centrepiece.
  if (!above && !boardRadius && !centreItems.length && !textOnTop && !hasTopper && ringItems.length === 1) centreItems.push(ringItems.pop());

  if (hasTopper) root.add(topper(spec.text, top, radius));

  // Centre pieces: a whole banana lies across; anything else sits in the middle (a small cluster if count > 1).
  const crowded = textOnTop || hasTopper;
  const nonBanana = centreItems.filter((t) => t.type !== 'banana');
  centreItems.forEach((item) => {
    const size = SIZES[item.size] || 1;
    if (item.type === 'banana') {
      const banana = BUILDERS.banana();
      const behind = crowded || nonBanana.length;
      banana.position.set(0, top, behind ? -radius * 0.5 : 0);
      banana.rotation.y = behind ? 0.12 : 0.5;
      banana.scale.setScalar(Math.min(1.15 * size, (radius * (behind ? 1.45 : 1.75)) / 3.6 * Math.min(size, 1.25)));
      add(banana, item);
      return;
    }
    // Number candles and crowns step back when they share the middle with writing or another centrepiece.
    const others = centreItems.filter((o) => o !== item);
    const shares = FEATURES.includes(item.type) && others.some((o) => o.type !== 'banana');
    const besideBanana = !crowded && !shares && others.some((o) => o.type === 'banana');
    const z = crowded || shares ? -radius * 0.42 : besideBanana ? radius * 0.22 : 0;
    // Two or more centrepieces (a crown and an "18") stand side by side instead of inside each other.
    const featured = nonBanana.filter((o) => FEATURES.includes(o.type));
    const slot = featured.length > 1 && FEATURES.includes(item.type) ? (featured.indexOf(item) - (featured.length - 1) / 2) * radius * 0.62 : 0;
    const count = FEATURES.includes(item.type) ? 1 : Math.min(item.count, 7);
    for (let i = 0; i < count; i += 1) {
      const object = BUILDERS[item.type](item.color, item);
      const spread = count === 1 ? 0 : radius * 0.22;
      const a = (i / count) * Math.PI * 2;
      object.position.set(slot + Math.sin(a) * spread, top, z + Math.cos(a) * spread);
      object.rotation.y = FACING_OUT.includes(item.type) ? 0 : random() * Math.PI * 2;
      // "Big" centre pieces scale up but never past the tier.
      object.scale.setScalar(Math.min(size * Math.max(1, radius / 3.2), radius * 0.6) * (count > 1 ? 0.8 : 1));
      add(object, item);
    }
  });

  if (!ringItems.length) return;
  // Mix different toppings round the ring (berry, blueberry, raspberry…) instead of grouping each kind together.
  const queues = [...new Set(ringItems)].map((item) => ringItems.filter((x) => x === item));
  ringItems.length = 0;
  while (queues.some((q) => q.length)) {
    const longest = Math.max(...queues.map((q) => q.length));
    queues.forEach((q) => { if (q.length && q.length >= longest - 1) ringItems.push(q.pop()); });
  }
  const ringScale = boardRadius ? 0.84 : ledge || (textOnTop ? 0.8 : centreItems.length ? 0.74 : 0.66);
  const capacity = Math.max(3, Math.floor((Math.PI * 2 * radius * ringScale) / 1.05));
  // Writing on top (or a narrow ledge) leaves room for one ring only, so extra items squeeze onto it at a smaller size.
  const oneRing = Boolean(boardRadius || ledge || textOnTop);
  const rings = oneRing ? [ringItems.slice(0, capacity * 2)] : [ringItems.slice(0, capacity), ringItems.slice(capacity, capacity + Math.floor(capacity * 0.5))];
  const squeeze = oneRing ? Math.min(1, Math.sqrt(capacity / ringItems.length)) : ringItems.length > capacity * 1.2 ? 0.8 : 1;
  const itemScale = Math.min(1, ledge ? (radius - inner) / 1.6 : radius / 3) * squeeze;
  const TALL = ['candle', 'sparkler', 'balloon', 'pocky', 'bear', 'bow'];
  rings.forEach((list, ringIndex) => {
    // With writing or a centrepiece on top, tall pieces take the back of the ring so they never stand in front of them.
    if ((textOnTop || centreItems.length) && !ringIndex && list.some((item) => TALL.includes(item.type))) {
      // Smaller world z = further back (the viewer looks from +z).
      const back = (i) => -outline[Math.floor(((i / list.length + 0.25) % 1) * outline.length) % outline.length].y;
      const order = list.map((_, i) => i).sort((a, b) => back(a) - back(b));
      const tall = list.filter((item) => TALL.includes(item.type)), low = list.filter((item) => !TALL.includes(item.type));
      const placed = [];
      order.forEach((slot, k) => { placed[slot] = k < tall.length ? tall[k] : null; });
      list = placed.map((item) => item || low.shift());
    }
    const k = ringIndex ? ringScale * 0.5 : ringScale;
    list.forEach((item, i) => {
      // Leave the front of a sculpture's board open for the inscription.
      const t = (boardRadius ? .88 + (i / Math.max(1, list.length - 1)) * .72 : i / list.length + ringIndex * 0.08 + 0.25) % 1;
      const p = outline[Math.floor(t * outline.length) % outline.length];
      const object = BUILDERS[item.type](item.color, item);
      const position = toWorld(new THREE.Vector2(p.x * k, p.y * k), top);
      object.position.copy(position);
      const outward = Math.atan2(position.x, position.z);
      object.rotation.y = item.type === 'banana' ? outward + Math.PI / 2 : FACING_OUT.includes(item.type) ? outward : random() * Math.PI * 2;
      object.scale.setScalar((item.type === 'banana' ? itemScale * 0.55 : itemScale) * (SIZES[item.size] || 1));
      add(object, item);
    });
  });
}

function topper(text, top, radius) {
  const group = new THREE.Group();
  const width = Math.min(radius * 1.5, 5.5), height = width * 0.42;
  const texture = textTexture(text.content, text.color, { width: 1024, height: 430, background: '#fffaf2' });
  const card = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.06), [glossy('#e8c46c', 0.3, { metalness: 0.5 }), glossy('#e8c46c', 0.3, { metalness: 0.5 }), glossy('#e8c46c', 0.3, { metalness: 0.5 }), glossy('#e8c46c', 0.3, { metalness: 0.5 }), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.6 })]);
  card.position.y = top + 1.6 + height / 2;
  card.castShadow = true;
  group.add(card);
  for (const x of [-width * 0.3, width * 0.3]) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.1, 8), glossy('#e8c46c', 0.3, { metalness: 0.5 }));
    stick.position.set(x, top + 0.9, 0);
    group.add(stick);
  }
  group.position.z = -radius * 0.25;
  return group;
}

function writing(spec, tiers) {
  const text = spec.text;
  if (!text || text.placement === 'topper') return null;
  const info = tiers[text.tier];
  const radius = spec.tiers[text.tier].size / 2;
  if (text.placement === 'top') {
    const onTier = spec.toppings.filter((t) => t.tier === text.tier && t.type !== 'sprinkles' && t.type !== 'pearls');
    const banana = centreFeature(spec, text.tier);
    const width = radius * (banana ? 1.45 : onTier.length ? 1.3 : 1.6);
    const height = width * 0.42;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), decal(textTexture(text.content, text.color, { width: 1024, height: 430 })));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = info.top + 0.03;
    mesh.position.z = banana ? radius * 0.3 : spec.shape === 'heart' ? radius * 0.05 : 0;
    mesh.renderOrder = 2;
    return mesh;
  }
  // On the front of the tier, wrapped around the side for round cakes.
  const height = Math.min(info.height * 0.55, 2.2);
  if (spec.shape === 'round') {
    const arc = Math.min(Math.PI * 0.95, (radius * 2.4) / radius);
    const texture = textTexture(text.content, text.color, { width: 1400, height: 320 });
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius + 0.035, radius + 0.035, height, 64, 1, true, -arc / 2, arc), decal(texture));
    mesh.position.y = info.top - info.height / 2;
    mesh.renderOrder = 2;
    return mesh;
  }
  const front = Math.max(...info.outline.map((p) => -p.y));
  const width = radius * (spec.shape === 'rectangle' ? 1.65 : 1.55);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), decal(textTexture(text.content, text.color, { width: 1024, height: Math.round(1024 * height / width) })));
  mesh.position.set(0, info.top - info.height / 2, front + 0.04);
  mesh.renderOrder = 2;
  return mesh;
}

function cakeBoard(radius) {
  const board = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.35, 72), glossy('#e9cf98', 0.35, { metalness: 0.25 }));
  board.position.y = 0.175;
  board.receiveShadow = true;
  board.castShadow = true;
  return board;
}

function buildCharacterCake(spec, root, flames) {
  const figure = new THREE.Group();
  figure.name = 'character-sculpture';
  const scale = spec.tiers[0].size / 128;
  const materials = new Map();
  for (const { shape, center, size, rotation, color } of characterParts(spec.character)) {
    const [x, y, z] = size.map((value) => value * scale);
    let geometry;
    if (shape === 'block') geometry = new RoundedBoxGeometry(2 * x, 2 * y, 2 * z, 4, Math.min(x, y, z) * .52);
    else if (shape === 'cone') {
      geometry = new THREE.CylinderGeometry(x * .1, x, 2 * y, 24);
      geometry.scale(1, 1, z / x);
    } else {
      geometry = new THREE.SphereGeometry(1, 32, 20);
      geometry.scale(x, y, z);
    }
    if (!materials.has(color)) materials.set(color, frosting(color));
    const mesh = new THREE.Mesh(geometry, materials.get(color));
    mesh.position.set(...center.map((value) => value * scale));
    mesh.rotation.z = THREE.MathUtils.degToRad(rotation);
    mesh.castShadow = mesh.receiveShadow = true;
    figure.add(mesh);
  }
  const bounds = new THREE.Box3().setFromObject(figure);
  figure.position.y = 0.35 - bounds.min.y;
  const front = Math.max(0, bounds.max.z);
  const extent = Math.max(-bounds.min.x, bounds.max.x, -bounds.min.z, front);
  const radius = Math.max(spec.tiers[0].size / 2 + 1.3, extent + 1.15, front + (spec.text ? 2.05 : 1.15));
  root.add(cakeBoard(radius), figure);
  placeToppings(spec, { top: .35, outline: outlinePoints('round', radius) }, 0, root, flames, radius);
  if (spec.text) {
    const width = Math.min(6, radius * 1.05);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(width, 1.3),
      decal(textTexture(spec.text.content, spec.text.color, { width: 1024, height: 300, background: '#fff9ee' })));
    plaque.rotation.x = -Math.PI / 2;
    plaque.position.set(0, .36, radius - 1.05);
    root.add(plaque);
  }
  root.userData = { ...root.userData, height: bounds.max.y - bounds.min.y + .35, radius, flames, headroom: 1.3 };
  return root;
}

export function buildCake(spec) {
  const root = new THREE.Group();
  const flames = [];
  if (spec.character) return buildCharacterCake(spec, root, flames);
  const bottom = spec.tiers[0].size / 2;
  root.add(cakeBoard(bottom + 1.3));
  let base = 0.35;
  const tiers = spec.tiers.map((tier, index) => {
    const info = buildTier(spec, tier, index, base);
    root.add(info.group);
    base = info.top;
    return info;
  });
  tiers.forEach((info, index) => placeToppings(spec, info, index, root, flames));
  const text = writing(spec, tiers);
  if (text) root.add(text);
  // Candles, crowns and toppers stand above the cake, so leave room for them when framing.
  const tall = spec.text?.placement === 'topper' || spec.toppings.some((t) => t.tier === spec.tiers.length - 1 && ['number-candle', 'candle', 'crown', 'sparkler', 'balloon', 'money', 'unicorn', 'pocky'].includes(t.type));
  const extraTall = spec.toppings.some((t) => t.tier === spec.tiers.length - 1 && ['sparkler', 'balloon'].includes(t.type));
  root.userData = { ...root.userData, height: base, radius: bottom + 1.3, flames, headroom: extraTall ? 4.6 : tall ? 3.6 : 2 };
  return root;
}

// ---------- Viewer ----------

export class CakeViewer {
  constructor(container) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    // A soft studio reflection so gold, pearls and glossy fruit shine instead of looking flat.
    this.scene.environment = new THREE.PMREMGenerator(this.renderer).fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.28;
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 400);
    this.scene.add(new THREE.HemisphereLight('#fff7ef', '#e9c9bd', 1.5));
    const key = new THREE.DirectionalLight('#fff1e0', 2.4);
    key.position.set(14, 26, 16);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -16, right: 16, top: 24, bottom: -10, near: 1, far: 80 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight('#ffd9e4', 0.9);
    rim.position.set(-16, 12, -14);
    this.scene.add(rim);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.ShadowMaterial({ opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minPolarAngle = 0.05;
    this.controls.autoRotateSpeed = 2.2;
    this.controls.addEventListener('start', () => { this.userMoved = true; this.onInteract?.(); });

    this.cake = null;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.cake && !this.userMoved) this.frameCake(false);
  }

  setSpec(spec, { keepView = false } = {}) {
    if (this.cake) {
      this.scene.remove(this.cake);
      this.cake.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    }
    this.cake = buildCake(spec);
    this.spec = spec;
    if (this.cake.userData.waitingForFont) fontReady.then((font) => { if (font && this.spec === spec) this.setSpec(spec, { keepView: true }); });
    this.scene.add(this.cake);
    this.frameCake(keepView);
    this.growStart = this.clock.elapsedTime;
  }

  frameCake(keepView) {
    const { height, radius, headroom } = this.cake.userData;
    const target = new THREE.Vector3(0, height * 0.44, 0);
    // Fit the whole cake (plus topper/candle headroom) in both directions for the current window shape.
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const halfHeight = height * 0.62 + headroom, halfWidth = radius * 1.08;
    const distance = Math.max(halfHeight / tan, halfWidth / (tan * this.camera.aspect), 13) * 1.08;
    this.controls.minDistance = distance * 0.45;
    this.controls.maxDistance = distance * 2;
    if (keepView && this.framed) {
      const offset = this.camera.position.clone().sub(this.controls.target).setLength(distance);
      this.controls.target.copy(target);
      this.camera.position.copy(target).add(offset);
    } else {
      this.controls.target.copy(target);
      this.camera.position.set(Math.sin(0.3) * distance * 0.86, target.y + distance * 0.5, Math.cos(0.3) * distance * 0.86);
    }
    this.framed = true;
    this.controls.update();
  }

  resetView() { this.userMoved = false; this.frameCake(false); }
  setAutoRotate(on) { this.controls.autoRotate = on; }

  frame() {
    const t = this.clock.getElapsedTime();
    if (this.cake) {
      // A short "pop in" when a new design arrives.
      const grow = Math.min(1, (t - (this.growStart || 0)) / 0.55);
      const eased = 1 - (1 - grow) ** 3;
      this.cake.scale.setScalar(0.92 + 0.08 * eased);
      this.cake.userData.flames.forEach((flame, i) => { flame.scale.y = 2.1 + Math.sin(t * 9 + i) * 0.18; });
      (this.cake.userData.sparks || []).forEach((spark, i) => { spark.rotation.y = t * 7 + i; spark.scale.setScalar(0.85 + Math.abs(Math.sin(t * 13 + i * 2)) * 0.3); });
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  snapshot() {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }
}
