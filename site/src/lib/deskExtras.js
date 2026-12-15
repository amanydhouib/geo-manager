// Mid-century extras on and above the desk: a chrome flip clock stuck on Monday 08:00 (when the
// briefing lands) and two framed prints on the wall, one of them from the client's licensed boards.
import * as THREE from 'three';

const CHROME = new THREE.MeshStandardMaterial({ color: '#d9dbe2', roughness: 0.18, metalness: 1 });

// Draws on a canvas and turns it into a three.js texture.
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Two white flip cards, each split by a hairline, on a chrome stand.
export function buildFlipClock(label = ['08', '00']) {
  const group = new THREE.Group();
  const face = canvasTexture(512, 220, (ctx, w, h) => {
    ctx.fillStyle = '#25262c';
    ctx.fillRect(0, 0, w, h);
    label.forEach((digits, i) => {
      const x = 16 + i * (w / 2);
      ctx.fillStyle = '#f4f4f2';
      ctx.beginPath();
      ctx.roundRect(x, 12, w / 2 - 32, h - 24, 14);
      ctx.fill();
      ctx.fillStyle = '#25262c';
      ctx.font = '600 150px "Inter", -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(digits, x + (w / 2 - 32) / 2, h / 2 + 54);
      ctx.fillRect(x, h / 2 - 2, w / 2 - 32, 4);
    });
    ctx.fillStyle = '#e2533f';
    ctx.font = '700 26px "Inter", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('MON', 28, 44);
  });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.05), [CHROME, CHROME, CHROME, CHROME, new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 }), CHROME]);
  body.position.y = 0.075;
  body.castShadow = true;
  group.add(body);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 12), CHROME);
  stem.position.y = 0.02;
  group.add(stem);
  const foot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), CHROME);
  foot.scale.y = 0.4;
  foot.castShadow = true;
  group.add(foot);
  return group;
}

// A picture frame around a canvas picture.
function frame(w, h, map) {
  const group = new THREE.Group();
  const wood = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.025), new THREE.MeshStandardMaterial({ color: '#141418', roughness: 0.5 }));
  wood.castShadow = true;
  group.add(wood);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.85 }));
  art.position.z = 0.0135;
  group.add(art);
  return group;
}

// A small original print: Bauhaus-style circles and a bar in the site's colours.
function drawShapesPrint() {
  return canvasTexture(400, 520, (ctx, w, h) => {
    ctx.fillStyle = '#f4f4f2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#a88bfa';
    ctx.beginPath();
    ctx.arc(140, 170, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2533f';
    ctx.fillRect(200, 250, 150, 150);
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    ctx.arc(130, 380, 60, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#25262c';
    ctx.fillRect(40, 450, 320, 10);
    ctx.font = '600 22px "Inter", sans-serif';
    ctx.fillText('MONDAY · 08:00', 40, 495);
  });
}

// The framed prints on the wall behind the desk.
export function buildPrints() {
  const group = new THREE.Group();
  const poster = new THREE.TextureLoader().load('/stickers/poster-bauhaus.png');
  poster.colorSpace = THREE.SRGBColorSpace;
  const a = frame(0.3, 0.49, poster);
  a.position.set(-0.1, 0.4, 0);
  a.rotation.z = 0.01;
  const b = frame(0.24, 0.31, drawShapesPrint());
  b.position.set(0.26, 0.34, 0);
  b.rotation.z = -0.015;
  group.add(a, b);
  return group;
}
