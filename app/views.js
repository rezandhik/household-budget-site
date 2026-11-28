// HearthBudget views: one render function per page. Each returns an HTML string
// for #view. All figures come from data.js, so every page agrees with the others.

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function overCategories() {
  var list = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    var cat = CATEGORIES[i];
    if (actualOf(cat) > plannedOf(cat)) list.push({ cat: cat, over: actualOf(cat) - plannedOf(cat) });
  }
  return list;
}

function viewDashboard() {
  var spent = actualTotal(), planned = plannedTotal();
  var left = Math.round((HOUSEHOLD.takeHome - spent) * 100) / 100;
  var toBudget = Math.round((HOUSEHOLD.takeHome - planned) * 100) / 100;
  var over = overCategories();
  var health = over.length === 0
    ? "On track: every category is inside its plan, and " + money(plannedTotal() - spent) + " under plan so far."
    : "Watch out: " + over.length + " categor" + (over.length === 1 ? "y is" : "ies are") + " over plan &mdash; " +
      over.map(function (o) { return o.cat.name + " +" + money(o.over); }).join(", ") + ".";

  var rows = [];
  for (var i = 0; i < CATEGORIES.length; i++) {
    var cat = CATEGORIES[i];
    if (actualOf(cat) > 0) rows.push({ label: cat.name, value: actualOf(cat), color: CHART_COLORS[i % CHART_COLORS.length] });
  }
  rows.sort(function (a, b) { return b.value - a.value; });

  var top = CATEGORIES.slice().sort(function (a, b) { return actualOf(b) - actualOf(a); }).slice(0, 6)
    .map(function (c) { return { label: c.name, planned: plannedOf(c), actual: actualOf(c) }; });

  var recent = state.transactions.slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; }).slice(0, 5);
  var recentHtml = recent.map(function (t) {
    var cat = categoryById(t.category);
    return '<li><span>' + esc(t.desc) + ' <span class="muted">&middot; ' + (cat ? cat.name : t.category) + ' &middot; ' + t.date.slice(5) + '</span></span><strong>' + money(t.amount) + '</strong></li>';
  }).join("");

  return '<section class="hero"><h1>November budget at a glance</h1>' +
    '<p>' + esc(HOUSEHOLD.name) + ' &middot; ' + esc(HOUSEHOLD.members) + ' &middot; ' + esc(HOUSEHOLD.city) + '</p></section>' +
    '<div class="stats">' +
    '<div class="stat"><span>Take-home pay</span><strong>' + money(HOUSEHOLD.takeHome) + '</strong><em>per month</em></div>' +
    '<div class="stat"><span>Spent so far</span><strong>' + money(spent) + '</strong><em>of ' + money(planned) + ' planned</em></div>' +
    '<div class="stat"><span>Still available</span><strong>' + money(left) + '</strong><em>until 30 November</em></div>' +
    '<div class="stat"><span>Left to budget</span><strong>' + money(toBudget) + '</strong><em>give every dollar a job</em></div>' +
    '</div>' +
    '<p class="callout">' + health + ' <a href="#/budget">Open the planner &rarr;</a></p>' +
    '<div class="grid2"><div class="card"><h2>Where the money went</h2>' + donutChart(rows, 220) + '</div>' +
    '<div class="card"><h2>Planned vs actual &mdash; biggest categories</h2>' + planBars(top) +
    '<p class="muted">Light bar: planned. Dark bar: actually spent. Red means over plan.</p>' +
    '<p><a class="btn" href="#/tracker">See every expense &rarr;</a></p></div></div>' +
    '<div class="card"><h2>Recent expenses</h2><ul class="expenses">' + recentHtml + '</ul>' +
    '<p><a class="btn" href="#/calculator">Check the 50/30/20 split &rarr;</a></p></div>';
}

