/* Juniper Ledger: every figure the site shows, for the fictional Alvarez household, November 2026.
   Totals are never typed in by hand: views compute them from these lists, so pages always agree. */

export const HOUSEHOLD = {
  name: 'The Alvarez family',
  members: 'Maria, Daniel, Sofia (9) and Leo (6)',
  month: 'November 2026',
  monthKey: '2026-11',
  today: '2026-11-27',
  daysInMonth: 30,
};

export const INCOME = [
  { source: "Maria's salary (school nurse)", amount: 3900 },
  { source: "Daniel's salary (bike workshop)", amount: 2500 },
];

/* Zero-based plan: the eight planned amounts add up to the month's income. */
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', planned: 2100, color: '#2f6f5e', kind: 'need', note: 'Rent and renter’s insurance' },
  { id: 'groceries', name: 'Groceries', planned: 900, color: '#5aa469', kind: 'need', note: 'Weekly shop plus market top-ups' },
  { id: 'transport', name: 'Transport', planned: 480, color: '#3d7fb8', kind: 'need', note: 'Fuel, transit pass, car insurance' },
  { id: 'utilities', name: 'Utilities', planned: 340, color: '#7a6bc4', kind: 'need', note: 'Power, water, internet, phones' },
  { id: 'kids', name: 'Kids', planned: 460, color: '#d9822b', kind: 'need', note: 'After-school club, swim, clothes' },
  { id: 'dining', name: 'Dining out', planned: 320, color: '#c4505e', kind: 'want', note: 'Takeaway, cafés, Pizza Friday' },
  { id: 'fun', name: 'Fun', planned: 300, color: '#b8941f', kind: 'want', note: 'Cinema, outings, hobbies' },
  { id: 'savings', name: 'Savings', planned: 1500, color: '#1f4e5f', kind: 'save', note: 'Transfers to the three goals' },
];

export const SEED_TRANSACTIONS = [
  { id: 's01', date: '2026-11-01', payee: 'Rent – Maple Court Apartments', category: 'housing', amount: 1850.0 },
  { id: 's02', date: '2026-11-01', payee: 'Transfer to Emergency fund', category: 'savings', amount: 600.0 },
  { id: 's03', date: '2026-11-02', payee: 'Greenleaf Market', category: 'groceries', amount: 142.37 },
  { id: 's04', date: '2026-11-03', payee: 'City Transit monthly pass', category: 'transport', amount: 96.0 },
  { id: 's05', date: '2026-11-04', payee: 'Northside Power & Light', category: 'utilities', amount: 118.42 },
  { id: 's06', date: '2026-11-05', payee: 'Little Sprouts after-school club', category: 'kids', amount: 180.0 },
  { id: 's07', date: '2026-11-06', payee: 'Taqueria Sol', category: 'dining', amount: 46.8 },
  { id: 's08', date: '2026-11-07', payee: 'Fuel – Route 9 station', category: 'transport', amount: 54.1 },
  { id: 's09', date: '2026-11-08', payee: 'Greenleaf Market', category: 'groceries', amount: 118.65 },
  { id: 's10', date: '2026-11-09', payee: 'Renter’s insurance', category: 'housing', amount: 24.0 },
  { id: 's11', date: '2026-11-10', payee: 'Riverside Cinema (family night)', category: 'fun', amount: 38.5 },
  { id: 's12', date: '2026-11-11', payee: 'Water & sewer', category: 'utilities', amount: 61.3 },
  { id: 's13', date: '2026-11-12', payee: 'Pharmacy – kids’ vitamins', category: 'kids', amount: 22.95 },
  { id: 's14', date: '2026-11-13', payee: 'Transfer to Family holiday', category: 'savings', amount: 500.0 },
  { id: 's15', date: '2026-11-14', payee: 'Hillside Bakery', category: 'dining', amount: 18.4 },
  { id: 's16', date: '2026-11-15', payee: 'Greenleaf Market', category: 'groceries', amount: 156.2 },
  { id: 's17', date: '2026-11-16', payee: 'FiberLink internet', category: 'utilities', amount: 65.0 },
  { id: 's18', date: '2026-11-17', payee: 'Winter boots for Sofia & Leo', category: 'kids', amount: 89.99 },
  { id: 's19', date: '2026-11-18', payee: 'Car insurance', category: 'transport', amount: 112.0 },
  { id: 's20', date: '2026-11-19', payee: 'Pizza Friday – Nonna’s', category: 'dining', amount: 41.25 },
  { id: 's21', date: '2026-11-20', payee: 'Board game café', category: 'fun', amount: 27.0 },
  { id: 's22', date: '2026-11-21', payee: 'Saturday farmers’ market', category: 'groceries', amount: 48.6 },
  { id: 's23', date: '2026-11-22', payee: 'Transfer to New car', category: 'savings', amount: 400.0 },
  { id: 's24', date: '2026-11-23', payee: 'Fuel – Route 9 station', category: 'transport', amount: 49.35 },
  { id: 's25', date: '2026-11-24', payee: 'Swim lessons (4 weeks)', category: 'kids', amount: 60.0 },
  { id: 's26', date: '2026-11-25', payee: 'Greenleaf Market', category: 'groceries', amount: 131.8 },
  { id: 's27', date: '2026-11-26', payee: 'Phone plan (2 lines)', category: 'utilities', amount: 55.0 },
];

/* Balances before this month's transfers; November's transfers are added on top by the views. */
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', target: 12000, savedBefore: 6850, monthly: 600, payee: 'Transfer to Emergency fund',
    why: 'Three months of essential costs, so a lost job or a broken boiler is a nuisance, not a crisis.' },
  { id: 'holiday', name: 'Family holiday', target: 4500, savedBefore: 1750, monthly: 500, payee: 'Transfer to Family holiday',
    why: 'A week by the lake in August 2027: cabin, fuel, food and a little spending money.' },
  { id: 'car', name: 'New car', target: 15000, savedBefore: 4500, monthly: 400, payee: 'Transfer to New car',
    why: 'A bigger down payment on a used hybrid when the 2012 hatchback retires.' },
];

export const GUIDE_TIPS = [
  { title: 'Give every dollar a job before the month starts',
    body: 'Write down what will come in, then assign all of it: bills, food, fun and savings, until nothing is left unassigned. A plan that adds up to your income stops money from drifting away in small, forgettable amounts.' },
  { title: 'Pay your savings first, automatically',
    body: 'Set transfers to your savings goals for the day after payday. What you never see in your everyday account you rarely miss, and a goal that grows on its own is easier to stick with than one that waits for leftovers.' },
  { title: 'Track spending weekly, not just at month end',
    body: 'Ten minutes on Sunday evening to log receipts and glance at the category bars catches an overspent groceries line while there is still time to adjust. At the end of the month it is only a history lesson.' },
  { title: 'Plan for the irregular bills',
    body: 'Car insurance, school trips, birthdays and the winter boots nobody budgeted for are not surprises; they just do not come every month. Add up a year of them, divide by twelve and set that amount aside every month.' },
  { title: 'Keep a small buffer for "oops"',
    body: 'Leave a modest line for the forgotten and the unexpected. When something goes over, move money from a line that is under rather than borrowing from savings. A budget is allowed to change; it just has to keep adding up.' },
  { title: 'Hold a short money meeting together',
    body: 'Once a month, sit down as a household for twenty minutes: what went well, what went over, what is coming up. Kids can join for the fun and holiday lines; it is the easiest way to learn that choices have prices.' },
];
