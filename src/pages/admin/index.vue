<template>
  <div class="dash" :style="{ '--dash-header': `${headerHeight}px` }">
    <div ref="headerEl" class="dash-top">
      <DashboardHeader :crumbs="crumbs" @navigate="navigateToCrumb">
        <SearchBox @select="handleSearchSelect" />
        <ExportMenu
          :level="selectionType"
          :name="currentTitle"
          :date="selectedDate"
          :features="selectionFeatures"
        />
        <TopMenu
          @dateSelected="handleDateSelected"
          @refresh="handleRefresh"
          :selectionType="selectionType"
          :selectionFeatures="selectionFeatures"
          :selectionFeature="selectionFeature"
        />
      </DashboardHeader>
    </div>

    <main class="dash-main">
      <div class="dash-left">
        <div class="dash-map">
          <Map
            v-if="isMainMap"
            :selectionType="selectionType"
            :selectionFeature="selectionFeature"
            @objectSelected="objectSelected"
            @only-oron-nutag-changed="onlyOronNutagChanged"
          />
          <MapUBKhoroo
            v-else
            :selectionType="selectionType"
            :selectionFeature="selectionFeature"
            @objectSelected="objectSelected"
          />
        </div>
        <div class="dash-summary">
          <SummaryBar :selectionType="selectionType" :selectionFeature="selectionFeature"/>
        </div>
        <div class="dash-bottom">
          <BottomBar
            :selectionType="selectionType"
            :selectionFeature="selectionFeature"
            :selectionFeatures="selectionFeatures"
            :selectedDate="selectedDate"
            :refreshTick="refreshTick"
          />
        </div>
      </div>

      <aside v-if="!isPhone || showMiniMap" class="dash-side">
        <div v-if="showMiniMap" class="dash-mini-map">
          <MapUB @objectSelected="objectSelected"/>
        </div>
        <div v-if="!isPhone" class="dash-detail">
          <SideBar v-bind="sideBarProps"/>
        </div>
      </aside>
    </main>

    <DetailSheet v-if="isPhone" :title="currentTitle">
      <SideBar v-bind="sideBarProps"/>
    </DetailSheet>
  </div>
</template>

<script setup>
import {computed, defineAsyncComponent, ref} from 'vue';
import {useElementSize, useMediaQuery} from '@vueuse/core';
import Api from "~/api";
import TopMenu from '~/components/Election/TopMenu.vue';
import SummaryBar from '~/components/Election/SummaryBar.vue';
import SideBar from '~/components/Election/SideBar.vue';
import BottomBar from '~/components/Election/BottomBar.vue';
import {DASH_ROOT, ROOT_LABEL} from '~/components/Election/scope';
import DashboardHeader from '~/components/Election/shell/DashboardHeader.vue';
import DetailSheet from '~/components/Election/shell/DetailSheet.vue';
import SearchBox from '~/components/Election/shell/SearchBox.vue';
import ExportMenu from '~/components/Election/shell/ExportMenu.vue';
import {searchPath} from '~/components/Election/shell/searchPath';

// Нийслэлийн горимд улсын зураг огт ачаалагдахгүй.
const MapUBKhoroo = defineAsyncComponent(() => import('~/components/Election/MapUBKhoroo.vue'));
const Map = defineAsyncComponent(() => import('~/components/Election/Map.vue'));
const MapUB = defineAsyncComponent(() => import('~/components/Election/MapUB.vue'));

const LEVELS = {country: 0, capital: 0, section: 1, 'section-ub': 1, province: 2, soum: 3, khoroo: 3};
const isRoot = (sType) => LEVELS[sType] === 0;

const selectionType = ref(DASH_ROOT);
const selectionFeature = ref(null);
const selectionFeatures = ref([]);
const selectedDate = ref(null);
const onlyOronNutag = ref(false);
const refreshTick = ref(0);
// Навигацийн стек: түвшин бүрд нэг {sType, feature, features}. Эхнийх нь үргэлж улс/нийслэл.
const history = ref([{sType: DASH_ROOT, feature: null, features: []}]);

const isPhone = useMediaQuery('(max-width: 767px)');
const headerEl = ref(null);
const {height: headerHeight} = useElementSize(headerEl, {width: 0, height: 48}, {box: 'border-box'});

