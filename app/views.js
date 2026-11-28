/* Page rendering: each render* function takes the ledger's current transactions and returns the page's HTML.
   The monthly summary is computed here, from data.js and the transactions, so every page shows the same totals. */

import { HOUSEHOLD, INCOME, CATEGORIES, GOALS, GUIDE_TIPS } from './data.js';
import { donutChart, plannedActualChart, balanceChart, stackedBar } from './charts.js';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const money = (n) => usd.format(n);
export const money0 = (n) => usd0.format(Math.round(n));

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const categoryById = new Map(CATEGORIES.map((c) => [c.id, c]));
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1].slice(0, 3)} ${d}`;
}

function sortByDateDesc(list) {
  return [...list].sort((a, b) => (a.date === b.date ? (b.id > a.id ? 1 : -1) : a.date < b.date ? 1 : -1));
}

/* The month in numbers: income, actual per category, spending (everything but savings), savings and what is left. */
export function summarize(transactions) {
  const income = INCOME.reduce((s, i) => s + i.amount, 0);
  const actual = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of transactions) if (t.category in actual) actual[t.category] += t.amount;
  const saved = actual.savings;
  const spent = CATEGORIES.filter((c) => c.id !== 'savings').reduce((s, c) => s + actual[c.id], 0);
  const planned = CATEGORIES.reduce((s, c) => s + c.planned, 0);
  const plannedSpending = planned - categoryById.get('savings').planned;
  const day = Number(HOUSEHOLD.today.slice(8));
  return { income, actual, saved, spent, planned, plannedSpending, remaining: income - spent - saved,
    leftToSpend: plannedSpending - spent, day, pace: day / HOUSEHOLD.daysInMonth };
}

function goalProgress(goal, transactions) {
  const thisMonth = transactions.filter((t) => t.category === 'savings' && t.payee === goal.payee).reduce((s, t) => s + t.amount, 0);
  const saved = goal.savedBefore + thisMonth;
  const left = Math.max(0, goal.target - saved);
  const months = goal.monthly > 0 ? Math.ceil(left / goal.monthly) : Infinity;
  const finish = new Date(2026, 10 + months, 1);
  return { saved, thisMonth, left, months, pct: Math.min(100, (saved / goal.target) * 100),
    finish: left === 0 ? 'Reached' : `${MONTHS[finish.getMonth()]} ${finish.getFullYear()}` };
}

function meter(pct, color, { pace = null, over = false } = {}) {
  const w = Math.min(100, Math.max(0, pct));
  const marker = pace === null ? '' : `<span class="pace" style="left:${(pace * 100).toFixed(1)}%" title="Where spending would be at an even pace"></span>`;
  return `<div class="meter${over ? ' over' : ''}"><span class="fill" style="width:${w.toFixed(1)}%;background:${over ? '#b3261e' : color}"></span>${marker}</div>`;
}

function chip(categoryId) {
  const c = categoryById.get(categoryId);
  return `<span class="chip"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}</span>`;
}

function pageHead(title, sub) {
  return `<header class="page-head"><h1>${title}</h1><p>${sub}</p></header>`;
}

/* ---------- Dashboard ---------- */
export function renderDashboard(transactions) {
  const s = summarize(transactions);
  const spending = CATEGORIES.filter((c) => c.id !== 'savings' && s.actual[c.id] > 0)
    .map((c) => ({ label: c.name, value: s.actual[c.id], color: c.color, id: c.id }));
  const legend = spending.map((x) => `<li><span class="dot" style="background:${x.color}"></span><span>${esc(x.label)}</span><b>${money0(x.value)}</b><small>${((x.value / s.spent) * 100).toFixed(0)}%</small></li>`).join('');
  const recent = sortByDateDesc(transactions).slice(0, 6).map((t) => `<li><span class="date">${shortDate(t.date)}</span><span class="payee">${esc(t.payee)}${chip(t.category)}</span><b>${money(t.amount)}</b></li>`).join('');
  const goals = GOALS.map((g) => {
    const p = goalProgress(g, transactions);
    return `<li><div class="row"><span>${esc(g.name)}</span><b>${money0(p.saved)} <small>of ${money0(g.target)}</small></b></div>${meter(p.pct, '#2f6f5e')}<small class="muted">${p.pct.toFixed(0)}% · on track for ${p.finish}</small></li>`;
  }).join('');
  const watch = CATEGORIES.filter((c) => c.id !== 'savings').map((c) => ({ c, ratio: s.actual[c.id] / c.planned }))
    .sort((a, b) => b.ratio - a.ratio)[0];
  return `${pageHead(`${HOUSEHOLD.month} at a glance`, `${HOUSEHOLD.name} · day ${s.day} of ${HOUSEHOLD.daysInMonth} · ${transactions.length} transactions logged`)}
  <section class="kpis">
    <div class="kpi"><span>Income</span><strong>${money0(s.income)}</strong><small>${INCOME.length} paychecks received</small></div>
    <div class="kpi"><span>Spent so far</span><strong>${money(s.spent)}</strong><small>${((s.spent / s.plannedSpending) * 100).toFixed(0)}% of ${money0(s.plannedSpending)} planned</small></div>
    <div class="kpi"><span>Saved to goals</span><strong>${money0(s.saved)}</strong><small>${((s.saved / s.income) * 100).toFixed(0)}% of income</small></div>
    <div class="kpi accent"><span>Remaining budget</span><strong>${money(s.remaining)}</strong><small>${money0(s.remaining / Math.max(1, HOUSEHOLD.daysInMonth - s.day + 1))} a day for ${HOUSEHOLD.daysInMonth - s.day + 1} days</small></div>
  </section>
  <section class="grid dash">
    <article class="card donut-card">
      <h2>Spending by category</h2>
      <div class="donut-wrap">
        ${donutChart(spending, { size: 200, thickness: 30, centerTop: money0(s.spent), centerBottom: 'spent', title: 'Spending by category' })}
        <ul class="legend">${legend}</ul>
      </div>
      <p class="note">Closest to its limit: <b>${esc(watch.c.name)}</b>, ${(watch.ratio * 100).toFixed(0)}% used with ${((1 - s.pace) * 100).toFixed(0)}% of the month to go. <a href="#/budget">See the budget →</a></p>
    </article>
    <article class="card">
      <h2>Recent transactions</h2>
      <ul class="recent">${recent}</ul>
      <a class="more" href="#/transactions">All transactions →</a>
    </article>
    <article class="card">
      <h2>Savings goals</h2>
      <ul class="goal-mini">${goals}</ul>
      <a class="more" href="#/goals">Goal details →</a>
    </article>
  </section>`;
}

/* ---------- Budget ---------- */
export function renderBudget(transactions) {
  const s = summarize(transactions);
  const rows = CATEGORIES.map((c) => ({ label: c.name, planned: c.planned, actual: s.actual[c.id], color: c.color }));
  const actualTotal = s.spent + s.saved;
  const lines = CATEGORIES.map((c) => {
    const a = s.actual[c.id], left = c.planned - a, pct = (a / c.planned) * 100, over = a > c.planned;
    return `<tr>
      <th scope="row"><span class="dot" style="background:${c.color}"></span>${esc(c.name)}<small>${esc(c.note)}</small></th>
      <td class="num">${money0(c.planned)}</td><td class="num">${money(a)}</td>
      <td class="num ${over ? 'neg' : ''}">${over ? '−' + money(-left) : money(left)}</td>
      <td class="meter-cell">${meter(pct, c.color, { pace: c.id === 'savings' ? null : s.pace, over })}<small>${pct.toFixed(0)}%</small></td>
    </tr>`;
  }).join('');
  const needs = CATEGORIES.filter((c) => c.kind === 'need').reduce((t, c) => t + c.planned, 0);
  const wants = CATEGORIES.filter((c) => c.kind === 'want').reduce((t, c) => t + c.planned, 0);
  return `${pageHead('Monthly budget', `${HOUSEHOLD.month} · every dollar of ${money0(s.income)} income has a job`)}
  <section class="kpis">
    <div class="kpi"><span>Planned</span><strong>${money0(s.planned)}</strong><small>8 categories, zero-based</small></div>
    <div class="kpi"><span>Actual so far</span><strong>${money(actualTotal)}</strong><small>spending plus savings</small></div>
    <div class="kpi accent"><span>Remaining budget</span><strong>${money(s.planned - actualTotal)}</strong><small>${((1 - s.pace) * 100).toFixed(0)}% of the month left</small></div>
    <div class="kpi"><span>Plan mix</span><strong>${Math.round((needs / s.income) * 100)} / ${Math.round((wants / s.income) * 100)} / ${Math.round((CATEGORIES.at(-1).planned / s.income) * 100)}</strong><small>needs / wants / savings %</small></div>
  </section>
  <section class="grid budget">
    <article class="card">
      <h2>Planned vs actual</h2>
      <p class="legend-inline"><span class="sw planned"></span>Planned <span class="sw actual"></span>Actual <span class="sw over"></span>Over plan</p>
      ${plannedActualChart(rows, { format: money0, width: 470, rowHeight: 42, labelWidth: 84, valueWidth: 112 })}
    </article>
    <article class="card">
      <h2>Category by category</h2>
      <table class="lines">
        <thead><tr><th>Category</th><th class="num">Planned</th><th class="num">Spent</th><th class="num">Left</th><th>Used <span class="pace-key" title="The tick marks an even pace: day ${s.day} of ${HOUSEHOLD.daysInMonth}">│ = pace</span></th></tr></thead>
        <tbody>${lines}</tbody>
        <tfoot><tr><th>Total</th><td class="num">${money0(s.planned)}</td><td class="num">${money(actualTotal)}</td><td class="num">${money(s.planned - actualTotal)}</td><td></td></tr></tfoot>
      </table>
    </article>
  </section>`;
}

/* ---------- Transactions ---------- */
export function renderTransactions(transactions, filter) {
  const options = CATEGORIES.map((c) => `<option value="${c.id}"${filter === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
  const formOptions = CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  return `${pageHead('Transactions', `${HOUSEHOLD.month} · filter by category, add what you spend, delete what you added`)}
  <section class="grid tx">
    <article class="card">
      <div class="toolbar">
        <label>Category <select id="tx-filter"><option value="all">All categories</option>${options}</select></label>
        <p id="tx-count" class="muted"></p>
      </div>
      <div class="table-scroll"><table class="tx-table">
        <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th><span class="sr">Actions</span></th></tr></thead>
        <tbody id="tx-rows">${transactionRows(transactions, filter)}</tbody>
      </table></div>
    </article>
    <article class="card form-card">
      <h2>Add transaction</h2>
      <form id="tx-form" novalidate>
        <label>Date <input type="date" name="date" min="2026-11-01" max="2026-11-30" value="${HOUSEHOLD.today}" required></label>
        <label>Description <input type="text" name="payee" maxlength="60" placeholder="e.g. Greenleaf Market" required></label>
        <label>Category <select name="category">${formOptions}</select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" inputmode="decimal" placeholder="0.00" required></label>
        <p class="form-error" id="tx-error" role="alert"></p>
        <button type="submit" class="btn">Add transaction</button>
      </form>
      <p class="muted small">New entries update the dashboard and budget straight away and are kept in this browser.</p>
    </article>
  </section>`;
}

