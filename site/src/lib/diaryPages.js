// The process book as a diary collage: ruled white paper, handwriting in pen and gel pen, the
// step word in cut-out craft letters on torn paper, the aside on a sticky note, a label-maker
// strip, a rubber stamp, a Polaroid with doodles over the photo, pearls and rhinestones.
// Content comes from data.js `desk.pages` (copy in `collage`, the evidence page in diaryEvidence.js).
import * as THREE from 'three';
import { seeded } from './deskDoodles';
import { stick, gem, spill, craftWord, photoImage, sequinImage } from './diaryArt';
import {
  HAND, INKS, PAPERS, ink, lines, scrap, washi, polaroid, dymo, stamp, crayon, scribbleRing, starDoodle, heartDoodle,
} from './diaryCollage';
import { drawEvidence } from './diaryEvidence';

export const PAGE_W = 900;
export const PAGE_H = 1260;
const FIRST_RULE = 190;
const ROW = 64;
const LEFT = 140;
// The y position of ruled line i.
const rule = (i) => FIRST_RULE + i * ROW;

// Draws a page on a canvas and turns it into a three.js texture.
function texture(draw) {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_W;
  canvas.height = PAGE_H;
  draw(canvas.getContext('2d'), PAGE_W, PAGE_H);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Ruled diary paper: blue lines, a pink margin, grain, and the shade the spine casts.
// spine = 'right' on a left-hand page, 'left' on a right-hand page.
function paper(ctx, w, h, rand, spine) {
  ctx.fillStyle = '#fdfcfa';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i += 1) {
    ctx.fillStyle = `rgba(120, 100, 110, ${0.02 + rand() * 0.04})`;
    ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5);
  }
  ctx.fillStyle = 'rgba(96, 150, 214, 0.3)';
  for (let y = FIRST_RULE; y < h - 60; y += ROW) ctx.fillRect(0, y, w, 2);
  ctx.fillStyle = 'rgba(236, 104, 150, 0.5)';
  ctx.fillRect(LEFT - 30, 0, 2, h);
  ctx.fillRect(LEFT - 24, 0, 2, h);
  const g = spine === 'right' ? ctx.createLinearGradient(w, 0, w - 90, 0) : ctx.createLinearGradient(0, 0, 90, 0);
  g.addColorStop(0, 'rgba(60, 40, 50, 0.18)');
  g.addColorStop(1, 'rgba(60, 40, 50, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(spine === 'right' ? w - 90 : 0, 0, 90, h);
}

// Text on the ruled lines from row `row`; returns the next free row and the last line's width.
function onLines(ctx, text, row, rand, { size = 62, color = INKS.pen, maxW = 700 } = {}) {
  ctx.font = `${size}px ${HAND}`;
  let r = row;
  let lastW = 0;
  lines(ctx, text, maxW).forEach((l) => {
    lastW = ink(ctx, l, LEFT + (rand() - 0.5) * 6, rule(r) - 10, size, color, (rand() - 0.5) * 0.012);
    r += 1;
  });
  return { row: r, lastW };
}

// The Polaroid's doodles, drawn over the photo in white and pink gel pen.
function photoDoodles(scribble, rand) {
  return (c, px, py, pw, ph) => {
    starDoodle(c, px + pw * 0.18, py + ph * 0.2, 18, rand, '#ffffff');
    starDoodle(c, px + pw * 0.84, py + ph * 0.28, 12, rand, '#ffffff');
    heartDoodle(c, px + pw * 0.74, py + ph * 0.72, 2.2, rand, '#ff9ccf', 4);
    ink(c, scribble, px + pw * 0.42, py + ph * 0.3, 44, '#ffffff', -0.08);
  };
}

