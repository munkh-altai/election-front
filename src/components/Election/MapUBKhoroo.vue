<!-- Улаанбаатарын нэг тойргийн хороод. -->
<template>
  <div class="election-map">
    <div ref="el" class="election-map__canvas" />

    <div class="election-map__top">
      <MapModeToggle />
      <button v-if="crumb" type="button" class="election-map__back" @click="emit('objectSelected', 'country', null)">← {{ crumb }}</button>
    </div>

    <MapLegend class="election-map__legend" :legend="legend" :mobile="isMobile" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import MapModeToggle from '~/components/Election/MapModeToggle.vue';
import MapLegend from '~/components/Election/MapLegend.vue';
import { useChoropleth } from '~/composables/useChoropleth';
import { loadJson, sectionOfDistrict, UB_DISTRICTS } from '~/components/Election/mapUtils';

const props = defineProps({
  selectionType: String,
  selectionFeature: Object,
});
const emit = defineEmits(['objectSelected']);

const el = ref(null);
const crumb = ref('');
let ready = false;
let currentKey = null;
let sequence = 0;

const { legend, isMobile, show } = useChoropleth(el, {
  onReady() {
    ready = true;
    sync();
  },
});

async function sync() {
  const feature = props.selectionFeature;
  if (!feature || !['section-ub', 'khoroo'].includes(props.selectionType)) return;
  const ticket = ++sequence;
  const khorooId = String((props.selectionType === 'khoroo' ? feature.id ?? feature.khorooId : feature.khorooId) ?? '');

  try {
    const [khoroos, sections] = await Promise.all([loadJson('khoroo.geojson'), loadJson('Ulaanbaatar.json')]);
    if (ticket !== sequence) return;

    let section = feature.section != null ? String(feature.section) : null;
    if (!section && khorooId) {
      const district = khoroos.features.find((f) => String(f.properties.id) === khorooId)?.properties.name_desc;
      section = sectionOfDistrict(district);
    }
    const districts = UB_DISTRICTS[section];
    if (!districts) return;

    const key = `${section}|${khorooId}`;
    if (key === currentKey) return;
    currentKey = key;
    crumb.value = `${section}-р бүс`;

    const features = khoroos.features.filter((f) => districts.includes(f.properties.name_desc));
    show({
      level: 'khoroo',
      features,
      name: (f) => `${f.properties.name_desc}, ${f.properties.name}`,
      subtitle: () => `${section}-р бүс`,
      selectedId: khorooId,
    });

    const properties = sections.features.find((f) => f.properties.section === section)?.properties;
    emit('objectSelected', 'section-ub', { ...properties, section, ...(khorooId ? { khorooId } : {}) }, features);
  } catch (error) {
    console.error('Хорооны зураг ачаалж чадсангүй', error);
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
</style>
