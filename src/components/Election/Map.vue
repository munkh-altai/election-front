<!-- Улс → тойрог → аймаг → сум. Харагдах байдал бүхэлдээ selectionType / selectionFeature-ээс гарна. -->
<template>
  <div class="election-map">
    <div ref="el" class="election-map__canvas" />

    <div class="election-map__top">
      <MapModeToggle />
      <button v-if="crumb" type="button" class="election-map__back" @click="goBack">← {{ crumb }}</button>
    </div>

    <MapLegend class="election-map__legend" :legend="legend" :mobile="isMobile" />

    <label v-if="selectionType === 'country'" class="election-map__switch">
      <a-switch v-model:checked="onlyOronNutag" size="small" @change="emitOnlyOronNutag" />
      <span>Зөвхөн орон нутаг</span>
    </label>
  </div>
</template>

<script>
import { ref } from 'vue';

// Зураг дахин mount хийгдэхэд switch-ийн төлөв эцэг хуудастай зөрөхгүй.
const onlyOronNutag = ref(false);
</script>

<script setup>
import { watch } from 'vue';
import L from 'leaflet';
import MapModeToggle from '~/components/Election/MapModeToggle.vue';
import MapLegend from '~/components/Election/MapLegend.vue';
import { useChoropleth } from '~/composables/useChoropleth';
import { backgroundStyle } from '~/components/Election/mapStyle';
import { isUbSection, loadAimagIndex, loadJson } from '~/components/Election/mapUtils';
import { electionData } from '~/store/useSiteSettings';

const props = defineProps({
  selectionType: String,
  selectionFeature: Object,
});
const emit = defineEmits(['objectSelected', 'onlyOronNutagChanged']);

const el = ref(null);
const crumb = ref('');
let ready = false;
let currentKey = null;
let sequence = 0;
let back = null;

const { legend, isMobile, show } = useChoropleth(el, {
  onReady(map) {
    ready = true;
    // Дэвсгэр: үргэлж нэгжүүдийн доор, дарах үйлдэлгүй
    loadJson('mongol.geojson').then((data) => {
      if (el.value) L.geoJSON(data, { style: backgroundStyle, interactive: false }).addTo(map).bringToBack();
    });
    // Анх ачаалахад өгөгдлийг эцэг хуудас татдаг; өөр түвшнээс буцаж ирсэн бол л мэдэгдэнэ.
    const stale = (electionData.value ?? []).some((r) => Number(r.rep_id) !== 0);
    sync(props.selectionType !== 'country' || stale);
  },
});

function emitOnlyOronNutag() {
  emit('onlyOronNutagChanged', onlyOronNutag.value);
}

function goBack() {
  back?.();
}

// selectionFeature-ийн аль ч танигчаас (id, name, name_MN, soum id) аймгийг олно.
async function findAimag(type, feature) {
  const index = await loadAimagIndex();
  if (type === 'soum') {
    const id = feature.aimag_id ?? Math.floor(Number(feature.id) / 100);
    return index.find((a) => Number(a.id) === Number(id));
  }
  return index.find((a) => (feature.id != null && String(a.id) === String(feature.id))
    || (feature.name && a.name === feature.name)
    || (feature.name_MN && a.name_MN === feature.name_MN));
}

// props/товшилтоос ирсэн сонголтыг нэг хэлбэрт оруулна.
async function resolve(type, feature) {
  if (type === 'country') return { type, key: 'country' };
  if (!feature) return null;
  if (type === 'section') {
    const section = String(feature.section);
    return { type, section, key: `section|${section}` };
  }
  if (type !== 'province' && type !== 'soum') return null;
  const aimag = await findAimag(type, feature);
  if (!aimag) return null;
  const soumId = type === 'soum' ? feature.id : feature.soumId;
  return { type, aimag, soumId: soumId ?? null, key: `${type}|${aimag.id}|${soumId ?? ''}` };
}

