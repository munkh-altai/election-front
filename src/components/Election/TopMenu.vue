<template>
  <div class="flex">
    <div class="flex-grow border-bottom">

    </div>
    <div class="py-0.5 pr-2">
      <a-select
        v-model:value="selectedDate"
        style="width: 200px;"
        placeholder="Огноо"
        @change="handleDateChange"
        :loading="loading"
      >
        <a-select-option v-for="date in dataUpdates" :key="date.ognoo" :value="date.ognoo">
          {{ formatDate(date.ognoo) }}
        </a-select-option>
      </a-select>
    </div>
    <div class="py-0.5 pr-2">
      <a-select
        v-model:value="selectedDuration"
        style="width: 110px;"
        placeholder="Өгөгдөл шинэчлэх"
        @change="handleDateChange"
        :loading="loading"
      >
        <a-select-option  :value="30">
          30 минут
        </a-select-option>
        <a-select-option  :value="60">
          1 цаг
        </a-select-option>
        <a-select-option  :value="360">
          6 цаг
        </a-select-option>
      </a-select>
    </div>
  </div>
</template>

<script setup>
import {ref, onMounted, defineEmits, watch, defineProps} from 'vue';
import axios from '~/plugins/core/axios';
import {message} from 'ant-design-vue';
let reloadInterval = null;
const dataUpdates = ref([]);
const selectedDate = ref(null);
const selectedDuration = ref(localStorage.getItem('selectedDuration') || 30);
const loading = ref(false);
const emit = defineEmits(['dateSelected']);

const props = defineProps({
  selectionType: String,
  selectionFeature: Object,
  selectionFeatures: Array,
});

const fetchDataUpdates = async () => {
  loading.value = true;
  try {
    const response = await axios.get('/api/data_updates');
    dataUpdates.value = response.data;
    selectedDate.value = dataUpdates.value[0]?.ognoo || null; // Set default selected date

    emit('dateSelected', selectedDate.value);
  } catch (error) {
    message.error('Failed to fetch data updates');
  } finally {
    loading.value = false;
  }
};

const handleDateChange = (date) => {
  emit('dateSelected', selectedDate.value);
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}`;
};


const setReloadInterval = () => {
  if (reloadInterval) {
    clearInterval(reloadInterval);
  }
  if (selectedDuration.value) {
    reloadInterval = setInterval(() => {
      window.location.reload();
    }, selectedDuration.value * 60000); // Convert minutes to milliseconds
  }
};

watch(selectedDuration, (newDuration) => {
  localStorage.setItem('selectedDuration', newDuration);
  setReloadInterval();
});
onMounted(() => {
  fetchDataUpdates();
  setReloadInterval();
});
</script>
