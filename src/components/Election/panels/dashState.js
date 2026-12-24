// TopMenu-гийн огнооны төлөвийг самбарын бусад блоктой (SummaryBar-ийн харьцуулалт) хуваалцана.
import { ref } from 'vue';

export const dashDates = ref([]); // /api/data_updates-ийн огноонууд (ISO мөр, шинэ нь эхэнд)
export const dashDate = ref(null); // одоо үзэж буй огноо
export const dashTick = ref(0); // автомат шинэчлэл бүрд нэмэгдэнэ
