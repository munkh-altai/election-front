<template>
  <div class="w-full px-2 overflow-y-auto">
    <a-tabs v-for="(group, i) in tabGroups" :key="group.join()" :active-key="activeTab(group, i)" size="small"
            destroy-inactive-tab-pane @change="(key) => { activeKeys[i] = key; }">
      <a-tab-pane v-for="key in group" :key="key" :tab="TAB_LABELS[key]">
        <!-- Хүн ам зүй нь намын мөрүүдээс хамаарахгүй (өөрийн төлөвтэй, бодит өгөгдөл). -->
        <DemographyPanel v-if="key === 'demography'" :selection-type="selectionType"
                         :selection-feature="selectionFeature" :selection-features="selectionFeatures"
                         :refresh-tick="refreshTick" />
        <template v-else>
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold">{{ levelTitle }}</span>
            <DemoBadge metric="party_support" small />
            <a-button v-if="rows.length && electionStatus.error" size="small" type="link" danger @click="retry">
              Шинэчилж чадсангүй · Дахин
            </a-button>
          </div>
          <BlockState :loading="!rows.length && (electionStatus.loading || !electionStatus.requested)"
                      :error="!rows.length && electionStatus.error" :empty="!rows.length" @retry="retry">
            <div v-if="key === 'social' || key === 'all'" class="flex items-center gap-2 text-xs">
              <span>Сошиал өнгө</span>
              <DemoBadge metric="social_color" small />
              <template v-if="key === 'all'">
                <span>МАН гишүүд</span>
                <DemoBadge metric="party_members" small />
              </template>
            </div>
            <a-table v-if="key === 'table'" :columns="columns" :data-source="tableData" :pagination="false"
                     size="small" :scroll="{ x: 'max-content' }" />
            <Chart v-else :options="chartOptions[key]" />
          </BlockState>
        </template>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup>
import { computed, reactive } from 'vue';
import { Chart } from 'highcharts-vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import DemographyPanel from '~/components/Election/panels/DemographyPanel.vue';
import { PARTIES, num } from '~/components/Election/panels/partyData';
import Api, { electionStatus } from '~/api';
import { electionData } from '~/store/useSiteSettings';
import { getNumber, getFloat } from '~/utils/number';

const props = defineProps({
  onlyOronNutag: Boolean,
  selectionType: String,
  selectionFeatures: Array,
  selectionFeature: Object,
  // Мөрүүд store-оос реактив ирдэг: автомат шинэчлэлд хуудас өөрөө дахин татна.
  refreshTick: Number,
});

const TAB_LABELS = { base: 'Суурь өнгө', demography: 'Хүн ам зүй', social: 'Сошиал өнгө', all: 'Бүгд', table: 'Тоон мэдээлэл' };
const MEMBERS_COLOR = '#8f1425';

const rows = computed(() => (Array.isArray(electionData.value) ? electionData.value : []));
const retry = () => Api.retryElectionData();

const tabGroups = computed(() => (props.onlyOronNutag && props.selectionType !== 'section-ub'
  ? [['base', 'demography', 'all'], ['social', 'table']]
  : [['base', 'demography', 'social', 'all', 'table']]));

// Нэгж солиход табуудын бүлэглэл өөрчлөгдсөн ч сонгосон табыг хадгална.
const activeKeys = reactive([]);
const activeTab = (group, i) => (group.includes(activeKeys[i]) ? activeKeys[i] : group[0]);

// Нэгжийн нэрийг мөрийн өөрийнх нь түвшнээс (rep_id) авна: 0 = тойрог/бүс, 1 = аймаг эсвэл хороо, 2 = сум.
function featureName(id) {
  const feature = props.selectionFeatures?.find((f) => String(f?.properties?.id) === String(id));
  return feature?.properties?.name_MN || feature?.properties?.name;
}

const units = computed(() => {
  // УБ-ын олон дүүрэгтэй бүсэд хорооны дугаар давхцах тул дүүргийн нэрийг урд нь залгана.
  const manyDistricts = new Set(rows.value.filter((r) => num(r.rep_id) === 1 && r.soum).map((r) => r.aimag)).size > 1;
  return rows.value.map((row) => {
    let label;
    if (num(row.rep_id) === 0) label = `${row.zone_id}-р бүс`;
    else if (row.soum) label = manyDistricts ? `${String(row.aimag).replace(' дүүрэг', '')} ${row.soum}` : row.soum;
    else label = row.aimag || featureName(row.aimag_id) || `Нэгж ${row.aimag_id}`;
    return { key: `${row.rep_id}-${row.zone_id}-${row.aimag_id}-${row.soum_id}`, label, row };
  });
});

