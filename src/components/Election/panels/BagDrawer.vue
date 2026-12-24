<!-- Сум/хорооны баг (нэгж)-ийн задаргаа. Утсан дээр доороос, дэлгэц дээр баруун талаас нээгдэнэ. -->
<template>
  <a-drawer :open="open" :placement="isPhone ? 'bottom' : 'right'" :height="isPhone ? '80dvh' : undefined"
            :width="isPhone ? undefined : 'min(760px, 100vw)'" :title="heading" :body-style="{ padding: '8px' }"
            @close="emit('update:open', false)">
    <div class="text-[11px] text-gray-500 mb-2">Бодит өгөгдөл · voters</div>
    <BlockState :loading="loading" :error="error && !bags.length" :empty="!bags.length"
                empty-text="Баг/хорооны мэдээлэл алга" @retry="reload">
      <a-button v-if="error" size="small" type="link" danger @click="reload">Шинэчилж чадсангүй · Дахин</a-button>
      <a-table :columns="columns" :data-source="bags" :pagination="false" size="small" :scroll="{ x: 'max-content' }"
               :row-class-name="rowClass">
        <template #bodyCell="{ column, record }">
          <a-tooltip v-if="column.key === 'name' && record.is_other"
                     title="Хувийн нууцыг хамгаалахын тулд 10-аас цөөн сонгогчтой бүлгүүдийг нэгтгэв">
            <span class="cursor-help underline decoration-dotted">{{ record.name }}</span>
          </a-tooltip>
        </template>
      </a-table>
    </BlockState>
  </a-drawer>
</template>

<script setup>
import { computed, toRef } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import BlockState from '~/components/Election/ui/BlockState.vue';
import { AGE_GROUPS } from './demography';
import { num } from './partyData';
import { useFetchRows } from './useFetchRows';
import axios from '~/plugins/core/axios';
import { getNumber } from '~/utils/number';

const props = defineProps({
  open: Boolean,
  level: String, // 'soum' | 'khoroo'
  code: Number,
  title: { type: String, default: '' },
  refreshTick: Number,
});
const emit = defineEmits(['update:open']);

const isPhone = useMediaQuery('(max-width: 767px)');

function getRequest() {
  const { level, code } = props;
  if (!level || !code) return null;
  return () => axios.get(`/api/bags/${level}/${code}`)
    .then(({ data }) => (Array.isArray(data?.bags) ? [data] : null));
}

const { rows, loading, error, reload } = useFetchRows(
  getRequest,
  [() => props.level, () => props.code],
  toRef(props, 'refreshTick'),
);

const bags = computed(() => (rows.value[0]?.bags ?? []).map((bag, i) => ({ ...bag, key: i })));
const heading = computed(() => {
  const name = props.title || rows.value[0]?.unit?.name || '';
  return name ? `${name} · Баг/хороо` : 'Баг/хороо';
});

const rowClass = (record) => (record.is_other ? 'bag-other' : '');

// "Бусад" мөр эрэмбэлэх чиглэлээс үл хамааран сүүлд үлдэнэ.
const sorter = (key) => (a, b, order) => {
  if (a.is_other !== b.is_other) return (a.is_other ? 1 : -1) * (order === 'descend' ? -1 : 1);
  return num(a[key]) - num(b[key]);
};
const numberColumn = (title, key) => ({
  title, dataIndex: key, key, align: 'right', sorter: sorter(key), customRender: ({ text }) => getNumber(text),
});

const columns = [
  { title: 'Нэр', dataIndex: 'name', key: 'name', fixed: 'left', width: 120 },
  numberColumn('Сонгогч', 'cnt_voter'),
  numberColumn('Эр', 'cnt_male'),
  numberColumn('Эм', 'cnt_female'),
  ...AGE_GROUPS.map((g) => numberColumn(g.range, g.bagKey)),
];
</script>

<style scoped>
:deep(.bag-other td) { color: #8c8c8c; background: #fafafa; font-style: italic; }
</style>
