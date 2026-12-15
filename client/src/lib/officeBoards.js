// Draws live data onto the office's boards as canvas textures: the memo on the table,
// sticky notes on the whiteboard, the score chart on the TV, due dates on the calendar,
// share of voice on the lounge posters, and the most cited sites pinned on the pegboard.
import * as THREE from 'three';

const INK = '#1b1d1f';
let AMBER = '#f5b52e';

// The accent drawn on boards (TV line, posters, booth stamp) follows the room palette.
export function setBoardsAccent(color) {
  AMBER = color;
}
const HAND = '"Caveat", "Comic Sans MS", cursive';
const SANS = '"Inter", system-ui, sans-serif';
const DISPLAY = '"Anton", Impact, sans-serif';

// Draws on a fresh canvas and turns it into a three.js texture for a board.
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

// Word-wraps text into lines that fit maxWidth; returns the y after the last line.
// Writes text that wraps inside maxWidth, at most maxLines lines; returns where it stopped.
function wrap(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const words = text.split(' ');
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines += 1;
      if (lines === maxLines) {
        ctx.fillText(`${line}…`, x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

const STATUS_COLUMN = { todo: 0, in_progress: 1, done: 2 };
const NOTE_COLORS = ['#ffe680', '#ffc9a8', '#c9f0b4', '#bfe3ff'];

// The memo on the table: this week's headline and the top tasks (Briefing station).
export function drawMemo(briefing) {
  return texture(660, 860, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = INK;
    ctx.font = `600 22px ${SANS}`;
    ctx.fillText('MEMO · FROM YOUR MANAGER', 48, 70);
    ctx.fillStyle = '#8c877d';
    ctx.font = `400 20px ${SANS}`;
    ctx.fillText(briefing.period.label, 48, 102);
    ctx.fillStyle = INK;
    ctx.font = `600 34px ${SANS}`;
    let y = wrap(ctx, briefing.headline, 48, 170, w - 96, 44, 5);
    ctx.font = `600 24px ${SANS}`;
    y += 20;
    ctx.fillText('This week:', 48, y);
    y += 44;
    ctx.font = `400 24px ${SANS}`;
    if (!briefing.topActions.length) ctx.fillText('Nothing open. New tasks follow the next answers.', 48, y);
    briefing.topActions.forEach((a, i) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.strokeRect(48, y - 20, 22, 22);
      if (a.status === 'done') ctx.fillText('✓', 51, y);
      ctx.fillText(`${i + 1}.`, 84, y);
      y = wrap(ctx, a.title, 118, y, w - 170, 32, 2) + 14;
    });
  });
}

// Sticky notes on the whiteboard, one per task, in to do / in progress / done columns.
export function drawWhiteboard(actions) {
  return texture(1200, 700, (ctx, w, h) => {
    ctx.fillStyle = '#fbfcfd';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2b4d8c';
    ctx.fillStyle = '#2b4d8c';
    ctx.lineWidth = 3;
    ctx.font = `700 54px ${HAND}`;
    ['To do', 'Doing', 'Done'].forEach((label, i) => {
      ctx.fillText(label, 50 + i * 390, 76);
      if (i > 0) {
        ctx.beginPath();
        ctx.moveTo(i * 390 + 10, 40);
        ctx.lineTo(i * 390 + 18, h - 40);
        ctx.stroke();
      }
    });
    const filled = [0, 0, 0];
    actions.forEach((a, idx) => {
      const col = STATUS_COLUMN[a.status];
      const row = filled[col];
      filled[col] += 1;
      if (row > 2) return;
      const x = 40 + col * 390 + (row % 2) * 14;
      const y = 110 + row * 185;
      ctx.save();
      ctx.translate(x + 160, y + 80);
      ctx.rotate(((idx % 3) - 1) * 0.03);
      ctx.fillStyle = NOTE_COLORS[idx % NOTE_COLORS.length];
      ctx.shadowColor = 'rgba(0,0,0,0.18)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillRect(-160, -80, 320, 165);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = INK;
      ctx.font = `700 34px ${HAND}`;
      wrap(ctx, a.title, -142, -36, 290, 36, 4);
      ctx.restore();
    });
  });
}

// The TV: the visibility score as a line over the last weeks, and the current number.
export function drawTv(trend, score) {
  return texture(1120, 630, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#13202a');
    grad.addColorStop(1, '#0b1217');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(246,241,232,0.65)';
    ctx.font = `500 26px ${SANS}`;
    ctx.fillText('VISIBILITY SCORE · LAST 8 WEEKS', 60, 70);
    ctx.fillStyle = AMBER;
    ctx.font = `140px ${DISPLAY}`;
    ctx.fillText(score.value === null ? '–' : String(score.value), 60, 220);
    if (score.delta !== null) {
      ctx.font = `600 34px ${SANS}`;
      ctx.fillStyle = score.delta >= 0 ? '#4cc38a' : '#f07167';
      ctx.fillText(`${score.delta >= 0 ? '▲' : '▼'} ${Math.abs(score.delta)} ${score.deltaUnit}`, 60, 275);
    }
    // A new office has no answers yet: say what to do instead of drawing an empty chart.
    if (trend.points.length < 2) {
      ctx.fillStyle = 'rgba(246,241,232,0.75)';
      ctx.font = `500 34px ${SANS}`;
      ctx.fillText(trend.points.length ? 'One week of answers so far.' : 'No answers yet.', 330, 300);
      ctx.fillStyle = 'rgba(246,241,232,0.5)';
      ctx.font = `400 26px ${SANS}`;
      wrap(ctx, 'Make calls in the phone booth. The trend appears after two weeks.', 330, 350, w - 330 - 70, 36, 3);
      return;
    }

    const left = 330;
    const top = 110;
    const cw = w - left - 60;
    const ch = h - top - 90;
    const px = (i) => left + (i / (trend.points.length - 1)) * cw;
    const py = (v) => top + ch - (Math.max(0, Math.min(100, v ?? 0)) / 100) * ch; // scores are 0-100
    ctx.strokeStyle = 'rgba(246,241,232,0.1)';
    ctx.lineWidth = 2;
    [0, 25, 50, 75, 100].forEach((v) => {
      ctx.beginPath();
      ctx.moveTo(left, py(v));
      ctx.lineTo(left + cw, py(v));
      ctx.stroke();
    });
    const line = (key, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      trend.points.forEach((p, i) => (i ? ctx.lineTo(px(i), py(p[key])) : ctx.moveTo(px(i), py(p[key]))));
      ctx.stroke();
    };
    if (trend.leaderName) line('leader', 'rgba(246,241,232,0.45)', 4);
    line('brand', AMBER, 8);
    ctx.fillStyle = 'rgba(246,241,232,0.6)';
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(trend.points[0].week, left, h - 40);
    ctx.textAlign = 'right';
    ctx.fillText(trend.points[trend.points.length - 1].week, left + cw, h - 40);
    if (trend.leaderName) ctx.fillText(`— ${trend.leaderName}`, left + cw, top - 20);
  });
}

