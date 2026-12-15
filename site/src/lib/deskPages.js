// Canvas textures for the desk: the planner's cover and pages, the sticky note, wood grain and
// the folded newspaper. Pages read the process steps from data.js (passed in by the scene).
import * as THREE from 'three';

const INK = '#22242b';
const HAND = '"Caveat", "Comic Sans MS", cursive';
// Apple's SF Pro where the system has it, Inter elsewhere (same stack as --font-body).
const SANS = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif';
const PAGE_W = 900;
const PAGE_H = 1260;
const SERIF = SANS;

// Draws on a canvas and turns it into a three.js texture.
function texture(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// A marker stroke behind a word.
function highlight(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(168, 139, 250, 0.45)';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 40, w + 16, 52, 10);
  ctx.fill();
}

// The burgundy book cover with its serif title.
export function drawCover(cover) {
  return texture(PAGE_W, PAGE_H, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#4a1f24');
    g.addColorStop(1, '#2c1013');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(214, 190, 140, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(60, 60, w - 120, h - 120);
    ctx.fillStyle = '#d9c391';
    ctx.textAlign = 'center';
    ctx.font = `600 112px ${SERIF}`;
    ctx.letterSpacing = '-3px';
    ctx.fillText(cover.title, w / 2, h / 2 - 20);
    ctx.letterSpacing = '0px';
    ctx.font = `500 34px ${SANS}`;
    ctx.fillText(cover.subtitle, w / 2, h / 2 + 60);
    ctx.font = `600 40px ${SANS}`;
    ctx.fillText('GEO MANAGER', w / 2, h - 140);
  });
}

// The handwritten sticky note on the desk.
export function drawNote(lines) {
  return texture(600, 600, (ctx, w, h) => {
    ctx.fillStyle = '#ffe873';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, 0, w, 70);
    ctx.fillStyle = INK;
    ctx.font = `700 76px ${HAND}`;
    lines.forEach((l, i) => ctx.fillText(l, 50, 200 + i * 110));
    highlight(ctx, 50, 310, ctx.measureText(lines[1]).width);
    ctx.fillStyle = INK;
    ctx.fillText(lines[1], 50, 310);
  });
}

// The walnut grain of the desk top.
export function drawWood() {
  const tex = texture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#3b2418';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i += 1) {
      const y = (i / 260) * h;
      ctx.strokeStyle = `rgba(${20 + (i * 37) % 40}, ${10 + (i * 13) % 20}, 6, ${0.18 + ((i * 7) % 10) / 60})`;
      ctx.lineWidth = 1 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      // One whole wave across the width, so the texture tiles without a seam.
      for (let x = 0; x <= w; x += 64) ctx.lineTo(x, y + Math.sin((x / w) * Math.PI * 2 + i) * 6);
      ctx.stroke();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

// The folded Gazette lying on the desk.
export function drawNewspaper() {
  return texture(800, 560, (ctx, w, h) => {
    ctx.fillStyle = '#f1f1ee';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1f1a17';
    ctx.textAlign = 'center';
    ctx.font = '76px "Limelight", serif';
    ctx.fillText('The GEO Gazette', w / 2, 110);
    ctx.fillRect(40, 140, w - 80, 4);
    ctx.textAlign = 'left';
    ctx.font = '700 40px "Old Standard TT", serif';
    ctx.fillText('MACHINES NOW ANSWER', 40, 210);
    ctx.fillStyle = 'rgba(31,26,23,0.35)';
    for (let c = 0; c < 3; c += 1) {
      for (let r = 0; r < 11; r += 1) ctx.fillRect(40 + c * 245, 250 + r * 26, 220 - (r % 3) * 20, 10);
    }
  });
}
