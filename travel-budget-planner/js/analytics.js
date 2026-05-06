// analytics.js

let user;
const CHART_COLORS = ['#e94560','#f5a623','#06d6a0','#00b4d8','#a855f7','#ec4899','#84cc16','#f97316'];
const CAT_LABELS = { flights: '✈ Flights', hotels: '🏨 Hotels', food: '🍽 Food', transport: '🚌 Transport', activities: '🎡 Activities', shopping: '🛍 Shopping', other: '📦 Other' };

window.addEventListener('DOMContentLoaded', () => {
  user = requireAuth();
  if (!user) return;
  loadAnalytics();
});

function loadAnalytics() {
  const trips = getTrips(user.id);
  const expenses = getExpenses(user.id);

  renderKPIs(trips, expenses);
  renderMonthlyBar(expenses);
  renderCatPie(expenses);
  renderTripBar(trips, expenses);
  renderTrendLine(expenses);
  renderInsights(trips, expenses);
  renderTopDestinations(trips, expenses);
}

function renderKPIs(trips, expenses) {
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const avgTrip = trips.length > 0 ? total / trips.length : 0;
  const maxMonth = getMaxMonthlySpend(expenses);
  const countries = new Set(trips.map(t => t.destination?.trim())).size;

  document.getElementById('analyticsKPI').innerHTML = `
    <div class="kpi-card"><div class="kpi-val">${formatCurrency(total)}</div><div class="kpi-label">Total Spent</div></div>
    <div class="kpi-card"><div class="kpi-val">${formatCurrency(avgTrip)}</div><div class="kpi-label">Avg Per Trip</div></div>
    <div class="kpi-card"><div class="kpi-val">${formatCurrency(maxMonth)}</div><div class="kpi-label">Best Month Spend</div></div>
    <div class="kpi-card"><div class="kpi-val">${countries}</div><div class="kpi-label">Destinations</div></div>`;
}

function getMaxMonthlySpend(expenses) {
  const monthly = {};
  expenses.forEach(e => {
    const d = new Date(e.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    monthly[key] = (monthly[key] || 0) + Number(e.amount);
  });
  return Math.max(0, ...Object.values(monthly));
}

function renderMonthlyBar(expenses) {
  const ctx = document.getElementById('monthlyBar')?.getContext('2d');
  if (!ctx) return;
  const months = [];
  const data = {};
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    months.push({ key, label: d.toLocaleString('default', { month: 'short', year: '2-digit' }) });
    data[key] = 0;
  }
  expenses.forEach(e => {
    const d = new Date(e.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (data[key] !== undefined) data[key] += Number(e.amount);
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months.map(m => m.label),
      datasets: [{
        label: 'Spending ($)',
        data: months.map(m => data[m.key]),
        backgroundColor: months.map((_, i) => `rgba(233,69,96,${0.3 + (i / months.length) * 0.7})`),
        borderRadius: 6, borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,240,255,0.5)', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,240,255,0.5)', callback: v => '$' + v } }
      }
    }
  });
}

function renderCatPie(expenses) {
  const ctx = document.getElementById('catPie')?.getContext('2d');
  if (!ctx) return;
  const totals = {};
  expenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + Number(e.amount); });
  const labels = Object.keys(totals);
  if (labels.length === 0) return;

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: labels.map(l => CAT_LABELS[l] || l),
      datasets: [{ data: labels.map(l => totals[l]), backgroundColor: CHART_COLORS, borderWidth: 2, borderColor: '#1a1a2e' }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom', labels: { color: 'rgba(240,240,255,0.6)', boxWidth: 12, padding: 10, font: { size: 11 } } } }
    }
  });
}

function renderTripBar(trips, expenses) {
  const ctx = document.getElementById('tripBar')?.getContext('2d');
  if (!ctx || trips.length === 0) return;
  const shown = trips.slice(0, 6);
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: shown.map(t => `${t.emoji || '✈'} ${t.name.substring(0, 10)}`),
      datasets: [
        { label: 'Budget', data: shown.map(t => t.budget), backgroundColor: 'rgba(0,180,216,0.3)', borderRadius: 6, borderSkipped: false },
        { label: 'Spent', data: shown.map(t => expenses.filter(e => e.tripId === t.id).reduce((s, e) => s + Number(e.amount), 0)), backgroundColor: 'rgba(233,69,96,0.8)', borderRadius: 6, borderSkipped: false }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { labels: { color: 'rgba(240,240,255,0.6)', font: { size: 11 } } } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,240,255,0.5)', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,240,255,0.5)', callback: v => '$' + v } }
      }
    }
  });
}

