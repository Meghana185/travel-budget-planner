// budget.js

let user, allTrips = [], currentTripId = null;
let donutChart = null;

const CAT_ICONS = { flights: '✈', hotels: '🏨', food: '🍽', transport: '🚌', activities: '🎡', shopping: '🛍', other: '📦' };
const CAT_LIST = ['flights', 'hotels', 'food', 'transport', 'activities', 'shopping', 'other'];

window.addEventListener('DOMContentLoaded', () => {
  user = requireAuth();
  if (!user) return;
  allTrips = getTrips(user.id);
  populateTripSelect();
});

function populateTripSelect() {
  const sel = document.getElementById('budgetTripSelect');
  allTrips.forEach(t => {
    const opt = new Option(`${t.emoji || '✈'} ${t.name}`, t.id);
    sel.appendChild(opt);
  });
}

function loadBudgetForTrip() {
  currentTripId = document.getElementById('budgetTripSelect').value;
  const empty = document.getElementById('budgetEmpty');
  const dashboard = document.getElementById('budgetDashboard');

  if (!currentTripId) {
    empty.classList.remove('hidden');
    dashboard.classList.add('hidden');
    return;
  }
  empty.classList.add('hidden');
  dashboard.classList.remove('hidden');

  renderBudget();
}

function renderBudget() {
  const trip = allTrips.find(t => t.id === currentTripId);
  if (!trip) return;

  const expenses = getExpensesForTrip(currentTripId);
  const totalSpent = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalBudget = Number(trip.budget) || 0;
  const remaining = totalBudget - totalSpent;
  const pct = totalBudget > 0 ? Math.min(Math.round((totalSpent / totalBudget) * 100), 100) : 0;

  document.getElementById('budgetTripName').textContent = `${trip.emoji || '✈'} ${trip.name} — ${trip.destination}`;
  document.getElementById('bTotal').textContent = formatCurrency(totalBudget);
  document.getElementById('bSpent').textContent = formatCurrency(totalSpent);
  document.getElementById('bRemain').textContent = formatCurrency(remaining);
  document.getElementById('ringPct').textContent = pct + '%';

  // Donut chart
  const ctx = document.getElementById('budgetDonut').getContext('2d');
  if (donutChart) donutChart.destroy();
  donutChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [Math.min(totalSpent, totalBudget), Math.max(0, remaining)],
        backgroundColor: [pct >= 90 ? '#e94560' : pct >= 70 ? '#f5a623' : '#06d6a0', 'rgba(255,255,255,0.06)'],
        borderWidth: 0,
      }]
    },
    options: { responsive: false, cutout: '75%', plugins: { legend: { display: false }, tooltip: { enabled: false } } }
  });

  // Category Breakdown
  const catBudgets = getCatBudgets(currentTripId);
  const catSpends = {};
  expenses.forEach(e => { catSpends[e.category] = (catSpends[e.category] || 0) + Number(e.amount); });

  document.getElementById('catBudgetList').innerHTML = CAT_LIST.map(cat => {
    const spent = catSpends[cat] || 0;
    const budget = catBudgets[cat] || 0;
    const catPct = budget > 0 ? Math.min(Math.round((spent / budget) * 100), 100) : 0;
    const colorClass = catPct < 60 ? 'fill-green' : catPct < 85 ? 'fill-orange' : 'fill-red';
    return `
      <div class="cat-budget-item">
        <div class="cbi-header">
          <div class="cbi-left">
            <span class="cbi-icon">${CAT_ICONS[cat]}</span>
            <span class="cbi-name">${cat.charAt(0).toUpperCase() + cat.slice(1)}</span>
          </div>
          <div class="cbi-amounts">
            <div class="cbi-spent">${formatCurrency(spent)}</div>
            <div class="cbi-budget">of ${budget > 0 ? formatCurrency(budget) : 'no limit'}</div>
          </div>
        </div>
        ${budget > 0 ? `
          <div class="progress-bar">
            <div class="progress-fill ${colorClass}" style="width:${catPct}%"></div>
          </div>` : ''}
      </div>`;
  }).join('');

  renderSuggestions(trip, expenses, totalSpent, totalBudget, catSpends, catBudgets);
  renderDailyBudget(trip, totalBudget, totalSpent);
}