async function sync(notify = true) {
  const type = props.selectionType;
  const feature = props.selectionFeature;
  const ticket = ++sequence;
  try {
    const target = await resolve(type, feature);
    if (ticket !== sequence || !target || target.key === currentKey) return;
    await render(target, ticket, notify);
  } catch (error) {
    console.error('Газрын зураг ачаалж чадсангүй', error);
  }
}

async function open(type, feature) {
  const ticket = ++sequence;
  try {
    const target = await resolve(type, feature);
    if (ticket === sequence && target) await render(target, ticket, true);
  } catch (error) {
    console.error('Газрын зураг ачаалж чадсангүй', error);
  }
}

async function render(target, ticket, notify) {
  if (target.type === 'country') {
    const data = await loadJson('Election2024.json');
    if (ticket !== sequence) return;
    currentKey = target.key;
    crumb.value = '';
    back = null;
    show({
      level: 'zone',
      features: data.features,
      name: (f) => `${f.properties.section}-р бүс`,
      subtitle: (f) => f.properties.units,
      label: (f) => `${f.properties.section}-р бүс`,
      hint: 'Дарж аймгуудыг үзнэ',
      onSelect: (f) => open('section', f.properties),
    });
    if (notify) emit('objectSelected', 'country', null);
    return;
  }

  if (target.type === 'section') {
    // УБ-ын тойргууд (8–13) хорооны зураг дээр харагдана
    if (isUbSection(target.section)) {
      emit('objectSelected', 'section-ub', { ...props.selectionFeature, section: target.section });
      return;
    }
    const [data, sections] = await Promise.all([loadJson(`${target.section}.json`), loadJson('Election2024.json')]);
    if (ticket !== sequence) return;
    const properties = sections.features.find((f) => f.properties.section === target.section)?.properties
      ?? { section: target.section };
    currentKey = target.key;
    crumb.value = `${target.section}-р бүс`;
    back = () => open('country', null);
    show({
      level: 'aimag',
      features: data.features,
      name: (f) => `${f.properties.name_MN} аймаг`,
      label: (f) => `${f.properties.name_MN} аймаг`,
      hint: 'Дарж сумдыг үзнэ',
      onSelect: (f) => open('province', f.properties),
    });
    if (notify) emit('objectSelected', 'section', { ...properties }, data.features);
    return;
  }

  const { aimag, soumId } = target;
  const data = await loadJson(`soums/${aimag.name}.json`);
  if (ticket !== sequence) return;
  currentKey = target.key;
  crumb.value = `${aimag.name_MN} аймаг`;
  back = () => open('section', { section: aimag.section });
  show({
    level: 'soum',
    features: data.features,
    name: (f) => `${f.properties.NAME} сум`,
    subtitle: () => `${aimag.name_MN} аймаг`,
    selectedId: soumId,
  });
  if (notify && target.type === 'province') {
    const extra = soumId ? { soumId } : {};
    emit('objectSelected', 'province', { ...aimag, ...extra }, data.features);
  }
}

watch(() => [props.selectionType, props.selectionFeature], () => {
  if (ready) sync();
});

</script>

<style scoped>
.election-map { position: relative; width: 100%; height: 100%; min-height: 260px; z-index: 0; }
.election-map__canvas { position: absolute; inset: 0; z-index: 0; }
.election-map__top { position: absolute; top: 8px; left: 8px; z-index: 10; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.election-map__back { background: #fff; border: 0; border-radius: 4px; box-shadow: 0 1px 4px rgba(0, 0, 0, .18); padding: 3px 10px; font-size: 12px; font-weight: 600; cursor: pointer; }
.election-map__legend { position: absolute; left: 8px; bottom: 8px; z-index: 10; }
.election-map__switch { position: absolute; right: 8px; bottom: 8px; z-index: 9; display: flex; align-items: center; gap: 6px; background: #fff; border-radius: 4px; box-shadow: 0 1px 4px rgba(0, 0, 0, .18); padding: 3px 8px; font-size: 11px; cursor: pointer; }
</style>
