<!-- Газрын зургийн тайлбар. Утсан дээр хураагдсан байдалтай эхэлнэ. -->
<template>
  <div v-if="legend" class="map-legend">
    <button type="button" class="map-legend__head" :aria-expanded="open" @click="open = !open">
      <span class="map-legend__title">{{ open ? legend.title : 'Тайлбар' }}</span>
      <span aria-hidden="true">{{ open ? '▾' : '▴' }}</span>
    </button>
    <div v-if="open" class="map-legend__body">
      <table v-if="legend.groups" class="map-legend__matrix">
        <thead>
          <tr>
            <th />
            <th v-for="c in legend.groups.columns" :key="c">{{ c }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in legend.groups.rows" :key="row.label">
            <th>{{ row.label }}</th>
            <td v-for="(color, i) in row.colors" :key="i"><i class="map-legend__swatch" :style="{ background: color }" /></td>
          </tr>
        </tbody>
      </table>
      <div v-for="item in legend.items" v-else :key="item.label" class="map-legend__item">
        <i class="map-legend__swatch" :style="{ background: item.color }" />
        <span>{{ item.label }}</span>
      </div>
      <div class="map-legend__item">
        <i class="map-legend__swatch map-legend__swatch--empty" />
        <span>Өгөгдөлгүй</span>
      </div>
      <div class="map-legend__foot">
        <span v-if="legend.groups">Зөрүү: пунктээр</span>
        <DemoBadge v-if="legend.demo" metric="party_support" small />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';

const props = defineProps({
  legend: { type: Object, default: null },
  mobile: { type: Boolean, default: false },
});
const open = ref(!props.mobile);
watch(() => props.mobile, (mobile) => { open.value = !mobile; });
</script>

<style scoped>
.map-legend { background: #fff; border-radius: 6px; box-shadow: 0 1px 6px rgba(0, 0, 0, .2); font-size: 11px; color: #262626; max-width: 230px; }
.map-legend__head { display: flex; width: 100%; justify-content: space-between; align-items: center; gap: 8px; padding: 5px 8px; background: none; border: 0; cursor: pointer; }
.map-legend__title { font-weight: 600; text-align: left; }
.map-legend__body { padding: 0 8px 6px; }
.map-legend__item { display: flex; align-items: center; gap: 6px; line-height: 17px; }
.map-legend__swatch { display: inline-block; width: 16px; height: 11px; border-radius: 2px; border: 1px solid rgba(0, 0, 0, .18); vertical-align: middle; flex: none; }
.map-legend__swatch--empty { background: #f0f0f0; border-style: dashed; }
.map-legend__matrix { border-collapse: collapse; margin-bottom: 3px; }
.map-legend__matrix th { font-weight: 400; text-align: left; padding: 0 4px 0 0; white-space: nowrap; font-size: 10px; }
.map-legend__matrix thead th { text-align: center; padding: 0 2px; color: #595959; }
.map-legend__matrix td { text-align: center; padding: 1px 2px; line-height: 13px; }
.map-legend__foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; color: #8c8c8c; margin-top: 3px; }
</style>
