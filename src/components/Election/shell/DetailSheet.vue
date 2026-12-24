<!-- Утсан дээрх дэлгэрэнгүй самбар: доод "Дэлгэрэнгүй" бариул → bottom sheet. -->
<template>
  <button type="button" class="sheet-handle" @click="open = true">
    <span class="sheet-handle__bar" aria-hidden="true" />
    <span class="sheet-handle__text">Дэлгэрэнгүй<template v-if="title"> · {{ title }}</template></span>
  </button>
  <a-drawer
    v-model:open="open"
    placement="bottom"
    height="80dvh"
    :title="title || 'Дэлгэрэнгүй'"
    :body-style="{ padding: 0, overflowY: 'auto' }"
    @after-open-change="onOpenChange"
  >
    <slot />
  </a-drawer>
</template>

<script setup>
import { ref } from 'vue';

defineProps({ title: { type: String, default: '' } });
const open = ref(false);

// Drawer нээгдсэний дараа график өөрийн өргөнийг дахин тооцно.
function onOpenChange(isOpen) {
  if (isOpen) window.dispatchEvent(new Event('resize'));
}
</script>

<style scoped>
.sheet-handle {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 950;
  display: flex; flex-direction: column; align-items: center; gap: 4px;
  padding: 6px 12px calc(8px + env(safe-area-inset-bottom));
  background: #fff; border: 0; border-top: 1px solid #e5e7eb; border-radius: 14px 14px 0 0;
  box-shadow: 0 -4px 14px rgba(0, 0, 0, .1); cursor: pointer;
}
.sheet-handle__bar { width: 36px; height: 4px; border-radius: 2px; background: #d9d9d9; }
.sheet-handle__text { font-size: 14px; font-weight: 600; color: rgba(0, 0, 0, .85); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
