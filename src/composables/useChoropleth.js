// Гурван газрын зургийн нийтлэг хэсэг: Leaflet map, OSM суурь, нэгжийн давхарга,
// tooltip/шошго, горим ба өгөгдөл өөрчлөгдөхөд дахин будах, хэмжээ өөрчлөгдөхийг дагах.
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { electionData } from '~/store/useSiteSettings';
import { mapMode, mapParty } from '~/composables/useMapMode';
import { useMeta } from '~/composables/useMeta';
import { buildScale, selectedStyle } from '~/components/Election/mapStyle';
import { unitTooltip } from '~/components/Election/mapTooltip';
import { LEVELS } from '~/components/Election/mapUtils';

// Давхарга устгагдсаны дараах zoom animation дээр tooltip алдаа өгдгөөс сэргийлнэ.
L.Tooltip.prototype._animateZoom = function (e) {
  if (!this._map) return;
  this._setPosition(this._map._latLngToNewLayerPoint(this._latlng, e.zoom, e.center));
};
L.Tooltip.prototype._updatePosition = function () {
  if (!this._map) return;
  this._setPosition(this._map.latLngToLayerPoint(this._latlng));
};

const media = (query) => {
  const list = window.matchMedia(query);
  const matches = ref(list.matches);
  const update = () => { matches.value = list.matches; };
  onMounted(() => list.addEventListener('change', update));
  onBeforeUnmount(() => list.removeEventListener('change', update));
  return matches;
};

/**
 * el — газрын зургийн контейнерийн template ref.
 * onReady — map үүссэний дараа дуудагдана.
 */