export function transactionRows(transactions, filter) {
  const list = sortByDateDesc(transactions).filter((t) => filter === 'all' || t.category === filter);
  if (!list.length) return '<tr><td colspan="5" class="empty">No transactions in this category yet this month.</td></tr>';
  return list.map((t) => `<tr${t.added ? ' class="added"' : ''}>
    <td>${shortDate(t.date)}</td><td>${esc(t.payee)}${t.added ? ' <span class="tag">added</span>' : ''}</td><td>${chip(t.category)}</td>
    <td class="num">${money(t.amount)}</td>
    <td class="act">${t.added ? `<button class="link-btn" data-delete="${esc(t.id)}" aria-label="Delete ${esc(t.payee)}">Delete</button>` : ''}</td></tr>`).join('');
}

export function transactionCount(transactions, filter) {
  const list = transactions.filter((t) => filter === 'all' || t.category === filter);
  const total = list.reduce((s, t) => s + t.amount, 0);
  return `${list.length} transaction${list.length === 1 ? '' : 's'} · ${money(total)}`;
}

/* ---------- Goals ---------- */
export function renderGoals(transactions) {
  const cards = GOALS.map((g) => {
    const p = goalProgress(g, transactions);
    return `<article class="card goal">
      <h2>${esc(g.name)}</h2>
      <p class="big">${money0(p.saved)} <small>of ${money0(g.target)}</small></p>
      ${meter(p.pct, '#2f6f5e')}
      <dl>
        <div><dt>Progress</dt><dd>${p.pct.toFixed(0)}%</dd></div>
        <div><dt>Still to save</dt><dd>${money0(p.left)}</dd></div>
        <div><dt>Monthly transfer</dt><dd>${money0(g.monthly)}</dd></div>
        <div><dt>Added in November</dt><dd>${money0(p.thisMonth)}</dd></div>
        <div><dt>Months to go</dt><dd>${p.months}</dd></div>
        <div><dt>Target reached</dt><dd>${p.finish}</dd></div>
      </dl>
      <p class="muted">${esc(g.why)}</p>
    </article>`;
  }).join('');
  const totals = GOALS.reduce((acc, g) => { const p = goalProgress(g, transactions); acc.saved += p.saved; acc.target += g.target; return acc; }, { saved: 0, target: 0 });
  return `${pageHead('Savings goals', `${money0(totals.saved)} saved of ${money0(totals.target)} across three goals · ${money0(GOALS.reduce((s, g) => s + g.monthly, 0))} transferred every month`)}
  <section class="grid goals">${cards}</section>`;
}

