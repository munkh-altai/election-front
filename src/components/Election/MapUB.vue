<!-- Улаанбаатарын тойргуудын жижиг зураг (улсын түвшинд хажуу талд). -->
<template>
  <div ref="el" class="map-ub" />
</template>

<script setup>
import { ref } from 'vue';
import { useChoropleth } from '~/composables/useChoropleth';
import { loadJson } from '~/components/Election/mapUtils';

const emit = defineEmits(['objectSelected']);
const el = ref(null);

const { show } = useChoropleth(el, {
  async onReady() {
    const data = await loadJson('Ulaanbaatar.json');
    show({
      level: 'zone',
      features: data.features,
      name: (f) => `${f.properties.section}-р бүс`,
      subtitle: (f) => f.properties.name,
      label: (f) => `${f.properties.section}-р бүс`,
      hint: 'Дарж хороодыг үзнэ',
      onSelect: (f) => emit('objectSelected', 'section-ub', f.properties),
    });
  },
});
</script>

<style scoped>
.map-ub { width: 100%; height: 100%; min-height: 200px; position: relative; z-index: 0; }
</style>
