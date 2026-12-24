// Нэгжийн tooltip — зөвхөн тухайн мөрийн өгөгдлөөс угсарна.
import { partyResult } from '~/components/Election/mapStyle';
import { escapeHtml, formatNumber } from '~/components/Election/mapUtils';

const demoTag = '<span style="font-size:9px;font-weight:700;color:#ad4e00;background:#fff7e6;border:1px solid #ffd591;border-radius:4px;padding:0 4px">ДЕМО</span>';
const muted = 'color:#8c8c8c;font-size:11px';
const dot = (color) => `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${color};margin-right:6px"></span>`;

export function unitTooltip({ name, subtitle, row, isDemo, hint }) {
  const head = `<div style="font-weight:600;font-size:13px">${escapeHtml(name)}</div>`
    + (subtitle ? `<div style="${muted}">${escapeHtml(subtitle)}</div>` : '');
  const foot = hint ? `<div style="${muted};margin-top:4px">${escapeHtml(hint)}</div>` : '';
  const wrap = (body) => `<div style="width:210px;white-space:normal;line-height:1.45">${head}${body}${foot}</div>`;

  if (!row) return wrap(`<div style="${muted};margin-top:4px">Өгөгдөлгүй</div>`);

  const voters = `<div style="display:flex;justify-content:space-between;margin-top:4px">`
    + `<span>Сонгогч</span><b>${formatNumber(row.cnt_pupil)}</b></div>`;
  const result = partyResult(row);
  if (!result) return wrap(`${voters}<div style="${muted}">Намын дэмжлэгийн өгөгдөлгүй</div>`);

  const parties = result.parties.map((p) => (
    `<tr><td>${dot(p.color)}${p.label}</td>`
    + `<td style="text-align:right;padding-left:8px">${formatNumber(p.count)}</td>`
    + `<td style="text-align:right;padding-left:8px;font-weight:600">${p.share.toFixed(1)}%</td></tr>`
  )).join('');

  return wrap(
    `${voters}<div style="border-top:1px solid #f0f0f0;margin-top:4px;padding-top:4px">`
    + `<div style="display:flex;justify-content:space-between;align-items:center"><span style="${muted}">Намын дэмжлэг</span>${isDemo ? demoTag : ''}</div>`
    + `<table style="width:100%">${parties}</table>`
    + `<div style="margin-top:3px">Тэргүүлэгч: <b style="color:${result.leader.color}">${result.leader.label}</b></div>`
    + `<div>Зөрүү: <b>${result.margin.toFixed(1)}</b> пункт</div></div>`,
  );
}
