<!-- Хүн ам зүй: сонгосон нэгжийн сонгогч, хүйс, насны бүлэг + доод нэгжүүд (БОДИТ өгөгдөл). -->
<template>
  <div class="pb-2">
    <div class="flex items-baseline justify-between gap-2 flex-wrap">
      <span class="text-xs font-bold">{{ unitName }}</span>
      <span class="text-[11px] text-gray-500">Бодит өгөгдөл · voters</span>
    </div>
    <BlockState :loading="loading" :error="error && !unit" :empty="!unit" empty-text="Энэ нэгжид өгөгдөл алга"
                @retry="reload">
      <a-button v-if="error" size="small" type="link" danger @click="reload">Шинэчилж чадсангүй · Дахин</a-button>
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex flex-col leading-tight">
          <span class="text-xs text-gray-500">Сонгогчид</span>
          <span class="text-lg font-bold text-gray-800">{{ getNumber(unit.cnt_voter) }}</span>
        </div>
        <a-button v-if="hasBags(target?.level)" size="small" type="primary" ghost
                  @click="openBags(target.level, target.code, unitName)">
          Баг/хороо
        </a-button>
      </div>

      <template v-if="unit.cnt_voter">
        <div class="text-xs font-bold mt-2">Хүйс</div>
        <Chart :options="genderOptions" />
        <div class="text-xs font-bold mt-2">Насны бүлэг</div>
        <Chart :options="ageOptions" />
      </template>

      <template v-if="children.length">
        <div class="text-xs font-bold mt-2 mb-1">{{ childTitle }}</div>
        <a-table :columns="columns" :data-source="children" :pagination="false" size="small"
                 :scroll="{ x: 'max-content' }">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'label'">
              <div>{{ record.label }}</div>
              <a-button v-if="hasBags(record.level)" type="link" size="small" class="!p-0 !h-auto !text-xs"
                        :aria-label="`${record.label}: баг/хорооны задаргаа`"
                        @click="openBags(record.level, record.code, record.label)">
                Баг/хороо
              </a-button>
            </template>
          </template>
        </a-table>
      </template>
    </BlockState>

    <BagDrawer v-model:open="drawer.open" :level="drawer.level" :code="drawer.code" :title="drawer.title"
               :refresh-tick="refreshTick" />
  </div>
</template>

<script setup>
import { computed, reactive, toRef, watch } from 'vue';
import { Chart } from 'highcharts-vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import BagDrawer from './BagDrawer.vue';
import { AGE_GROUPS, GENDERS, demographyTarget, hasBags } from './demography';
import { num, percent } from './partyData';
import { useFetchRows } from './useFetchRows';
import axios from '~/plugins/core/axios';
import { getNumber, getFloat } from '~/utils/number';

const props = defineProps({
  selectionType: String,
  selectionFeature: Object,
  selectionFeatures: Array,
  refreshTick: Number,
});

const target = computed(() => demographyTarget(props.selectionType, props.selectionFeature));

function getRequest() {
  if (!target.value) return null;
  const { level, code } = target.value;
  return () => axios.get(`/api/demography/${level}/${code}`)
    .then(({ data }) => (data?.unit ? [data] : null));
}

const { rows, loading, error, reload } = useFetchRows(
  getRequest,
  [() => target.value?.level, () => target.value?.code],
  toRef(props, 'refreshTick'),
);

const unit = computed(() => rows.value[0]?.unit ?? null);

// УБ-ын хорооны дугаар дүүрэг дамжин давхцах тул зургийн feature-ээс дүүргийн нэрийг нэмнэ.
function labelOf(row) {
  const name = row.name || (row.level === 'zone' ? `${row.code}-р бүс` : `Нэгж ${row.code}`);
  if (row.level !== 'khoroo') return name;
  const feature = props.selectionFeatures?.find((f) => String(f?.properties?.id) === String(row.code));
  const district = feature?.properties?.name_desc;
  return district && !name.includes(district) ? `${district}, ${name}` : name;
}