function renderTrendLine(expenses) {
  const ctx = document.getElementById('trendLine')?.getContext('2d');
  if (!ctx) return;
  const sorted = [...expenses].sort((a, b) => new Date(a.date) - new Date(b.date));
  let cumulative = 0;
  const points = sorted.map(e => { cumulative += Number(e.amount); return { x: e.date, y: cumulative }; });
  if (points.length === 0) return;

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: points.map(p => p.x),
      datasets: [{
        label: 'Cumulative Spend',
        data: points.map(p => p.y),
        borderColor: '#06d6a0',
        backgroundColor: 'rgba(6,214,160,0.1)',
        tension: 0.4, fill: true, pointRadius: 0,
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        x: { display: false },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,240,255,0.5)', callback: v => '$' + v } }
      }
    }
  });
}

function renderInsights(trips, expenses) {
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const totals = {};
  expenses.forEach(e => { totals[e.category] = (totals[e.category] || 0) + Number(e.amount); });
  const topCat = Object.entries(totals).sort((a, b) => b[1] - a[1])[0];
  const avgBudgetPct = trips.length > 0 ? Math.round(trips.reduce((s, t) => {
    const spent = expenses.filter(e => e.tripId === t.id).reduce((x, e) => x + Number(e.amount), 0);
    return s + (t.budget > 0 ? (spent / t.budget) * 100 : 0);
  }, 0) / trips.length) : 0;

  const insights = [
    { icon: '📊', title: 'Budget Usage', text: `You use ${avgBudgetPct}% of your budget on average. ${avgBudgetPct > 90 ? 'Consider increasing budgets.' : 'Great budget discipline!'}` },
    { icon: '🏆', title: 'Top Expense', text: topCat ? `${CAT_LABELS[topCat[0]]} accounts for the most spending at ${formatCurrency(topCat[1])}.` : 'No expenses tracked yet.' },
    { icon: '🌍', title: 'Travel Frequency', text: `You've planned ${trips.length} trip${trips.length !== 1 ? 's' : ''} with a total spend of ${formatCurrency(total)}.` },
    { icon: '💡', title: 'Money Saver', text: totals['food'] > 0 && total > 0 ? `Food is ${Math.round((totals['food'] / total) * 100)}% of spend. Consider cooking sometimes!` : 'Start tracking expenses to get tips.' },
    { icon: '📅', title: 'Trip Length', text: trips.length > 0 ? `Your average trip is ${Math.round(trips.reduce((s, t) => s + ((new Date(t.endDate) - new Date(t.startDate)) / 86400000), 0) / trips.length)} days.` : 'Add trips to see insights.' },
    { icon: '✈', title: 'Flight Spend', text: totals['flights'] ? `You spend ${formatCurrency(totals['flights'])} on flights — ${Math.round((totals['flights'] / total) * 100)}% of total.` : 'No flight expenses recorded.' }
  ];

  document.getElementById('insightsList').innerHTML = insights.map(i => `
    <div class="insight-card">
      <div class="insight-icon">${i.icon}</div>
      <div class="insight-title">${i.title}</div>
      <div class="insight-text">${i.text}</div>
    </div>`).join('');
}

function renderTopDestinations(trips, expenses) {
  const destSpend = {};
  trips.forEach(t => {
    const spent = expenses.filter(e => e.tripId === t.id).reduce((s, e) => s + Number(e.amount), 0);
    destSpend[t.destination] = (destSpend[t.destination] || 0) + spent;
  });

  const sorted = Object.entries(destSpend).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];

  document.getElementById('topDestinations').innerHTML = sorted.length === 0
    ? '<p style="color:var(--text-muted);text-align:center;padding:24px;font-size:13px">No data yet</p>'
    : sorted.map(([ dest, amount ], i) => `
        <div class="dest-item">
          <span class="dest-rank">${medals[i]}</span>
          <span class="dest-name">📍 ${dest}</span>
          <span class="dest-amount">${formatCurrency(amount)}</span>
        </div>`).join('');
}