// Left page: the day, the step word on torn paper, the text, a label strip, the aside on a
// sticky note, a Polaroid and a stamp.
export function drawStepPage(step) {
  return texture((ctx, w, h) => {
    const n = Number(step.number);
    const rand = seeded(n * 97);
    const c = step.collage || {};
    paper(ctx, w, h, rand, 'right');
    washi(ctx, 120, 48, 190, -0.45, n % 2 ? 'rgba(247, 168, 216, 0.8)' : 'rgba(155, 231, 196, 0.85)', rand);
    ink(ctx, step.day || '', w - 300, 110, 56, INKS.pen, -0.02);
    ink(ctx, `No. ${step.number}`, 150, 150, 50, INKS.pink);
    scribbleRing(ctx, 205, 133, 80, 34, rand, INKS.pink);

    // The step word in craft letters on a torn scrap, "we"/"you" written above it.
    const [prefix, ...rest] = step.title.split(' ');
    const word = rest.join(' ') || prefix;
    const letterH = word.length > 4 ? 130 : 150;
    const sw = Math.min(640, 150 + word.length * letterH * 0.78);
    scrap(ctx, LEFT, 205, sw, 230, -0.04, PAPERS[c.paper] || PAPERS.lavender, rand);
    ink(ctx, prefix.toLowerCase(), LEFT + 40, 268, 74, INKS.pen, -0.05);
    craftWord(ctx, word, LEFT + 50, 425, letterH, rand, { pen: INKS.purple, font: HAND });
    starDoodle(ctx, LEFT + sw + 40, 250, 26, rand, INKS.purple);
    starDoodle(ctx, LEFT + sw + 70, 305, 14, rand, INKS.purple);
    crayon(ctx, [[LEFT + 30, 440], [LEFT + sw / 2, 448], [LEFT + sw - 10, 436]], rand, '#ffd84d', 16);

    let { row, lastW } = onLines(ctx, step.text, 6, rand);
    if (c.label) {
      // Beside the last line when it fits, on its own line otherwise.
      ctx.font = '32px "Anton", Impact, sans-serif';
      ctx.letterSpacing = '6px';
      const need = ctx.measureText(c.label).width + 40;
      ctx.letterSpacing = '0px';
      const inline = lastW + 30 + need < w - LEFT - 40;
      const lx = inline ? LEFT + lastW + 30 : LEFT;
      const ly = rule(inline ? row - 1 : row) - 22;
      const lw = dymo(ctx, c.label, lx, ly, -0.03);
      if (lx + lw + 60 < w - 30) starDoodle(ctx, lx + lw + 40, ly - 2, 18, rand, INKS.red);
      if (!inline) row += 1;
    }

    // The aside on a torn yellow sticky note.
    const top = rule(row) + 30;
    ctx.font = `50px ${HAND}`;
    const aside = lines(ctx, step.aside || '', 290);
    const sh = 70 + aside.length * 56;
    scrap(ctx, LEFT - 10, top, 330, sh, -0.06, PAPERS.sticky, rand, { rough: 5 });
    aside.forEach((l, i) => ink(ctx, l, LEFT + 12 + i * 3, top + 74 + i * 56 - i * 2, 50, INKS.pink, -0.06));
    heartDoodle(ctx, LEFT + 250, top + sh - 30, 1.5, rand, INKS.purple, 3);

    // A Polaroid with doodles over the photo, taped down.
    if (c.photo) {
      const pw = 340;
      const py = Math.min(top + 200, h - 250);
      polaroid(ctx, photoImage(c.photo.name), 680, py, pw, 0.08, c.photo.caption, {
        backdrop: c.photo.backdrop, crop: c.photo.crop, draw: photoDoodles(c.photo.scribble || '', rand),
      });
      washi(ctx, 690, py - 190, 150, 0.12, 'rgba(155, 231, 196, 0.85)', rand);
    }

    // The stamp goes under the sticky note if there is room, else top right beside a narrow title.
    if (c.stamp) {
      if (top + sh + 110 < h) stamp(ctx, c.stamp, LEFT + 160, top + sh + 70, -0.12, INKS.red, rand);
      else if (LEFT + sw < w - 300) stamp(ctx, c.stamp, w - 170, 250, 0.14, INKS.red, rand);
      else stamp(ctx, c.stamp, LEFT + 180, h - 60, -0.1, INKS.red, rand);
    }
    gem(ctx, 'heart', LEFT + sw + 50, 380, 60, rand);
    stick(ctx, sequinImage(n), w - 105, 350, 28, 0);
    stick(ctx, sequinImage(n + 3), w - 80, 380, 22, 0);
    spill(ctx, 70, h - 110, 40, rand, 4);
  });
}

// Right page: the evidence for that step, as a collage (see diaryEvidence.js).
export function drawEvidencePage(evidence) {
  return texture((ctx, w, h) => {
    const rand = seeded(evidence.title.length * 131);
    paper(ctx, w, h, rand, 'left');
    ink(ctx, evidence.title, LEFT, 150, 80, INKS.purple, -0.02);
    ctx.font = `80px ${HAND}`;
    const tw = Math.min(ctx.measureText(evidence.title).width, w - LEFT - 60);
    crayon(ctx, [[LEFT, 175], [LEFT + tw / 2, 182], [LEFT + tw, 170]], rand, 'rgba(200, 31, 124, 0.9)', 10);
    drawEvidence(ctx, w, h, evidence, rand);
  });
}
