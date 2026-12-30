<!-- "Татах": одоогийн харагдацын CSV болон графикуудын PNG. -->
<template>
  <a-dropdown :trigger="['click']" placement="bottomRight">
    <a-button :loading="busy" aria-label="Татах" title="Татах">
      <template #icon><DownloadOutlined /></template>
      <span class="export-menu__text">Татах</span>
    </a-button>
    <template #overlay>
      <a-menu @click="onClick">
        <a-menu-item key="csv"><FileExcelOutlined /> Excel (CSV)</a-menu-item>
        <a-menu-item key="png" :disabled="busy"><PictureOutlined /> Графикууд (PNG)</a-menu-item>
      </a-menu>
    </template>
  </a-dropdown>
</template>

<script setup>
import { ref } from 'vue';
import { message } from 'ant-design-vue';
import { DownloadOutlined, FileExcelOutlined, PictureOutlined } from '@ant-design/icons-vue';
import { exportCharts, exportCsv } from '~/utils/export';
import { useMeta } from '~/composables/useMeta';
import { electionStatus } from '~/api';
import { ROOT_LABEL } from '~/components/Election/scope';
import { electionData } from '~/store/useSiteSettings';

const props = defineProps({
  level: { type: String, required: true },
  name: { type: String, default: '' },
  date: { type: String, default: null },
  features: { type: Array, default: () => [] },
});

const { isDemo, anyDemo } = useMeta();
const busy = ref(false);

const context = () => ({
  level: props.level,
  name: props.name || ROOT_LABEL,
  date: String(props.date ?? '').slice(0, 10),
});

function csv() {
  const rows = Array.isArray(electionData.value) ? electionData.value : [];
  // Ачаалж буй эсвэл алдаатай үед store-д өмнөх нэгжийн мөрүүд үлдсэн байдаг.
  if (electionStatus.loading) return message.warning('Өгөгдөл ачаалж байна, түр хүлээнэ үү');
  if (electionStatus.error || !rows.length) return message.warning('Татах өгөгдөл алга');
  exportCsv({
    ...context(),
    rows,
    features: props.features,
    demoNote: isDemo('party_support') ? 'Намын дэмжлэг — ДЕМО өгөгдөл' : '',
  });
}

async function png() {
  busy.value = true;
  try {
    const count = await exportCharts({
      ...context(),
      demoNote: anyDemo.value ? 'ДЕМО өгөгдөл агуулсан — бодит үр дүн биш' : '',
      onError: () => message.error({ content: 'График татаж чадсангүй', key: 'export-png' }),
    });
    if (!count) message.info('Татах график алга. Графикаа нээсний дараа дахин оролдоно уу.');
  } catch (e) {
    console.error('PNG татаж чадсангүй', e);
    message.error('График татаж чадсангүй');
  } finally {
    busy.value = false;
  }
}

function onClick({ key }) {
  if (key === 'csv') csv();
  else png();
}
</script>

<style scoped>
@media (max-width: 767px) { .export-menu__text { display: none; } }
</style>
