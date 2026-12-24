// Одоогийн харагдацыг татах: Excel-д нээгддэг CSV, Highcharts графикуудын PNG.
// PNG-г зөвхөн хөтөч дээр үүсгэнэ (өгөгдлийг highcharts-ын export server рүү илгээхгүй).
import Highcharts from 'highcharts';
import exporting from 'highcharts/modules/exporting';
import offlineExporting from 'highcharts/modules/offline-exporting';
import { PARTIES } from '~/composables/useMapMode';

// v11: модуль нь factory функц; v12-оос import хийхэд өөрөө бүртгэгдэнэ.
for (const init of [exporting, offlineExporting]) {
  if (typeof init === 'function') init(Highcharts);
}
Highcharts.setOptions({
  exporting: { fallbackToExportServer: false, buttons: { contextButton: { enabled: false } } },
});

const num = (v) => Number(v) || 0;

const fileName = (parts) => parts.filter(Boolean).join('_').replace(/[\\/:*?"<>|,\s]+/g, '-');

// Мөрийн нэрийг SideBar-ын нэгтэй адил дүрмээр гаргана (rep_id: 0 = бүс, 1 = аймаг/хороо, 2 = сум).
function rowNames(rows, features) {
  const manyDistricts = new Set(rows.filter((r) => num(r.rep_id) === 1 && r.soum).map((r) => r.aimag)).size > 1;
  return rows.map((row) => {
    if (num(row.rep_id) === 0) return `${row.zone_id}-р бүс`;
    if (row.soum) return manyDistricts ? `${String(row.aimag).replace(' дүүрэг', '')} ${row.soum}` : row.soum;
    const props = features?.find((f) => String(f?.properties?.id) === String(row.aimag_id))?.properties;
    return row.aimag || props?.name_MN || props?.name || `Нэгж ${row.aimag_id}`;
  });
}

function csvCell(value) {
  let text = String(value ?? '');
  // Excel томьёо болгож ажиллуулахаас сэргийлнэ.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** demoNote — ДЕМО үзүүлэлттэй бол эхний мөрөнд бичих тайлбар. */
export function exportCsv({ rows, features, level, name, date, demoNote }) {
  const names = rowNames(rows, features);
  const header = [
    'Нэр', 'Сонгогч',
    ...PARTIES.map((p) => p.label),
    ...PARTIES.map((p) => `${p.label} %`),
    'МАН гишүүд',
    ...PARTIES.map((p) => `Сошиал ${p.label}`),
  ];
  const body = rows.map((row, i) => {
    const voters = num(row.cnt_pupil);
    return [
      names[i], voters,
      ...PARTIES.map((p) => num(row[`cnt_base_${p.key}`])),
      ...PARTIES.map((p) => (voters ? ((num(row[`cnt_base_${p.key}`]) / voters) * 100).toFixed(1) : '')),
      num(row.cnt_manmember),
      ...PARTIES.map((p) => num(row[`cnt_sc_${p.key}`])),
    ];
  });
  const lines = [...(demoNote ? [[demoNote]] : []), header, ...body];
  const csv = lines.map((line) => line.map(csvCell).join(',')).join('\r\n');
  // BOM: Excel кирилл үсгийг UTF-8 гэж таних.
  download(new Blob([`\uFEFF${csv}\r\n`], { type: 'text/csv;charset=utf-8' }),
    `${fileName(['songuul', level, name, date])}.csv`);
}

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/** Хуудсан дээр үүссэн бүх графикийг нэг нэгээр нь PNG болгож татна. Буцаах: графикийн тоо. */
export async function exportCharts({ level, name, date, demoNote, onError }) {
  const charts = Highcharts.charts.filter((c) => c?.renderTo?.isConnected && c.series?.length);
  for (const [i, chart] of charts.entries()) {
    if (!chart.renderTo) continue; // хүлээх хооронд устсан
    const heading = chart.renderTo.previousElementSibling;
    const title = [name, heading?.matches('h2') ? heading.textContent.trim() : '', date].filter(Boolean).join(' · ');
    const width = chart.chartWidth || 800;
    const height = chart.chartHeight || 500;
    chart.exportChartLocal({
      type: 'image/png',
      filename: fileName(['songuul_grafik', level, name, date, String(i + 1)]),
      sourceWidth: width,
      sourceHeight: height,
      // хөтчийн canvas-ын дээд хэмжээнээс хэтрүүлэхгүй
      scale: Math.min(2, 8000 / Math.max(width, height)),
      error: onError,
    }, {
      chart: { backgroundColor: '#ffffff' },
      title: { text: title, style: { fontSize: '13px' } },
      subtitle: { text: demoNote || '', style: { color: '#ad4e00', fontSize: '11px' } },
    });
    // хөтөч зэрэг олон таталтыг хаядаг
    await wait(500);
  }
  return charts.length;
}