function renderSuggestions(trip, expenses, spent, budget, catSpends, catBudgets) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const daysTotal = Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / 86400000);
  const dailyTarget = budget / (daysTotal || 1);
  const dailyActual = spent / (expenses.length > 0 ? Math.max(1, Math.ceil((new Date() - new Date(trip.startDate)) / 86400000)) : 1);

  const suggestions = [];

  if (pct > 90) {
    suggestions.push({ icon: '⚠️', title: 'Over Budget Alert', text: `You've used ${Math.round(pct)}% of your budget. Consider cutting non-essential expenses.` });
  } else if (pct > 70) {
    suggestions.push({ icon: '📉', title: 'Watch Your Spending', text: `${Math.round(pct)}% budget used. Stay mindful of daily expenses to finish on track.` });
  } else {
    suggestions.push({ icon: '🎉', title: 'On Track!', text: `Great job! Only ${Math.round(pct)}% budget used. Keep it up!` });
  }

  if (catSpends['food'] && catSpends['food'] > budget * 0.3) {
    suggestions.push({ icon: '🍽', title: 'High Food Spend', text: `Food takes up ${Math.round((catSpends['food'] / budget) * 100)}% of your budget. Try local markets!` });
  }

  if (dailyActual > dailyTarget * 1.2) {
    suggestions.push({ icon: '⏱', title: 'Daily Pace Too High', text: `Your daily spend of ${formatCurrency(dailyActual)} exceeds the ${formatCurrency(dailyTarget)} daily target.` });
  } else {
    suggestions.push({ icon: '💚', title: 'Daily Pace Good', text: `You're spending about ${formatCurrency(dailyActual)}/day vs ${formatCurrency(dailyTarget)} target.` });
  }

  document.getElementById('suggestionsList').innerHTML = suggestions.map(s => `
    <div class="suggestion-card">
      <div class="suggestion-icon">${s.icon}</div>
      <div class="suggestion-title">${s.title}</div>
      <div class="suggestion-text">${s.text}</div>
    </div>`).join('');
}

function renderDailyBudget(trip, budget, spent) {
  const now = new Date();
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const totalDays = Math.max(1, Math.ceil((end - start) / 86400000));
  const elapsed = Math.max(0, Math.min(totalDays, Math.ceil((now - start) / 86400000)));
  const remaining = Math.max(0, totalDays - elapsed);

  document.getElementById('dailyBudget').innerHTML = `
    <div class="daily-card"><div class="daily-label">Total Days</div><div class="daily-val" style="color:var(--teal)">${totalDays}</div></div>
    <div class="daily-card"><div class="daily-label">Days Elapsed</div><div class="daily-val" style="color:var(--text-muted)">${elapsed}</div></div>
    <div class="daily-card"><div class="daily-label">Days Left</div><div class="daily-val">${remaining}</div></div>
    <div class="daily-card"><div class="daily-label">Daily Budget</div><div class="daily-val">${formatCurrency(budget / totalDays)}</div></div>
    <div class="daily-card"><div class="daily-label">Daily Actual</div><div class="daily-val" style="color:var(--accent2)">${elapsed > 0 ? formatCurrency(spent / elapsed) : '—'}</div></div>
    <div class="daily-card"><div class="daily-label">Remaining/Day</div><div class="daily-val">${remaining > 0 ? formatCurrency(Math.max(0, budget - spent) / remaining) : '—'}</div></div>`;
}

function openCatBudgetModal() {
  const catBudgets = getCatBudgets(currentTripId);
  document.getElementById('catBudgetForm').innerHTML = CAT_LIST.map(cat => `
    <div class="cat-budget-input-row">
      <label>${CAT_ICONS[cat]} ${cat.charAt(0).toUpperCase() + cat.slice(1)}</label>
      <input type="number" id="cb_${cat}" value="${catBudgets[cat] || ''}" placeholder="No limit" min="0"/>
    </div>`).join('');
  document.getElementById('catBudgetModal').classList.remove('hidden');
}

function closeCatBudgetModal(event) {
  if (!event || event.target === document.getElementById('catBudgetModal')) {
    document.getElementById('catBudgetModal').classList.add('hidden');
  }
}

function saveCatBudgets() {
  const budgets = {};
  CAT_LIST.forEach(cat => {
    const val = parseFloat(document.getElementById(`cb_${cat}`)?.value);
    if (!isNaN(val) && val > 0) budgets[cat] = val;
  });
  saveCatBudget(currentTripId, budgets);
  showToast('Category budgets saved! ✓');
  closeCatBudgetModal();
  renderBudget();
}
