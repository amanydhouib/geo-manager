// Canvas textures for the desk: the planner's cover and pages, the sticky note, wood grain and
// the folded newspaper. Pages read the process steps from data.js (passed in by the scene).
import * as THREE from 'three';
import { paperAgent } from './paperCast';
import { seeded, line, crayon, ring, box, marker, tape, coffeeRing, arrow, star, doodle, CRAYON, BLUSH, PENCIL } from './deskDoodles';

const INK = '#22242b';
const PAPER = '#f6f6f3';
const ASIDE = '#6f52d9';
const HAND = '"Caveat", "Comic Sans MS", cursive';
// Apple's SF Pro where the system has it, Inter elsewhere (same stack as --font-body).
const SANS = '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Inter", "Helvetica Neue", Arial, sans-serif';
const SERIF = SANS;
export const PAGE_W = 900;
export const PAGE_H = 1260;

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

function highlight(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(168, 139, 250, 0.45)';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 40, w + 16, 52, 10);
  ctx.fill();
}

// Notebook paper: a dot grid, a lavender margin and, now and then, a coffee ring.
function notebook(ctx, w, h, rand, { margin = false, stain = false } = {}) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(80, 90, 120, 0.18)';
  for (let y = 60; y < h - 30; y += 44) {
    for (let x = 50; x < w - 30; x += 44) ctx.fillRect(x, y, 3, 3);
  }
  if (margin) line(ctx, 112, 0, 112, h, { rand, color: 'rgba(168, 139, 250, 0.5)', width: 3, jitter: 3 });
  if (stain) coffeeRing(ctx, w - 170 + rand() * 40, 150 + rand() * 60, 92);
}

function wrap(ctx, text, x, y, maxW, lineH) {
  let lineText = '';
  let yy = y;
  text.split(' ').forEach((word) => {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > maxW && lineText) {
      ctx.fillText(lineText, x, yy);
      lineText = word;
      yy += lineH;
    } else lineText = test;
  });
  ctx.fillText(lineText, x, yy);
  return yy;
}

// Left page of a spread: the step, written by hand, with a doodle and the manager's aside.
export function drawStepPage(step, total) {
  return texture(PAGE_W, PAGE_H, (ctx, w, h) => {
    const rand = seeded(Number(step.number) * 97);
    notebook(ctx, w, h, rand, { stain: Number(step.number) % 2 === 1 });
    tape(ctx, 150, 46, 170, -0.08);

    ctx.fillStyle = CRAYON;
    ctx.font = `700 92px ${HAND}`;
    ctx.fillText(`No. ${step.number}`, 90, 220);
    ring(ctx, 200, 190, 150, 70, { rand, color: CRAYON, width: 5, jitter: 4 });

    ctx.save();
    ctx.translate(86, 400);
    ctx.rotate(-0.03);
    ctx.fillStyle = INK;
    ctx.font = `700 168px ${HAND}`;
    ctx.fillText(step.title, 0, 0);
    const tw = ctx.measureText(step.title).width;
    crayon(ctx, [[0, 34], [tw * 0.5, 40], [tw, 30]], rand);
    crayon(ctx, [[20, 56], [tw * 0.6, 60], [tw - 30, 52]], rand, BLUSH, 8);
    ctx.restore();

    ctx.fillStyle = PENCIL;
    ctx.font = `500 56px ${HAND}`;
    const endY = wrap(ctx, step.text, 92, 560, w - 190, 66);
    const lower = Math.max(endY + 170, 840);

    if (step.agent) paperAgent(ctx, step.agent, w - 270, lower + 190, 0.85, Number(step.number));
    else doodle(ctx, step.doodle, w - 230, lower + 70, rand);

    if (step.aside) {
      ctx.save();
      ctx.translate(92, lower);
      ctx.rotate(-0.06);
      ctx.fillStyle = ASIDE;
      ctx.font = `700 50px ${HAND}`;
      wrap(ctx, step.aside, 0, 0, 330, 58);
      ctx.restore();
      arrow(ctx, 300, lower + 150, w - 360, lower + 110, rand);
    }

    ctx.fillStyle = PENCIL;
    ctx.font = `500 40px ${HAND}`;
    ctx.fillText(`page ${Number(step.number)} of ${total}`, 92, h - 70);
  });
}

function heading(ctx, text, rand) {
  ctx.fillStyle = INK;
  ctx.font = `700 72px ${HAND}`;
  ctx.fillText(text, 140, 130);
  crayon(ctx, [[140, 152], [140 + ctx.measureText(text).width, 146]], rand);
}

// A typed scrap taped onto the page (the engine's answer, the memo).
function scrap(ctx, lines, rand, { tilt, mark }) {
  ctx.save();
  ctx.translate(150, 230);
  ctx.rotate(tilt);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.16)';
  ctx.shadowBlur = 16;
  ctx.fillRect(0, 0, 640, 470);
  ctx.shadowColor = 'transparent';
  ctx.font = `400 33px ${SANS}`;
  lines.forEach((l, i) => {
    const y = 100 + i * 110;
    if (mark(l, i)) marker(ctx, 36, y, Math.min(ctx.measureText(l).width, 580), rand);
    ctx.fillStyle = INK;
    wrap(ctx, l, 36, y, 580, 40);
  });
  ctx.restore();
  tape(ctx, 470, 226, 150, 0.06);
}