/* ---------- Tools ---------- */
export function renderTools() {
  return `${pageHead('Money tools', 'Two calculators that update as you type')}
  <section class="grid tools">
    <article class="card">
      <h2>50/30/20 split</h2>
      <p class="muted">Half of take-home pay for needs, 30% for wants, 20% for savings and extra debt payments.</p>
      <label class="field">Monthly take-home income ($) <input id="split-income" type="number" min="0" step="50" value="6400" inputmode="decimal"></label>
      <div id="split-result" aria-live="polite">${splitResult(6400)}</div>
    </article>
    <article class="card">
      <h2>Debt payoff planner</h2>
      <p class="muted">See how long a balance takes to clear at a fixed monthly payment, and what it costs in interest.</p>
      <div class="fields3">
        <label class="field">Balance ($) <input id="debt-balance" type="number" min="0" step="100" value="8500" inputmode="decimal"></label>
        <label class="field">APR (%) <input id="debt-apr" type="number" min="0" max="99" step="0.1" value="6.9" inputmode="decimal"></label>
        <label class="field">Monthly payment ($) <input id="debt-payment" type="number" min="0" step="10" value="300" inputmode="decimal"></label>
      </div>
      <div id="debt-result" aria-live="polite">${debtResult(8500, 6.9, 300)}</div>
    </article>
  </section>`;
}

