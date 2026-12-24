// Жагсаалт буцаадаг endpoint-д зориулсан ачаалах/алдаа/хоцорсон хариуны хамгаалалт.
//   getRequest() -> () => Promise<Array>  эсвэл null (хүсэлт явуулах боломжгүй: огноо алга г.м.)
import { ref, watch, onMounted } from 'vue';

export function useFetchRows(getRequest, deps = [], tick = null) {
  const rows = ref([]);
  const loading = ref(false);
  const error = ref(false);
  let requestSeq = 0;

  // silent = автомат шинэчлэл: хуучин өгөгдлийг дэлгэцэнд үлдээнэ.
  async function fetchRows(silent = false) {
    const seq = ++requestSeq;
    const request = getRequest();
    if (!request) {
      rows.value = [];
      loading.value = false;
      error.value = false;
      return;
    }
    if (!silent) rows.value = [];
    loading.value = !rows.value.length;
    error.value = false;
    try {
      const data = await request();
      if (seq !== requestSeq) return;
      if (Array.isArray(data)) rows.value = data;
      else error.value = true;
    } catch (e) {
      if (seq !== requestSeq) return;
      console.warn('Өгөгдөл татаж чадсангүй:', e?.message || e);
      error.value = true;
    }
    loading.value = false;
  }

  if (deps.length) watch(deps, () => fetchRows());
  if (tick) watch(tick, () => fetchRows(true));
  onMounted(() => fetchRows());

  return { rows, loading, error, reload: () => fetchRows() };
}
