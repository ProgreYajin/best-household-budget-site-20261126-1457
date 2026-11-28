/* Routing and wiring: keeps the ledger (seed data plus what the user adds, saved in localStorage when it is
   available and in memory when it is not), renders the page for the current #/ route and connects its controls. */

import { SEED_TRANSACTIONS, CATEGORIES } from './data.js';
import {
  renderDashboard, renderBudget, renderTransactions, renderGoals, renderTools, renderGuide,
  transactionRows, transactionCount, splitResult, debtResult,
} from './views.js';

const STORAGE_KEY = 'juniper-ledger.added.v1';

/* ---------- Storage: localStorage with an in-memory fallback ---------- */
const memoryStore = new Map();
const store = (() => {
  try {
    const probe = '__juniper_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return { get: (k) => window.localStorage.getItem(k), set: (k, v) => window.localStorage.setItem(k, v) };
  } catch {
    return { get: (k) => memoryStore.get(k) ?? null, set: (k, v) => memoryStore.set(k, v) };
  }
})();

function loadAdded() {
  try {
    const list = JSON.parse(store.get(STORAGE_KEY) || '[]');
    const ids = new Set(CATEGORIES.map((c) => c.id));
    return Array.isArray(list) ? list.filter((t) => t && ids.has(t.category) && Number.isFinite(t.amount) && /^2026-11-\d\d$/.test(t.date)) : [];
  } catch {
    return [];
  }
}

let added = loadAdded();
const saveAdded = () => {
  try { store.set(STORAGE_KEY, JSON.stringify(added)); } catch { memoryStore.set(STORAGE_KEY, JSON.stringify(added)); }
};
const allTransactions = () => [...SEED_TRANSACTIONS, ...added];

/* ---------- Routing ---------- */
const ROUTES = {
  '/': { title: 'Dashboard', render: () => renderDashboard(allTransactions()) },
  '/budget': { title: 'Budget', render: () => renderBudget(allTransactions()) },
  '/transactions': { title: 'Transactions', render: () => renderTransactions(allTransactions(), txFilter), wire: wireTransactions },
  '/goals': { title: 'Goals', render: () => renderGoals(allTransactions()) },
  '/tools': { title: 'Tools', render: renderTools, wire: wireTools },
  '/guide': { title: 'Guide', render: renderGuide },
};

let txFilter = 'all';
const view = document.getElementById('view');

function currentPath() {
  const path = location.hash.replace(/^#/, '') || '/';
  return ROUTES[path] ? path : '/';
}

function renderRoute() {
  const path = currentPath();
  const route = ROUTES[path];
  view.innerHTML = route.render();
  document.title = `${route.title} · Juniper Ledger`;
  for (const a of document.querySelectorAll('.nav a')) {
    if (a.getAttribute('href') === '#' + path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if (route.wire) route.wire();
}

/* ---------- Transactions page ---------- */
function wireTransactions() {
  const filter = document.getElementById('tx-filter');
  const rows = document.getElementById('tx-rows');
  const count = document.getElementById('tx-count');
  const form = document.getElementById('tx-form');
  const error = document.getElementById('tx-error');
  const refresh = () => {
    rows.innerHTML = transactionRows(allTransactions(), txFilter);
    count.textContent = transactionCount(allTransactions(), txFilter);
  };
  refresh();
  filter.addEventListener('change', () => { txFilter = filter.value; refresh(); });
  rows.addEventListener('click', (e) => {
    const id = e.target.closest('[data-delete]')?.dataset.delete;
    if (!id) return;
    added = added.filter((t) => t.id !== id);
    saveAdded();
    refresh();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const date = String(data.get('date') || '');
    const payee = String(data.get('payee') || '').trim();
    const category = String(data.get('category') || '');
    const amount = Math.round(Number(data.get('amount')) * 100) / 100;
    if (!/^2026-11-(0[1-9]|[12]\d|30)$/.test(date)) { error.textContent = 'Pick a date in November 2026.'; return; }
    if (!payee) { error.textContent = 'Add a short description.'; return; }
    if (!(amount > 0)) { error.textContent = 'Enter an amount above $0.'; return; }
    error.textContent = '';
    added.push({ id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date, payee, category, amount, added: true });
    saveAdded();
    form.payee.value = '';
    form.amount.value = '';
    if (txFilter !== 'all' && txFilter !== category) { txFilter = 'all'; filter.value = 'all'; }
    refresh();
    form.payee.focus();
  });
}

/* ---------- Tools page ---------- */
function wireTools() {
  const income = document.getElementById('split-income');
  const splitOut = document.getElementById('split-result');
  income.addEventListener('input', () => { splitOut.innerHTML = splitResult(Number(income.value)); });
  const ids = ['debt-balance', 'debt-apr', 'debt-payment'].map((id) => document.getElementById(id));
  const debtOut = document.getElementById('debt-result');
  const update = () => { debtOut.innerHTML = debtResult(...ids.map((el) => Number(el.value))); };
  for (const el of ids) el.addEventListener('input', update);
}

window.addEventListener('hashchange', () => { renderRoute(); window.scrollTo(0, 0); });
renderRoute();
