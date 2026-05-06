// dashboard.js

let user;

const CHART_COLORS = [
  '#e94560',
  '#f5a623',
  '#06d6a0',
  '#00b4d8',
  '#a855f7',
  '#ec4899',
  '#84cc16'
];

window.addEventListener('DOMContentLoaded', () => {

  user = requireAuth();

  if (!user) return;

  loadDashboard();
});

function loadDashboard() {

  // GET TRIPS
  const trips = getTrips(user.id);

  // GET EXPENSES
  const expenses = getExpenses(user.id);

  // TOTAL TRIPS
  document.getElementById('totalTrips').textContent =
    trips.length;

  // TOTAL SPENT
  const totalSpent =
    expenses.reduce(
      (sum, e) => sum + Number(e.amount),
      0
    );

  document.getElementById('totalSpent').textContent =
    formatCurrency(totalSpent);

  // AVG BUDGET USED
  const totalBudget =
    trips.reduce(
      (sum, t) => sum + Number(t.budget || 0),
      0
    );

  const avgBudget =
    totalBudget > 0
      ? Math.round((totalSpent / totalBudget) * 100)
      : 0;

  document.getElementById('avgBudget').textContent =
    avgBudget + '%';

  // COUNTRIES VISITED
  const countries =
    new Set(
      trips.map(t => t.destination)
    );

  document.getElementById('countriesVisited').textContent =
    countries.size;

  // CHARTS
  renderSpendingChart(trips);

  renderCategoryChart(expenses);

  // RECENT TRIPS
  const listEl =
    document.getElementById('recentTripsList');

  if (!listEl) return;

  if (trips.length === 0) {

    listEl.innerHTML = `
      <p style="
        color:var(--text-muted);
        text-align:center;
        padding:20px">
        No trips yet
      </p>
    `;

  } else {

    listEl.innerHTML =
      trips.slice(0, 4).map(t => `
        <div class="trip-mini-item">

          <div class="trip-mini-left">

            <span class="trip-mini-emoji">
              ${t.emoji || '✈'}
            </span>

            <div>

              <div class="trip-mini-name">
                ${t.name}
              </div>

              <div class="trip-mini-dest">
                ${t.destination}
              </div>

            </div>

          </div>

        </div>
      `).join('');
  }
}

function renderSpendingChart(trips) {

  const ctx =
    document.getElementById('spendingChart')
    ?.getContext('2d');

  if (!ctx) return;

  const labels =
    trips.map(t => t.destination);

  const data =
    trips.map(t => Number(t.budget || 0));

  new Chart(ctx, {

    type: 'bar',

    data: {

      labels: labels,

      datasets: [{

        label: 'Trip Budget',

        data: data,

        backgroundColor: '#e94560',

        borderRadius: 10
      }]
    },

    options: {

      responsive: true,

      plugins: {

        legend: {
          display: false
        }
      }
    }
  });
}

function renderCategoryChart(expenses) {

  const ctx =
    document.getElementById('categoryChart')
    ?.getContext('2d');

  if (!ctx) return;

  if (expenses.length === 0) {

    ctx.canvas.parentElement.innerHTML += `
      <p style="
        text-align:center;
        color:var(--text-muted);
        padding:40px;
        font-size:13px">
        No expenses yet
      </p>
    `;

    return;
  }

  const categories = {};
  
  expenses.forEach(e => {

    categories[e.category] =
      (categories[e.category] || 0)
      + Number(e.amount);
  });

  new Chart(ctx, {

    type: 'doughnut',

    data: {

      labels: Object.keys(categories),

      datasets: [{

        data: Object.values(categories),

        backgroundColor:
          CHART_COLORS.slice(
            0,
            Object.keys(categories).length
          ),

        borderWidth: 2,

        borderColor: '#1a1a2e'
      }]
    },

    options: {

      responsive: true,

      cutout: '65%'
    }
  });
}
