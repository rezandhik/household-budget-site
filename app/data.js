// HearthBudget data: one fictional household's real, consistent November 2026 figures.
// Every "actual" below is computed from the fixed bills plus the transactions list,
// so the planner, the tracker and the dashboard can never disagree with each other.
// Money is in US dollars. Nothing here is fetched from the network.

var HOUSEHOLD = {
  name: "The Alvarez Family",
  members: "Maya & Daniel Alvarez, with Sofia (9) and Leo (6)",
  city: "Austin, Texas",
  month: "November 2026",
  takeHome: 6850
};

// kind: need = must-have, want = nice-to-have, save = savings or extra debt payment.
// "fixed" is a bill or transfer whose actual amount is known (rent, utilities bill, ...).
// Categories without "fixed" get their actual from the transactions list.
var CATEGORIES = [
  { id: "housing", name: "Housing (rent)", planned: 1650, kind: "need", fixed: 1650 },
  { id: "groceries", name: "Groceries", planned: 720, kind: "need" },
  { id: "utilities", name: "Utilities", planned: 240, kind: "need", fixed: 226 },
  { id: "transport", name: "Transport", planned: 300, kind: "need" },
  { id: "dining", name: "Dining out", planned: 220, kind: "want" },
  { id: "kids", name: "Kids & school", planned: 310, kind: "need" },
  { id: "health", name: "Health", planned: 180, kind: "need" },
  { id: "entertainment", name: "Entertainment", planned: 150, kind: "want" },
  { id: "clothing", name: "Clothing", planned: 120, kind: "want" },
  { id: "subscriptions", name: "Subscriptions", planned: 64, kind: "want", fixed: 64 },
  { id: "personal", name: "Personal care", planned: 90, kind: "want" },
  { id: "savings", name: "Savings", planned: 1200, kind: "save", fixed: 1200 },
  { id: "debt", name: "Extra debt payment", planned: 400, kind: "save", fixed: 400 },
  { id: "travel", name: "Travel fund", planned: 300, kind: "want", fixed: 300 },
  { id: "home", name: "Home maintenance", planned: 200, kind: "need", fixed: 200 },
  { id: "gifts", name: "Gifts & giving", planned: 150, kind: "want", fixed: 150 },
  { id: "misc", name: "Miscellaneous", planned: 120, kind: "want" }
];

// Every variable purchase of November 2026, newest last. Amounts add up exactly to
// the category actuals shown in the planner (groceries $684.00, transport $240.75,
// dining $172.25, kids $295.00, health $120.80, entertainment $92.98,
// clothing $186.00, personal $83.00, misc $63.65).
var SEED_TRANSACTIONS = [
  { date: "2026-11-02", category: "groceries", desc: "Whole Foods weekly shop", amount: 142.60 },
  { date: "2026-11-03", category: "transport", desc: "Shell gas, fill-up", amount: 48.20 },
  { date: "2026-11-04", category: "dining", desc: "Pizza night with the kids", amount: 38.50 },
  { date: "2026-11-05", category: "kids", desc: "School lunch money, November", amount: 85.00 },
  { date: "2026-11-06", category: "personal", desc: "Daniel's haircut", amount: 35.00 },
  { date: "2026-11-07", category: "health", desc: "Pharmacy, cold medicine", amount: 42.30 },
  { date: "2026-11-08", category: "entertainment", desc: "Movie night, 4 tickets", amount: 54.00 },
  { date: "2026-11-09", category: "groceries", desc: "Trader Joe's weekly shop", amount: 118.45 },
  { date: "2026-11-10", category: "transport", desc: "Metro card top-up", amount: 34.00 },
  { date: "2026-11-10", category: "misc", desc: "Gift wrap and cards", amount: 22.40 },
  { date: "2026-11-11", category: "dining", desc: "Thai takeout", amount: 46.75 },
  { date: "2026-11-12", category: "kids", desc: "Sofia's piano lessons", amount: 120.00 },
  { date: "2026-11-13", category: "clothing", desc: "Leo's school shoes", amount: 58.00 },
  { date: "2026-11-14", category: "transport", desc: "Shell gas, fill-up", amount: 52.75 },
  { date: "2026-11-15", category: "health", desc: "Dentist copay", amount: 60.00 },
  { date: "2026-11-16", category: "groceries", desc: "Costco bulk shop", amount: 204.30 },
  { date: "2026-11-17", category: "entertainment", desc: "Board game for family night", amount: 32.99 },
  { date: "2026-11-18", category: "dining", desc: "Sushi, Maya's birthday", amount: 62.40 },
  { date: "2026-11-19", category: "transport", desc: "Uber to the airport", amount: 28.40 },
  { date: "2026-11-20", category: "kids", desc: "Leo's soccer gear", amount: 90.00 },
  { date: "2026-11-21", category: "transport", desc: "Shell gas, fill-up", amount: 46.90 },
  { date: "2026-11-21", category: "personal", desc: "Maya's salon visit", amount: 48.00 },
  { date: "2026-11-22", category: "health", desc: "Vitamins and supplements", amount: 18.50 },
  { date: "2026-11-23", category: "groceries", desc: "Aldi weekly shop", amount: 96.80 },
  { date: "2026-11-23", category: "misc", desc: "Cleaning and home supplies", amount: 41.25 },
  { date: "2026-11-24", category: "dining", desc: "Coffee and bagels, Saturday", amount: 24.60 },
  { date: "2026-11-25", category: "groceries", desc: "Target groceries top-up", amount: 83.65 },
  { date: "2026-11-25", category: "entertainment", desc: "Movie rental, streaming", amount: 5.99 },
  { date: "2026-11-26", category: "transport", desc: "Car wash", amount: 18.00 },
  { date: "2026-11-26", category: "clothing", desc: "Winter jackets for the kids", amount: 128.00 },
  { date: "2026-11-27", category: "groceries", desc: "Farmers market", amount: 38.20 },
  { date: "2026-11-27", category: "transport", desc: "Downtown parking", amount: 12.50 }
];