function viewBudget() {
  var rows = CATEGORIES.map(function (cat) {
    var planned = plannedOf(cat), actual = actualOf(cat), remain = Math.round((planned - actual) * 100) / 100;
    var pct = planned > 0 ? Math.min(100, Math.round(actual / planned * 100)) : 0;
    return '<tr><td>' + esc(cat.name) + ' <span class="tag">' + cat.kind + '</span></td>' +
      '<td><input class="planned-input" type="number" min="0" step="1" value="' + planned + '" data-category="' + cat.id + '" aria-label="Planned amount for ' + esc(cat.name) + '"></td>' +
      '<td>' + money(actual) + '</td>' +
      '<td class="' + (remain < 0 ? 'over' : '') + '">' + money(remain) + '</td>' +
      '<td><div class="mini-track"><div class="mini-fill' + (remain < 0 ? ' over' : '') + '" style="width:' + pct + '%"></div></div></td></tr>';
  }).join("");
  return '<section class="hero"><h1>Budget planner</h1>' +
    '<p>Change any planned amount and the totals update at once. Actual spending comes from the bills and the expense tracker, so it is never typed in by hand.</p></section>' +
    '<div class="card"><table class="planner"><thead><tr><th>Category</th><th>Planned</th><th>Actual</th><th>Remaining</th><th>Used</th></tr></thead><tbody>' +
    rows + '</tbody><tfoot><tr><td>Total</td><td>' + money(plannedTotal()) + '</td><td>' + money(actualTotal()) + '</td><td>' + money(plannedTotal() - actualTotal()) + '</td><td></td></tr></tfoot></table>' +
    '<p class="callout">Take-home pay ' + money(HOUSEHOLD.takeHome) + ' &minus; planned ' + money(plannedTotal()) + ' = <strong>' + money(HOUSEHOLD.takeHome - plannedTotal()) + ' left to budget</strong>. ' +
    'A good plan leaves $0 unassigned; put the rest toward savings or a goal.</p></div>' +
    '<div class="card"><h2>Add a category</h2><form id="add-category-form"><label>Category name <input name="name" required maxlength="40" placeholder="e.g. Pet care"></label> ' +
    '<label>Planned per month ($) <input name="planned" type="number" min="0" step="1" value="50" required></label> ' +
    '<label>Type <select name="kind"><option value="need">Need</option><option value="want">Want</option><option value="save">Saving</option></select></label> ' +
    '<button class="btn" type="submit">Add category</button></form>' +
    '<p class="muted">New categories are saved in this browser and appear on every page.</p></div>';
}

function viewTracker(filter) {
  var cats = CATEGORIES.filter(function (c) { return c.fixed === undefined; });
  var options = '<option value="">All categories</option>' + cats.map(function (c) {
    return '<option value="' + c.id + '"' + (filter === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
  }).join("");
  var list = state.transactions.slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; });
  if (filter) list = list.filter(function (t) { return t.category === filter; });
  var total = 0;
  for (var i = 0; i < list.length; i++) total += list[i].amount;
  var rows = list.map(function (t, i) {
    var cat = categoryById(t.category);
    var idx = state.transactions.indexOf(t);
    return '<tr><td>' + t.date + '</td><td>' + esc(t.desc) + '</td><td>' + (cat ? esc(cat.name) : esc(t.category)) + '</td><td>' + money(t.amount) + '</td>' +
      '<td><button class="del" data-index="' + idx + '" aria-label="Delete ' + esc(t.desc) + '">Delete</button></td></tr>';
  }).join("");
  var formCats = cats.map(function (c) { return '<option value="' + c.id + '">' + esc(c.name) + '</option>'; }).join("");
  return '<section class="hero"><h1>Expense tracker</h1>' +
    '<p>Every variable purchase of November, ' + state.transactions.length + ' entries. Add one and the planner, the dashboard and the calculator all update.</p></section>' +
    '<div class="card"><div class="toolbar"><label>Show: <select id="tracker-filter">' + options + '</select></label>' +
    '<span class="total-line">Showing <strong>' + money(total) + '</strong> across ' + list.length + ' expenses</span></div>' +
    '<table class="tracker"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>' +
    (rows || '<tr><td colspan="5" class="muted">No expenses in this category yet.</td></tr>') + '</tbody></table></div>' +
    '<div class="card"><h2>Add an expense</h2><form id="add-expense-form"><label>Date <input name="date" type="date" value="2026-11-28" required></label> ' +
    '<label>Category <select name="category">' + formCats + '</select></label> ' +
    '<label>What was it? <input name="desc" required maxlength="60" placeholder="e.g. Weekly shop at Aldi"></label> ' +
    '<label>Amount ($) <input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></label> ' +
    '<button class="btn" type="submit">Add expense</button></form></div>';
}

function viewCalculator() {
  return '<section class="hero"><h1>50/30/20 calculator</h1>' +
    '<p>The classic rule: 50% of take-home pay for needs, 30% for wants, 20% for savings and extra debt payments. Move the sliders or type a different pay to see the split.</p></section>' +
    '<div class="grid2"><div class="card"><h2>Your split</h2>' +
    '<label class="slider-label">Take-home pay per month ($) <input id="calc-pay" type="number" min="0" step="50" value="' + HOUSEHOLD.takeHome + '"></label>' +
    '<label class="slider-label">Needs <span id="needs-pct">50%</span> <input id="calc-needs" type="range" min="20" max="80" value="50"></label>' +
    '<label class="slider-label">Wants <span id="wants-pct">30%</span> <input id="calc-wants" type="range" min="5" max="60" value="30"></label>' +
    '<label class="slider-label">Savings &amp; debt <span id="save-pct">20%</span> <input id="calc-save" type="range" min="0" max="60" value="20"></label>' +
    '<p class="muted" id="calc-note">Sliders always add up to 100%.</p>' +
    '<div class="stats"><div class="stat"><span>Needs</span><strong id="calc-needs-amt">$3,425</strong></div>' +
    '<div class="stat"><span>Wants</span><strong id="calc-wants-amt">$2,055</strong></div>' +
    '<div class="stat"><span>Savings</span><strong id="calc-save-amt">$1,370</strong></div></div></div>' +
    '<div class="card"><h2>How the Alvarez family actually splits it</h2><p>From their November plan of ' + money(plannedTotal()) + ':</p>' +
    '<table class="planner"><thead><tr><th>Bucket</th><th>Planned</th><th>Share of pay</th><th>50/30/20 target</th></tr></thead><tbody>' +
    splitRows() + '</tbody></table>' +
    '<p class="callout">Their needs run a little high at 52.6% (Austin rent), but savings at 23.4% beat the 20% target &mdash; the plan works because wants stay low at 17.7%.</p>' +
    '<p><a class="btn" href="#/goals">See what the savings are for &rarr;</a></p></div></div>';
}

