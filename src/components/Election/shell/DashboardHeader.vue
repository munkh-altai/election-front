<template>
  <header class="dash-header">
    <h1 class="dash-header__title">
      <img src="/election/election.png" alt="" />
      <span class="dash-header__full">{{ ROOT_TITLE }}</span>
      <span class="dash-header__short">Аналитик 2027</span>
    </h1>
    <Breadcrumbs class="dash-header__crumbs" :items="crumbs" @navigate="(i) => $emit('navigate', i)" />
    <a-tooltip v-if="anyDemo" title="Зарим үзүүлэлт жишээ (зохиомол) өгөгдөл — бодит үр дүн биш">
      <span class="dash-header__demo">ДЕМО өгөгдөл агуулсан</span>
    </a-tooltip>
    <div class="dash-header__tools"><slot /></div>
    <UserMenu class="dash-header__user" />
  </header>
</template>

<script setup>
import Breadcrumbs from './Breadcrumbs.vue';
import UserMenu from './UserMenu.vue';
import { useMeta } from '~/composables/useMeta';
import { ROOT_TITLE } from '~/components/Election/scope';

defineProps({ crumbs: { type: Array, required: true } });
defineEmits(['navigate']);
const { anyDemo } = useMeta();
</script>

<style scoped>
.dash-header {
  display: grid; align-items: center; column-gap: 12px; padding: 4px 8px; min-height: 48px;
  grid-template-columns: auto minmax(0, 1fr) auto auto auto;
  grid-template-areas: "title crumbs demo tools user";
  background: #fff; border-bottom: 1px solid #e5e7eb; color: rgba(0, 0, 0, .85);
}
.dash-header__title { grid-area: title; display: flex; align-items: center; gap: 8px; margin: 0; font-size: 15px; font-weight: 700; white-space: nowrap; }
.dash-header__title img { width: 26px; height: 26px; object-fit: contain; }
.dash-header__short { display: none; }
.dash-header__crumbs { grid-area: crumbs; }
.dash-header__demo { grid-area: demo; font-size: 11px; font-weight: 600; color: #ad4e00; background: #fff7e6; border: 1px solid #ffd591; border-radius: 4px; padding: 1px 6px; white-space: nowrap; }
.dash-header__tools { grid-area: tools; position: relative; display: flex; align-items: center; justify-content: flex-end; gap: 6px; min-width: 0; }
.dash-header__user { grid-area: user; }

@media (max-width: 1599px) {
  .dash-header {
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    grid-template-areas: "title demo . user" "crumbs crumbs tools tools";
  }
  .dash-header__demo { justify-self: start; }
}
@media (max-width: 1023px) {
  .dash-header {
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: "title demo user" "crumbs crumbs crumbs" "tools tools tools";
  }
}
@media (max-width: 767px) {
  .dash-header { column-gap: 8px; }
  .dash-header__full { display: none; }
  .dash-header__short { display: inline; }
  .dash-header__demo { justify-self: end; font-size: 10px; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
  .dash-header__tools { gap: 4px; }
}
</style>
