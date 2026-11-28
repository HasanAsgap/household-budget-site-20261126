// main.js — router hash, form tambah/ubah transaksi, dan semua
// tombol di DompetKeluarga. Tanpa library, tanpa network.

import { getState, setHousehold, setMonth, addTransaction, updateTransaction, deleteTransaction, setBudget, addGoal, addToGoal, deleteGoal, resetData, exportJSON, importJSON } from './store.js';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from './data.js';
import { VIEWS, bind, esc } from './views.js';

const ROUTES = {
  '': 'dashboard',
  '/': 'dashboard',
  '/pemasukan': 'income',
  '/pengeluaran': 'expenses',
  '/budget': 'budget',
  '/tabungan': 'goals',
  '/laporan': 'report',
  '/pengaturan': 'settings',
};

const TITLES = {
  dashboard: 'Dashboard',
  income: 'Pemasukan',
  expenses: 'Pengeluaran',
  budget: 'Perencana Budget',
  goals: 'Target Tabungan',
  report: 'Laporan & Grafik',
  settings: 'Pengaturan',
};

let currentRoute = 'dashboard';

function routeFromHash() {
  const hash = location.hash.replace(/^#/, '');
  return ROUTES[hash] || 'dashboard';
}

function render(keepFocusId) {
  currentRoute = routeFromHash();
  const view = document.getElementById('view');
  view.innerHTML = VIEWS[currentRoute]();
  document.querySelectorAll('.nav-link').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === currentRoute);
  });
  document.title = `DompetKeluarga — ${TITLES[currentRoute]}`;
  bind(currentRoute);
  if (keepFocusId) {
    const el = document.getElementById(keepFocusId);
    if (el) {
      el.focus();
      if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
    }
  }
}

window.addEventListener('hashchange', () => render());
document.addEventListener('rerender', (e) => render(e.detail?.keepFocus));

// ---------- Modal tambah/ubah transaksi ----------

const modal = document.getElementById('modal');
const modalBox = document.getElementById('modal-box');