function splitRows() {
  var buckets = { need: 0, want: 0, save: 0 };
  for (var i = 0; i < CATEGORIES.length; i++) buckets[CATEGORIES[i].kind] += plannedOf(CATEGORIES[i]);
  var targets = { need: 50, want: 30, save: 20 };
  var names = { need: "Needs", want: "Wants", save: "Savings & debt" };
  var html = "";
  ["need", "want", "save"].forEach(function (kind) {
    var share = Math.round(buckets[kind] / HOUSEHOLD.takeHome * 1000) / 10;
    html += '<tr><td>' + names[kind] + '</td><td>' + money(buckets[kind]) + '</td><td>' + share + '%</td><td>' + targets[kind] + '% &middot; ' + money(HOUSEHOLD.takeHome * targets[kind] / 100) + '</td></tr>';
  });
  return html;
}

function viewGoals() {
  var cards = GOALS.map(function (goal) {
    var saved = goalSaved(goal);
    var pct = Math.min(100, Math.round(saved / goal.target * 100));
    var left = goal.target - saved;
    var months = left > 0 ? Math.ceil(left / goal.monthly) : 0;
    var done = left <= 0 ? "Reached! " : "About " + months + " month" + (months === 1 ? "" : "s") + " to go at " + money(goal.monthly) + " a month.";
    return '<div class="card"><h2>' + esc(goal.name) + '</h2><p>' + esc(goal.note) + '</p>' +
      '<div class="goal-line"><strong>' + money(saved) + '</strong> of ' + money(goal.target) + ' &middot; ' + pct + '%</div>' +
      '<div class="mini-track big"><div class="mini-fill" style="width:' + pct + '%"></div></div>' +
      '<p>' + done + '</p><p><button class="btn small" data-goal="' + goal.id + '" data-amount="50">Add $50</button> ' +
      '<button class="btn small" data-goal="' + goal.id + '" data-amount="100">Add $100</button></p></div>';
  }).join("");
  var totalSaved = GOALS.reduce(function (s, g) { return s + goalSaved(g); }, 0);
  var totalTarget = GOALS.reduce(function (s, g) { return s + g.target; }, 0);
  return '<section class="hero"><h1>Savings goals</h1>' +
    '<p>' + money(totalSaved) + ' saved toward ' + money(totalTarget) + ' of goals. The ' + money(1200) + ' a month the family saves is split $600 / $250 / $350 across these three goals.</p></section>' +
    '<div class="grid3">' + cards + '</div>' +
    '<p class="callout">Tip: pay yourself first &mdash; move the savings on payday, before the month&rsquo;s spending starts. <a href="#/tips">More ways to save &rarr;</a></p>';
}

function viewTips() {
  var doneTotal = 0, potential = 0;
  var items = TIPS.map(function (tip) {
    potential += tip.save;
    if (state.tipsDone[tip.id]) doneTotal += tip.save;
    return '<li class="tip"><label><input type="checkbox" data-tip="' + tip.id + '"' + (state.tipsDone[tip.id] ? ' checked' : '') + '> ' +
      '<span><strong>' + esc(tip.title) + '</strong> &mdash; saves about <strong>' + money0(tip.save) + ' a month</strong><br>' +
      '<span class="muted">' + esc(tip.detail) + '</span></span></label></li>';
  }).join("");
  return '<section class="hero"><h1>Ways to save</h1>' +
    '<p>Eight habits that fit this household, with honest monthly figures. Tick the ones you already do and see what they add up to.</p></section>' +
    '<div class="card"><p class="callout" id="tips-total">You already save about <strong>' + money0(doneTotal) + ' a month</strong> with the habits you ticked. All eight together are worth <strong>' + money0(potential) + ' a month</strong>.</p>' +
    '<ul class="tips">' + items + '</ul></div>' +
    '<p class="callout">The biggest win is the least exciting: planning meals. It alone is worth more than all the small subscriptions combined. <a href="#/">Back to the dashboard &rarr;</a></p>';
}
