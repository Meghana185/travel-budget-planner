# ✈ Voyagr — Cloud-Based Travel Budget Planner

A smart, modern web application for planning trips and managing travel expenses with analytics.

## 🚀 Getting Started

### Option 1: Open directly in browser
Just open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

### Option 2: Local server (recommended)
```bash
# Python
python -m http.server 3000

# Node.js
npx serve .

# Then open: http://localhost:3000
```

## 🔐 Login
- **Demo Mode**: Click "🚀 Launch Demo" — no signup needed, loads sample data
- **Register**: Create your own account
- **Login**: Use your registered email & password

> All data is stored locally in your browser (localStorage) — simulating cloud sync.

## 📁 Project Structure
```
travel-budget-planner/
├── index.html              ← Login / Register page
├── pages/
│   ├── dashboard.html      ← Main overview dashboard
│   ├── trips.html          ← Trip management
│   ├── expenses.html       ← Expense tracking
│   ├── analytics.html      ← Charts & analytics
│   └── budget.html         ← Budget planner
├── css/
│   ├── global.css          ← Shared styles
│   ├── login.css           ← Login page styles
│   ├── dashboard.css       ← App layout & dashboard
│   ├── trips.css           ← Trip cards
│   └── budget.css          ← Budget page
└── js/
    ├── storage.js          ← Data layer (localStorage)
    ├── auth.js             ← Authentication logic
    ├── dashboard.js        ← Dashboard charts & stats
    ├── trips.js            ← Trip CRUD
    ├── expenses.js         ← Expense CRUD
    ├── analytics.js        ← Analytics charts
    └── budget.js           ← Budget planning
```

## ✨ Features
| Feature | Description |
|---|---|
| 🔐 Auth | Login / Register / Demo mode |
| ✈ Trip Planning | Add, edit, delete trips with dates & budget |
| 💳 Expense Tracking | Track expenses by category per trip |
| 📊 Dashboard | Overview stats, charts, budget health |
| 📈 Analytics | Monthly bar charts, pie charts, trend line, top destinations, smart insights |
| 💰 Budget Planner | Category budgets, donut chart, daily guide, smart suggestions |
| 📱 Responsive | Works on mobile, tablet, desktop |
| ☁ Cloud Sync | Simulated real-time sync indicator |

## 🎨 Design
- Dark theme with deep navy + crimson accent palette
- Playfair Display (serif display) + DM Sans (body) typography
- Chart.js for all data visualizations
- Fully responsive with mobile sidebar

## 🛠 Technologies
- Vanilla HTML, CSS, JavaScript (no framework)
- Chart.js for visualizations
- localStorage for persistence
- Google Fonts
