<template>
  <div class="bottom-bar h-full w-full relative px-2 overflow-hidden" :class="{ 'bottom-bar--phone': isPhone }">
    <a-tabs v-model:activeKey="activeKey" size="small">
      <!-- Утсан дээр товч табуудыг дардаг тул доор тусдаа мөрөнд гаргана. -->
      <template v-if="!isPhone" #rightExtra>
        <label class="flex items-center gap-1 pl-2 text-xs whitespace-nowrap cursor-pointer">
          <a-switch v-model:checked="autoRotate" size="small" />
          <span>Автомат солих</span>
        </label>
      </template>

      <a-tab-pane key="1" tab="Дэмжигчид">
        <div class="tab-content overflow-y-auto grid grid-cols-1 gap-2"
             :class="['capital', 'section-ub'].includes(selectionType) ? 'sm:grid-cols-2' : 'sm:grid-cols-3'">
          <CategoryChart v-for="kind in kinds" :key="kind" :kind="kind" v-bind="chartProps" />
        </div>
      </a-tab-pane>
      <a-tab-pane key="2" tab="Намын жагсаалт">
        <CandidateList class="tab-content" />
      </a-tab-pane>
      <a-tab-pane key="3" tab="Шилдэг, хамгийн сул">
        <TopAndWorst class="tab-content overflow-y-auto" v-bind="chartProps" />
      </a-tab-pane>
      <a-tab-pane key="4" tab="Өсөлт">
        <Usult class="tab-content overflow-y-auto" :refresh-tick="refreshTick" />
      </a-tab-pane>
    </a-tabs>
    <label v-if="isPhone" class="flex flex-none items-center justify-end gap-1 py-1 text-xs cursor-pointer">
      <a-switch v-model:checked="autoRotate" size="small" />
      <span>Автомат солих</span>
    </label>
  </div>
</template>

<script setup>
import { computed, ref, watch, onUnmounted } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import CategoryChart from './CategoryChart.vue';
import CandidateList from './CandidateList.vue';
import TopAndWorst from './TopAndWorst.vue';
import Usult from './Usult.vue';

const props = defineProps({
  selectionType: String,
  selectedDate: String,
  selectionFeature: Object,
  selectionFeatures: Array,
  refreshTick: Number,
});

const isPhone = useMediaQuery('(max-width: 767px)');

// Нийслэл болон УБ-ын бүсэд малчны задаргаа харуулахгүй.
const kinds = computed(() => (['capital', 'section-ub'].includes(props.selectionType)
  ? ['sector', 'tursun']
  : ['sector', 'malchin', 'tursun']));

const chartProps = computed(() => ({
  selectionType: props.selectionType,
  selectedDate: props.selectedDate,
  selectionFeature: props.selectionFeature,
  selectionFeatures: props.selectionFeatures,
  refreshTick: props.refreshTick,
}));

// Киоск горим: анхдагчаар унтраалттай, сонголтыг хөтөч санана.
const KIOSK_KEY = 'electionAutoRotate';
const TAB_KEYS = ['1', '2', '3', '4'];
const activeKey = ref('1');
const autoRotate = ref(localStorage.getItem(KIOSK_KEY) === '1');
let intervalId = null;

function stop() {
  clearInterval(intervalId);
  intervalId = null;
}

watch(autoRotate, (on) => {
  localStorage.setItem(KIOSK_KEY, on ? '1' : '0');
  stop();
  if (on) {
    intervalId = setInterval(() => {
      activeKey.value = TAB_KEYS[(TAB_KEYS.indexOf(activeKey.value) + 1) % TAB_KEYS.length];
    }, 10000);
  }
}, { immediate: true });

onUnmounted(stop);
</script>

<style scoped>
.bottom-bar--phone { display: flex; flex-direction: column; }
/* map.scss-ийн .dash-bottom .ant-tabs-top { height: 100% }-ийг дарж, товчны мөрөнд зай үлдээнэ. */
.bottom-bar--phone :deep(.ant-tabs-top) { flex: 1 1 0; height: auto; min-height: 0; }
</style>
