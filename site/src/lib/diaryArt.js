// The diary's craft box: photo cut-outs (pearls, rhinestones, sequins, craft letters, a hang tag)
// from the client's licensed boards in public/diary/, loaded once before the book is drawn, plus
// the ways to stick them on a page. Pages still draw if an image fails: it is simply left out.

const GEM_COUNT = 48;
const SEQUIN_COUNT = 13;

// Craft letters we have, with every variant; a letter we don't have is written by hand instead.
const LETTERS = {
  a: ['a-felt', 'a-red', 'a-sequin'], b: ['b-plaid'], c: ['c-sequin', 'c-ribbon', 'c-horseshoe'],
  d: ['d-chain'], e: ['e-felt', 'e-flower', 'e-sequin'], i: ['i-sequin', 'i-chain'], k: ['k-bone'],
  m: ['m-denim'], n: ['n-bone'], r: ['r-plaid', 'r-bone'], s: ['s-dots', 's-felt', 's-stars', 's-chain'],
  t: ['t-pearl', 't-teal', 't-green', 't-black'],
};

// Indexes into gems/ by kind, so a page can ask for "a pearl" or "a heart".
export const GEM = {
  pearl: [3, 5, 8, 11, 14, 19, 23, 24, 25, 31, 36, 45],
  heart: [2, 7, 15, 32, 40, 41, 44],
  round: [6, 9, 29, 33, 34, 20, 30],
  star: [1, 13, 22, 27, 43, 47, 21, 26],
  stone: [4, 10, 12, 17, 28, 35, 38, 39, 46],
  flower: [0, 16, 18, 37, 42],
};

const cache = new Map();

// Photos and furniture cut-outs the collage pages also use (public/ and public/stickers/).
const PHOTOS = {
  'office-night': '/office-night.jpg', 'office-booth': '/office-booth-night.jpg',
  'lamp-mushroom': '/stickers/lamp-mushroom.png', 'cd-player': '/stickers/cd-player.png', plant: '/stickers/plant.png',
  'chair-lounge': '/stickers/chair-lounge.png', 'chair-cantilever': '/stickers/chair-cantilever.png',
  'rack-wire': '/stickers/rack-wire.png', 'cube-chrome': '/stickers/cube-chrome.png', 'shelf-acrylic': '/stickers/shelf-acrylic.png',
};

// Loads one image into the cache; a missing file is skipped, never an error.
function load(name, src = `/diary/${name}.webp`) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { cache.set(name, img); resolve(); };
    img.onerror = () => resolve();
    img.src = src;
  });
}

let loading = null;
// Loads every gem, sequin, craft letter and photo once (later calls get the same promise).
export function loadDiaryArt() {
  if (loading) return loading;
  const names = ['tag-blue'];
  for (let i = 0; i < GEM_COUNT; i += 1) names.push(`gems/gem-${String(i).padStart(2, '0')}`);
  for (let i = 0; i < SEQUIN_COUNT; i += 1) names.push(`gems/sequin-${String(i).padStart(2, '0')}`);
  Object.values(LETTERS).flat().forEach((l) => names.push(`letters/${l}`));
  loading = Promise.all([...names.map((n) => load(n)), ...Object.entries(PHOTOS).map(([n, src]) => load(`photo/${n}`, src))]);
  return loading;
}

// Read loaded images back from the cache by name.
export const gemImage = (i) => cache.get(`gems/gem-${String(i).padStart(2, '0')}`);
export const sequinImage = (i) => cache.get(`gems/sequin-${String(i % SEQUIN_COUNT).padStart(2, '0')}`);
export const tagImage = () => cache.get('tag-blue');
export const photoImage = (name) => cache.get(`photo/${name}`);

// Glue an image at its centre (x, y), h tall, turned a little, with the shadow a raised thing casts.
export function stick(ctx, img, x, y, h, angle = 0, { shadow = 0.28 } = {}) {
  if (!img) return 0;
  const w = (img.width / img.height) * h;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (shadow) {
    ctx.shadowColor = `rgba(40, 20, 30, ${shadow})`;
    ctx.shadowBlur = h * 0.1;
    ctx.shadowOffsetX = h * 0.04;
    ctx.shadowOffsetY = h * 0.07;
  }
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
  return w;
}

// One item from a list, chosen with the seeded random function.
export function pick(list, rand) {
  return list[Math.floor(rand() * list.length) % list.length];
}

// A gem of a kind ('pearl', 'heart'...), about size px.
export function gem(ctx, kind, x, y, size, rand) {
  return stick(ctx, gemImage(pick(GEM[kind], rand)), x, y, size, (rand() - 0.5) * 0.8);
}

// A few loose sequins and pearls around a point, as if spilled from the jar.
export function spill(ctx, x, y, spread, rand, count = 6) {
  for (let i = 0; i < count; i += 1) {
    const a = rand() * Math.PI * 2;
    const r = spread * (0.25 + rand() * 0.75);
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r * 0.7;
    if (rand() < 0.55) stick(ctx, sequinImage(Math.floor(rand() * SEQUIN_COUNT)), px, py, 22 + rand() * 18, rand() * 6, { shadow: 0.2 });
    else gem(ctx, 'pearl', px, py, 20 + rand() * 16, rand);
  }
}

// A word in craft letters, ransom-note style; letters we have no cut-out for are written in pen.
// Returns the width used. (x, y) is the baseline start.
export function craftWord(ctx, word, x, y, h, rand, { pen, font }) {
  let cx = x;
  [...word.toLowerCase()].forEach((ch) => {
    const variants = LETTERS[ch];
    const img = variants && cache.get(`letters/${pick(variants, rand)}`);
    const hh = h * (0.86 + rand() * 0.22);
    if (img) {
      const w = (img.width / img.height) * hh;
      stick(ctx, img, cx + w / 2, y - hh / 2 + (rand() - 0.5) * 14, hh, (rand() - 0.5) * 0.24, { shadow: 0.32 });
      cx += w + h * 0.04;
    } else {
      ctx.save();
      ctx.fillStyle = pen;
      ctx.font = `${Math.round(h * 1.25)}px ${font}`;
      ctx.translate(cx, y);
      ctx.rotate((rand() - 0.5) * 0.12);
      ctx.fillText(ch, 0, 0);
      cx += ctx.measureText(ch).width + h * 0.06;
      ctx.restore();
    }
  });
  return cx - x;
}
