// Газрын зургийн горимын хуваалцсан төлөв (Map.vue, MapUB.vue, MapUBKhoroo.vue, MapLegend.vue, index.vue).
//   mode: 'leading' — тэргүүлж буй нам (өнгө = нам, тодрол = 1 ба 2-р байрын зөрүү)
//         'party'   — нэг намын дэмжлэг (party-ийн %, quantile шатлал)
//         'voters'  — сонгогчийн тоо (бодит, 3-р шат)
//   party: 'red' (МАН) | 'blue' (АН) | 'busad' (Бусад) | 'saaral' (Шийдээгүй)
import { ref } from 'vue';

export const mapMode = ref('leading');
export const mapParty = ref('red');

export const PARTIES = [
  { key: 'red', label: 'МАН', color: '#d7263d' },
  { key: 'blue', label: 'АН', color: '#1b6ac9' },
  { key: 'busad', label: 'Бусад', color: '#f2a541' },
  { key: 'saaral', label: 'Шийдээгүй', color: '#8c8c8c' },
];

export function useMapMode() {
  return { mapMode, mapParty, PARTIES };
}
