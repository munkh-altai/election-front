<!-- Блок бүрийн гурван төлөв: ачаалж байна / өгөгдөлгүй / алдаа. Агуулгыг default slot-д.
     <BlockState :loading="l" :error="e" :empty="!rows.length" @retry="fetch"> ... </BlockState> -->
<template>
  <div class="block-state">
    <div v-if="loading" class="block-state__msg"><a-spin size="small" /> <span>Ачаалж байна…</span></div>
    <div v-else-if="error" class="block-state__msg block-state__msg--err">
      <span>Өгөгдөл уншихад алдаа гарлаа</span>
      <a-button size="small" type="link" @click="$emit('retry')">Дахин оролдох</a-button>
    </div>
    <div v-else-if="empty" class="block-state__msg">{{ emptyText }}</div>
    <slot v-else />
  </div>
</template>

<script setup>
defineProps({
  loading: Boolean,
  error: { type: [Object, String, Boolean, Error], default: null },
  empty: Boolean,
  emptyText: { type: String, default: 'Энэ нэгжид өгөгдөл алга' },
});
defineEmits(['retry']);
</script>

<style scoped>
.block-state { width: 100%; }
.block-state__msg { display: flex; gap: 8px; align-items: center; justify-content: center; min-height: 80px; color: #8c8c8c; font-size: 13px; }
.block-state__msg--err { color: #cf1322; }
</style>