const levelTitle = computed(() => {
  const first = rows.value[0];
  if (!first) return 'Намын дэмжлэг';
  if (num(first.rep_id) === 0) return 'Бүсээр';
  if (num(first.rep_id) === 2) return 'Сумаар';
  return first.soum ? 'Хороогоор' : 'Аймгаар';
});

function partySeries(prefix, stack, { opacity = 1, namePrefix = '' } = {}) {
  // Эхний series баруун захад овоологддог тул урвуу дарааллаар: МАН тэнхлэг дээрээс эхэлнэ.
  return [...PARTIES].reverse().map((p) => ({
    type: 'bar',
    id: `${prefix}-${p.key}`,
    name: `${namePrefix}${p.label}`,
    color: p.color,
    opacity,
    stack,
    data: units.value.map((u) => num(u.row[`cnt_${prefix}_${p.key}`])),
  }));
}

function buildOptions(series, { rowHeight, stackTotals }) {
  return {
    chart: { type: 'bar', height: units.value.length * rowHeight + 110, spacing: [8, 4, 8, 0], animation: false },
    title: { text: '' },
    credits: { enabled: false },
    xAxis: {
      categories: units.value.map((u) => u.label),
      labels: { step: 1, style: { fontSize: '11px', textOverflow: 'none' } },
    },
    yAxis: {
      min: 0,
      maxPadding: 0.18,
      endOnTick: false,
      title: { text: '' },
      stackLabels: {
        enabled: stackTotals,
        crop: false,
        overflow: 'allow',
        style: { textOutline: 'none', color: '#262626', fontSize: '10px' },
        formatter() {
          return getNumber(this.total);
        },
      },
    },
    legend: { reversed: true, verticalAlign: 'top', itemStyle: { fontSize: '11px' } },
    plotOptions: {
      series: {
        stacking: 'normal',
        borderWidth: 0,
        pointPadding: 0.08,
        groupPadding: 0.08,
        maxPointWidth: 22,
        dataLabels: {
          enabled: true,
          style: { textOutline: 'none', color: '#ffffff', fontSize: '10px' },
          // Нарийн хэсэгт шошго багтахгүй тул нуана (tooltip-д бүрэн харагдана).
          formatter() {
            return this.percentage >= 14 ? `${Math.round(this.percentage)}%` : null;
          },
        },
      },
    },
    tooltip: {
      shared: true,
      useHTML: true,
      outside: true,
      formatter() {
        const lines = [...this.points].reverse().map((point) => `<span style="color:${point.color}">\u25CF</span> `
          + `${point.series.name}: <b>${getFloat(point.percentage)}%</b> ${getNumber(point.y)}`);
        return [`<b>${this.points[0].key}</b>`, ...lines].join('<br/>');
      },
    },
    series,
  };
}

const chartOptions = computed(() => ({
  base: buildOptions(partySeries('base', 'base'), { rowHeight: 32, stackTotals: true }),
  social: buildOptions(partySeries('sc', 'social', { namePrefix: 'Сошиал ' }), { rowHeight: 32, stackTotals: false }),
  all: buildOptions([
    ...partySeries('base', 'base'),
    {
      type: 'bar',
      id: 'members',
      name: 'МАН гишүүд',
      color: MEMBERS_COLOR,
      stack: 'members',
      data: units.value.map((u) => num(u.row.cnt_manmember)),
    },
    ...partySeries('sc', 'social', { opacity: 0.55, namePrefix: 'Сошиал ' }),
  ], { rowHeight: 58, stackTotals: true }),
}));

const numberColumn = (title, key) => ({
  title,
  dataIndex: key,
  key,
  align: 'right',
  customRender: ({ text }) => getNumber(text),
});

const columns = [
  { title: 'Нэгж', dataIndex: 'label', key: 'label', fixed: 'left', width: 110 },
  numberColumn('Сонгогчид', 'cnt_pupil'),
  ...PARTIES.map((p) => numberColumn(p.label, `cnt_base_${p.key}`)),
  numberColumn('МАН гишүүд', 'cnt_manmember'),
  ...PARTIES.map((p) => numberColumn(`Сошиал ${p.label}`, `cnt_sc_${p.key}`)),
];

const tableData = computed(() => units.value.map((u) => ({ ...u.row, key: u.key, label: u.label })));
</script>
