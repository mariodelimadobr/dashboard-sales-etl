const ChartsSVG = (() => {
 const NS = 'http://www.w3.org/2000/svg';
 const PALETTE = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f87171'];

 function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text !== null) node.textContent = text;
  return node;
 }

 function renderBar(container, data) {
  container.innerHTML = '';
  if (!data.length) return container.textContent = 'Sem dados.';
  const w = 500, h = 240, pad = { t: 20, r: 20, b: 40, l: 60 };
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}` });
  const max = Math.max(...data.map(d => d.value), 1);
  const chartW = w - pad.l - pad.r;
  const chartH = h - pad.t - pad.b;
  const barW = (chartW / data.length) * 0.6;
  const step = chartW / data.length;

  // Eixo base
  svg.appendChild(el('line', {
   x1: pad.l, y1: h - pad.b, x2: w - pad.r, y2: h - pad.b,
   stroke: '#334155', 'stroke-width': 1
  }));

  data.forEach((d, i) => {
   const bh = (d.value / max) * chartH;
   const x = pad.l + i * step + (step - barW) / 2;
   const y = h - pad.b - bh;

   svg.appendChild(el('rect', {
    x, y, width: barW, height: bh, rx: 4,
    fill: PALETTE[i % PALETTE.length]
   }));

   svg.appendChild(el('text', {
    x: x + barW / 2, y: y - 6, 'text-anchor': 'middle',
    fill: '#f1f5f9', 'font-size': 11
   }, `R$ ${d.value.toFixed(0)}`));

   svg.appendChild(el('text', {
    x: x + barW / 2, y: h - pad.b + 18, 'text-anchor': 'middle',
    fill: '#94a3b8', 'font-size': 11
   }, d.label));
  });

  container.appendChild(svg);
 }

 function renderDonut(container, data) {
  container.innerHTML = '';
  if (!data.length) return container.textContent = 'Sem dados.';
  const w = 420, h = 240, cx = 110, cy = 120, r = 70, stroke = 28;
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}` });
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  data.forEach((d, i) => {
   const frac = d.value / total;
   const dash = frac * circ;
   svg.appendChild(el('circle', {
    cx, cy, r, fill: 'none',
    stroke: PALETTE[i % PALETTE.length],
    'stroke-width': stroke,
    'stroke-dasharray': `${dash} ${circ - dash}`,
    'stroke-dashoffset': -offset,
    transform: `rotate(-90 ${cx} ${cy})`
   }));
   offset += dash;

   // Legenda
   const ly = 60 + i * 26;
   svg.appendChild(el('rect', { x: 225, y: ly - 10, width: 12, height: 12, rx: 3, fill: PALETTE[i % PALETTE.length] }));
   svg.appendChild(el('text', {
    x: 245, y: ly, fill: '#f1f5f9', 'font-size': 12
   }, `${d.label}: ${(frac * 100).toFixed(1)}%`));
  });

  svg.appendChild(el('text', {
   x: cx, y: cy + 5, 'text-anchor': 'middle',
   fill: '#f1f5f9', 'font-size': 13, 'font-weight': 'bold'
  }, `R$ ${total.toFixed(0)}`));

  container.appendChild(svg);
 }

 function renderLine(container, serie) {
  container.innerHTML = '';
  if (!serie.length) return container.textContent = 'Sem dados.';
  const w = 780, h = 240, pad = { t: 25, r: 30, b: 40, l: 60 };
  const svg = el('svg', { viewBox: `0 0 ${w} ${h}` });
  const max = Math.max(...serie.flatMap(s => [s.realizado, s.meta]), 1);
  const chartW = w - pad.l - pad.r;
  const chartH = h - pad.t - pad.b;
  const xPos = i => serie.length === 1 ? pad.l + chartW / 2 : pad.l + (i / (serie.length - 1)) * chartW;
  const yPos = v => h - pad.b - (v / max) * chartH;

  // Eixo X
  svg.appendChild(el('line', {
   x1: pad.l, y1: h - pad.b, x2: w - pad.r, y2: h - pad.b,
   stroke: '#334155', 'stroke-width': 1
  }));

  const ptsReal = serie.map((s, i) => `${xPos(i)},${yPos(s.realizado)}`).join(' ');
  const ptsMeta = serie.map((s, i) => `${xPos(i)},${yPos(s.meta)}`).join(' ');

  // Linha Meta (tracejada)
  svg.appendChild(el('polyline', {
   points: ptsMeta, fill: 'none', stroke: '#fbbf24',
   'stroke-width': 2, 'stroke-dasharray': '6 4'
  }));

  // Linha Realizado
  svg.appendChild(el('polyline', {
   points: ptsReal, fill: 'none', stroke: '#38bdf8', 'stroke-width': 3
  }));

  serie.forEach((s, i) => {
   const x = xPos(i), yr = yPos(s.realizado);
   svg.appendChild(el('circle', { cx: x, cy: yr, r: 4, fill: '#38bdf8' }));
   svg.appendChild(el('text', {
    x, y: yr - 10, 'text-anchor': 'middle', fill: '#f1f5f9', 'font-size': 11
   }, `R$ ${s.realizado.toFixed(0)}`));
   svg.appendChild(el('text', {
    x, y: h - pad.b + 18, 'text-anchor': 'middle', fill: '#94a3b8', 'font-size': 11
   }, s.mes));
  });

  // Legenda
  svg.appendChild(el('text', { x: w - 180, y: 18, fill: '#38bdf8', 'font-size': 12 }, '● Realizado'));
  svg.appendChild(el('text', { x: w - 95, y: 18, fill: '#fbbf24', 'font-size': 12 }, '--- Meta'));

  container.appendChild(svg);
 }

 return { renderBar, renderDonut, renderLine };
})();
