<template>
  <div>
    <div class="flex items-center gap-2 mb-1">
      <span class="text-xs font-bold">Дэмжигчийн өсөлт</span>
      <DemoBadge metric="growth" small />
    </div>
    <BlockState :loading="loading" :error="error && !rows.length" :empty="!points.length"
                empty-text="Өсөлтийн өгөгдөл алга" @retry="reload">
      <Chart :options="chartOptions" />
    </BlockState>
  </div>
</template>

<script setup>
import { computed, toRef } from 'vue';
import { Chart } from 'highcharts-vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import { useFetchRows } from '~/components/Election/panels/useFetchRows';
import axios from '~/plugins/core/axios';

const props = defineProps({
  refreshTick: Number,
});

const { rows, loading, error, reload } = useFetchRows(
  () => () => axios.get('/api/usult').then((response) => response.data),
  [],
  toRef(props, 'refreshTick'),
);

const points = computed(() => rows.value
  .map((item) => [new Date(item.ognoo).getTime(), Number(item.too)])
  .filter(([time, value]) => Number.isFinite(time) && Number.isFinite(value))
  .sort((a, b) => a[0] - b[0]));

const chartOptions = computed(() => ({
  chart: { type: 'area', height: 260 },
  title: { text: '' },
  credits: { enabled: false },
  legend: { enabled: false },
  xAxis: { type: 'datetime', labels: { format: '{value:%m/%d}' } },
  yAxis: { min: 0, title: { text: 'Дэмжигч' } },
  tooltip: { xDateFormat: '%Y-%m-%d' },
  series: [{ type: 'area', name: 'Дэмжигч', color: '#13a8a8', fillOpacity: 0.25, data: points.value }],
}));
</script>
