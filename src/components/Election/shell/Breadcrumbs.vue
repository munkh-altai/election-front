<!-- Улс › Бүс › Аймаг/Дүүрэг › Сум/Хороо. Өмнөх түвшин дээр дарж буцна. -->
<template>
  <nav ref="el" class="crumbs" aria-label="Байршил">
    <ol>
      <li v-for="(c, i) in items" :key="i">
        <span v-if="i" class="crumbs__sep" aria-hidden="true">›</span>
        <span v-if="i === items.length - 1" class="crumbs__current" aria-current="page">{{ c }}</span>
        <button v-else type="button" class="crumbs__link" @click="$emit('navigate', i)">{{ c }}</button>
      </li>
    </ol>
  </nav>
</template>

<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({ items: { type: Array, required: true } });
defineEmits(['navigate']);
const el = ref(null);

// Нарийн дэлгэц дээр одоогийн (хамгийн баруун) түвшин харагдаж байх ёстой.
watch(() => props.items.join('|'), async () => {
  await nextTick();
  if (el.value) el.value.scrollLeft = el.value.scrollWidth;
});
</script>

<style scoped>
.crumbs { overflow-x: auto; white-space: nowrap; scrollbar-width: none; min-width: 0; }
.crumbs::-webkit-scrollbar { display: none; }
.crumbs ol { display: flex; align-items: center; margin: 0; padding: 0; list-style: none; }
.crumbs li { display: flex; align-items: center; }
.crumbs__sep { padding: 0 4px; color: #bfbfbf; }
.crumbs__link { background: none; border: 0; padding: 4px 2px; cursor: pointer; color: #1677ff; font-size: 13px; }
.crumbs__link:hover { text-decoration: underline; }
.crumbs__current { font-size: 13px; font-weight: 600; padding: 4px 2px; }
</style>
