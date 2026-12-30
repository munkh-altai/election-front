// /api/search-ийн илэрцийг навигацийн стек болгоно: Улс › Бүс › Аймаг.
// feature-үүдийг газрын зурагтай ижил эх сурвалжаас авна — тэгвэл зураг дахин мэдээлэхэд
// нэг нэгж гэж танигдаж, өгөгдлийг давхар татахгүй.
import { isUbSection, loadAimagIndex, loadJson } from '~/components/Election/mapUtils';
import { DASH_ROOT } from '~/components/Election/scope';

async function zoneEntry(zoneId, extra = {}) {
  const section = String(zoneId);
  const ub = isUbSection(section);
  let properties = {};
  try {
    const geo = await loadJson(ub ? 'Ulaanbaatar.json' : 'Election2024.json');
    properties = geo.features.find((f) => f.properties.section === section)?.properties ?? {};
  } catch (e) {
    console.error('Тойргийн мэдээлэл ачаалж чадсангүй', e);
  }
  return { sType: ub ? 'section-ub' : 'section', feature: { ...properties, section, ...extra }, features: [] };
}

export async function searchPath(hit) {
  const path = [{ sType: DASH_ROOT, feature: null, features: [] }];
  if (hit.level === 'zone') return [...path, await zoneEntry(hit.code)];
  if (hit.level === 'khoroo') return [...path, await zoneEntry(hit.zone_id, { khorooId: String(hit.code) })];

  const id = String(hit.level === 'soum' ? hit.aimag_id : hit.code);
  let aimag = null;
  try {
    aimag = (await loadAimagIndex()).find((a) => String(a.id) === id);
  } catch (e) {
    console.error('Аймгийн жагсаалт ачаалж чадсангүй', e);
  }
  const zoneId = aimag?.section ?? hit.zone_id;
  if (zoneId) path.push(await zoneEntry(zoneId));
  const feature = { ...(aimag ?? { id, name_MN: hit.level === 'soum' ? hit.parent_name : hit.name }) };
  if (hit.level === 'soum') feature.soumId = String(hit.code);
  path.push({ sType: 'province', feature, features: [] });
  return path;
}
