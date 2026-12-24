<template>
  <div class="tab-content">
    <div class="grid grid-cols-2 gap-4 tab-content">
      <div>
        <h2 class="text-lg font-semibold text-green-700 text-center">Шилдэг 10</h2>
        <Chart :options="topChartOptions"></Chart>
      </div>
      <div>
        <h2 class="text-lg font-semibold text-gray-700 text-center">Хамгийн муу 10</h2>
        <Chart :options="bottomChartOptions"></Chart>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineProps, watch, onMounted } from 'vue';
import axios from '~/plugins/core/axios';
import { Chart } from 'highcharts-vue';

const props = defineProps({
  selectionType: String,
  selectedDate: String,
  selectionFeature: Object,
  selectionFeatures: Array,
});

const provincesData = ref([]);

const sortedProvinces = computed(() => {
  return provincesData.value.sort((a, b) => b.supportPercentage - a.supportPercentage);
});

const topSupportProvinces = computed(() => {
  return sortedProvinces.value.slice(0, 10);
});

const bottomSupportProvinces = computed(() => {
  return sortedProvinces.value.slice(-10).reverse();
});

const createChartOptions = (data, title, color) => {
  return {
    chart: {
      type: 'bar',
    },
    title: {
      text: title,
    },
    xAxis: {
      categories: data.map(item => item.name),
      title: {
        text: null,
      },
    },
    yAxis: {
      min: 0,
      max: 100,
      title: {
        text: '',
        align: 'high',
      },
      labels: {
        overflow: 'justify',
      },
    },
    plotOptions: {
      bar: {
        dataLabels: {
          enabled: true,
        },
      },
    },
    credits: {
      enabled: false,
    },
    series: [{
      name: 'Дэмжигчийн хувь %',
      data: data.map(item => item.supportPercentage),
      color: color,
      dataLabels: {
        enabled: true,
        formatter: function () {
          return this.y + '%';
        },
        style: {
          textOutline: 'none',
        },
      },
    }],
  };
};

const topChartOptions = computed(() => {
  return createChartOptions(topSupportProvinces.value, '', '#28a745'); // green
});

const bottomChartOptions = computed(() => {
  return createChartOptions(bottomSupportProvinces.value, '', '#776b6c'); // red
});

async function getData() {
  if (props.selectionType === 'country') {
    try {
      const response = await axios.get(`/api/top-worst/${props.selectedDate}`); // Replace with the actual endpoint
      const data = response.data;
      provincesData.value = data.map(item => {
        const total = item.cnt_pupil;
        const value = item.cnt_base_red;
        const supportPercentage = total > 0 ? ((value / total) * 100).toFixed(2) : 0;
        return {
          name: item.aimag,
          supportPercentage: parseFloat(supportPercentage),
        };
      });
    } catch (error) {
      console.error(error);
    }
  } else  if (props.selectionType === 'section' || props.selectionType === 'section-ub') {
    try {
      const response = await axios.get(`/api/top-worst-zone/${props.selectionFeature.section}/${props.selectedDate}`); // Replace with the actual endpoint
      const data = response.data;
      provincesData.value = data.map(item => {
        const total = item.cnt_pupil;
        const value = item.cnt_base_red;
        const supportPercentage = total > 0 ? ((value / total) * 100).toFixed(2) : 0;
        return {
          name: `${item.soum}`,
          supportPercentage: parseFloat(supportPercentage),
        };
      });
    } catch (error) {
      console.error(error);
    }
  } else   {
    try {
      const response = await axios.get(`/api/top-worst-aimag/${props.selectionFeature.id}/${props.selectedDate}`); // Replace with the actual endpoint
      const data = response.data;
      provincesData.value = data.map(item => {
        const total = item.cnt_pupil;
        const value = item.cnt_base_red;
        const supportPercentage = total > 0 ? ((value / total) * 100).toFixed(2) : 0;
        return {
          name: item.bag_horoolol,
          supportPercentage: parseFloat(supportPercentage),
        };
      });
    } catch (error) {
      console.error(error);
    }
  }
}

watch(() => props.selectionType, getData);
watch(() => props.selectedDate, getData);

onMounted(getData);
</script>

<style scoped>
/* Tailwind CSS is applied via class names, so no additional CSS needed here unless customization is required */
</style>
