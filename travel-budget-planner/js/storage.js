// storage.js

// ==============================
// AUTH
// ==============================

function getCurrentUser() {

  return JSON.parse(
    localStorage.getItem('voyagr_current_user')
  );
}

function requireAuth() {

  const user = getCurrentUser();

  if (!user) {

    window.location.href = '../index.html';

    return null;
  }

  return user;
}

// ==============================
// UTILITIES
// ==============================

function generateId() {

  return Date.now().toString() +
    Math.floor(Math.random() * 1000);
}

function formatCurrency(amount) {

  return '$' + Number(amount).toLocaleString();
}

function formatDate(date) {

  return new Date(date).toLocaleDateString();
}

function showToast(message) {

  alert(message);
}

// ==============================
// TRIPS
// ==============================

function getTrips(userId) {

  const trips =
    JSON.parse(
      localStorage.getItem('voyagr_trips')
    ) || [];

  return trips.filter(
    t => t.userId === userId
  );
}

function saveTripData(trip) {

  let trips =
    JSON.parse(
      localStorage.getItem('voyagr_trips')
    ) || [];

  const index =
    trips.findIndex(
      t => t.id === trip.id
    );

  if (index >= 0) {

    trips[index] = trip;

  } else {

    trips.push(trip);
  }

  localStorage.setItem(
    'voyagr_trips',
    JSON.stringify(trips)
  );
}

function deleteTrip(id) {

  let trips =
    JSON.parse(
      localStorage.getItem('voyagr_trips')
    ) || [];

  trips =
    trips.filter(
      t => t.id !== id
    );

  localStorage.setItem(
    'voyagr_trips',
    JSON.stringify(trips)
  );

  // delete related expenses
  let expenses =
    JSON.parse(
      localStorage.getItem('voyagr_expenses')
    ) || [];

  expenses =
    expenses.filter(
      e => e.tripId !== id
    );

  localStorage.setItem(
    'voyagr_expenses',
    JSON.stringify(expenses)
  );
}

// ==============================
// EXPENSES
// ==============================

function getExpenses(userId) {

  const expenses =
    JSON.parse(
      localStorage.getItem('voyagr_expenses')
    ) || [];

  return expenses.filter(
    e => e.userId === userId
  );
}

function getExpensesForTrip(tripId) {

  const expenses =
    JSON.parse(
      localStorage.getItem('voyagr_expenses')
    ) || [];

  return expenses.filter(
    e => e.tripId === tripId
  );
}

function saveExpenseData(expense) {

  let expenses =
    JSON.parse(
      localStorage.getItem('voyagr_expenses')
    ) || [];

  const index =
    expenses.findIndex(
      e => e.id === expense.id
    );

  if (index >= 0) {

    expenses[index] = expense;

  } else {

    expenses.push(expense);
  }

  localStorage.setItem(
    'voyagr_expenses',
    JSON.stringify(expenses)
  );
}

function deleteExpense(id) {

  let expenses =
    JSON.parse(
      localStorage.getItem('voyagr_expenses')
    ) || [];

  expenses =
    expenses.filter(
      e => e.id !== id
    );

  localStorage.setItem(
    'voyagr_expenses',
    JSON.stringify(expenses)
  );
}

// ==============================
// CATEGORY BUDGETS
// ==============================

function saveCatBudget(tripId, budgets) {

  let allBudgets =
    JSON.parse(
      localStorage.getItem(
        'voyagr_category_budgets'
      )
    ) || {};

  allBudgets[tripId] = budgets;

  localStorage.setItem(
    'voyagr_category_budgets',
    JSON.stringify(allBudgets)
  );
}

function getCatBudgets(tripId) {

  const allBudgets =
    JSON.parse(
      localStorage.getItem(
        'voyagr_category_budgets'
      )
    ) || {};

  return allBudgets[tripId] || {};
}

// ==============================
// TRIP STATUS
// ==============================

function getTripStatus(trip) {

  const today = new Date();

  const start =
    new Date(trip.startDate);

  const end =
    new Date(trip.endDate);

  if (today < start) {

    return 'upcoming';

  } else if (
    today >= start &&
    today <= end
  ) {

    return 'ongoing';

  } else {

    return 'completed';
  }
}