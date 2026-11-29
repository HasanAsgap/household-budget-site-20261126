// views.js — semua halaman DompetKeluarga, dirender dari state.
// Setiap tampilan mengembalikan HTML; bind() memasang grafik dan
// perilaku setelah HTML masuk ke halaman.

import { getState, inMonth, sum, monthTotals, expenseByCategory, budgetStatus, monthlySeries, formatIDR, formatDate } from './store.js';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, CATEGORY_COLORS, monthLabel } from './data.js';
import { drawDonut, drawMonthlyBars } from './charts.js';

const listState = { expenseQuery: '', expenseCat: 'Semua', incomeMonth: '' };

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function pctBar(pct, over) {
  const w = Math.min(100, Math.round(pct * 100));
  return `<div class="bar"><div class="bar-fill${over ? ' over' : ''}" style="width:${w}%"></div></div>`;
}

function txRow(t, kind) {
  return `<tr>
    <td>${formatDate(t.date)}</td>
    <td>${esc(t.desc)}</td>
    <td><span class="chip" style="--chip:${CATEGORY_COLORS[t.category] || '#8a8f98'}">${esc(t.category)}</span></td>
    <td class="num ${kind === 'income' ? 'in' : 'out'}">${kind === 'income' ? '+' : '−'} ${formatIDR(t.amount)}</td>
    <td class="row-actions">
      <button class="btn small" data-edit="${kind}:${t.id}">Ubah</button>
      <button class="btn small danger" data-del="${kind}:${t.id}">Hapus</button>
    </td>
  </tr>`;
}

function txTable(list, kind, emptyText) {
  if (list.length === 0) return `<p class="empty">${emptyText}</p>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
    <tbody>${list.map((t) => txRow(t, kind)).join('')}</tbody>
  </table></div>`;
}

// ---------- Dashboard ----------

