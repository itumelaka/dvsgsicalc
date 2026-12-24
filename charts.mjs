import { defaultRange, formatGsi } from './record.mjs';
import { farmSummary, gsiOf, rangeKey } from './farms.mjs';

// 3D bars drawn as SVG. The front face carries the true length; depth is decoration and hides nothing.
const depth = 8;
const ink = '#1b326b';
const soft = '#5b6b96';
const average = ['#2a62c9', '#6f9af0', '#1c4594'];
export const ranges = [
  { key: 'below', name: 'Bawah julat', faces: ['#2a62c9', '#6f9af0', '#1c4594'] },
  { key: 'within', name: 'Dalam julat', faces: ['#1a9a68', '#5fcfa2', '#0f6b47'] },
  { key: 'above', name: 'Atas julat', faces: ['#e07b1a', '#f7b26c', '#a4550c'] },
];

function node(name, attributes = {}, ...children) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.append(...children);
  return element;
}
const label = (text, x, y, extra = {}) => node('text', { x, y, fill: ink, 'font-size': 12, 'font-weight': 700, ...extra }, String(text));
// A halo keeps text readable where a reference line passes behind it.
const halo = { stroke: '#f7f9ff', 'stroke-width': 4, 'stroke-linejoin': 'round', 'paint-order': 'stroke' };
const shorten = (text, width) => {
  const most = Math.max(6, Math.floor(width / 7.2));
  return text.length > most ? text.slice(0, most - 1) + '…' : text;
};
const canvas = (width, height, title) => node('svg', { viewBox: `0 0 ${width} ${height}`, width, height, role: 'img', 'aria-label': title });

function block(x, y, width, height, [front, top, side], { tip, grow, order = 0, end = true }) {
  const d = depth;
  const group = node('g', { class: 'bar3d grow-' + grow, tabindex: 0, 'data-tip': tip, 'aria-label': tip });
  group.style.setProperty('--i', Math.min(order, 14));
  group.append(node('polygon', { fill: top, points: `${x},${y} ${x + d},${y - d} ${x + width + d},${y - d} ${x + width},${y}` }));
  if (end) group.append(node('polygon', { fill: side, points: `${x + width},${y} ${x + width + d},${y - d} ${x + width + d},${y + height - d} ${x + width},${y + height}` }));
  group.append(node('rect', { x, y, width, height, fill: front }));
  return group;
}

function limit(svg, x1, y1, x2, y2) {
  svg.append(node('line', { x1, y1, x2, y2, stroke: soft, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }));
}

const scaleTop = (values, limits) => Math.max(limits.max * 1.18, Math.ceil(Math.max(...values) * 11.5) / 10);

export function averageChart(records, width, limits = defaultRange) {
  const farms = farmSummary(records).filter(farm => farm.average != null);
  const row = 50;
  const plot = width - 62;
  const height = farms.length * row + 34;
  const top = scaleTop(farms.map(farm => farm.average), limits);
  const at = value => value / top * plot;
  const svg = canvas(width, height, 'Purata GSI setiap ladang');
  const base = farms.length * row + 6;
  svg.append(node('rect', { x: at(limits.min), y: 4, width: at(limits.max) - at(limits.min), height: base - 4, fill: '#1a9a68', opacity: .11 }));
  svg.append(node('line', { x1: .5, y1: 4, x2: .5, y2: base, stroke: '#b9c5e0' }));
  const texts = [];
  farms.forEach((farm, index) => {
    const y = index * row + 24;
    texts.push(label(shorten(farm.farm, width - 10), 2, y - 11, halo));
    svg.append(block(0, y, Math.max(1, at(farm.average)), 18, average, { grow: 'x', order: index,
      tip: `${farm.farm}: purata GSI ${farm.average.toFixed(2)}%, ${farm.count} ekor` }));
    texts.push(label(farm.average.toFixed(2) + '%', at(farm.average) + depth + 6, y + 13, halo));
  });
  for (const value of [limits.min, limits.max]) {
    limit(svg, at(value), 4, at(value), base);
    svg.append(label(value.toFixed(2) + '%', at(value), base + 18, { fill: soft, 'text-anchor': 'middle', 'font-size': 11 }));
  }
  svg.append(label('0', 0, base + 18, { fill: soft, 'font-size': 11 }), ...texts);
  return svg;
}

export function rangeChart(records, width) {
  const farms = farmSummary(records);
  const row = 50;
  const plot = width - 40;
  const most = Math.max(...farms.map(farm => farm.below + farm.within + farm.above), 1);
  const svg = canvas(width, farms.length * row + 12, 'Bilangan ayam mengikut julat GSI setiap ladang');
  farms.forEach((farm, index) => {
    const y = index * row + 24;
    svg.append(label(shorten(farm.farm, width - 10), 2, y - 11));
    const parts = ranges.filter(range => farm[range.key]);
    let x = 0;
    parts.forEach((range, place) => {
      const count = farm[range.key];
      const last = place === parts.length - 1;
      const long = count / most * plot - (last ? 0 : 2);
      svg.append(block(x, y, Math.max(1, long), 18, range.faces, { grow: 'x', order: index, end: last,
        tip: `${farm.farm}: ${count} ekor ${range.name.toLowerCase()}` }));
      if (long > 20) svg.append(label(count, x + long / 2, y + 13, { fill: range.key === 'above' ? '#2b1503' : '#fff', 'text-anchor': 'middle' }));
      x += long + 2;
    });
    svg.append(label(farm.below + farm.within + farm.above, x + depth + 4, y + 13));
  });
  return svg;
}