export function splitResult(income) {
  if (!(income > 0)) return '<p class="form-error">Enter a monthly income above zero.</p>';
  const parts = [
    { label: 'Needs (50%)', value: income * 0.5, color: '#2f6f5e', eg: 'housing, groceries, utilities, transport, childcare' },
    { label: 'Wants (30%)', value: income * 0.3, color: '#d9822b', eg: 'dining out, hobbies, streaming, treats' },
    { label: 'Savings (20%)', value: income * 0.2, color: '#3d7fb8', eg: 'emergency fund, goals, extra debt payments' },
  ];
  return `${stackedBar(parts)}
  <ul class="split">${parts.map((p) => `<li><span class="dot" style="background:${p.color}"></span><div><b>${p.label}</b><small>${p.eg}</small></div><strong>${money(p.value)}</strong></li>`).join('')}</ul>
  <p class="muted small">Yearly: ${money0(income * 12)} · needs ${money0(income * 6)}, wants ${money0(income * 3.6)}, savings ${money0(income * 2.4)}.</p>`;
}

/* Month-by-month amortisation; stops at 600 months so an impossible plan cannot loop forever. */
export function debtPlan(balance, apr, payment) {
  const rate = apr / 100 / 12;
  const points = [balance];
  let b = balance, interest = 0, months = 0;
  if (balance > 0 && payment <= balance * rate) return { ok: false, minimum: balance * rate };
  while (b > 0.005 && months < 600) {
    const i = b * rate;
    interest += i;
    b = b + i - payment;
    months += 1;
    points.push(Math.max(0, b));
  }
  return { ok: months < 600, months, interest, points, total: balance + interest };
}

export function debtResult(balance, apr, payment) {
  if (!(balance > 0) || !(payment > 0) || !(apr >= 0)) return '<p class="form-error">Enter a balance, an APR of 0 or more and a monthly payment.</p>';
  const plan = debtPlan(balance, apr, payment);
  if (!plan.ok) {
    return `<p class="form-error">That payment never clears the balance: interest alone is ${money(plan.minimum || 0)} a month. Pay more than that to make progress.</p>`;
  }
  const years = Math.floor(plan.months / 12), rest = plan.months % 12;
  const span = `${years ? years + ' yr ' : ''}${rest ? rest + ' mo' : ''}`.trim();
  const done = new Date(2026, 10 + plan.months, 1);
  const faster = debtPlan(balance, apr, payment + 50);
  const saving = faster.ok ? plan.interest - faster.interest : 0;
  return `<div class="debt-stats">
      <div><span>Months to pay off</span><strong>${plan.months}</strong><small>${span}</small></div>
      <div><span>Total interest</span><strong>${money(plan.interest)}</strong><small>of ${money(plan.total)} paid</small></div>
      <div><span>Debt-free by</span><strong>${MONTHS[done.getMonth()].slice(0, 3)} ${done.getFullYear()}</strong><small>starting December 2026</small></div>
    </div>
    ${balanceChart(plan.points, { format: money0 })}
    <p class="muted small">Paying ${money0(payment + 50)} a month instead would finish in ${faster.months} months and save ${money(saving)} in interest.</p>`;
}

/* ---------- Guide ---------- */
export function renderGuide() {
  const tips = GUIDE_TIPS.map((t, i) => `<li class="card tip"><span class="num-badge">${i + 1}</span><div><h2>${esc(t.title)}</h2><p>${esc(t.body)}</p></div></li>`).join('');
  return `${pageHead('A practical budgeting guide', 'Six habits that keep a household budget working, month after month')}
  <ol class="tips">${tips}</ol>
  <p class="card callout">Try it on your own numbers: start with the <a href="#/tools">50/30/20 calculator</a>, then compare it with the Alvarez <a href="#/budget">monthly budget</a>.</p>`;
}
