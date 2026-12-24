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
      <div class="ml-auto sm:ml-0 flex flex-row sm:flex-col items-center sm:items-start gap-1">
        <div class="flex items-center gap-1">
          <span class="text-xs text-gray-500 whitespace-nowrap">Намын дэмжлэг</span>
          <DemoBadge metric="party_support" small />
        </div>
        <div class="flex items-center gap-1">
          <a-popover v-if="isPhone" trigger="click" placement="bottomRight" title="Харьцуулах огноо">
            <template #content>
              <a-select v-model:value="compareValue" class="w-40" size="small" allow-clear placeholder="Харьцуулахгүй"
                        aria-label="Харьцуулах огноо" :options="options" not-found-content="Өөр огноо алга"
                        :get-popup-container="popupContainer" />
            </template>
            <a-button size="small" :type="compareDate ? 'primary' : 'default'" aria-label="Харьцуулах">⇄</a-button>
          </a-popover>
          <a-select v-else v-model:value="compareValue" class="w-36" size="small" allow-clear placeholder="Харьцуулах"
                    aria-label="Харьцуулах огноо" :options="options" not-found-content="Өөр огноо алга" />
          <a-spin v-if="compareLoading" size="small" />
          <a-button v-else-if="compareError" size="small" type="link" danger class="!px-0"
                    title="Харьцуулах өгөгдөл татаж чадсангүй" @click="reloadCompare">
            Алдаа · Дахин
          </a-button>
          <span v-else-if="noData" class="text-xs text-gray-400">Өгөгдөл алга</span>
        </div>
        <a-button v-if="electionStatus.error" size="small" type="link" danger class="!px-0" @click="retry">
          Шинэчилж чадсангүй · Дахин
        </a-button>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-1 basis-full sm:basis-0 sm:flex-1">
        <div v-for="party in parties" :key="party.key" class="flex items-center justify-center gap-2 min-w-0">
          <RadialChart :percent="party.percent" :color="party.color" />
          <div class="flex flex-col leading-tight min-w-0" :style="{ color: party.color }">
            <span class="font-bold text-xs truncate">{{ party.label }}</span>
            <span class="text-sm">{{ getNumber(party.value) }}</span>
            <a-tooltip v-if="diff && diff[party.key] != null" :title="`${range}: хувийн нэгжийн өөрчлөлт`">
              <span class="text-[11px] font-semibold whitespace-nowrap cursor-help" :class="deltaClass(diff[party.key])">
                {{ deltaText(diff[party.key]) }}
              </span>
            </a-tooltip>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import RadialChart from '~/components/Election/RadialChart.vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import { useCompare } from '~/components/Election/panels/useCompare';
import { num, percent, sumParties } from '~/components/Election/panels/partyData';
import Api, { electionStatus } from '~/api';
import { electionData } from '~/store/useSiteSettings';
import { getNumber, getFloat } from '~/utils/number';

const props = defineProps({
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

const isPhone = useMediaQuery('(max-width: 767px)');
const {
  compareDate, options, loading: compareLoading, error: compareError, reload: reloadCompare, noData, deltas, range,
} = useCompare(props);
// Цэвэрлэхэд a-select undefined өгдөг; сонгоогүй үед placeholder харагдана.
const compareValue = computed({
  get: () => compareDate.value ?? undefined,
  set: (value) => { compareDate.value = value ?? null; },
});
// Түвшин солигдож байх үед store-д хуучин мөрүүд үлддэг тул зөрүүг нууна.
const diff = computed(() => (electionStatus.loading || electionStatus.error ? null : deltas(parties.value)));

const popupContainer = (trigger) => trigger.parentNode;
const deltaText = (d) => (d ? `${d > 0 ? '▲' : '▼'} ${getFloat(Math.abs(d))}` : '= 0.0');
const deltaClass = (d) => {
  if (!d) return 'text-gray-400';
  return d > 0 ? 'text-green-600' : 'text-red-600';
};
</script>

<style scoped>
.summary-bar { min-height: 60px; }
.summary-bar__state { width: 100%; }
.summary-bar__state :deep(.block-state__msg) { min-height: 48px; }
</style>