function openTxForm(kind, existing) {
  const isIncome = kind === 'income';
  const cats = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const tx = existing || { date: `${getState().month}-15`, desc: '', category: cats[0], amount: '' };
  modalBox.innerHTML = `
    <h2>${existing ? 'Ubah' : 'Tambah'} ${isIncome ? 'Pemasukan' : 'Pengeluaran'}</h2>
    <form id="tx-form">
      <label class="field">Tanggal <input name="date" type="date" required value="${esc(tx.date)}"></label>
      <label class="field">Keterangan <input name="desc" type="text" required maxlength="80" placeholder="mis. Belanja sayur pasar" value="${esc(tx.desc)}"></label>
      <label class="field">Kategori
        <select name="category">${cats.map((c) => `<option${c === tx.category ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>
      </label>
      <label class="field">Jumlah (Rp) <input name="amount" type="number" required min="100" step="100" placeholder="mis. 125000" value="${tx.amount}"></label>
      <div class="btn-row">
        <button class="btn primary" type="submit">${existing ? 'Simpan Perubahan' : 'Tambah'}</button>
        <button class="btn" type="button" data-close-modal>Batal</button>
      </div>
    </form>`;
  modal.hidden = false;
  modalBox.querySelector('input[name="desc"]').focus();
  modalBox.querySelector('#tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const payload = { date: data.date, desc: data.desc, category: data.category, amount: Number(data.amount) };
    if (existing) updateTransaction(kind, existing.id, payload);
    else addTransaction(kind, payload);
    closeModal();
    render();
  });
}

function openGoalForm() {
  modalBox.innerHTML = `
    <h2>Target Tabungan Baru</h2>
    <form id="goal-form">
      <label class="field">Nama target <input name="name" type="text" required maxlength="60" placeholder="mis. DP Rumah"></label>
      <label class="field">Target (Rp) <input name="target" type="number" required min="10000" step="10000" placeholder="mis. 20000000"></label>
      <div class="btn-row">
        <button class="btn primary" type="submit">Buat Target</button>
        <button class="btn" type="button" data-close-modal>Batal</button>
      </div>
    </form>`;
  modal.hidden = false;
  modalBox.querySelector('input[name="name"]').focus();
  modalBox.querySelector('#goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    addGoal(data.name, Number(data.target));
    closeModal();
    render();
  });
}

function closeModal() {
  modal.hidden = true;
  modalBox.innerHTML = '';
}

modal.addEventListener('click', (e) => {
  if (e.target === modal || e.target.closest('[data-close-modal]')) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modal.hidden) closeModal();
});

// ---------- Klik di seluruh halaman (delegasi) ----------

document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    openTxForm(add.dataset.add);
    return;
  }
  const edit = e.target.closest('[data-edit]');
  if (edit) {
    const [kind, id] = edit.dataset.edit.split(':');
    const list = kind === 'income' ? getState().income : getState().expenses;
    const tx = list.find((t) => t.id === id);
    if (tx) openTxForm(kind, tx);
    return;
  }
  const del = e.target.closest('[data-del]');
  if (del) {
    const [kind, id] = del.dataset.del.split(':');
    const list = kind === 'income' ? getState().income : getState().expenses;
    const tx = list.find((t) => t.id === id);
    if (tx && confirm(`Hapus "${tx.desc}" (${new Intl.NumberFormat('id-ID').format(tx.amount)})?`)) {
      deleteTransaction(kind, id);
      render();
    }
    return;
  }
  const goalBtn = e.target.closest('[data-add-goal]');
  if (goalBtn) {
    openGoalForm();
    return;
  }
  const funds = e.target.closest('[data-add-funds]');
  if (funds) {
    const id = funds.dataset.addFunds;
    const input = document.querySelector(`[data-goal-amount="${id}"]`);
    const amount = Number(input?.value || 0);
    if (amount > 0) {
      addToGoal(id, amount);
      render();
    } else if (input) {
      input.focus();
      input.placeholder = 'Isi jumlah dulu, mis. 100000';
    }
    return;
  }
  const delGoal = e.target.closest('[data-del-goal]');
  if (delGoal) {
    const goal = getState().goals.find((g) => g.id === delGoal.dataset.delGoal);
    if (goal && confirm(`Hapus target "${goal.name}"?`)) {
      deleteGoal(goal.id);
      render();
    }
    return;
  }
  const exp = e.target.closest('#export-data');
  if (exp) {
    const blob = new Blob([exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'dompetkeluarga-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
    return;
  }
  const reset = e.target.closest('#reset-data');
  if (reset) {
    if (confirm('Kembalikan semua data ke contoh awal? Perubahanmu akan hilang.')) {
      resetData();
      render();
    }
  }
});

// ---------- Simpan budget & pengaturan ----------

document.addEventListener('save-budgets', () => {
  document.querySelectorAll('[data-budget]').forEach((input) => {
    setBudget(input.dataset.budget, Number(input.value || 0));
  });
  render();
});

document.addEventListener('save-settings', () => {
  const name = document.getElementById('set-household');
  const members = document.getElementById('set-members');
  const month = document.getElementById('set-month');
  if (name) setHousehold(name.value, Number(members?.value || 4));
  if (month && month.value) setMonth(month.value);
  render();
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'import-data' && e.target.files?.[0]) {
    const file = e.target.files[0];
    const msg = document.getElementById('import-msg');
    file.text().then((text) => {
      try {
        importJSON(text);
        if (msg) {
          msg.textContent = `✓ Data dari ${file.name} berhasil dipulihkan.`;
          msg.hidden = false;
        }
        render();
      } catch (err) {
        if (msg) {
          msg.textContent = `✗ Gagal memulihkan: ${err.message}`;
          msg.hidden = false;
        }
      }
    });
  }
});

render();
