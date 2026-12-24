<!-- Газрын зургийн горим сонгогч (хуваалцсан mapMode / mapParty). -->
<template>
  <div class="map-mode">
    <a-radio-group v-model:value="mapMode" button-style="solid" size="small">
      <a-radio-button value="leading" title="Тэргүүлж буй нам">Тэргүүлэгч</a-radio-button>
      <a-radio-button value="party" title="Нэг намын дэмжлэг">Нэг нам</a-radio-button>
      <a-radio-button value="voters" title="Сонгогчийн тоо">Сонгогч</a-radio-button>
    </a-radio-group>
    <a-select
      v-if="mapMode === 'party'"
      v-model:value="mapParty"
      size="small"
      class="map-mode__party"
      aria-label="Нам сонгох"
      :options="options"
    />
  </div>
</template>

<script setup>
import { mapMode, mapParty, PARTIES } from '~/composables/useMapMode';

const options = PARTIES.map((p) => ({ value: p.key, label: p.label }));
</script>

<style scoped>
.map-mode { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.map-mode :deep(.ant-radio-group) { display: flex; box-shadow: 0 1px 4px rgba(0, 0, 0, .18); border-radius: 4px; }
.map-mode__party { width: 130px; box-shadow: 0 1px 4px rgba(0, 0, 0, .18); border-radius: 4px; }
</style>
