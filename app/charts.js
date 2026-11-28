/* SVG chart helpers. Each returns an inline <svg> string that the views drop into the page;
   no library, no external file, nothing drawn on a canvas. */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function polar(cx, cy, r, angle) {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

/* Donut of {label, value, color} segments, with a two-line label in the hole. */
export function donutChart(segments, { size = 220, thickness = 34, centerTop = '', centerBottom = '', title = 'Chart' } = {}) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const cx = size / 2, cy = size / 2;
  const rOut = size / 2 - 4, rIn = rOut - thickness;
  let angle = -Math.PI / 2;
  const gap = segments.length > 1 ? 0.012 : 0;
  const paths = segments.filter((s) => s.value > 0).map((s) => {
    const sweep = (s.value / total) * Math.PI * 2;
    if (sweep >= Math.PI * 2 - 1e-6) {
      return `<circle cx="${cx}" cy="${cy}" r="${(rOut + rIn) / 2}" fill="none" stroke="${s.color}" stroke-width="${thickness}"/>`;
    }
    const a0 = angle + gap / 2, a1 = angle + sweep - gap / 2;
    angle += sweep;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const [x0, y0] = polar(cx, cy, rOut, a0), [x1, y1] = polar(cx, cy, rOut, a1);
    const [x2, y2] = polar(cx, cy, rIn, a1), [x3, y3] = polar(cx, cy, rIn, a0);
    const d = `M${x0.toFixed(2)} ${y0.toFixed(2)}A${rOut} ${rOut} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}` +
      `L${x2.toFixed(2)} ${y2.toFixed(2)}A${rIn} ${rIn} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)}Z`;
    const pct = ((s.value / total) * 100).toFixed(1);
    return `<path d="${d}" fill="${s.color}"><title>${esc(s.label)}: ${pct}%</title></path>`;
  });
  return `<svg class="chart donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(title)}">
    ${paths.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-top">${esc(centerTop)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-bottom">${esc(centerBottom)}</text>
  </svg>`;
}

/* Horizontal planned-vs-actual bars: one row per category, a pale planned bar with the actual bar over it. */
export function plannedActualChart(rows, { width = 640, rowHeight = 38, labelWidth = 104, valueWidth = 130, format = String } = {}) {
  const max = Math.max(...rows.map((r) => Math.max(r.planned, r.actual)), 1);
  const plotW = width - labelWidth - valueWidth;
  const top = 26;
  const height = top + rows.length * rowHeight + 6;
  const scale = (v) => (v / max) * plotW;
  const ticks = niceTicks(max, 4);
  const grid = ticks.map((t) => {
    const x = labelWidth + scale(t);
    return `<line x1="${x}" y1="${top - 4}" x2="${x}" y2="${height - 6}" class="grid"/>` +
      `<text x="${x}" y="${top - 10}" text-anchor="middle" class="tick">${esc(format(t))}</text>`;
  }).join('');
  const bars = rows.map((r, i) => {
    const y = top + i * rowHeight;
    const over = r.actual > r.planned;
    const pw = scale(r.planned), aw = scale(r.actual);
    return `<g>
      <text x="${labelWidth - 10}" y="${y + rowHeight / 2 + 5}" text-anchor="end" class="bar-label">${esc(r.label)}</text>
      <rect x="${labelWidth}" y="${y + 6}" width="${pw.toFixed(1)}" height="${rowHeight - 12}" rx="4" class="bar-planned"/>
      <rect x="${labelWidth}" y="${y + 12}" width="${aw.toFixed(1)}" height="${rowHeight - 24}" rx="3" fill="${over ? '#b3261e' : r.color}"><title>${esc(r.label)}: ${esc(format(r.actual))} of ${esc(format(r.planned))}</title></rect>
      <text x="${width - 4}" y="${y + rowHeight / 2 + 5}" text-anchor="end" class="bar-value${over ? ' over' : ''}">${esc(format(r.actual))} / ${esc(format(r.planned))}</text>
    </g>`;
  }).join('');
  return `<svg class="chart bars" viewBox="0 0 ${width} ${height}" role="img" aria-label="Planned versus actual spending by category">${grid}${bars}</svg>`;
}

/* Area-line chart of a declining balance, for the debt planner. */
export function balanceChart(points, { width = 560, height = 200, format = String } = {}) {
  if (points.length < 2) return '';
  const padL = 64, padR = 12, padT = 14, padB = 30;
  const maxY = points[0];
  const plotW = width - padL - padR, plotH = height - padT - padB;
  const x = (i) => padL + (i / (points.length - 1)) * plotW;
  const y = (v) => padT + plotH - (v / maxY) * plotH;
  const line = points.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
  const area = `${line}L${x(points.length - 1).toFixed(1)} ${padT + plotH}L${padL} ${padT + plotH}Z`;
  const yTicks = niceTicks(maxY, 3).map((t) => `<line x1="${padL}" x2="${width - padR}" y1="${y(t).toFixed(1)}" y2="${y(t).toFixed(1)}" class="grid"/>` +
    `<text x="${padL - 8}" y="${(y(t) + 4).toFixed(1)}" text-anchor="end" class="tick">${esc(format(t))}</text>`).join('');
  const months = points.length - 1;
  const step = Math.max(1, Math.ceil(months / 6 / 6) * 6);
  const xTicks = [];
  for (let m = 0; m <= months; m += step) xTicks.push(m);
  const xLabels = xTicks.map((m) => `<text x="${x(m).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="tick">${m === 0 ? 'now' : m + ' mo'}</text>`).join('');
  return `<svg class="chart line" viewBox="0 0 ${width} ${height}" role="img" aria-label="Debt balance over time">
    ${yTicks}<path d="${area}" class="area"/><path d="${line}" class="line-stroke"/>${xLabels}</svg>`;
}

/* A thin stacked bar of {value, color, label} parts, used by the 50/30/20 calculator. */
export function stackedBar(parts, { width = 560, height = 26 } = {}) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  let x = 0;
  const rects = parts.map((p) => {
    const w = (p.value / total) * width;
    const r = `<rect x="${x.toFixed(1)}" y="0" width="${Math.max(0, w - 2).toFixed(1)}" height="${height}" rx="4" fill="${p.color}"><title>${esc(p.label)}</title></rect>`;
    x += w;
    return r;
  }).join('');
  return `<svg class="chart stacked" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Split of income">${rects}</svg>`;
}

function niceTicks(max, count) {
  const raw = max / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || raw;
  const ticks = [];
  for (let t = 0; t <= max + 1e-9; t += step) ticks.push(t);
  return ticks;
}