// The wall calendar: this month with the tasks' due dates marked.
export function drawCalendar(actions, period) {
  return texture(550, 650, (ctx, w, h) => {
    ctx.fillStyle = '#fffdf6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c8553d';
    ctx.fillRect(0, 0, w, 110);
    ctx.fillStyle = '#ffffff';
    ctx.font = `64px ${DISPLAY}`;
    ctx.textAlign = 'center';
    const start = new Date((period.end || period.start) + 'T00:00:00');
    ctx.fillText(start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase(), w / 2, 82);
    const year = start.getFullYear();
    const month = start.getMonth();
    const firstDay = (new Date(year, month, 1).getDay() + 6) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const due = {};
    actions.forEach((a) => {
      if (!a.dueDate) return;
      const d = new Date(a.dueDate + 'T00:00:00');
      if (d.getMonth() === month) due[d.getDate()] = a.status;
    });
    ctx.font = `500 26px ${SANS}`;
    for (let day = 1; day <= days; day += 1) {
      const cell = firstDay + day - 1;
      const x = 50 + (cell % 7) * 75;
      const y = 180 + Math.floor(cell / 7) * 85;
      if (due[day]) {
        ctx.strokeStyle = due[day] === 'done' ? '#1f8a4c' : '#c0392b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(x, y - 9, 28, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = INK;
      ctx.fillText(String(day), x, y);
    }
  });
}

// The lounge posters: share of voice per brand as big bars.
export function drawPosters(shareOfVoice) {
  return texture(1100, 650, (ctx, w, h) => {
    ctx.fillStyle = '#12202a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = AMBER;
    ctx.font = `72px ${DISPLAY}`;
    ctx.fillText('WHO WINS THE ANSWERS', 60, 110);
    ctx.font = `500 30px ${SANS}`;
    if (!shareOfVoice.length) {
      ctx.fillStyle = 'rgba(246,241,232,0.75)';
      ctx.fillText('No answers to compare yet.', 60, 220);
      ctx.fillStyle = 'rgba(246,241,232,0.5)';
      ctx.font = `400 26px ${SANS}`;
      ctx.fillText('Call an engine from the booth. Share of voice appears here.', 60, 270);
      return;
    }
    const max = Math.max(1, ...shareOfVoice.map((r) => r.share));
    shareOfVoice.forEach((row, i) => {
      const y = 190 + i * 72;
      ctx.fillStyle = row.isBrand ? AMBER : 'rgba(246,241,232,0.8)';
      ctx.fillText(row.name, 60, y + 30);
      ctx.fillStyle = row.isBrand ? AMBER : 'rgba(246,241,232,0.3)';
      ctx.fillRect(470, y + 4, (row.share / max) * 480, 34);
      ctx.fillStyle = 'rgba(246,241,232,0.9)';
      ctx.fillText(`${row.share}%`, 470 + (row.share / max) * 480 + 16, y + 32);
    });
  });
}

// The pegboard: a title card and the five sites engines cite most, each pinned on a card.
// `colors` are the palette's pegboard colours (three.js can't read the CSS tokens).
// The pegboard: one card per site the engines cite most.
export function drawPegboard(sources, colors) {
  return texture(1024, 744, (ctx, w, h) => {
    ctx.fillStyle = colors.pegboard;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(80,60,30,0.35)';
    for (let y = 24; y < h; y += 48) for (let x = 24; x < w; x += 48) ctx.fillRect(x - 4, y - 4, 8, 8);

    const sites = (sources?.sources ?? []).slice(0, 5);
    const slots = [[56, 56], [376, 76], [696, 48], [56, 400], [376, 412], [696, 392]];
    const card = (i, [x, y], draw) => {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x + 8, y + 10, 272, 276);
      ctx.fillStyle = i === 0 ? colors.paper : colors.pegCards[(i - 1) % colors.pegCards.length];
      ctx.fillRect(x, y, 272, 276);
      ctx.fillStyle = colors.paper;
      if (i > 0) ctx.fillRect(x + 16, y + 52, 240, 208);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(x + 136, y + 22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      draw(x, y);
    };

    card(0, slots[0], (x, y) => {
      ctx.font = `46px ${DISPLAY}`;
      ctx.fillText('WHERE THE', x + 24, y + 100);
      ctx.fillText('ENGINES LOOK', x + 24, y + 154);
      ctx.font = `500 22px ${SANS}`;
      ctx.fillStyle = 'rgba(27,29,31,0.7)';
      wrap(ctx, sites.length ? `Sites named in ${sources.runs} answers, last 30 days` : 'No sites cited yet. Calls from the booth fill this board.', x + 24, y + 210, 230, 28, 2);
    });
    sites.forEach((site, i) => {
      card(i + 1, slots[i + 1], (x, y) => {
        ctx.font = `700 ${site.domain.length > 15 ? 22 : 27}px ${SANS}`;
        wrap(ctx, site.domain, x + 32, y + 96, 210, 30, 2);
        ctx.font = `64px ${DISPLAY}`;
        ctx.fillText(`${site.share}%`, x + 32, y + 186);
        ctx.font = `500 20px ${SANS}`;
        ctx.fillStyle = 'rgba(27,29,31,0.65)';
        ctx.fillText('of answers', x + 32, y + 212);
        ctx.font = `30px ${HAND}`;
        ctx.fillStyle = site.isOwnSite ? '#1f7a4d' : site.withoutBrand ? '#c0392b' : '#1f7a4d';
        ctx.fillText(site.isOwnSite ? 'your site' : site.withoutBrand ? `${site.withoutBrand} without you` : 'always with you', x + 32, y + 248);
      });
    });
  });
}

// The booth's screen: the question, the answer streaming in, and the verdict stamp.
// The screen inside the phone booth: the live answer as it streams, then the verdict stamp.
export function drawBoothScreen({ prompt, text, status, analysis }) {
  return texture(1000, 660, (ctx, w, h) => {
    ctx.fillStyle = '#0b1217';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = status === 'streaming' || status === 'ringing' ? '#2fa45f' : 'rgba(246,241,232,0.4)';
    ctx.beginPath();
    ctx.arc(46, 46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(246,241,232,0.7)';
    ctx.font = `500 26px ${SANS}`;
    const label = { idle: 'READY · PICK UP TO ASK', ringing: 'RINGING…', streaming: 'ON THE LINE', done: 'CALL ENDED', error: 'LINE DROPPED' }[status] || '';
    ctx.fillText(label, 70, 55);
    ctx.fillStyle = AMBER;
    ctx.font = `600 30px ${SANS}`;
    wrap(ctx, prompt ? `“${prompt}”` : 'Ask the engines what customers ask.', 40, 110, w - 80, 36, 2);
    ctx.fillStyle = '#f6f1e8';
    ctx.font = `400 26px ${SANS}`;
    const tail = (text || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').slice(-420);
    wrap(ctx, tail, 40, 200, w - 80, 34, 10);
    if (analysis) {
      ctx.save();
      ctx.translate(w - 250, h - 110);
      ctx.rotate(-0.12);
      ctx.strokeStyle = analysis.mentioned ? AMBER : '#d9483b';
      ctx.fillStyle = analysis.mentioned ? AMBER : '#d9483b';
      ctx.lineWidth = 6;
      ctx.strokeRect(-190, -50, 380, 100);
      ctx.font = `52px ${DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.fillText(analysis.mentioned ? `MENTIONED #${analysis.position}` : 'NOT MENTIONED', 0, 18);
      ctx.restore();
    }
  });
}
