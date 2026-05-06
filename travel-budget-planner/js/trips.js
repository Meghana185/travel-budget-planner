// trips.js

let user,
  allTrips = [],
  selectedEmoji = '✈',
  editingTripId = null;

let currentFilter = 'all';

window.addEventListener('DOMContentLoaded', () => {
  user = requireAuth();

  if (!user) return;

  loadTrips();
});

function loadTrips() {

  allTrips = getTrips(user.id);

  renderTrips(allTrips);
}

function renderTrips(trips) {

  const grid = document.getElementById('tripsGrid');
  const empty = document.getElementById('emptyState');

  const filtered =
    currentFilter === 'all'
      ? trips
      : trips.filter(t => getTripStatus(t) === currentFilter);

  if (filtered.length === 0) {

    grid.innerHTML = '';

    empty.classList.remove('hidden');

    return;
  }

  empty.classList.add('hidden');

  grid.innerHTML = filtered.map(trip => {

    const expenses = getExpensesForTrip(trip.id);

    const spent = expenses.reduce(
      (s, e) => s + Number(e.amount),
      0
    );

    const pct =
      trip.budget > 0
        ? Math.min(
            Math.round((spent / trip.budget) * 100),
            100
          )
        : 0;

    const status = getTripStatus(trip);

    const colorClass =
      pct < 60
        ? 'fill-green'
        : pct < 85
        ? 'fill-orange'
        : 'fill-red';

    const days = Math.ceil(
      (new Date(trip.endDate) - new Date(trip.startDate)) /
      (1000 * 60 * 60 * 24)
    );

    return `
      <div class="trip-card">

        <div class="trip-card-header">
          ${trip.emoji || '✈'}
          <span class="trip-card-status status-${status}">
            ${status}
          </span>
        </div>

        <div class="trip-card-body">

          <div class="trip-card-name">
            ${trip.name}
          </div>

          <div class="trip-card-dest">
            📍 ${trip.destination}
          </div>

          <div class="trip-card-dates">
            📅 ${formatDate(trip.startDate)} – ${formatDate(trip.endDate)}

            <span style="margin-left:auto;color:var(--accent2)">
              · ${days} days
            </span>
          </div>

          <div class="trip-budget-bar">

            <div class="trip-budget-header">
              <span class="trip-budget-label">
                Budget: ${formatCurrency(trip.budget)}
              </span>

              <span class="trip-budget-val">
                ${formatCurrency(spent)} spent (${pct}%)
              </span>
            </div>

            <div class="progress-bar">
              <div class="progress-fill ${colorClass}"
                   style="width:${pct}%">
              </div>
            </div>

          </div>

          <div class="trip-card-footer">

            <span style="font-size:12px;color:var(--text-muted)">
              ${expenses.length} expenses
            </span>

            <div class="trip-card-actions">

              <button class="action-btn"
                      onclick="editTrip('${trip.id}')">
                ✏ Edit
              </button>

              <button class="action-btn danger"
                      onclick="removeTrip('${trip.id}')">
                🗑 Delete
              </button>

            </div>

          </div>

        </div>

      </div>
    `;
  }).join('');
}

function filterTrips(filter, btn) {

  currentFilter = filter;

  document
    .querySelectorAll('.filter-btn')
    .forEach(b => b.classList.remove('active'));

  btn.classList.add('active');

  renderTrips(allTrips);
}

function openModal(tripId = null) {

  editingTripId = tripId;

  document.getElementById('modalTitle').textContent =
    tripId ? 'Edit Trip' : 'New Trip';

  selectedEmoji = '✈';

  if (tripId) {

    const trip = allTrips.find(t => t.id === tripId);

    if (trip) {

      document.getElementById('tripName').value =
        trip.name;

      document.getElementById('tripDest').value =
        trip.destination;

      document.getElementById('tripStart').value =
        trip.startDate;

      document.getElementById('tripEnd').value =
        trip.endDate;

      document.getElementById('tripBudget').value =
        trip.budget;

      document.getElementById('tripCurrency').value =
        trip.currency || 'USD';

      document.getElementById('tripNotes').value =
        trip.notes || '';

      selectedEmoji = trip.emoji || '✈';
    }

  } else {

    document.getElementById('tripName').value = '';
    document.getElementById('tripDest').value = '';
    document.getElementById('tripBudget').value = '';
    document.getElementById('tripNotes').value = '';
    document.getElementById('tripStart').value = '';
    document.getElementById('tripEnd').value = '';
  }

  // Update emoji selection
  document.querySelectorAll('.emoji-opt').forEach(el => {

    el.classList.toggle(
      'selected',
      el.textContent === selectedEmoji
    );
  });

  document
    .getElementById('modalOverlay')
    .classList.remove('hidden');
}

function closeModal(event) {

  if (
    !event ||
    event.target === document.getElementById('modalOverlay')
  ) {

    document
      .getElementById('modalOverlay')
      .classList.add('hidden');
  }
}

function selectEmoji(el, emoji) {

  selectedEmoji = emoji;

  document
    .querySelectorAll('.emoji-opt')
    .forEach(e => e.classList.remove('selected'));

  el.classList.add('selected');
}
function saveTrip() {

  const name =
    document.getElementById('tripName').value.trim();

  const dest =
    document.getElementById('tripDest').value.trim();

  const start =
    document.getElementById('tripStart').value;

  const end =
    document.getElementById('tripEnd').value;

  const budget =
    parseFloat(
      document.getElementById('tripBudget').value
    ) || 0;

  const currency =
    document.getElementById('tripCurrency').value;

  const notes =
    document.getElementById('tripNotes').value.trim();

  if (!name || !dest || !start || !end) {

    alert('Please fill all required fields');

    return;
  }

  if (new Date(end) < new Date(start)) {

    alert('End date must be after start date');

    return;
  }

  const existingTrip =
    editingTripId
      ? allTrips.find(t => t.id === editingTripId)
      : null;

  const tripData = {

    id: editingTripId || generateId(),

    userId: user.id,

    name: name,

    destination: dest,

    startDate: start,

    endDate: end,

    budget: budget,

    currency: currency,

    emoji: selectedEmoji,

    notes: notes,

    createdAt:
      existingTrip?.createdAt ||
      new Date().toISOString()
  };

  // IMPORTANT
  saveTripData(tripData);

  alert(
    editingTripId
      ? 'Trip Updated Successfully!'
      : 'Trip Saved Successfully!'
  );

  document
    .getElementById('modalOverlay')
    .classList.add('hidden');

  loadTrips();
}

function editTrip(id) {

  openModal(id);
}

function removeTrip(id) {

  if (
    !confirm(
      'Delete this trip and all its expenses?'
    )
  ) return;

  deleteTrip(id);

  alert('Trip deleted successfully.');

  loadTrips();
}