var GOALS = [
  { id: "emergency", name: "Emergency fund", note: "Six months of essential spending, kept in a high-yield savings account.", target: 10000, saved: 6400, monthly: 600 },
  { id: "vacation", name: "Family vacation", note: "A week at the beach next summer, flights and a rental included.", target: 2400, saved: 1150, monthly: 250 },
  { id: "car", name: "Next car down payment", note: "Replacing the 2014 sedan in 2027 without taking a big loan.", target: 5000, saved: 2800, monthly: 350 }
];

var TIPS = [
  { id: "mealplan", title: "Plan meals and cook five nights a week", detail: "One planned shop stops the 6 pm takeout order. The Alvarez family saves about $180 a month this way.", save: 180 },
  { id: "lunch", title: "Pack lunches for work and school", detail: "Four packed lunches a week instead of buying out saves about $120 a month.", save: 120 },
  { id: "generic", title: "Buy store brands for pantry staples", detail: "Flour, rice, canned tomatoes and cleaning products are the same for less, about $45 a month.", save: 45 },
  { id: "energy", title: "Drop the thermostat 2 degrees and switch to LED bulbs", detail: "Small energy habits cut the utility bill by about $38 a month in winter.", save: 38 },
  { id: "subs", title: "Cancel subscriptions nobody opened this month", detail: "Two streaming services and a magazine the family never reads: about $32 a month.", save: 32 },
  { id: "library", title: "Use the library for books and movies", detail: "Free loans instead of buying books and renting films: about $25 a month.", save: 25 },
  { id: "wait24", title: "Wait 24 hours before any non-essential purchase", detail: "Half the cart never gets bought. Worth about $60 a month for this household.", save: 60 },
  { id: "carpool", title: "Carpool to work twice a week", detail: "Sharing the drive with a neighbour saves gas and parking, about $55 a month.", save: 55 }
];

// ---- State: seed data plus anything the household changed in the browser. ----
var STORE_KEY = "hearthbudget-v1";

function loadState() {
  var state = { transactions: SEED_TRANSACTIONS.slice(), goalsSaved: {}, planned: {}, tipsDone: {} };
  try {
    var raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      var saved = JSON.parse(raw);
      if (saved.transactions) state.transactions = saved.transactions;
      if (saved.goalsSaved) state.goalsSaved = saved.goalsSaved;
      if (saved.planned) state.planned = saved.planned;
      if (saved.tipsDone) state.tipsDone = saved.tipsDone;
    }
  } catch (e) { /* a fresh browser just uses the seed data */ }
  return state;
}

function saveState(state) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: changes last for this visit only */ }
}

var state = loadState();

// ---- Computed figures: the single source of truth for every view. ----
function categoryById(id) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
  return null;
}

function plannedOf(cat) {
  return state.planned[cat.id] !== undefined ? state.planned[cat.id] : cat.planned;
}

function actualOf(cat) {
  var total = cat.fixed !== undefined ? cat.fixed : 0;
  for (var i = 0; i < state.transactions.length; i++) {
    if (state.transactions[i].category === cat.id) total += state.transactions[i].amount;
  }
  return Math.round(total * 100) / 100;
}

function plannedTotal() {
  var total = 0;
  for (var i = 0; i < CATEGORIES.length; i++) total += plannedOf(CATEGORIES[i]);
  return Math.round(total * 100) / 100;
}

function actualTotal() {
  var total = 0;
  for (var i = 0; i < CATEGORIES.length; i++) total += actualOf(CATEGORIES[i]);
  return Math.round(total * 100) / 100;
}

function goalSaved(goal) {
  return state.goalsSaved[goal.id] !== undefined ? state.goalsSaved[goal.id] : goal.saved;
}

function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}
