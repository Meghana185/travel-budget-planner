// expenses.js

let user, allExpenses = [], allTrips = [];

const CAT_ICONS = { flights: '✈', hotels: '🏨', food: '🍽', transport: '🚌', activities: '🎡', shopping: '🛍', other: '📦' };
const CAT_COLORS = { flights: '#00b4d8', hotels: '#a855f7', food: '#f5a623', transport: '#06d6a0', activities: '#e94560', shopping: '#ec4899', other: '#84cc16' };

window.addEventListener('DOMContentLoaded', () => {
  user = requireAuth();
  if (!user) return;
  allTrips = getTrips(user.id);
  populateTripFilters();
  loadExpenses();
});

function populateTripFilters() {
  const tripFilter = document.getElementById('tripFilter');
  const expTrip = document.getElementById('expTrip');
  allTrips.forEach(t => {
    const opt1 = new Option(`${t.emoji || '✈'} ${t.name}`, t.id);
    const opt2 = new Option(`${t.emoji || '✈'} ${t.name}`, t.id);
    tripFilter.appendChild(opt1);
    expTrip.appendChild(opt2);
  });
}

function loadExpenses() {
  const tripFilter = document.getElementById('tripFilter').value;
  const catFilter = document.getElementById('catFilter').value;

  allExpenses = getExpenses(user.id);
  let filtered = allExpenses;
  if (tripFilter !== 'all') filtered = filtered.filter(e => e.tripId === tripFilter);
  if (catFilter !== 'all') filtered = filtered.filter(e => e.category === catFilter);

  renderSummary(filtered);
  renderTable(filtered);
}

function renderSummary(expenses) {
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const avg = expenses.length > 0 ? total / expenses.length : 0;
  const topCat = getTopCategory(expenses);

  document.getElementById('expSummary').innerHTML = `
    <div class="exp-sum-card">
      <div class="exp-sum-label">Total Expenses</div>
      <div class="exp-sum-val">${formatCurrency(total)}</div>
    </div>
    <div class="exp-sum-card">
      <div class="exp-sum-label">Avg per Transaction</div>
      <div class="exp-sum-val">${formatCurrency(avg)}</div>
    </div>
    <div class="exp-sum-card">
      <div class="exp-sum-label">Top Category</div>
      <div class="exp-sum-val" style="font-size:16px">${topCat ? CAT_ICONS[topCat] + ' ' + topCat : '—'}</div>
    </div>`;
}

function getTopCategory(expenses) {
  const totals = {};
  expenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + Number(e.amount); });
  return Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0];
}

function renderTable(expenses) {
  const body = document.getElementById('expenseTableBody');
  const empty = document.getElementById('expEmptyState');

  if (expenses.length === 0) {
    body.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
  body.innerHTML = sorted.map(e => {
    const trip = allTrips.find(t => t.id === e.tripId);
    return `
      <tr>
        <td>${formatDate(e.date)}</td>
        <td>${trip ? `${trip.emoji || '✈'} ${trip.name}` : '—'}</td>
        <td><span class="cat-badge" style="color:${CAT_COLORS[e.category]};background:${CAT_COLORS[e.category]}22">${CAT_ICONS[e.category]} ${e.category}</span></td>
        <td>${e.description || '—'}</td>
        <td style="font-weight:600;color:var(--accent2)">${formatCurrency(e.amount)}</td>
        <td><button class="delete-btn" onclick="removeExpense('${e.id}')">🗑</button></td>
      </tr>`;
  }).join('');
}

function openExpenseModal() {
  document.getElementById('expDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('expAmount').value = '';
  document.getElementById('expDesc').value = '';
  document.getElementById('expModalOverlay').classList.remove('hidden');
}

function closeExpenseModal(event) {
  if (!event || event.target === document.getElementById('expModalOverlay')) {
    document.getElementById('expModalOverlay').classList.add('hidden');
  }
}

function saveExpense() {

  const tripId =
    document.getElementById('expTrip').value;

  const date =
    document.getElementById('expDate').value;

  const category =
    document.getElementById('expCategory').value;

  const amount =
    parseFloat(
      document.getElementById('expAmount').value
    );

  const desc =
    document.getElementById('expDesc').value.trim();

  // Validation
  if (!tripId) {

    alert('Please select a trip');

    return;
  }

  if (
    !date ||
    isNaN(amount) ||
    amount <= 0
  ) {

    alert('Please enter valid details');

    return;
  }

  const expData = {

    id: generateId(),

    userId: user.id,

    tripId: tripId,

    date: date,

    category: category,

    amount: amount,

    description: desc,

    createdAt:
      new Date().toISOString()
  };

  // SAVE EXPENSE
  saveExpenseData(expData);

  alert('Expense Added Successfully!');

  document
    .getElementById('expModalOverlay')
    .classList.add('hidden');

  loadExpenses();
}

function removeExpense(id) {
  if (!confirm('Delete this expense?')) return;
  deleteExpense(id);
  showToast('Expense deleted.');
  loadExpenses();
}
