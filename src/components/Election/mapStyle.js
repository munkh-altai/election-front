// Choropleth-ийн өнгө, шатлал, хэв маяг (цэвэр функцууд).
import * as d3 from 'd3';
import { PARTIES } from '~/composables/useMapMode';
import { formatNumber } from '~/components/Election/mapUtils';

export const NO_DATA_COLOR = '#f0f0f0';

const BASE = { color: '#4b5563', weight: 1, opacity: 0.75, fill: true, fillOpacity: 0.85, dashArray: null };
export const noDataStyle = { ...BASE, fillColor: NO_DATA_COLOR, dashArray: '3 3' };
export const selectedStyle = { color: '#111827', weight: 3.5, opacity: 1, dashArray: null };
export const backgroundStyle = { color: '#9ca3af', weight: 1, fill: true, fillColor: '#ffffff', fillOpacity: 0.35 };

const tint = (color, t) => d3.interpolateRgb('#ffffff', color)(t);

// Тэргүүлэгч нам, 1 ба 2-р байрын зөрүү (пунктээр). Өгөгдөлгүй бол null.
export function partyResult(row) {
  const total = Number(row?.cnt_pupil) || 0;
  if (!total) return null;
  const parties = PARTIES.map((p) => {
    const count = Number(row[`cnt_base_${p.key}`]) || 0;
    return { ...p, count, share: (count / total) * 100 };
  });
  const [first, second] = [...parties].sort((a, b) => b.count - a.count);
  if (!first.count) return null;
  return { parties, leader: first, margin: first.share - second.share };
}

const MARGIN_CLASSES = [
  { max: 5, t: 0.3, label: '< 5' },
  { max: 10, t: 0.5, label: '5 – 10' },
  { max: 20, t: 0.72, label: '10 – 20' },
  { max: Infinity, t: 0.95, label: '> 20' },
];
const marginClass = (margin) => MARGIN_CLASSES.find((c) => margin < c.max) ?? MARGIN_CLASSES.at(-1);

const PARTY_TITLES = {
  red: 'МАН-ын дэмжлэг, %',
  blue: 'АН-ын дэмжлэг, %',
  busad: 'Бусад намын дэмжлэг, %',
  saaral: 'Шийдээгүй сонгогч, %',
};

// Quantile шатлал: хамгийн ихдээ 5 анги; бүгд тэнцүү бол 1 анги, хоосон бол анги байхгүй.
function quantileScale(values, colorAt, format, round) {
  if (!values.length) return { color: () => null, items: [] };
  const [min, max] = d3.extent(values);
  const k = Math.min(5, new Set(values).size);
  const breaks = k < 2
    ? []
    : [...new Set(d3.scaleQuantile(values, d3.range(k)).quantiles().map(round))].filter((v) => v > min && v <= max);
  const n = breaks.length + 1;
  const colors = d3.range(n).map((i) => colorAt(n === 1 ? 0.6 : i / (n - 1)));
  const items = colors.map((color, i) => {
    let label;
    if (n === 1) label = min === max ? format(min) : `${format(min)} – ${format(max)}`;
    else if (i === 0) label = `< ${format(breaks[0])}`;
    else if (i === n - 1) label = `≥ ${format(breaks[i - 1])}`;
    else label = `${format(breaks[i - 1])} – ${format(breaks[i])}`;
    return { color, label };
  });
  return { color: (v) => colors[d3.bisectRight(breaks, v)], items };
}

/**
 * rows — шатлал тооцох мөрүүд (одоо харагдаж буй нэгжүүд).
 * Буцаах: { style(row), legend: { title, items, groups, demo } }
 */
export function buildScale(mode, partyKey, rows) {
  const fill = (fillColor) => (fillColor ? { ...BASE, fillColor } : noDataStyle);

  if (mode === 'voters') {
    const ramp = d3.interpolateRgb('#e6eef5', '#1f4260');
    const scale = quantileScale(
      rows.map((r) => Number(r.cnt_pupil) || 0).filter((v) => v > 0),
      ramp, formatNumber, Math.ceil,
    );
    return {
      style: (row) => fill(Number(row?.cnt_pupil) > 0 ? scale.color(Number(row.cnt_pupil)) : null),
      legend: { title: 'Сонгогчийн тоо', items: scale.items, groups: null, demo: false },
    };
  }

  if (mode === 'party') {
    const party = PARTIES.find((p) => p.key === partyKey) ?? PARTIES[0];
    const share = (row) => partyResult(row)?.parties.find((p) => p.key === party.key).share;
    const round1 = (v) => Math.round(v * 10) / 10;
    const scale = quantileScale(
      rows.map(share).filter((v) => v !== undefined).map(round1),
      (t) => tint(party.color, 0.15 + t * 0.85), (v) => v.toFixed(1), round1,
    );
    return {
      style: (row) => {
        const v = share(row);
        return fill(v === undefined ? null : scale.color(round1(v)));
      },
      legend: { title: PARTY_TITLES[party.key], items: scale.items, groups: null, demo: true },
    };
  }

  return {
    style: (row) => {
      const result = partyResult(row);
      return fill(result ? tint(result.leader.color, marginClass(result.margin).t) : null);
    },
    legend: {
      title: 'Тэргүүлж буй нам · зөрүү',
      items: [],
      groups: {
        columns: MARGIN_CLASSES.map((c) => c.label),
        rows: PARTIES.map((p) => ({ label: p.label, colors: MARGIN_CLASSES.map((c) => tint(p.color, c.t)) })),
      },
      demo: true,
    },
  };
}