export function useChoropleth(el, { zoomControl = true, onReady } = {}) {
  const { isDemo } = useMeta();
  const isMobile = media('(max-width: 767px)');
  const isTouch = media('(hover: none)');
  const legend = shallowRef(null);

  let map = null;
  let layer = null;
  let labels = null;
  let view = null; // одоо харагдаж буй давхаргын тодорхойлолт
  let rowByKey = new Map();
  let armed = null; // мэдрэгчтэй дэлгэц: эхний товшилт tooltip, хоёр дахь нь нэвтэрнэ
  let observer = null;
  let lastWidth = 0;
  let fitTarget = null;
  let touched = false; // хэрэглэгч өөрөө zoom/чирсэн бол өндөр өөрчлөгдөхөд дахин тааруулахгүй
  let fitting = false;
  let fittedWithData = false;

  const keyOf = (feature) => String(feature.properties[LEVELS[view.level].prop]);
  const rowFor = (feature) => rowByKey.get(keyOf(feature));

  function restyle() {
    if (!layer) return;
    const { rep, column } = LEVELS[view.level];
    const rows = (Array.isArray(electionData.value) ? electionData.value : [])
      .filter((r) => Number(r.rep_id) === rep);
    rowByKey = new Map(rows.map((r) => [String(r[column]), r]));
    // Улсын түвшинд бүх 13 тойргоор (үндсэн ба УБ-ын жижиг зураг ижил шатлалтай байна),
    // бусад түвшинд зөвхөн харагдаж буй нэгжүүдээр.
    const shown = view.level === 'zone' ? rows : view.features.map(rowFor).filter(Boolean);
    const scale = buildScale(mapMode.value, mapParty.value, shown);
    legend.value = scale.legend;
    layer.setStyle((f) => {
      const style = scale.style(rowFor(f));
      return view.selectedId && keyOf(f) === view.selectedId ? { ...style, ...selectedStyle } : style;
    });
    layer.eachLayer((l) => {
      if (view.selectedId && keyOf(l.feature) === view.selectedId) l.bringToFront();
      // өгөгдөл ирэхээс өмнө нээгдсэн tooltip хуучин агуулгатай үлддэг
      if (l.isTooltipOpen?.()) l.getTooltip()?.update();
    });
  }

  function drawLabels() {
    labels?.clearLayers();
    if (!layer || !view.label || isMobile.value) return;
    layer.eachLayer((l) => {
      L.tooltip({ permanent: true, direction: 'center' })
        .setLatLng(l.getCenter())
        .setContent(view.label(l.feature))
        .addTo(labels);
    });
  }

  function fit() {
    if (!map || !fitTarget?.isValid()) return;
    // контейнерийн эцсийн хэмжээгээр тооцно
    map.invalidateSize({ animate: false });
    const { x, y } = map.getSize();
    if (!x || !y) return;
    // Утсан дээр бүх улс нарийн дэлгэцийг дүүргэхээр нарийн алхамтай, захгүй тааруулна.
    const tight = isMobile.value && view?.level === 'zone';
    map.options.zoomSnap = tight ? 0.05 : 0.25;
    fitting = true;
    map.fitBounds(fitTarget, { animate: false, padding: tight ? [2, 2] : [8, 8] });
    fitting = false;
    map.options.zoomSnap = 0.25;
  }

  const hasRows = () => Boolean(layer) && rowByKey.size > 0;

  function onData() {
    restyle();
    // эхний өгөгдөл ирэхэд эргэн тойрны блокууд өндрөө өөрчилдөг
    if (fittedWithData || !hasRows()) return;
    fittedWithData = true;
    requestAnimationFrame(() => { if (!touched) fit(); });
  }

  function clear() {
    armed = null;
    labels?.clearLayers();
    if (layer) map.removeLayer(layer);
    layer = null;
  }

  /**
   * next = { level, features, name(f), subtitle?(f), label?(f), hint?, onSelect?(f), selectedId? }
   */
  function show(next) {
    if (!map) return;
    clear();
    view = { ...next, selectedId: next.selectedId ? String(next.selectedId) : null };
    layer = L.geoJSON({ type: 'FeatureCollection', features: view.features }, {
      onEachFeature(feature, l) {
        l.bindTooltip(() => unitTooltip({
          name: view.name(feature),
          subtitle: view.subtitle?.(feature),
          row: rowFor(feature),
          isDemo: isDemo('party_support'),
          hint: view.onSelect ? (isTouch.value ? 'Дахин товшиж дэлгэрэнгүй үзнэ' : view.hint) : '',
        }), { sticky: !isTouch.value, direction: 'auto' });
        if (!view.onSelect) return;
        l.on('click', () => {
          if (isTouch.value && armed !== l) {
            armed = l;
            l.openTooltip();
            return;
          }
          view.onSelect(feature);
        });
      },
    }).addTo(map);
    restyle();

    let bounds = layer.getBounds();
    layer.eachLayer((l) => {
      // сонгосон нэгжийг орчны нь хамт харуулна
      if (view.selectedId && keyOf(l.feature) === view.selectedId) bounds = l.getBounds().pad(0.8);
    });
    fitTarget = bounds;
    touched = false;
    fittedWithData = hasRows();
    fit();
    // шинэ байрлал (flex өндөр, font) тогтсоны дараа дахин
    requestAnimationFrame(() => { if (!touched) fit(); });
    drawLabels();
  }

  onMounted(() => {
    map = L.map(el.value, { zoomControl: false, zoomSnap: 0.25 }).setView([46.8625, 103.8467], 5);
    // баруун доод буланг глобал CSS (map.scss) толгой хэсэгт шилжүүлдэг тул zoom-ыг баруун дээр тавина
    if (zoomControl) L.control.zoom({ position: 'topright' }).addTo(map);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);
    labels = L.layerGroup().addTo(map);

    map.on('dragstart', () => { touched = true; });
    map.on('zoomstart', () => { if (!fitting) touched = true; });

    observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      map.invalidateSize({ animate: false });
      // утасны хаягийн мөр өндрийг өөрчлөхөд хэрэглэгчийн zoom-ыг алдагдуулахгүй
      if (Math.round(width) !== lastWidth) touched = false;
      lastWidth = Math.round(width);
      if (!touched) fit();
    });
    observer.observe(el.value);
    onReady?.(map);
  });

  onBeforeUnmount(() => {
    observer?.disconnect();
    map?.stop();
    map?.remove();
    map = null;
    layer = null;
  });

  watch(electionData, onData);
  watch([mapMode, mapParty], restyle);
  watch(isMobile, drawLabels);

  return { legend, isMobile, show, clear };
}
