<template>
  <div class="h-full w-full p-2 overflow-auto bg-blue-100">
    <div class="flex items-center gap-2 mb-2">
      <span class="font-bold text-xs">{{ config.title }}</span>
      <DemoBadge :metric="config.metric" small />
    </div>
    <div class="text-[11px] text-gray-500 mb-1">{{ PARTIES[0].label }}-ын дэмжигчдийн хуваарилалт</div>
    <BlockState :loading="loading" :error="error && !rows.length" :empty="!sortedData.length"
                :empty-text="selectedDate ? 'Энэ нэгжид өгөгдөл алга' : 'Огноо сонгоогүй байна'" @retry="reload">
      <div v-for="item in sortedData" :key="item[config.label]" class="cursor-pointer" role="button" tabindex="0"
           @click="openModal(item)" @keydown.enter="openModal(item)">
        <div class="flex justify-between items-center gap-2 text-xs mb-1">
          <div class="text-left">{{ item[config.label] }}: {{ getNumber(item.cnt_base_red) }}</div>
          <div class="text-right">{{ share(item.cnt_base_red) }}%</div>
        </div>
        <div class="w-full rounded-full overflow-hidden bg-slate-100 h-2 mb-2">
          <div class="h-full transition-all duration-1000"
               :style="{ width: `${percent(item.cnt_base_red, total)}%`, background: PARTIES[0].color }" />
        </div>
      </div>
    </BlockState>

    <a-modal v-model:open="isModalOpen" :title="selected ? `${selected[config.label]}: намын дэмжлэг` : ''"
             :footer="null">
      <template v-if="selected">
        <div class="flex items-center gap-2 mb-3">
          <DemoBadge metric="party_support" />
          <DemoBadge :metric="config.metric" />
        </div>
        <div v-for="p in selectedParties" :key="p.key" class="mb-2">
          <div class="flex justify-between text-sm">
            <span :style="{ color: p.color }" class="font-bold">{{ p.label }}</span>
            <span>{{ getNumber(p.value) }} · {{ getFloat(percent(p.value, selectedTotal)) }}%</span>
          </div>
          <div class="w-full rounded-full overflow-hidden bg-slate-100 h-2">
            <div class="h-full" :style="{ width: `${percent(p.value, selectedTotal)}%`, background: p.color }" />
          </div>
        </div>
      </template>
    </a-modal>
  </div>
</template>

<script setup>
import { computed, ref, toRef } from 'vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import { PARTIES, num, percent, sumParties } from '~/components/Election/panels/partyData';
import { useFetchRows } from '~/components/Election/panels/useFetchRows';
import Api from '~/api/index';
import { getNumber, getFloat } from '~/utils/number';

const TURSUN = {
  title: 'Төрсөн нутгаар',
  metric: 'birthplace',
  label: 'aimag',
  country: 'getTursunCountryData',
  capital: 'getTursunCapitalData',
  section: 'getTursunSectionData',
  province: 'getTursunAimagDuuregData',
};

const KINDS = {
  sector: {
    title: 'Ажил эрхлэлт салбараар',
    metric: 'sector',
    label: 'org_sector',
    country: 'getSectorCountryData',
    capital: 'getSectorCapitalData',
    section: 'getSectorSectionData',
    province: 'getSectorAimagDuuregData',
  },
  malchin: {
    title: 'Малчин болон мал бүхий иргэн',
    metric: 'malchin',
    label: 'rep_caption',
    country: 'getMailchinCountryData',
    capital: 'getMailchinCapitalData',
    section: 'getMailchinSectionData',
    province: 'getMailchinAimagDuuregData',
  },
  tursun: TURSUN,
  // Үндэс угсааны эх сурвалж байхгүй: хуучин "Yastan" блок төрсөн нутгийн өгөгдлийг харуулдаг байсан.
  yastan: TURSUN,
};

const props = defineProps({
  kind: { type: String, default: 'sector', validator: (v) => ['sector', 'malchin', 'tursun', 'yastan'].includes(v) },
  selectionType: String,
  selectedDate: String,
  selectionFeature: Object,
  selectionFeatures: Array,
  refreshTick: Number,
});

const config = computed(() => KINDS[props.kind] || KINDS.sector);

// Огноо ирэхээс өмнө (null) болон дэмжигдээгүй түвшинд хүсэлт явуулахгүй.
function getRequest() {
  const { selectedDate: date, selectionType: type, selectionFeature: feature } = props;
  if (!date) return null;
  const kind = config.value;
  if (type === 'country') return () => Api[kind.country](date);
  if (type === 'capital') return () => Api[kind.capital](date);
  if ((type === 'section' || type === 'section-ub') && feature?.section) {
    return () => Api[kind.section](feature.section, date);
  }
  if (type === 'province' && feature?.id) return () => Api[kind.province](feature.id, date);
  return null;
}

const { rows, loading, error, reload } = useFetchRows(getRequest, [
  () => props.kind,
  () => props.selectionType,
  () => props.selectedDate,
  () => props.selectionFeature?.id,
  () => props.selectionFeature?.section,
], toRef(props, 'refreshTick'));

const sortedData = computed(() => [...rows.value].sort((a, b) => num(b.cnt_base_red) - num(a.cnt_base_red)));
const total = computed(() => rows.value.reduce((sum, item) => sum + num(item.cnt_base_red), 0));
const share = (value) => getFloat(percent(value, total.value));

const isModalOpen = ref(false);
const selected = ref(null);
const selectedParties = computed(() => sumParties(selected.value ? [selected.value] : [], 'base'));
const selectedTotal = computed(() => selectedParties.value.reduce((sum, p) => sum + p.value, 0));

function openModal(item) {
  selected.value = item;
  isModalOpen.value = true;
}
</script>
