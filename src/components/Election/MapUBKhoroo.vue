<template>
  <div class="map row-span-5 relative">
    <div class="flex justify-center flex-col items-center space-x-2  absolute bottom-0 left-1 z-20">

<!--      <div>-->
<!--        Улаанбаатар: {{props.selectionFeature.section}} -р бүс-->
<!--      </div>-->
      <div class="flex justify-center items-center space-x-2">
        <!-- 0-10% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-white border border-gray-300"></div>
          <span class="text-xxs  mt-1">0-10%</span>
        </div>
        <!-- 10-20% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-red-100"></div>
          <span class="text-xxs  mt-1">10-20%</span>
        </div>
        <!-- 20-30% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-red-200"></div>
          <span class="text-xxs  mt-1">20-30%</span>
        </div>
        <!-- 30-40% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-red-300"></div>
          <span class="text-xxs  t-xs mt-1">30-40%</span>
        </div>
        <!-- 40-50% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-red-400"></div>
          <span class="text-xxs  mt-1">40-50%</span>
        </div>
        <!-- 50-60% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-red-500"></div>
          <span class="text-xxs  mt-1">50-60%</span>
        </div>
        <!-- 60-100% -->
        <div class="flex flex-col items-center">
          <div class="w-8 h-8 bg-red-600" ></div>
          <span class="text-xxs  mt-1">60-100%</span>
        </div>
      </div>
    </div>
    <div id="map" class="z-10"></div>

  </div>
</template>
<script setup>

import {onMounted, ref, watch, defineEmits, defineProps} from "vue";
import L from 'leaflet';
import "leaflet/dist/leaflet.css";
import * as d3 from 'd3';

const props = defineProps({
  selectionType: String,
  selectionFeature: Object,
});

import {getStyle, getStyleProvince, redStyle, whiteStyle} from "~/components/Election/mapStyle";
import {electionData} from "~/store/useSiteSettings";

L.Tooltip.prototype._animateZoom = function (e) {
  if (!this._map) {
    return;
  }
  let pos = this._map._latLngToNewLayerPoint(this._latlng, e.zoom, e.center);
  this._setPosition(pos);
};

L.Tooltip.prototype._updatePosition = function () {
  if (!this._map) {
    return;
  }
  let pos = this._map.latLngToLayerPoint(this._latlng);
  this._setPosition(pos);
};
const onlyOronNutag = ref(false);
const map = ref(null);
const sectionLayer = ref(null);
const provinceLayer = ref(null);
const soumLayer = ref(null);
const selectedSection = ref(null);
const selectedProvince = ref(null);

const backButtonCountry = L.control({position: 'bottomright'});
const backButtonSection = L.control({position: 'bottomright'});

backButtonCountry.onAdd = function () {
  const div = L.DomUtil.create('div', '');
  div.innerHTML =  `<a href="#" title="Тойргоор харах" class="map-back-btn">Монголс улс, Улаанбаатар Хот</a>`;
  div.onclick = function () {
    map.value.removeControl(backButtonCountry);
    map.value.removeControl(backButtonSection);
    emit('objectSelected', 'country', null);  // Emit event with section properties
  };
  return div;
};
backButtonSection.onAdd = function () {
  const div = L.DomUtil.create('div', '');
  console.log(props)
  div.innerHTML = `<a href="#" className="px-2">${props.selectionFeature.section}-р бүс ${props.selectionFeature.name}</a>`;
  div.onclick = function () {
    if(props.selectionType !== 'ub-section') {
      map.value.removeLayer(soumLayer.value);
      map.value.removeControl(backButtonSection);

      selectedProvince.value = null;


      map.value.addLayer(provinceLayer.value);

      map.value.fitBounds(provinceLayer.value.getBounds()); // Reset view to show all provinces
    }

  };
  return div;
};
const emit = defineEmits(['objectSelected']);



function loadSoums(name) {
  d3.json('/election/map/soums/' + name + '.json').then((soumData) => {
    soumLayer.value = L.geoJSON(soumData, {
      onEachFeature: onEachSoum,
      style: redStyle // Apply the default style to soums
    }).addTo(map.value);

    // Add a button to go back to province view



  });
}

function onEachSoum(feature, layer) {
  // layer.bindTooltip(soumTooltip(feature), {permanent: false, sticky: true, direction: 'auto'});
  // Add any soum-specific interactions here

  layer.on('click', (e) => {

    emit('objectSelected', 'soum', feature.properties);  // Emit event with section properties
    L.DomEvent.stopPropagation(e);
  });
}

