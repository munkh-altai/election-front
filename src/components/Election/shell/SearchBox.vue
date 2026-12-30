<!-- Бүс, аймаг, сум, хороо хайх. Утсан дээр дүрс товч → дэлгэгддэг талбар. -->
<template>
  <a-button v-if="isPhone && !expanded" aria-label="Хайх" title="Хайх" @click="expand">
    <template #icon><SearchOutlined /></template>
  </a-button>
  <div v-else class="search-box" :class="{ 'search-box--overlay': isPhone }">
    <a-select
      ref="select"
      v-model:value="value"
      show-search
      class="search-box__select"
      placeholder="Аймаг, сум, хороо хайх"
      aria-label="Нэгж хайх"
      :show-arrow="false"
      :filter-option="false"
      :options="options"
      :not-found-content="emptyText"
      :dropdown-match-select-width="isPhone ? true : 340"
      @search="onSearch"
      @select="onSelect"
      @blur="onBlur"
    >
      <template #option="{ hit }">
        <div class="search-box__option">
          <b>{{ hit.name }}</b>
          <span v-if="hit.parent_name"> · {{ hit.parent_name }}</span>
          <span class="search-box__level"> · {{ LEVEL_LABELS[hit.level] }}</span>
        </div>
      </template>
    </a-select>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { useMediaQuery } from '@vueuse/core';
import { SearchOutlined } from '@ant-design/icons-vue';
import axios from '~/plugins/core/axios';
import { DASH_ROOT } from '~/components/Election/scope';

const LEVEL_LABELS = { zone: 'Бүс', aimag: 'Аймаг', soum: 'Сум', khoroo: 'Хороо' };

const emit = defineEmits(['select']);
const isPhone = useMediaQuery('(max-width: 767px)');
const expanded = ref(false);
const select = ref(null);
const value = ref(undefined);
const query = ref('');
const hits = ref([]);
const loading = ref(false);
const error = ref('');
let timer = null;
let sequence = 0;

const options = computed(() => hits.value.map((hit) => ({
  value: `${hit.level}-${hit.code}-${hit.zone_id}`,
  hit,
})));

const emptyText = computed(() => {
  if (query.value.length < 2) return 'Нэрийн 2-оос дээш үсэг бичнэ үү';
  if (loading.value) return 'Хайж байна…';
  return error.value || 'Илэрц олдсонгүй';
});

function onSearch(text) {
  clearTimeout(timer);
  const ticket = ++sequence;
  query.value = text.trim().slice(0, 60);
  hits.value = [];
  error.value = '';
  loading.value = query.value.length >= 2;
  if (!loading.value) return;
  timer = setTimeout(async () => {
    try {
      const { data } = await axios.get('/api/search', { params: { q: query.value, scope: DASH_ROOT === 'capital' ? 'capital' : undefined } });
      if (ticket === sequence) hits.value = Array.isArray(data) ? data : [];
    } catch (e) {
      if (ticket === sequence) error.value = e?.response?.data?.error || 'Хайлт амжилтгүй боллоо. Дахин оролдоно уу.';
    } finally {
      if (ticket === sequence) loading.value = false;
    }
  }, 300);
}

async function onSelect(_, option) {
  emit('select', option.hit);
  await nextTick();
  value.value = undefined;
  onSearch('');
  select.value?.blur();
  expanded.value = false;
}

function onBlur() {
  expanded.value = false;
}

async function expand() {
  expanded.value = true;
  await nextTick();
  select.value?.focus();
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<style scoped>
.search-box { width: 220px; flex: none; }
.search-box__select { width: 100%; }
.search-box--overlay { position: absolute; inset: 0; z-index: 5; display: flex; align-items: center; width: auto; padding: 0 4px; background: #fff; }
.search-box__option { white-space: normal; line-height: 1.35; }
.search-box__level { color: #8c8c8c; }
</style>
