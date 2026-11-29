// store.js — satu-satunya tempat state dibaca dan ditulis.
// Data tersimpan di localStorage (kunci 'dompetkeluarga-v1'); tanpa
// localStorage (mis. mode privat) state tetap jalan di memori.

import { SEED } from './data.js';

const KEY = 'dompetkeluarga-v1';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return clone(SEED);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.income) || !Array.isArray(parsed.expenses)) return clone(SEED);
    return parsed;
  } catch {
    return clone(SEED);
  }
}

let state = load();
let listeners = [];

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.push(fn);
}

function commit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau diblokir: state di memori tetap berlaku.
  }
  for (const fn of listeners) fn();
}

export function resetData() {
  state = clone(SEED);
  commit();
}

export function setHousehold(name, members) {
  state.household = name.trim() || 'Keluarga Kami';
  state.members = Math.max(1, Math.min(12, members || 1));
  commit();
}

export function setMonth(ym) {
  state.month = ym;
  commit();
}

export function addTransaction(kind, tx) {
  const list = kind === 'income' ? state.income : state.expenses;
  const item = {
    id: `${kind === 'income' ? 'p' : 'e'}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`,
    date: tx.date,
    desc: tx.desc.trim(),
    category: tx.category,
    amount: Math.round(Math.abs(tx.amount)),
  };
  list.push(item);
  commit();
  return item;
}

export function updateTransaction(kind, id, tx) {
  const list = kind === 'income' ? state.income : state.expenses;
  const item = list.find((t) => t.id === id);
  if (!item) return false;
  item.date = tx.date;
  item.desc = tx.desc.trim();
  item.category = tx.category;
  item.amount = Math.round(Math.abs(tx.amount));
  commit();
  return true;
}

export function deleteTransaction(kind, id) {
  const list = kind === 'income' ? state.income : state.expenses;
  const i = list.findIndex((t) => t.id === id);
  if (i === -1) return false;
  list.splice(i, 1);
  commit();
  return true;
}

export function setBudget(category, amount) {
  state.budgets[category] = Math.max(0, Math.round(amount));
  commit();
}

export function addGoal(name, target) {
  const goal = {
    id: `g${Date.now().toString(36)}`,
    name: name.trim(),
    target: Math.max(1, Math.round(target)),
    saved: 0,
    note: '',
  };
  state.goals.push(goal);
  commit();
  return goal;
}

export function addToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount)));
  commit();
  return true;
}

export function deleteGoal(id) {
  const i = state.goals.findIndex((g) => g.id === id);
  if (i === -1) return false;
  state.goals.splice(i, 1);
  commit();
  return true;
}

export function exportJSON() {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.income) || !Array.isArray(parsed.expenses)) {
    throw new Error('File bukan data DompetKeluarga yang valid.');
  }
  state = parsed;
  commit();
}

// ---------- Hitungan turunan ----------

export function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function inMonth(list, ym) {
  return list.filter((t) => monthOf(t.date) === ym);
}

export function sum(list) {
  return list.reduce((a, t) => a + t.amount, 0);
}

export function monthTotals(ym) {
  const income = sum(inMonth(state.income, ym));
  const expense = sum(inMonth(state.expenses, ym));
  return { income, expense, balance: income - expense };
}

export function expenseByCategory(ym) {
  const out = {};
  for (const t of inMonth(state.expenses, ym)) {
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetStatus(ym) {
  const spent = expenseByCategory(ym);
  return Object.keys(state.budgets).map((cat) => {
    const budget = state.budgets[cat];
    const used = spent[cat] || 0;
    return { category: cat, budget, used, left: budget - used, pct: budget > 0 ? used / budget : 0 };
  });
}

export function monthlySeries() {
  // Enam bulan terakhir: histori tersimpan + bulan aktif dari transaksi.
  const rows = state.history.slice(-5).map((h) => ({ ...h }));
  const cur = monthTotals(state.month);
  rows.push({ month: state.month, income: cur.income, expense: cur.expense });
  return rows;
}

export function formatIDR(n) {
  // Spasi tanpa-putus: "Rp" tidak pernah terpisah dari angkanya di HP.
  return 'Rp\u00a0' + Math.round(n).toLocaleString('id-ID');
}

export function formatDate(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${d} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][m - 1]}`;
}