function sortedBirds(records) {
  return records.map(record => ({ record, gsi: gsiOf(record) })).filter(bird => Number.isFinite(bird.gsi))
    .sort((a, b) => String(a.record.date).localeCompare(String(b.record.date)) || String(a.record.id).localeCompare(String(b.record.id), 'ms', { numeric: true }));
}

function birdChart(birds, width, top, limits) {
  const texts = [];
  const left = 44;
  const slot = Math.min(100, Math.max(40, (width - left - 14) / Math.max(birds.length, 1)));
  const wide = Math.max(width, Math.ceil(left + birds.length * slot + 14));
  const high = 190;
  const base = high + 24;
  const at = value => base - value / top * high;
  const svg = canvas(wide, base + 62, 'GSI setiap ayam');
  svg.append(node('rect', { x: left, y: at(limits.max), width: wide - left, height: at(limits.min) - at(limits.max), fill: '#1a9a68', opacity: .11 }));
  svg.append(node('line', { x1: left, y1: base + .5, x2: wide, y2: base + .5, stroke: '#b9c5e0' }));
  for (const value of [0, limits.min, limits.max]) svg.append(label(value ? value.toFixed(2) + '%' : '0', left - 6, at(value) + 4, { fill: soft, 'text-anchor': 'end', 'font-size': 11 }));
  birds.forEach(({ record, gsi }, index) => {
    const key = rangeKey(record, limits);
    const range = ranges.find(item => item.key === key);
    const bar = Math.min(24, slot - 14);
    const x = left + index * slot + (slot - bar - depth) / 2;
    svg.append(block(x, at(gsi), bar, Math.max(1, base - at(gsi)), range.faces, { grow: 'y', order: index,
      tip: `${record.id} · ${record.date}: GSI ${formatGsi(gsi, limits)}%, ${range.name.toLowerCase()}` }));
    texts.push(label(gsi.toFixed(2), x + bar / 2 + 3, at(gsi) - depth - 5, { 'text-anchor': 'middle', 'font-size': 11, ...halo }));
    const foot = label(shorten(String(record.id), 76), x + bar / 2 + 4, base + 14, { 'text-anchor': 'end', 'font-size': 11, 'font-weight': 600 });
    foot.setAttribute('transform', `rotate(-40 ${x + bar / 2 + 4} ${base + 14})`);
    svg.append(foot);
  });
  for (const value of [limits.min, limits.max]) limit(svg, left, at(value), wide, at(value));
  svg.append(...texts);
  return svg;
}

function legend() {
  const list = document.createElement('div');
  list.className = 'legend';
  for (const range of ranges) {
    const item = document.createElement('span');
    const swatch = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    swatch.setAttribute('viewBox', '0 0 12 12');
    swatch.setAttribute('width', 12);
    swatch.setAttribute('height', 12);
    swatch.append(node('rect', { width: 12, height: 12, rx: 3, fill: range.faces[0] }));
    item.append(swatch, range.name);
    list.append(item);
  }
  return list;
}

function figure(title, note, svgs, withLegend) {
  const box = document.createElement('figure');
  box.className = 'chart';
  const head = document.createElement('figcaption');
  const strong = document.createElement('b');
  strong.textContent = title;
  const small = document.createElement('small');
  small.textContent = note;
  head.append(strong, small);
  const scroll = document.createElement('div');
  scroll.className = 'chart-scroll';
  scroll.append(...[svgs].flat());
  box.append(head, ...withLegend ? [legend()] : [], scroll);
  return box;
}

// One farm: every bird. Several farms: compare them.
// On paper nothing scrolls, so a large flock continues on further rows.
export function drawCharts(target, records, width, { columns = 1, paper = false, limits = defaultRange } = {}) {
  const band = `${limits.min.toFixed(2)}%–${limits.max.toFixed(2)}%`;
  const farms = farmSummary(records);
  const usable = farms.some(farm => farm.average != null);
  if (!usable) {
    target.replaceChildren();
    return;
  }
  if (farms.length === 1) {
    const farm = farms[0];
    const birds = sortedBirds(records);
    const top = scaleTop(birds.map(bird => bird.gsi), limits);
    const size = paper ? 14 : birds.length;
    const rows = Array.from({ length: Math.ceil(birds.length / size) }, (_, index) => birds.slice(index * size, (index + 1) * size));
    const wider = !paper && 58 + birds.length * 40 > width - 32;
    target.replaceChildren(figure('GSI setiap ayam — ' + farm.farm,
      `Purata ${farm.average.toFixed(2)}% daripada ${farm.count} ekor. Jalur hijau ialah julat rujukan ${band}.${wider ? ' Leret graf ke sisi untuk melihat semua.' : ''}`,
      rows.map(row => birdChart(row, width - 32, top, limits)), true));
    target.classList.add('single');
    return;
  }
  const each = columns > 1 ? Math.floor((width - 24) / 2) : width;
  target.classList.remove('single');
  target.replaceChildren(
    figure('Purata GSI setiap ladang', `Jalur hijau ialah julat rujukan ${band}.`, averageChart(records, each - 32, limits), false),
    figure('Bilangan ayam ikut julat', 'Nombor di hujung ialah jumlah ayam.', rangeChart(records, each - 32), true));
}
