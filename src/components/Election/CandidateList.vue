<template>
  <div class="p-2 h-full overflow-y-auto bg-white">
    <div class="flex flex-wrap items-center gap-2 mb-2">
      <DemoBadge metric="candidates" />
      <span class="text-xs text-gray-500">Жишээ жагсаалт: бодит нэр дэвшигчдийн нэрс ороогүй.</span>
    </div>
    <BlockState :empty="!count" empty-text="Нэр дэвшигчийн жагсаалт алга">
      <ul class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1">
        <li v-for="n in count" :key="n" class="rounded p-1 shadow bg-gray-100 text-xs">
          Нэр дэвшигч {{ n }}
        </li>
      </ul>
    </BlockState>
  </div>
</template>

<script setup>
import BlockState from '~/components/Election/ui/BlockState.vue';
import DemoBadge from '~/components/Election/ui/DemoBadge.vue';

defineProps({
  // Жагсаалтын жишээ байрны тоо.
  count: { type: Number, default: 48 },
});
</script>
