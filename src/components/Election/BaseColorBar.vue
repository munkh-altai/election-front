<!-- Сонгосон түвшний суурь өнгийн нэгдсэн харьцаа (100%-ийн нэг мөр зураас). -->
<template>
  <div class="p-2">
    <div class="flex items-center gap-2 mb-2">
      <span class="text-xs font-bold">Суурь өнгө</span>
      <DemoBadge metric="party_support" small />
    </div>
    <BlockState :loading="!total && (electionStatus.loading || !electionStatus.requested)"
                :error="!total && electionStatus.error" :empty="!total" @retry="retry">
      <div class="flex h-4 w-full overflow-hidden rounded bg-slate-100">
        <div v-for="p in parties" :key="p.key" :style="{ width: `${percent(p.value, total)}%`, background: p.color }"
             :title="`${p.label}: ${getNumber(p.value)}`" />
      </div>
      <div class="flex flex-wrap gap-x-3 mt-1 text-xs">
        <span v-for="p in parties" :key="p.key" :style="{ color: p.color }">
          {{ p.label }} {{ getFloat(percent(p.value, total)) }}%
        </span>
      </div>
    </BlockState>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';
import { percent, sumParties } from '~/components/Election/panels/partyData';
import Api, { electionStatus } from '~/api';
import { electionData } from '~/store/useSiteSettings';
import { getNumber, getFloat } from '~/utils/number';

const parties = computed(() => sumParties(electionData.value, 'base'));
const total = computed(() => parties.value.reduce((sum, p) => sum + p.value, 0));
const retry = () => Api.retryElectionData();
</script>
