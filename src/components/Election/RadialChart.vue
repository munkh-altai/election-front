<!-- Хувийн жижиг цагираг (SVG). percent = null бол "–". -->
<template>
  <svg class="radial" viewBox="0 0 36 36" role="img" :aria-label="label">
    <circle class="radial__track" cx="18" cy="18" r="15.5" />
    <circle v-if="value" cx="18" cy="18" r="15.5" fill="none" :stroke="color" stroke-width="4"
            pathLength="100" :stroke-dasharray="`${value} 100`" transform="rotate(-90 18 18)" />
    <text x="18" y="21.5" text-anchor="middle" :fill="color">{{ label }}</text>
  </svg>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  color: { type: String, default: '#8c8c8c' },
  percent: { type: [Number, String], default: null },
});

const value = computed(() => Math.min(100, Math.max(0, Number(props.percent) || 0)));
const label = computed(() => (props.percent === null || props.percent === '' ? '–' : `${Math.round(value.value)}%`));
</script>

<style scoped>
.radial { width: 44px; height: 44px; flex: none; }
.radial__track { fill: none; stroke: #e7e7e7; stroke-width: 4; }
.radial text { font-size: 9px; font-weight: 700; }
</style>
