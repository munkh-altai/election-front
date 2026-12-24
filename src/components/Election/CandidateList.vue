<template>
  <div class="p-2 h-full overflow-y-auto bg-white">

    <ul class="grid grid-cols-3 gap-1">
      <li v-for="(candidate, index) in candidateList" :key="index"
          :class="{'bg-green-100': index < 20, 'bg-gray-200': index >= 20}"
          class="rounded p-1 shadow transition-colors duration-300 text-xxs2">
        {{index+1}} {{ candidate.lastnameFull }} <b>{{candidate.firstName}}</b>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const candidateList = ref([
  { lastName: "Ганзориг", firstName: "ЛУВСАНЖАМЦ", lastnameFull: "Ганзоригийн" },
  { lastName: "Мөнхчулууны", firstName: "ЭНХЦЭЦЭГ", lastnameFull: "Мөнхчулууны" },
  { lastName: "Чинбаатар", firstName: "АНАР", lastnameFull: "Чинбаатарын" },
  { lastName: "Отгон", firstName: "САРАНЧУЛУУН", lastnameFull: "Отгоны" },
  { lastName: "Дүгэр", firstName: "РЭГДЭЛ", lastnameFull: "Дүгэрийн" },
  { lastName: "Даваасамбуу", firstName: "ГАНМАА", lastnameFull: "Даваасамбуугийн" },
  { lastName: "Сүхбаатар", firstName: "ЭРДЭНЭБАТ", lastnameFull: "Сүхбаатарын" },
  { lastName: "Мэндбаяр", firstName: "МАНДХАЙ", lastnameFull: "Мэндбаярын" },
  { lastName: "Дашцэрэн", firstName: "ЭНХТҮВШИН", lastnameFull: "Дашцэрэнгийн" },
  { lastName: "Болд", firstName: "УЯНГА", lastnameFull: "Болдын" },
  { lastName: "Жанчив", firstName: "ГАЛБАДРАХ", lastnameFull: "Жанчивын" },
  { lastName: "Аюуш", firstName: "АРИУНЗАЯА", lastnameFull: "Аюушийн" },
  { lastName: "Баярмагнай", firstName: "БАЯРБААТАР", lastnameFull: "Баярмагнайн" },
  { lastName: "Бадарч", firstName: "ХЭРЛЭН", lastnameFull: "Бадарчийн" },
  { lastName: "Дулам", firstName: "БУМ-ОЧИР", lastnameFull: "Дуламын" },
  { lastName: "Одсүрэн", firstName: "НОМИНЧИМЭГ", lastnameFull: "Одсүрэнгийн" },
  { lastName: "Сархад", firstName: "ЗУЛПХАР", lastnameFull: "Сархадын" },
  { lastName: "Хүрэлбаатар", firstName: "БААСАНЖАРГАЛ", lastnameFull: "Хүрэлбаатарын" },
  { lastName: "Ганболд", firstName: "ГАНБАЯР", lastnameFull: "Ганболдын" },
  { lastName: "Санжаа", firstName: "МӨНГӨНЧИМЭГ", lastnameFull: "Санжаагийн" },
  { lastName: "Пүрэвсүрэн", firstName: "БАТТӨР", lastnameFull: "Пүрэвсүрэнгийн" },
  { lastName: "Баярсайхан", firstName: "СОЛОНГОО", lastnameFull: "Баярсайханы" },
  { lastName: "Чоймаа", firstName: "ЛОДОЙРАВСАЛ", lastnameFull: "Чоймаагийн" },
  { lastName: "Нанзад", firstName: "БАЯРЧИМЭГ", lastnameFull: "Нанзадын" },
  { lastName: "Баасандаваа", firstName: "ДӨЛГӨӨН", lastnameFull: "Баасандаваагийн" },
  { lastName: "Адьяажав", firstName: "АДИЛБИШ", lastnameFull: "Адьяажавын" },
  { lastName: "Сугаржав", firstName: "ДАЛХААСҮРЭН", lastnameFull: "Сугаржавын" },
  { lastName: "Чулуунбаатар", firstName: "БОЛОРТУЯА", lastnameFull: "Чулуунбаатарын" },
  { lastName: "Ганжав", firstName: "БАЯРХҮҮ", lastnameFull: "Ганжавын" },
  { lastName: "Дагва-Очир", firstName: "БУМДАРЬ", lastnameFull: "Дагва-Очирын" },
  { lastName: "Дугараа", firstName: "АЛТАНХУЯГ", lastnameFull: "Дугараагийн" },
  { lastName: "Пүрэвсүрэн", firstName: "ЦОЛМОН", lastnameFull: "Пүрэвсүрэнгийн" },
  { lastName: "Түмэнбаяр", firstName: "САЙНЖАРГАЛ", lastnameFull: "Түмэнбаярын" },
  { lastName: "Баярмагнай", firstName: "ЮМЖИРМАА", lastnameFull: "Баярмагнайн" },
  { lastName: "Минжигдорж", firstName: "НАЙДАНХҮҮ", lastnameFull: "Минжигдоржийн" },
  { lastName: "Алтай", firstName: "ЭНХЗУЛ", lastnameFull: "Алтайн" },
  { lastName: "Пүрэвдагва", firstName: "БОДЬСАЙХАН", lastnameFull: "Пүрэвдагвын" },
  { lastName: "Бямбажав", firstName: "НАНДИН-ЭРДЭНЭ", lastnameFull: "Бямбажавын" },
  { lastName: "Түмэннаст", firstName: "АЛТАНСҮХ", lastnameFull: "Түмэннастын" },
  { lastName: "Мавганцэрэн", firstName: "МӨНХЧУЛУУН", lastnameFull: "Мавганцэрэнгийн" },
  { lastName: "Мягмарсүрэн", firstName: "БАТЗОРИГ", lastnameFull: "Мягмарсүрэнгийн" },
  { lastName: "Данзанбалжир", firstName: "ЭНХЖАРГАЛ", lastnameFull: "Данзанбалжир" },
  { lastName: "Цолмон", firstName: "СҮХБААТАР", lastnameFull: "Цолмонгийн" },
  { lastName: "Хурц", firstName: "ОЮУНЦЭЦЭГ", lastnameFull: "Хурцын" },
  { lastName: "Чинболд", firstName: "ЭНХБОЛД", lastnameFull: "Чинболдын" },
  { lastName: "Баасанжав", firstName: "ГҮНЖИНЛХАМ", lastnameFull: "Баасанжавын" },
  { lastName: "Нэргүй", firstName: "ЖАВХЛАН", lastnameFull: "Нэргүйн" },
  { lastName: "Бибиш", firstName: "ОЮУН-ЭРДЭНЭ", lastnameFull: "Бибишийн" }
]);


</script>

<style scoped>
/* Tailwind CSS is applied via class names, so no additional CSS needed here unless customization is required */
</style>
