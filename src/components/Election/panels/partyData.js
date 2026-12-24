// Самбарын блокуудын хуваалцсан туслахууд: намын нийлбэр, хувь.
import { PARTIES } from '~/composables/useMapMode';

export { PARTIES };

export const num = (v) => Number(v) || 0;

export const percent = (value, total) => (total > 0 ? (num(value) / total) * 100 : 0);

/** Мөрүүдийн cnt_<prefix>_<нам> баганыг нам тус бүрээр нийлбэрлэнэ. */
export function sumParties(rows, prefix = 'base') {
  const list = Array.isArray(rows) ? rows : [];
  return PARTIES.map((p) => ({
    ...p,
    value: list.reduce((sum, row) => sum + num(row[`cnt_${prefix}_${p.key}`]), 0),
  }));
}
