<template>
  <div>
    <TopMenu @dateSelected="handleDateSelected"
             :selectionType="selectionType"
             :selectionFeatures="selectionFeatures"
             :selectionFeature="selectionFeature"

    />
    <div class="grid grid-cols-12 gap-2">
      <div class="col-span-12 lg:col-span-8 dashboard-page">
        <div class="grid-cols-1 h-full w-full left-part relative">
          <Map
            @objectSelected="objectSelected"
            @only-oron-nutag-changed="onlyOronNutagChanged"
            v-if="selectionType === 'country' || selectionType === 'section' || selectionType === 'province' || selectionType === 'soum'"
            :selectionType="selectionType" :selectionFeature="selectionFeature"
          />
          <MapUBKhoroo
            @objectSelected="objectSelected"
            :selectionType="selectionType" :selectionFeature="selectionFeature"
            v-if="selectionType === 'section-ub' || selectionType === 'khoroo'"
          />
          <SummaryBar :selectionType="selectionType" :selectionFeature="selectionFeature"/>
          <div class="bottom-part overflow-hidden">
            <BottomBar
              :selectionType="selectionType"
              :selectionFeature="selectionFeature"
              :selectionFeatures="selectionFeatures"
              :selectedDate="selectedDate"
            ></BottomBar>
          </div>
        </div>
      </div>
      <div class="col-span-12 lg:col-span-4 bg-white flex flex-col items-center side-part">
        <div style="height: 50%; width: 100%" v-if="!onlyOronNutag && selectionType === 'country'">
          <MapUB @objectSelected="objectSelected"></MapUB>
        </div>
        <div :style="`height: ${onlyOronNutag || selectionType !== 'country' ? 100 : 50}%; width: 100%; overflow-y:auto`" class="border-t-2">
          <SideBar
            :onlyOronNutag="onlyOronNutag || selectionType !== 'country'"
            :selectionType="selectionType"
            :selectionFeatures="selectionFeatures"
            :selectionFeature="selectionFeature"
          ></SideBar>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import Api from "~/api";
import {ref} from 'vue';
import TopMenu from '~/components/Election/TopMenu.vue';
import SummaryBar from '~/components/Election/SummaryBar';
import SideBar from '~/components/Election/SideBar.vue';
import BottomBar from '~/components/Election/BottomBar.vue';
import MapUB from '~/components/Election/MapUB.vue';
import Map from '~/components/Election/Map.vue';
import MapUBKhoroo from '~/components/Election/MapUBKhoroo.vue';

const selectionType = ref('country');
const selectionFeature = ref(null);
const selectedDate = ref(null);
const selectionFeatures = ref([]);
const onlyOronNutag = ref(false);

function onlyOronNutagChanged(v) {
  onlyOronNutag.value = v;
}

function objectSelected(sType, feature, features) {

  selectionType.value = sType;
  selectionFeature.value = feature;
  selectionFeatures.value = features;

  callData();
}

function handleDateSelected(date) {
  selectedDate.value = date;

  callData();
}

function callData(){
  if(selectionType.value === 'country'){
    Api.getCountryData(selectedDate.value)
  } else if(selectionType.value === 'section' || selectionType.value === 'section-ub'){
    Api.getSectionData(selectionFeature.value.section, selectedDate.value)
  } else if(selectionType.value === 'province'){
    Api.getAimagDuuregData(selectionFeature.value.id, selectedDate.value)
  }
}

definePageMeta({
  layout: 'form',
})
</script>