const isMainMap = computed(() => !['capital', 'section-ub', 'khoroo'].includes(selectionType.value));
const showMiniMap = computed(() => !onlyOronNutag.value && selectionType.value === 'country');

const sideBarProps = computed(() => ({
  onlyOronNutag: onlyOronNutag.value || selectionType.value !== 'country' || DASH_ROOT === 'capital',
  selectionType: selectionType.value,
  selectionFeatures: selectionFeatures.value,
  selectionFeature: selectionFeature.value,
  refreshTick: refreshTick.value,
}));

function labelOf({sType, feature}) {
  if (isRoot(sType)) return sType === 'capital' ? ROOT_LABEL : 'Улс';
  const name = feature?.name_MN || feature?.NAME || feature?.name;
  if (LEVELS[sType] === 1) return `${feature?.section}-р бүс`;
  if (sType === 'province') return name ? `${name} аймаг` : 'Аймаг';
  if (sType === 'soum') return name ? `${name} сум` : 'Сум';
  return name ? `${name}` : 'Хороо';
}

const crumbs = computed(() => history.value.map(labelOf));
const currentTitle = computed(() => isRoot(selectionType.value) ? '' : crumbs.value[crumbs.value.length - 1]);

function onlyOronNutagChanged(v) {
  onlyOronNutag.value = v;
}

function apply({sType, feature, features}) {
  selectionType.value = sType;
  selectionFeature.value = feature;
  selectionFeatures.value = features;
  callData();
}

const unitKey = (sType, feature) => [sType, feature?.section, feature?.id, feature?.soumId, feature?.khorooId, feature?.name].join('|');

function objectSelected(sType, feature = null, features = []) {
  // Зургийн компонент ижил нэгжийг (ачаалж дуусаад) дахин мэдээлдэг — өгөгдлийг давхар татахгүй.
  if (unitKey(sType, feature) === unitKey(selectionType.value, selectionFeature.value)) {
    if (features?.length) {
      selectionFeatures.value = features;
      history.value[history.value.length - 1].features = features;
    }
    return;
  }
  const level = LEVELS[sType] ?? 0;
  const entry = {sType, feature, features};
  history.value = [...history.value.filter((e) => LEVELS[e.sType] < level), entry];
  apply(entry);
  if (isPhone.value) window.scrollTo({top: 0, behavior: 'smooth'});
}

function navigateToCrumb(index) {
  history.value = history.value.slice(0, index + 1);
  apply(history.value[index]);
}

let searchSequence = 0;

async function handleSearchSelect(hit) {
  const ticket = ++searchSequence;
  const path = await searchPath(hit);
  if (ticket !== searchSequence) return;
  const target = path[path.length - 1];
  // Аль хэдийн харж буй нэгж бол зөвхөн breadcrumb-ийг гүйцээнэ.
  const same = unitKey(target.sType, target.feature) === unitKey(selectionType.value, selectionFeature.value);
  if (same) target.features = selectionFeatures.value;
  history.value = path;
  if (!same) apply(target);
  if (isPhone.value) window.scrollTo({top: 0, behavior: 'smooth'});
}

function handleDateSelected(date) {
  selectedDate.value = date;
  callData();
}

function handleRefresh() {
  if (!selectedDate.value) return;
  callData();
  refreshTick.value++;
}

async function callData() {
  // Огноо мэдэгдэхээс өмнө дуудвал /api/.../null болно.
  const date = selectedDate.value;
  if (!date) return;

  const type = selectionType.value;
  const feature = selectionFeature.value;
  try {
    if (type === 'capital') {
      await Api.getCapitalData(date);
    } else if (type === 'country') {
      await Api.getCountryData(date);
    } else if (type === 'section' || type === 'section-ub') {
      await Api.getSectionData(feature.section, date);
    } else if (type === 'province' && feature.id != null) {
      // Зөвхөн нэрээр сонгосон аймгийн id-г зураг олж дахин мэдээлдэг.
      await Api.getAimagDuuregData(feature.id, date);
    } else if (type === 'soum') {
      // Сумын id = аймаг × 100 + n
      await Api.getAimagDuuregData(feature.aimag_id ?? Math.floor(Number(feature.id) / 100), date);
    }
  } catch (e) {
    // Алдааны төлвийг блокууд electionStatus-аас уншиж харуулна.
  }
}

definePageMeta({
  layout: 'form',
})
</script>
