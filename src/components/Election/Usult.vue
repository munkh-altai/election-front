<template>
  <div class="chart-container">
    <Chart :options="chartOptions" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { Chart } from 'highcharts-vue';

// Define the chart options
const chartOptions = ref({
  chart: {
    type: 'area'
  },
  title: {
    text: 'Өсөлт'
  },
  xAxis: {
    type: 'datetime',
    title: {
      text: 'Огноо'
    }
  },
  yAxis: {
    title: {
      text: 'Дэмжигч'
    }
  },
  series: [{
    name: 'Дэмжигч',
    data: []
  }]
});

// Function to fetch data from the API
const fetchData = async () => {
  try {
    const response = await axios.get('/api/usult');
    const data = response.data.map(item => [new Date(item.ognoo).getTime(), item.too]);

    // Графикийг 0-ээс эхлүүлэх цэг: эхний өгөгдлөөс 1 өдрийн өмнө (өмнө нь 2024-05-01 гэж хатуу бичигдсэн байсан)
    const specificDate = data.length ? Math.min(...data.map(d => d[0])) - 864e5 : Date.now();
    if (!data.some(item => item[0] === specificDate)) {
      data.push([specificDate, 0]);
    }

    // Sort the data to ensure the x-axis is in chronological order
    data.sort((a, b) => a[0] - b[0]);

    chartOptions.value.series[0].data = data;
  } catch (error) {
    console.error('Error fetching data:', error);
  }
};

// Fetch data on component mount
onMounted(fetchData);
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 400px;
}
</style>
