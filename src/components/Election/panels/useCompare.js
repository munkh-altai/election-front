// Өөр огнооны ижил түвшний мөрүүдийг store-д хүрэлгүй шууд татаж харьцуулна.
import { computed, ref, watch } from 'vue';
import { dashDate, dashDates, dashTick } from './dashState';
import { num, percent, sumParties } from './partyData';
import { useFetchRows } from './useFetchRows';
import axios from '~/plugins/core/axios';

const day = (date) => String(date || '').slice(0, 10);

// Хуудасны callData()-тай ижил түвшний зам.
function levelPath(type, feature) {
  if (type === 'country') return '/api/country';
  if (type === 'capital') return '/api/capital';
  if ((type === 'section' || type === 'section-ub') && feature?.section) return `/api/zone/${feature.section}`;
  if (type === 'province' && feature?.id != null) return `/api/aimag/${feature.id}`;
  if (type === 'soum' && feature) {
    return `/api/aimag/${feature.aimag_id ?? Math.floor(num(feature.id) / 100)}`;
  }
  return null;
}

export function useCompare(props) {
  const compareDate = ref(null);
  const options = computed(() => dashDates.value
    .filter((d) => d.ognoo !== dashDate.value)
    .map((d) => ({ value: d.ognoo, label: day(d.ognoo) })));

  // Үндсэн огноо харьцуулж буй огноотой давхцвал харьцуулалтыг болино.
  watch(dashDate, (date) => { if (date === compareDate.value) compareDate.value = null; });

  const url = computed(() => {
    const path = levelPath(props.selectionType, props.selectionFeature);
    return path && compareDate.value ? `${path}/${compareDate.value}` : null;
  });

  const { rows, loading, error, reload } = useFetchRows(
    () => {
      const target = url.value;
      return target ? () => axios.get(target).then((response) => response.data) : null;
    },
    [url],
    dashTick,
  );

  /** {red: пунктын зөрүү, …} эсвэл харьцуулах боломжгүй бол null. */
  function deltas(parties) {
    const other = sumParties(rows.value, 'base');
    const total = other.reduce((sum, p) => sum + p.value, 0);
    if (!url.value || !total) return null;
    return Object.fromEntries(other.map((p) => {
      const current = parties.find((x) => x.key === p.key)?.percent;
      return [p.key, current == null ? null : Math.round((current - percent(p.value, total)) * 10) / 10];
    }));
  }

  const noData = computed(() => !!url.value && !loading.value && !error.value && !rows.value.length);
  const range = computed(() => `${day(compareDate.value)} → ${day(dashDate.value)}`);

  return { compareDate, options, loading, error, reload, noData, deltas, range };
}
