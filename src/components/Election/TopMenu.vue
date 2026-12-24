<!-- Толгой хэсэгт багтах удирдлага: өгөгдлийн огноо + автомат шинэчлэл. -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-2 py-0.5 px-2">
    <a-select v-model:value="selectedDate" class="w-36" placeholder="Огноо" aria-label="Өгөгдлийн огноо"
              :loading="loading" :options="dateOptions" not-found-content="Огноо алга" @change="handleDateChange" />
    <a-button v-if="failed" size="small" type="link" danger @click="fetchDates()">Дахин оролдох</a-button>
    <label class="flex items-center gap-1 text-xs text-gray-500">
      <span class="hidden sm:inline whitespace-nowrap">Автомат шинэчлэл</span>
      <a-select v-model:value="minutes" class="w-24" aria-label="Автомат шинэчлэл" title="Автомат шинэчлэл"
                :options="REFRESH_OPTIONS" />
    </label>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue';
import { message } from 'ant-design-vue';
import { dashDate, dashDates, dashTick } from '~/components/Election/panels/dashState';
import axios from '~/plugins/core/axios';

defineProps({
  selectionType: String,
  selectionFeature: Object,
  selectionFeatures: Array,
});

const emit = defineEmits(['dateSelected', 'refresh']);

const REFRESH_OPTIONS = [
  { value: 0, label: 'Унтраах' },
  { value: 5, label: '5 мин' },
  { value: 15, label: '15 мин' },
  { value: 30, label: '30 мин' },
];
const STORAGE_KEY = 'electionRefreshMinutes';

const stored = localStorage.getItem(STORAGE_KEY);
const minutes = ref(REFRESH_OPTIONS.some((o) => String(o.value) === stored) ? Number(stored) : 30);
const dates = ref([]);
const selectedDate = ref(null);
const loading = ref(false);
const failed = ref(false);
let timer = null;

watch(dates, (value) => { dashDates.value = value; }, { immediate: true });
watch(selectedDate, (value) => { dashDate.value = value; }, { immediate: true });

const dateOptions = computed(() => dates.value.map((d) => ({ value: d.ognoo, label: String(d.ognoo).slice(0, 10) })));

async function fetchDates(silent = false) {
  if (!silent) loading.value = true;
  try {
    const { data } = await axios.get('/api/data_updates');
    if (!Array.isArray(data)) throw new Error('Огнооны жагсаалт буруу');
    // Хамгийн сүүлийн огноог үзэж байсан бол шинэ огноо гарахад дагаж шилжинэ.
    const followLatest = !selectedDate.value || selectedDate.value === dates.value[0]?.ognoo;
    dates.value = data;
    failed.value = false;
    const next = followLatest ? data[0]?.ognoo || null : selectedDate.value;
    if (!silent || next !== selectedDate.value) {
      selectedDate.value = next;
      emit('dateSelected', next);
    }
  } catch (error) {
    console.warn('Огнооны жагсаалт татаж чадсангүй:', error?.message || error);
    failed.value = !dates.value.length;
    message.error('Огнооны жагсаалт татаж чадсангүй');
  } finally {
    loading.value = false;
  }
}

function handleDateChange() {
  emit('dateSelected', selectedDate.value);
}

async function tick() {
  await fetchDates(true);
  emit('refresh');
  dashTick.value++;
}

function schedule() {
  clearInterval(timer);
  timer = minutes.value ? setInterval(tick, minutes.value * 60000) : null;
}

watch(minutes, (value) => {
  localStorage.setItem(STORAGE_KEY, String(value));
  schedule();
});

onMounted(() => {
  fetchDates();
  schedule();
});

onUnmounted(() => clearInterval(timer));
</script>
