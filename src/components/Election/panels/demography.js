// Хүн ам зүй (voters-оос нэгтгэсэн БОДИТ тоо): хуудасны сонголт → /api/demography/:level/:code.
import { num } from './partyData';

export const AGE_GROUPS = [
  { key: 'age_18_25', bagKey: 'age_1', range: '18–25', generation: 'Gen Z' },
  { key: 'age_26_40', bagKey: 'age_2', range: '26–40', generation: 'Millennial' },
  { key: 'age_41_55', bagKey: 'age_3', range: '41–55', generation: 'Gen X' },
  { key: 'age_56_plus', bagKey: 'age_4', range: '56+', generation: 'Boomer' },
];

export const GENDERS = [
  { key: 'cnt_male', label: 'Эрэгтэй', color: '#2f7ed8' },
  { key: 'cnt_female', label: 'Эмэгтэй', color: '#d4568f' },
];

export const hasBags = (level) => level === 'soum' || level === 'khoroo';

/** Сонголтод харгалзах {level, code}; тодорхойгүй бол null. */
export function demographyTarget(type, feature) {
  if (type === 'country') return { level: 'country', code: 0 };
  if (type === 'capital') return { level: 'capital', code: 0 };
  let level = null;
  let code = null;
  if (type === 'section') [level, code] = ['zone', feature?.section];
  else if (type === 'section-ub') {
    [level, code] = feature?.khorooId ? ['khoroo', feature.khorooId] : ['zone', feature?.section];
  } else if (type === 'province') {
    [level, code] = feature?.soumId ? ['soum', feature.soumId] : ['aimag', feature?.id];
  } else if (type === 'soum') [level, code] = ['soum', feature?.id ?? feature?.soumId];
  else if (type === 'khoroo') [level, code] = ['khoroo', feature?.id ?? feature?.khorooId];
  return num(code) > 0 ? { level, code: num(code) } : null;
}
