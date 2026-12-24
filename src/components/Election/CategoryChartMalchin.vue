<template>
  <div class="h-full w-full p-2 overflow-auto bg-blue-100">
    <span class="font-bold mb-3 text-xs">Малчин болон мал бүхий иргэн</span>
    <div>
      <!-- Loop through data to generate bars -->
      <div v-for="(item, index) in sortedData" :key="index" @click="openModal(item.rep_caption)" class="cursor-pointer">
        <div class="grid grid-cols-3 items-center text-xs mb-2">
          <div class="col-span-2 text-left capitalize">{{ item.rep_caption }} : {{ $number(item.cnt_base_red) }}</div>
          <div class="text-right">{{ calculatePercentage(item.cnt_base_red) }}%</div>
        </div>
        <div class="relative">
          <div class="w-full rounded-[999px] overflow-hidden bg-slate-100 h-2">
            <div class="bg-red-600 h-full" :style="`width: ${calculateWidth(item.cnt_base_red)}%; transition: width 1s linear 0s;`"></div>
          </div>
        </div>
      </div>
    </div>
    <!-- Modal for displaying detailed data -->
    <a-modal v-model:open="isModalOpen" :title="`${selectedSector}-н салбар`" :footer="null" @ok="handleOk" @cancel="handleCancel" width="1000px">
      <SideBar/>
    </a-modal>
  </div>
</template>

<script setup>
import {defineProps, ref, watch, onMounted, computed} from 'vue';
import SideBar from "~/components/Election/SideBar.vue";
import Api from '~/api/index';

const props = defineProps({
  selectionType: String,
  selectedDate: String,
  selectionFeature: Object,
  selectionFeatures: Array,
});

const isModalOpen = ref(false);
const selectedSector = ref(null);
const generatedData = ref([]);
const sortedData = ref([]);

const numberFormatter = new Intl.NumberFormat('en-US');
const columns = ref([
  {title: 'Бүс', dataIndex: 'zone', key: 'zone', minWidth: 100},
  {
    title: 'МАН',
    dataIndex: 'cnt_base_red',
    key: 'cnt_base_red',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'АН',
    dataIndex: 'cnt_base_blue',
    key: 'cnt_base_blue',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'Бусад',
    dataIndex: 'cnt_base_busad',
    key: 'cnt_base_busad',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'Саарал',
    dataIndex: 'cnt_base_saaral',
    key: 'cnt_base_saaral',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'МАН гишүүд',
    dataIndex: 'manMembers',
    key: 'manMembers',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'Сошиал МАН',
    dataIndex: 'cnt_sc_red',
    key: 'cnt_sc_red',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'Сошиал АН',
    dataIndex: 'cnt_sc_blue',
    key: 'cnt_sc_blue',
    customRender: ({text}) => numberFormatter.format(text)
  },
  {
    title: 'Сошиал Бусад',
    dataIndex: 'cnt_sc_busad',
    key: 'cnt_sc_busad',
    customRender: ({text}) => numberFormatter.format(text)
  }
]);

function openModal(item) {
  selectedSector.value = item;
  isModalOpen.value = true;
}

function handleOk() {
  isModalOpen.value = false;
}

function handleCancel() {
  isModalOpen.value = false;
}

const calculateWidth = (value) => {
  const width = (value / total.value) * 100;
  return isNaN(width) ? 0 : width.toFixed(2);
};

const calculatePercentage = (value) => {
  const percentage = (value / total.value) * 100;
  return isNaN(percentage) ? 0 : percentage.toFixed(2);
};

const total = computed(() => {
  return sortedData.value.reduce((sum, item) => sum + item.cnt_base_red, 0);
});

let requestSeq = 0;
async function fetchData() {
  // Огноо ирэхээс өмнө (null) хүсэлт явуулахгүй; хуучирсан хариу шинийг дарахгүй.
  if (!props.selectedDate) return;
  const seq = ++requestSeq;
  try {
    let data;
    if (props.selectionType === 'country') {
      data = await Api.getMailchinCountryData(props.selectedDate);
    } else if (props.selectionType === 'section' || props.selectionType === 'section-ub') {
      data = await Api.getMailchinSectionData(props.selectionFeature.section, props.selectedDate);
    } else if (props.selectionType === 'province') {
      data = await Api.getMailchinAimagDuuregData(props.selectionFeature.id, props.selectedDate);
    }
    if (seq !== requestSeq || !Array.isArray(data)) return;
    generatedData.value = data;
    sortedData.value = [...generatedData.value].sort((a, b) => b.cnt_base_red - a.cnt_base_red);
  } catch (error) {
    console.error('Failed to fetch data:', error);
  }
}

watch([() => props.selectionType, () => props.selectedDate, () => props.selectionFeature?.id, () => props.selectionFeature?.section], fetchData);

onMounted(fetchData);
</script>

<style scoped>
/* Add your styles here */
</style>
