// /api/meta-г нэг л удаа татаж, аль үзүүлэлт ДЕМО болохыг бүх компонентод хуваалцана.
// metric нэрс (data_source): voters, demography (бодит); party_support, social_color,
// sector, malchin, birthplace, candidates, party_members, growth (демо).
import { ref, computed } from 'vue';
import axios from '~/plugins/core/axios';

const sources = ref([]);
const electionDate = ref(null);
const loaded = ref(false);
const error = ref(null);
let pending = null;

function load() {
  if (!pending) {
    pending = axios.get('/api/meta')
      .then(({ data }) => {
        sources.value = Array.isArray(data?.sources) ? data.sources : [];
        electionDate.value = data?.election_date || null;
        loaded.value = true;
      })
      .catch((e) => { error.value = e; pending = null; });
  }
  return pending;
}

export function useMeta() {
  load();
  const byMetric = computed(() => Object.fromEntries(sources.value.map((s) => [s.metric, s])));
  // Мэдээлэл ирээгүй / үл мэдэгдэх metric → аюулгүй талдаа ДЕМО гэж үзнэ (voters, demography-оос бусад).
  const isDemo = (metric) => {
    const s = byMetric.value[metric];
    if (s) return !!s.is_demo;
    return !['voters', 'demography'].includes(metric);
  };
  const anyDemo = computed(() => sources.value.some((s) => s.is_demo) || !loaded.value);
  return { sources, electionDate, loaded, error, isDemo, anyDemo, reload: () => { pending = null; return load(); } };
}
