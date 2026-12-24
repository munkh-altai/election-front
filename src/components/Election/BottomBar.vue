<template>
  <div class="bottom-bar h-full w-full relative px-2 overflow-hidden">
    <a-tabs v-model:activeKey="activeKey" size="small">
      <template #rightExtra>
        <label class="flex items-center gap-1 pl-2 text-xs whitespace-nowrap cursor-pointer">
          <a-switch v-model:checked="autoRotate" size="small" />
          <span>Автомат солих</span>
        </label>
      </template>

      <a-tab-pane key="1" tab="Дэмжигчид">
        <div class="tab-content overflow-y-auto grid grid-cols-1 gap-2"
             :class="selectionType === 'section-ub' ? 'sm:grid-cols-2' : 'sm:grid-cols-3'">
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
  </div>
</template>

<script setup>
import { computed, ref, watch, onUnmounted } from 'vue';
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

// УБ-ын бүсэд малчны задаргаа харуулахгүй.
const kinds = computed(() => (props.selectionType === 'section-ub'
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