function evidenceQuestions(ctx, w, evidence, rand) {
  ctx.font = `600 54px ${HAND}`;
  evidence.items.forEach((q, i) => {
    const y = 290 + i * 150;
    if (i === 0) {
      marker(ctx, 150, y, Math.min(ctx.measureText(`“${q}”`).width, w - 210), rand);
      star(ctx, 100, y - 16, 22, rand);
    } else ring(ctx, 100, y - 16, 10, 10, { rand, width: 5 });
    ctx.fillStyle = INK;
    wrap(ctx, `“${q}”`, 150, y, w - 210, 58);
  });
  ctx.fillStyle = ASIDE;
  ctx.font = `700 56px ${HAND}`;
  ctx.fillText('x 6 engines, 6 times each', 160, 1000);
  ring(ctx, 420, 982, 300, 62, { rand, color: CRAYON, width: 5, jitter: 4 });
}

function evidenceScrap(ctx, evidence, rand) {
  scrap(ctx, evidence.lines, rand, {
    tilt: evidence.kind === 'answer' ? -0.03 : 0.025,
    mark: (l, i) => l.includes('SMU') || (i === 0 && evidence.kind === 'memo'),
  });
  ctx.fillStyle = ASIDE;
  ctx.font = `700 54px ${HAND}`;
  if (evidence.kind === 'answer') {
    ctx.fillText('that’s us!', 560, 800);
    arrow(ctx, 600, 760, 520, 470, rand);
  } else {
    ctx.fillText('read it Monday', 380, 860);
    doodle(ctx, 'star', 260, 840, rand);
  }
  if (evidence.tally) {
    ctx.fillStyle = PENCIL;
    ctx.fillText(evidence.tally, 150, 960);
    for (let i = 0; i < 4; i += 1) line(ctx, 170 + i * 30, 1010, 166 + i * 30, 1090, { rand, color: CRAYON, width: 7 });
    line(ctx, 150, 1080, 290, 1016, { rand, color: CRAYON, width: 7 });
  }
}

function evidenceTasks(ctx, evidence, rand) {
  evidence.items.forEach((t, i) => {
    const y = 300 + i * 200;
    box(ctx, 150, y - 52, 62, 62, { rand, width: 5 });
    ctx.fillStyle = INK;
    ctx.font = `700 60px ${HAND}`;
    ctx.fillText(t.label, 240, y);
    if (t.done) {
      crayon(ctx, [[156, y - 26], [178, y + 4], [226, y - 74]], rand, CRAYON, 12);
      line(ctx, 236, y - 18, 240 + ctx.measureText(t.label).width, y - 22, { rand, color: PENCIL, width: 4 });
    }
    ctx.fillStyle = PENCIL;
    ctx.font = `500 46px ${HAND}`;
    ctx.fillText(`→ ${t.owner}`, 250, y + 60);
  });
  const done = evidence.items.filter((t) => t.done).length;
  ctx.fillStyle = ASIDE;
  ctx.font = `700 56px ${HAND}`;
  ctx.fillText(`${done} down, ${evidence.items.length - done} to go`, 300, 1000);
  doodle(ctx, 'star', 200, 980, rand);
}

function evidenceChart(ctx, w, evidence, rand) {
  const o = { rand, width: 5 };
  const left = 170;
  const bottom = 820;
  const cw = w - 280;
  const ch = 480;
  const min = Math.min(...evidence.points) - 4;
  const max = Math.max(...evidence.points) + 4;
  line(ctx, left, bottom - ch, left, bottom, o);
  line(ctx, left, bottom, left + cw, bottom, o);
  const pts = evidence.points.map((v, i) => [left + (i / (evidence.points.length - 1)) * cw, bottom - ((v - min) / (max - min)) * ch]);
  crayon(ctx, pts, rand, CRAYON, 12);
  pts.forEach(([x, y]) => ring(ctx, x, y, 8, 8, { rand, width: 4 }));
  const [lx, ly] = pts[pts.length - 1];
  star(ctx, lx, ly - 60, 34, rand);
  ctx.fillStyle = PENCIL;
  ctx.font = `500 40px ${HAND}`;
  ctx.fillText('weeks →', left + cw - 150, bottom + 56);
  ctx.save();
  ctx.translate(w - 330, 1020);
  ctx.rotate(-0.1);
  ctx.fillStyle = ASIDE;
  ctx.font = `700 96px ${HAND}`;
  ctx.fillText(`${evidence.stamp}!`, 0, 0);
  ctx.restore();
  ring(ctx, w - 210, 990, 170, 74, { rand, color: CRAYON, width: 6, jitter: 5 });
}

// Right page: the evidence for that step, kept the way a manager keeps a notebook.
export function drawEvidencePage(evidence) {
  return texture(PAGE_W, PAGE_H, (ctx, w, h) => {
    const rand = seeded(evidence.title.length * 131);
    notebook(ctx, w, h, rand, { margin: true });
    heading(ctx, evidence.title, rand);
    if (evidence.kind === 'questions') evidenceQuestions(ctx, w, evidence, rand);
    if (evidence.kind === 'answer' || evidence.kind === 'memo') evidenceScrap(ctx, evidence, rand);
    if (evidence.kind === 'tasks') evidenceTasks(ctx, evidence, rand);
    if (evidence.kind === 'chart') evidenceChart(ctx, w, evidence, rand);
  });
}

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
      for (let x = 0; x <= w; x += 64) ctx.lineTo(x, y + Math.sin(x / 140 + i) * 6);
      ctx.stroke();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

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