const unitName = computed(() => {
  if (props.selectionType === 'country') return 'Улс';
  if (props.selectionType === 'capital') return 'Нийслэл';
  return unit.value ? labelOf(unit.value) : '';
});

const children = computed(() => (rows.value[0]?.children ?? []).map((row) => ({
  ...row,
  key: `${row.level}-${row.code}`,
  label: labelOf(row),
})));

const CHILD_TITLES = { zone: 'Бүсээр', aimag: 'Аймгаар', soum: 'Сумаар', khoroo: 'Хороогоор' };
const childTitle = computed(() => CHILD_TITLES[children.value[0]?.level] || 'Доод нэгжээр');

const share = (row, key) => percent(row?.[key], num(row?.cnt_voter));

const genderOptions = computed(() => ({
  chart: { type: 'pie', height: 170, spacing: [4, 4, 4, 4], animation: false },
  title: { text: '' },
  credits: { enabled: false },
  tooltip: { pointFormat: '<b>{point.y:,.0f}</b> ({point.percentage:.1f}%)' },
  plotOptions: {
    pie: {
      innerSize: '60%',
      borderWidth: 1,
      dataLabels: {
        enabled: true,
        distance: 12,
        format: '{point.name}<br>{point.percentage:.1f}%',
        style: { fontSize: '11px', textOutline: 'none' },
      },
    },
  },
  series: [{
    type: 'pie',
    name: 'Сонгогч',
    data: GENDERS.map((g) => ({ name: g.label, y: num(unit.value?.[g.key]), color: g.color })),
  }],
}));

const ageOptions = computed(() => ({
  chart: { type: 'column', height: 210, spacing: [8, 4, 4, 0], animation: false },
  title: { text: '' },
  credits: { enabled: false },
  legend: { enabled: false },
  xAxis: {
    categories: AGE_GROUPS.map((g) => `${g.range}<br>${g.generation}`),
    labels: { style: { fontSize: '10px' } },
  },
  yAxis: { min: 0, maxPadding: 0.15, title: { text: '' } },
  tooltip: { pointFormat: '<b>{point.y:,.0f}</b> сонгогч' },
  series: [{
    type: 'column',
    name: 'Сонгогч',
    color: '#13a8a8',
    data: AGE_GROUPS.map((g) => num(unit.value?.[g.key])),
    dataLabels: {
      enabled: true,
      crop: false,
      overflow: 'allow',
      style: { textOutline: 'none', fontSize: '10px' },
      formatter() {
        return `${getFloat(percent(this.y, num(unit.value?.cnt_voter)))}%`;
      },
    },
  }],
}));

const shareColumn = (title, key) => ({
  title,
  key,
  align: 'right',
  sorter: (a, b) => share(a, key) - share(b, key),
  customRender: ({ record }) => `${getFloat(share(record, key))}%`,
});

const columns = [
  {
    title: 'Нэр', dataIndex: 'label', key: 'label', fixed: 'left', width: 112,
    sorter: (a, b) => a.label.localeCompare(b.label, 'mn', { numeric: true }),
  },
  {
    title: 'Сонгогч', dataIndex: 'cnt_voter', key: 'cnt_voter', align: 'right',
    sorter: (a, b) => num(a.cnt_voter) - num(b.cnt_voter),
    customRender: ({ text }) => getNumber(text),
  },
  shareColumn('Эр %', 'cnt_male'),
  shareColumn('Эм %', 'cnt_female'),
  ...AGE_GROUPS.map((g) => shareColumn(`${g.range} %`, g.key)),
];

const drawer = reactive({ open: false, level: null, code: null, title: '' });
function openBags(level, code, title) {
  Object.assign(drawer, { open: true, level, code: Number(code), title });
}
// Нэгж солигдвол хуучин нэгжийн drawer-ыг хаана.
watch(() => `${target.value?.level}|${target.value?.code}`, () => { drawer.open = false; });
</script>
