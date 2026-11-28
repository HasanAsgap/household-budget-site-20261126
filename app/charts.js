// charts.js — grafik digambar sendiri di <canvas>, tanpa library.
// Semua gambar memakai angka nyata dari store.js.

import { CATEGORY_COLORS } from './data.js';

function moneyShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(1).replace('.', ',') + ' jt';
  if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return 'Rp ' + n;
}

function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

// Donat pengeluaran per kategori, dengan legenda di bawah.
export function drawDonut(canvas, byCategory) {
  const { ctx, w, h } = fitCanvas(canvas);
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((a, [, v]) => a + v, 0);
  ctx.clearRect(0, 0, w, h);
  if (total <= 0) {
    ctx.fillStyle = '#6b7280';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada pengeluaran bulan ini.', w / 2, h / 2);
    return;
  }
  const cx = w / 2;
  const cy = (h - 96) / 2 + 8;
  const r = Math.min(cx, cy) - 14;
  const inner = r * 0.62;
  let angle = -Math.PI / 2;
  for (const [cat, val] of entries) {
    const sweep = (val / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = CATEGORY_COLORS[cat] || '#8a8f98';
    ctx.fill();
    angle += sweep;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf7';
  ctx.fill();
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total', cx, cy - 6);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText(moneyShort(total), cx, cy + 16);

  // Legenda
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const legendY = h - 96 + 26;
  const colW = Math.max(150, w / 2);
  entries.forEach(([cat, val], i) => {
    const x = 8 + (i % 2) * colW;
    const y = legendY + Math.floor(i / 2) * 22;
    ctx.fillStyle = CATEGORY_COLORS[cat] || '#8a8f98';
    ctx.fillRect(x, y - 10, 12, 12);
    ctx.fillStyle = '#374151';
    const pct = Math.round((val / total) * 100);
    ctx.fillText(`${cat} — ${pct}%`, x + 18, y);
  });
}

// Batang berpasangan: pemasukan (hijau) vs pengeluaran (merah) per bulan.
export function drawMonthlyBars(canvas, rows) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const padL = 68;
  const padB = 30;
  const padT = 14;
  const plotW = w - padL - 12;
  const plotH = h - padT - padB;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.expense)), 1);
  const nice = Math.ceil(max / 2000000) * 2000000;

  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#6b7280';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const v = (nice / 4) * i;
    const y = padT + plotH - (v / nice) * plotH;
    ctx.strokeStyle = '#e5e0d5';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - 12, y);
    ctx.stroke();
    ctx.fillText(moneyShort(v), padL - 8, y + 4);
  }

  const slot = plotW / rows.length;
  const barW = Math.min(26, slot * 0.28);
  rows.forEach((row, i) => {
    const cx = padL + slot * i + slot / 2;
    const ih = (row.income / nice) * plotH;
    const eh = (row.expense / nice) * plotH;
    ctx.fillStyle = '#2e7d4f';
    ctx.fillRect(cx - barW - 3, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#c04a5a';
    ctx.fillRect(cx + 3, padT + plotH - eh, barW, eh);
    ctx.fillStyle = '#374151';
    ctx.textAlign = 'center';
    ctx.fillText(row.month.slice(5) + '/' + row.month.slice(2, 4), cx, h - 10);
  });

  // Keterangan warna
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2e7d4f';
  ctx.fillRect(padL, 0, 12, 12);
  ctx.fillStyle = '#374151';
  ctx.fillText('Pemasukan', padL + 17, 11);
  ctx.fillStyle = '#c04a5a';
  ctx.fillRect(padL + 110, 0, 12, 12);
  ctx.fillStyle = '#374151';
  ctx.fillText('Pengeluaran', padL + 127, 11);
}
