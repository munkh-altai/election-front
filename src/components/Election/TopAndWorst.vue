<template>
  <div>
    <div class="flex items-center gap-2 mb-1">
      <span class="text-xs font-bold">{{ PARTIES[0].label }}-ын дэмжлэгийн хувиар</span>
      <DemoBadge metric="party_support" small />
    </div>
    <BlockState :loading="loading" :error="error && !rows.length" :empty="!ranked.length"
                :empty-text="selectedDate ? 'Энэ нэгжид өгөгдөл алга' : 'Огноо сонгоогүй байна'" @retry="reload">
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div v-for="list in lists" :key="list.title" class="min-w-0">
          <h2 class="text-sm font-semibold text-center m-0">{{ list.title }}</h2>
          <Chart :options="list.options" />
        </div>
      </div>
    </BlockState>
  </div>
</template>

<script setup>
import { computed, toRef } from 'vue';
import { Chart } from 'highcharts-vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import { PARTIES, num, percent } from '~/components/Election/panels/partyData';
import { useFetchRows } from '~/components/Election/panels/useFetchRows';
import axios from '~/plugins/core/axios';

const props = defineProps({
  selectionType: String,
  selectedDate: String,
  selectionFeature: Object,
  selectionFeatures: Array,
  refreshTick: Number,
});

function getRequest() {
  const { selectedDate: date, selectionType: type, selectionFeature: feature } = props;
  if (!date) return null;
  let url = null;
  if (type === 'country') url = `/api/top-worst/${date}`;
  else if (type === 'capital') url = `/api/top-worst-capital/${date}`;
  else if ((type === 'section' || type === 'section-ub') && feature?.section) {
    url = `/api/top-worst-zone/${feature.section}/${date}`;
  } else if (type === 'province' && feature?.id) url = `/api/top-worst-aimag/${feature.id}/${date}`;
  return url ? () => axios.get(url).then((response) => response.data) : null;
}

const { rows, loading, error, reload } = useFetchRows(getRequest, [
  () => props.selectionType,
  () => props.selectedDate,
  () => props.selectionFeature?.id,
  () => props.selectionFeature?.section,
], toRef(props, 'refreshTick'));

const unitName = (row) => row.bag_horoolol || [row.aimag, row.soum].filter(Boolean).join(', ');

const ranked = computed(() => rows.value
  .filter((row) => num(row.cnt_pupil) > 0)
  .map((row) => ({ name: unitName(row), value: Number(percent(row.cnt_base_red, num(row.cnt_pupil)).toFixed(1)) }))
  .sort((a, b) => b.value - a.value));

function options(data, opacity) {
  return {
    chart: { type: 'bar', height: data.length * 24 + 50, animation: false },
    title: { text: '' },
    credits: { enabled: false },
    legend: { enabled: false },
    xAxis: { categories: data.map((d) => d.name), labels: { step: 1, style: { fontSize: '11px' } } },
    yAxis: { min: 0, maxPadding: 0.15, title: { text: '' }, labels: { format: '{value}%' } },
    tooltip: { valueSuffix: '%' },
    series: [{
      type: 'bar',
      name: `${PARTIES[0].label}-ын дэмжлэг`,
      data: data.map((d) => d.value),
      color: PARTIES[0].color,
      opacity,
      dataLabels: { enabled: true, format: '{y}%', crop: false, overflow: 'allow', style: { textOutline: 'none' } },
    }],
  };
}

const lists = computed(() => {
  const top = ranked.value.slice(0, 10);
  const bottom = ranked.value.slice(-10).reverse();
  return [
    { title: `Шилдэг ${top.length}`, options: options(top, 1) },
    { title: `Хамгийн сул ${bottom.length}`, options: options(bottom, 0.5) },
  ];
});
</script>
