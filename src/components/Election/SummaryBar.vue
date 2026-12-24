<template>
  <div class="summary-bar bg-white border-y-2 flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1">
    <div v-if="!rows.length" class="summary-bar__state">
      <BlockState :loading="loading" :error="electionStatus.error" empty empty-text="Нэгдсэн дүн алга" @retry="retry" />
    </div>
    <template v-else>
      <div class="flex flex-col leading-tight">
        <span class="text-xs text-gray-500">Сонгогчид</span>
        <span class="text-base font-bold text-gray-800">{{ getNumber(voters) }}</span>
      </div>
      <div class="flex items-center gap-1">
        <DemoBadge metric="party_support" small />
        <a-button v-if="electionStatus.error" size="small" type="link" danger @click="retry">
          Шинэчилж чадсангүй · Дахин
        </a-button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-1 basis-full sm:basis-0 sm:flex-1">
        <div v-for="party in parties" :key="party.key" class="flex items-center justify-center gap-2 min-w-0">
          <RadialChart :percent="party.percent" :color="party.color" />
          <div class="flex flex-col leading-tight min-w-0" :style="{ color: party.color }">
            <span class="font-bold text-xs truncate">{{ party.label }}</span>
            <span class="text-sm">{{ getNumber(party.value) }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import RadialChart from '~/components/Election/RadialChart.vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import { num, percent, sumParties } from '~/components/Election/panels/partyData';
import Api, { electionStatus } from '~/api';
import { electionData } from '~/store/useSiteSettings';
import { getNumber } from '~/utils/number';

defineProps({
  selectionType: String,
  selectionFeature: Object,
});

const rows = computed(() => (Array.isArray(electionData.value) ? electionData.value : []));
const loading = computed(() => electionStatus.loading || !electionStatus.requested);
const voters = computed(() => rows.value.reduce((sum, row) => sum + num(row.cnt_pupil), 0));
const parties = computed(() => {
  const totals = sumParties(rows.value, 'base');
  const total = totals.reduce((sum, p) => sum + p.value, 0);
  return totals.map((p) => ({ ...p, percent: total ? percent(p.value, total) : null }));
});

const retry = () => Api.retryElectionData();
</script>

<style scoped>
.summary-bar { min-height: 60px; }
.summary-bar__state { width: 100%; }
.summary-bar__state :deep(.block-state__msg) { min-height: 48px; }
</style>
