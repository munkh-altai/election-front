<template>
  <a-tooltip v-if="show" :title="tip">
    <span class="demo-badge" :class="{ 'demo-badge--sm': small }">ДЕМО</span>
  </a-tooltip>
</template>

<script setup>
import { computed } from 'vue';
import { useMeta } from '~/composables/useMeta';

const props = defineProps({
  metric: { type: String, required: true },
  small: { type: Boolean, default: false },
});
const { isDemo, sources } = useMeta();
const show = computed(() => isDemo(props.metric));
const tip = computed(() => {
  const s = sources.value.find((x) => x.metric === props.metric);
  return (s?.note || 'Жишээ (зохиомол) өгөгдөл — бодит үр дүн биш') ;
});
</script>

<style scoped>
.demo-badge {
  display: inline-flex; align-items: center; padding: 0 6px; height: 18px;
  border-radius: 4px; font-size: 10px; font-weight: 700; letter-spacing: .04em;
  color: #ad4e00; background: #fff7e6; border: 1px solid #ffd591; vertical-align: middle; cursor: help;
}
.demo-badge--sm { height: 15px; font-size: 9px; padding: 0 4px; }
</style>