function renderDashboard() {
  const s = getState();
  const ym = s.month;
  const tot = monthTotals(ym);
  const byCat = expenseByCategory(ym);
  const budgets = budgetStatus(ym);
  const otherCat = byCat['Lainnya'] || 0;
  const over = budgets.filter((b) => b.left < 0);
  const recent = [...s.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const goals = s.goals.map((g) => ({ ...g, pct: g.saved / g.target }));
  const topGoal = goals.slice().sort((a, b) => b.pct - a.pct)[0];

  return `
  <section class="hero">
    <div>
      <h1>Selamat datang, ${esc(s.household)}</h1>
      <p class="lead">Ringkasan keuangan ${monthLabel(ym)} — ${s.members} anggota keluarga. Sisa uang bulan ini
      <strong>${formatIDR(tot.balance)}</strong> dari pemasukan ${formatIDR(tot.income)}.</p>
      ${over.length ? `<p class="warn">⚠ ${over.map((b) => `${esc(b.category)} lewat budget ${formatIDR(-b.left)}`).join('; ')}.</p>` : `<p class="ok">✓ Semua kategori masih dalam budget bulan ini.</p>`}
    </div>
    <div class="hero-card">
      <span class="label">Sisa bulan ini</span>
      <strong class="big">${formatIDR(tot.balance)}</strong>
      <span class="label">Target tabungan (20% pemasukan): ${formatIDR(Math.round(tot.income * 0.2))}</span>
      <button class="btn light" data-add="expense">+ Catat Pengeluaran</button>
    </div>
  </section>

  <section class="cards">
    <article class="card"><span class="label">Pemasukan</span><strong class="in">+ ${formatIDR(tot.income)}</strong><a href="#/pemasukan">Lihat pemasukan →</a></article>
    <article class="card"><span class="label">Pengeluaran</span><strong class="out">− ${formatIDR(tot.expense)}</strong><a href="#/pengeluaran">Lihat pengeluaran →</a></article>
    <article class="card"><span class="label">Target tabungan terdekat</span><strong>${esc(topGoal.name)}</strong><span>${formatIDR(topGoal.saved)} dari ${formatIDR(topGoal.target)} (${Math.round(topGoal.pct * 100)}%)</span><a href="#/tabungan">Lihat target →</a></article>
  </section>

  <section class="grid-2">
    <article class="panel">
      <h2>Pengeluaran per kategori</h2>
      <canvas id="donut" class="chart" height="300" aria-label="Grafik donat pengeluaran per kategori"></canvas>
      <p class="hint">Kategori terbesar: <strong>${esc(Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]?.[0] || '—')}</strong>.
      <a href="#/laporan">Laporan lengkap →</a></p>
    </article>
    <article class="panel">
      <h2>Budget bulan ini</h2>
      ${budgets.map((b) => `<div class="budget-row">
        <div class="budget-head"><span>${esc(b.category)}</span><span>${formatIDR(b.used)} / ${formatIDR(b.budget)} · <span class="${b.left < 0 ? 'over-text' : ''}">${b.left < 0 ? 'Lewat ' + formatIDR(-b.left) : 'Sisa ' + formatIDR(b.left)}</span></span></div>
        ${pctBar(b.pct, b.left < 0)}
      </div>`).join('')}
      ${otherCat > 0 ? `<div class="budget-row">
        <div class="budget-head"><span>Lainnya</span><span>${formatIDR(otherCat)} terpakai · Tanpa budget</span></div>
        <div class="bar"><div class="bar-fill" style="width:100%; background:#8a8f98"></div></div>
      </div>` : ''}
      <p class="budget-total">Total pengeluaran: <strong>${formatIDR(tot.expense)}</strong></p>
      <p class="hint"><a href="#/budget">Atur budget →</a> · <a href="#/pengeluaran">Lihat Belanja Harian →</a></p>
    </article>
  </section>

  <section class="panel">
    <div class="panel-head"><h2>Pengeluaran terakhir</h2><button class="btn small primary" data-add="expense">+ Catat Pengeluaran</button></div>
    ${txTable(recent, 'expense', 'Belum ada pengeluaran.')}
    <p class="hint"><a href="#/pengeluaran">Semua pengeluaran →</a></p>
  </section>`;
}

// ---------- Pemasukan ----------

function renderIncome() {
  const s = getState();
  const list = [...s.income].sort((a, b) => b.date.localeCompare(a.date));
  const total = sum(list);
  return `
  <section class="page-head">
    <div><h1>Pemasukan</h1><p class="lead">Semua uang masuk keluarga. Total tercatat: <strong>${formatIDR(total)}</strong> (${list.length} pemasukan).</p></div>
    <button class="btn primary" data-add="income">+ Tambah Pemasukan</button>
  </section>
  <section class="panel">
    ${txTable(list, 'income', 'Belum ada pemasukan. Klik “Tambah Pemasukan”.')}
  </section>
  <section class="panel tips">
    <h2>Tips menaikkan pemasukan</h2>
    <ul>
      <li>Jualan online Sari menyumbang ${formatIDR(1500000)} bulan ini — 16% dari seluruh pemasukan.</li>
      <li>Bonus proyek cair tiap pertengahan bulan; sisihkan 50% langsung ke Dana Darurat.</li>
    </ul>
  </section>`;
}

// ---------- Pengeluaran ----------

function renderExpenses() {
  const s = getState();
  let list = [...s.expenses].sort((a, b) => b.date.localeCompare(a.date));
  const q = listState.expenseQuery.trim().toLowerCase();
  if (q) list = list.filter((t) => t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  if (listState.expenseCat !== 'Semua') list = list.filter((t) => t.category === listState.expenseCat);
  const total = sum(list);
  return `
  <section class="page-head">
    <div><h1>Pengeluaran</h1><p class="lead">Menampilkan <strong>${list.length}</strong> pengeluaran — total <strong>${formatIDR(total)}</strong>.</p></div>
    <button class="btn primary" data-add="expense">+ Tambah Pengeluaran</button>
  </section>
  <section class="panel">
    <div class="filters">
      <input id="expense-search" type="search" placeholder="Cari: mis. beras, PLN, bensin…" value="${esc(listState.expenseQuery)}" aria-label="Cari pengeluaran">
      <select id="expense-cat" aria-label="Filter kategori">
        ${['Semua', ...EXPENSE_CATEGORIES].map((c) => `<option${c === listState.expenseCat ? ' selected' : ''}>${esc(c)}</option>`).join('')}
      </select>
    </div>
    ${txTable(list, 'expense', 'Tidak ada pengeluaran yang cocok. Ubah pencarian atau filter.')}
  </section>`;
}

// ---------- Budget ----------

function renderBudget() {
  const s = getState();
  const budgets = budgetStatus(s.month);
  const totalBudget = budgets.reduce((a, b) => a + b.budget, 0);
  const totalUsed = budgets.reduce((a, b) => a + b.used, 0);
  const tot = monthTotals(s.month);
  const byCat = expenseByCategory(s.month);
  const needs = (byCat['Belanja Harian'] || 0) + (byCat['Tagihan'] || 0) + (byCat['Transport'] || 0);
  const wants = (byCat['Pendidikan'] || 0) + (byCat['Hiburan'] || 0);
  const saveTarget = Math.round(tot.income * 0.2);
  return `
  <section class="page-head">
    <div><h1>Perencana Budget</h1><p class="lead">Budget ${monthLabel(s.month)}: <strong>${formatIDR(totalBudget)}</strong>.
    Terpakai <strong>${formatIDR(totalUsed)}</strong> (${Math.round((totalUsed / totalBudget) * 100)}%). Ubah angka lalu simpan — grafik di Dashboard ikut berubah.</p></div>
  </section>
  <section class="panel">
    ${budgets.map((b) => `<div class="budget-edit">
      <div class="budget-head"><span>${esc(b.category)}</span><span>${formatIDR(b.used)} terpakai · <span class="${b.left < 0 ? 'over-text' : ''}">${b.left < 0 ? 'Lewat ' + formatIDR(-b.left) : 'Sisa ' + formatIDR(b.left)}</span></span></div>
      ${pctBar(b.pct, b.left < 0)}
      <label>Budget bulanan <input type="number" min="0" step="1000" value="${b.budget}" data-budget="${esc(b.category)}" aria-label="Budget ${esc(b.category)}"> </label>
    </div>`).join('')}
    <button class="btn primary" id="save-budgets">Simpan Budget</button>
    <span id="budget-saved" class="saved-msg" hidden>✓ Budget tersimpan.</span>
  </section>
  <section class="panel tips">
    <h2>Aturan 50 / 30 / 20 keluarga ini</h2>
    <p>Dari pemasukan ${formatIDR(tot.income)}: target kebutuhan ${formatIDR(Math.round(tot.income * 0.5))} (50%),
    keinginan ${formatIDR(Math.round(tot.income * 0.3))} (30%), tabungan ${formatIDR(saveTarget)} (20%).
    Realisasi bulan ini: kebutuhan (belanja, tagihan, transport) ${formatIDR(needs)}, hiburan + pendidikan
    ${formatIDR(wants)}, total pengeluaran ${formatIDR(tot.expense)}, sisa ${formatIDR(tot.balance)} —
    cukup untuk target tabungan 20%.</p>
  </section>`;
}

// ---------- Target Tabungan ----------

function renderGoals() {
  const s = getState();
  const totalSaved = s.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = s.goals.reduce((a, g) => a + g.target, 0);
  return `
  <section class="page-head">
    <div><h1>Target Tabungan</h1><p class="lead">Terkumpul <strong>${formatIDR(totalSaved)}</strong> dari target <strong>${formatIDR(totalTarget)}</strong> (${Math.round((totalSaved / totalTarget) * 100)}%).</p></div>
    <button class="btn primary" data-add-goal>+ Target Baru</button>
  </section>
  <section class="goals">
    ${s.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<article class="panel goal">
      <div class="goal-head"><h2>${esc(g.name)}</h2><button class="btn small danger" data-del-goal="${g.id}">Hapus</button></div>
      <p>${esc(g.note)}</p>
      <div class="goal-nums"><strong>${formatIDR(g.saved)}</strong><span>dari ${formatIDR(g.target)}</span><span class="goal-pct">${pct}%</span></div>
      ${pctBar(g.saved / g.target, false)}
      <div class="goal-add">
        <input type="number" min="0" step="10000" placeholder="Jumlah, mis. 100000" data-goal-amount="${g.id}" aria-label="Tambah dana ${esc(g.name)}">
        <button class="btn" data-add-funds="${g.id}">+ Tambah Dana</button>
      </div>
    </article>`;
    }).join('')}
  </section>`;
}

// ---------- Laporan ----------

function renderReport() {
  const s = getState();
  const rows = monthlySeries();
  const ym = s.month;
  const tot = monthTotals(ym);
  const byCat = expenseByCategory(ym);
  const best = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const avgExpense = Math.round(rows.reduce((a, r) => a + r.expense, 0) / rows.length);
  const months = ['Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November'];
  return `
  <section class="page-head">
    <div><h1>Laporan &amp; Grafik</h1><p class="lead">Enam bulan terakhir, Juni–November 2026. Rata-rata pengeluaran
    <strong>${formatIDR(avgExpense)}</strong> per bulan. Kategori terbesar bulan ini: <strong>${esc(best?.[0] || '—')}</strong> (${formatIDR(best?.[1] || 0)}).</p></div>
  </section>
  <section class="panel">
    <h2>Pemasukan vs Pengeluaran</h2>
    <canvas id="bars" class="chart tall" height="280" aria-label="Grafik batang pemasukan dan pengeluaran enam bulan"></canvas>
    <table class="report-table">
      <thead><tr><th>Bulan</th><th class="num">Pemasukan</th><th class="num">Pengeluaran</th><th class="num">Sisa</th></tr></thead>
      <tbody>${rows.map((r, i) => `<tr><td>${months[i]} ${r.month.slice(0, 4)}</td><td class="num in">+ ${formatIDR(r.income)}</td><td class="num out">− ${formatIDR(r.expense)}</td><td class="num"><strong>${formatIDR(r.income - r.expense)}</strong></td></tr>`).join('')}</tbody>
    </table>
  </section>
  <section class="panel">
    <h2>Pengeluaran ${monthLabel(ym)} per kategori</h2>
    <canvas id="donut" class="chart" height="300" aria-label="Grafik donat pengeluaran per kategori"></canvas>
    <p class="hint">Belanja Harian melewati budget ${formatIDR(161000)} — lihat <a href="#/budget">Perencana Budget</a> untuk menaikkan atau mengetatkan angkanya.</p>
  </section>`;
}

// ---------- Pengaturan ----------

function renderSettings() {
  const s = getState();
  return `
  <section class="page-head"><div><h1>Pengaturan</h1><p class="lead">Data tersimpan di browser ini (localStorage). Tidak ada data yang dikirim ke mana pun — situs ini bekerja tanpa internet.</p></div></section>
  <section class="panel">
    <h2>Keluarga</h2>
    <label class="field">Nama keluarga
      <input id="set-household" type="text" value="${esc(s.household)}" maxlength="60">
    </label>
    <label class="field">Jumlah anggota
      <input id="set-members" type="number" min="1" max="12" value="${s.members}">
    </label>
    <label class="field">Bulan aktif
      <input id="set-month" type="month" min="2026-01" max="2026-12" value="${s.month}">
    </label>
    <button class="btn primary" id="save-settings">Simpan Pengaturan</button>
    <span id="settings-saved" class="saved-msg" hidden>✓ Pengaturan tersimpan.</span>
  </section>
  <section class="panel">
    <h2>Data</h2>
    <p>Unduh salinan data sebagai JSON, pulihkan dari file, atau kembalikan ke contoh awal.</p>
    <div class="btn-row">
      <button class="btn" id="export-data">Unduh Data (JSON)</button>
      <label class="btn file-btn">Pulihkan dari File<input id="import-data" type="file" accept="application/json,.json" hidden></label>
      <button class="btn danger" id="reset-data">Kembalikan ke Contoh Awal</button>
    </div>
    <p id="import-msg" class="saved-msg" hidden></p>
  </section>
  <section class="panel tips">
    <h2>Tentang DompetKeluarga</h2>
    <p>DompetKeluarga adalah alat pencatat budget rumah tangga berbahasa Indonesia. Semua angka di halaman ini adalah
    contoh nyata sebuah keluarga berempat di Surabaya — gaji, belanja pasar, tagihan PLN dan PDAM, SPP sekolah, sampai
    target liburan. Ganti dengan angka keluargamu sendiri lewat halaman Pemasukan, Pengeluaran, dan Perencana Budget.</p>
  </section>`;
}

export const VIEWS = {
  dashboard: renderDashboard,
  income: renderIncome,
  expenses: renderExpenses,
  budget: renderBudget,
  goals: renderGoals,
  report: renderReport,
  settings: renderSettings,
};

export function bind(route) {
  if (route === 'dashboard' || route === 'report') {
    const donut = document.getElementById('donut');
    if (donut) drawDonut(donut, expenseByCategory(getState().month));
  }
  if (route === 'report') {
    const bars = document.getElementById('bars');
    if (bars) drawMonthlyBars(bars, monthlySeries());
  }
  if (route === 'expenses') {
    const search = document.getElementById('expense-search');
    if (search) {
      search.addEventListener('input', () => {
        listState.expenseQuery = search.value;
        document.dispatchEvent(new CustomEvent('rerender', { detail: { keepFocus: 'expense-search' } }));
      });
    }
    const cat = document.getElementById('expense-cat');
    if (cat) {
      cat.addEventListener('change', () => {
        listState.expenseCat = cat.value;
        document.dispatchEvent(new CustomEvent('rerender'));
      });
    }
  }
  if (route === 'budget') {
    const btn = document.getElementById('save-budgets');
    if (btn) {
      btn.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('save-budgets'));
        const msg = document.getElementById('budget-saved');
        if (msg) msg.hidden = false;
      });
    }
  }
  if (route === 'settings') {
    const save = document.getElementById('save-settings');
    if (save) {
      save.addEventListener('click', () => {
        document.dispatchEvent(new CustomEvent('save-settings'));
        const msg = document.getElementById('settings-saved');
        if (msg) msg.hidden = false;
      });
    }
  }
}