function onEachProvince(feature, layer) {
  // layer.bindTooltip(provinceTooltip(feature), {permanent: false, sticky: true, direction: 'auto'});

  layer.on('click', (e) => {

    map.value.removeLayer(provinceLayer.value);

    selectedProvince.value = feature.properties.name_MN
    loadSoums(feature.properties.name);
    map.value.fitBounds(layer.getBounds()); // Zoom to the selected province

    // Close any open tooltips
    map.value.eachLayer(function (l) {
      if (l.getTooltip && l.getTooltip()) {
        l.closeTooltip();
      }
    });
    emit('objectSelected', 'province', feature.properties);  // Emit event with section properties
    L.DomEvent.stopPropagation(e);

  });
}

function loadProvinces(section) {
  d3.json('/election/map/' + section + '.json').then((soumData) => {
    provinceLayer.value = L.geoJSON(soumData, {
      onEachFeature: onEachProvince,
      style: redStyle // Apply the default style to soums
    }).addTo(map.value);

    // Add a button to go back to province view


    backButtonCountry.addTo(map.value);
  });
}

function onEachSection(feature, layer) {

 const percent = Math.floor(Math.random() * 20) + 30;
  layer.bindTooltip(`${feature.properties.name}`, {permanent: false, sticky: true, direction: 'auto'});

  // Adding label to each section
  // const center = getPolygonCenter(feature.geometry.coordinates[0][0]);
  // const label = L.marker(center, {
  //   icon: L.divIcon({
  //     className: 'label',
  //     html: `${feature.properties.section}-р бүс`,
  //     iconSize: [60, 40],
  //     iconAnchor: [30, 20] // Center the label icon
  //   })
  // }).addTo(map.value);

  layer.on('click', (e) => {

    // map.value.removeLayer(sectionLayer.value);
    //
    // selectedSection.value = feature.properties.section
    // loadProvinces(feature.properties.section);
    // map.value.fitBounds(layer.getBounds()); // Zoom to the selected province
    //
    // // Close any open tooltips
    // map.value.eachLayer(function (l) {
    //   if (l.getTooltip && l.getTooltip()) {
    //     l.closeTooltip();
    //   }
    // });
    // emit('objectSelected', 'section', feature.properties);  // Emit event with section properties
    // L.DomEvent.stopPropagation(e);

  });
}

function initMap() {

  // Initialize the map
  map.value = L.map('map').setView([46.8625, 103.8467], 5);

  // Add a tile layer
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 19,
  }).addTo(map.value);




  d3.json('/election/map/khoroo.geojson').then((provinceData) => {

    let features = [];
    if(props.selectionFeature.section === "8"){
      features = provinceData.features.filter(f=>f.properties.name_desc === 'Баянзүрх');
    } else if(props.selectionFeature.section === "9"){
      features = provinceData.features.filter(f=>f.properties.name_desc === 'Баянгол');
    } else if(props.selectionFeature.section === "10"){
      features = provinceData.features.filter(f=>f.properties.name_desc === 'Сүхбаатар' || f.properties.name_desc === 'Чингэлтэй');
    } else if(props.selectionFeature.section === "11"){
      features = provinceData.features.filter(f=>f.properties.name_desc === 'Сонгинохайрхан');
    }else if(props.selectionFeature.section === "12"){
      features = provinceData.features.filter(f=>f.properties.name_desc === 'Хан-Уул');
    }else if(props.selectionFeature.section === "13"){
      features = provinceData.features.filter(f=>f.properties.name_desc === 'Багануур' || f.properties.name_desc === 'Багахангай' || f.properties.name_desc === 'Налайх');
    }

    backButtonCountry.addTo(map.value);
    backButtonSection.addTo(map.value);
    sectionLayer.value = L.geoJSON({
      ...provinceData,
      features:features
    }, {
      onEachFeature: onEachSection,
      style: (f)=>getStyleProvince(f, electionData.value)
    }).addTo(map.value);

    emit('objectSelected', 'section-ub', props.selectionFeature, features);  // Emit event with section properties


    map.value.fitBounds(sectionLayer.value.getBounds());
  });
}


// Хорооны давхаргыг section-ub өгөгдөл ирэхээс өмнө будчихдаг — өгөгдөл ирэх бүрт дахин будна.
watch(electionData, (rows) => {
  sectionLayer.value?.setStyle((f) => getStyleProvince(f, Array.isArray(rows) ? rows : []));
});

onMounted(() => {
  initMap();
});
</script>



<style scoped>

</style>
