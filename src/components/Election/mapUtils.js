// Газрын зургийн цэвэр туслах функцууд (Leaflet/Vue-ээс хамааралгүй).
import * as d3 from 'd3';

export const MAP_DIR = '/election/map';

// Төлөвлөсөн түвшин → t_rep_color.rep_id, нэгжийг мөртэй тулгах багана, GeoJSON property.
export const LEVELS = {
  zone: { rep: 0, column: 'zone_id', prop: 'section' },
  aimag: { rep: 1, column: 'aimag_id', prop: 'id' },
  khoroo: { rep: 1, column: 'aimag_id', prop: 'id' }, // УБ-ын бүсийн мөрөнд aimag_id = хорооны код
  soum: { rep: 2, column: 'soum_id', prop: 'id' },
};

// Улаанбаатарын тойрог (8–13) → khoroo.geojson-ий дүүрэг (name_desc).
export const UB_DISTRICTS = {
  8: ['Баянзүрх'],
  9: ['Баянгол'],
  10: ['Сүхбаатар', 'Чингэлтэй'],
  11: ['Сонгинохайрхан'],
  12: ['Хан-Уул'],
  13: ['Багануур', 'Багахангай', 'Налайх'],
};

export const isUbSection = (section) => Object.hasOwn(UB_DISTRICTS, Number(section));
export const sectionOfDistrict = (name) => Object.keys(UB_DISTRICTS).find((s) => UB_DISTRICTS[s].includes(name)) ?? null;

const cache = new Map();
export function loadJson(path) {
  if (!cache.has(path)) {
    cache.set(path, d3.json(`${MAP_DIR}/${path}`).catch((e) => {
      cache.delete(path);
      throw e;
    }));
  }
  return cache.get(path);
}

// Бүх аймгийн жагсаалт: {id, name, name_MN, section}. 1.json…7.json = нэгээс долдугаар тойрог.
export async function loadAimagIndex() {
  const files = await Promise.all([1, 2, 3, 4, 5, 6, 7].map((s) => loadJson(`${s}.json`)));
  return files.flatMap((geo, i) => geo.features.map((f) => ({ ...f.properties, section: String(i + 1) })));
}

export const formatNumber = (v) => Math.round(Number(v) || 0).toLocaleString('en-US');

export const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
