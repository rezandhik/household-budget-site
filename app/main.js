// HearthBudget app: hash router plus every control on the site.
// No network calls anywhere; all changes are saved in this browser only.

var viewEl = document.getElementById("view");
var navEl = document.getElementById("nav");

function currentRoute() {
  var hash = location.hash || "#/";
  var parts = hash.replace(/^#\//, "").split("/");
  return { name: parts[0] || "dashboard", arg: parts[1] || "" };
}

function render() {
  var route = currentRoute();
  var html = "";
  if (route.name === "budget") html = viewBudget();
  else if (route.name === "tracker") html = viewTracker(route.arg);
  else if (route.name === "calculator") html = viewCalculator();
  else if (route.name === "goals") html = viewGoals();
  else if (route.name === "tips") html = viewTips();
  else html = viewDashboard();
  viewEl.innerHTML = html;
  var links = navEl.querySelectorAll("a");
  for (var i = 0; i < links.length; i++) {
    var href = links[i].getAttribute("href");
    links[i].classList.toggle("active", href === "#/" + (route.name === "dashboard" ? "" : route.name) || (route.name === "dashboard" && href === "#/"));
  }
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  bindView(route);
}

function bindView(route) {
  if (route.name === "calculator") bindCalculator();
  var addExpense = document.getElementById("add-expense-form");
  if (addExpense) addExpense.addEventListener("submit", onAddExpense);
  var addCategory = document.getElementById("add-category-form");
  if (addCategory) addCategory.addEventListener("submit", onAddCategory);
}

function field(form, name) {
  var el = form.elements.namedItem(name);
  return el ? el.value : "";
}

function onAddExpense(event) {
  event.preventDefault();
  var form = event.target;
  var amount = Math.round(parseFloat(field(form, "amount")) * 100) / 100;
  if (!amount || amount <= 0) return;
  state.transactions.push({
    date: field(form, "date") || "2026-11-28",
    category: field(form, "category"),
    desc: field(form, "desc").trim(),
    amount: amount
  });
  saveState(state);
  render();
  var note = document.createElement("p");
  note.className = "callout";
  note.textContent = "Added " + money(amount) + " for " + field(form, "desc").trim() + ". Totals updated everywhere.";
  viewEl.insertBefore(note, viewEl.children[1] || null);
}

function onAddCategory(event) {
  event.preventDefault();
  var form = event.target;
  var planned = Math.round(parseFloat(field(form, "planned")) * 100) / 100;
  var id = "custom-" + Date.now();
  CATEGORIES.push({ id: id, name: field(form, "name").trim(), planned: planned, kind: field(form, "kind") });
  state.planned[id] = planned;
  saveState(state);
  render();
}

// ---- Global clicks: delete buttons, goal buttons, tip checkboxes, planner edits. ----
document.addEventListener("click", function (event) {
  var del = event.target.closest ? event.target.closest(".del") : null;
  if (del) {
    state.transactions.splice(parseInt(del.getAttribute("data-index"), 10), 1);
    saveState(state);
    render();
    return;
  }
  var goalBtn = event.target.closest ? event.target.closest("[data-goal]") : null;
  if (goalBtn) {
    var id = goalBtn.getAttribute("data-goal");
    var amount = parseInt(goalBtn.getAttribute("data-amount"), 10);
    var goal = null;
    for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === id) goal = GOALS[i];
    if (!goal) return;
    state.goalsSaved[id] = Math.min(goal.target, goalSaved(goal) + amount);
    saveState(state);
    render();
  }
});

document.addEventListener("change", function (event) {
  var el = event.target;
  if (el.classList && el.classList.contains("planned-input")) {
    var cat = categoryById(el.getAttribute("data-category"));
    if (!cat) return;
    var value = Math.max(0, Math.round(parseFloat(el.value || "0") * 100) / 100);
    state.planned[cat.id] = value;
    saveState(state);
    render();
    return;
  }
  if (el.id === "tracker-filter") {
    location.hash = "#/tracker" + (el.value ? "/" + el.value : "");
    return;
  }
  if (el.getAttribute && el.getAttribute("data-tip")) {
    state.tipsDone[el.getAttribute("data-tip")] = el.checked;
    saveState(state);
    var doneTotal = 0, potential = 0;
    for (var i = 0; i < TIPS.length; i++) {
      potential += TIPS[i].save;
      if (state.tipsDone[TIPS[i].id]) doneTotal += TIPS[i].save;
    }
    var total = document.getElementById("tips-total");
    if (total) total.innerHTML = "You already save about <strong>" + money0(doneTotal) + " a month</strong> with the habits you ticked. All eight together are worth <strong>" + money0(potential) + " a month</strong>.";
  }
});

// ---- 50/30/20 calculator: three sliders that always add up to 100%. ----
function bindCalculator() {
  var pay = document.getElementById("calc-pay");
  var needs = document.getElementById("calc-needs");
  var wants = document.getElementById("calc-wants");
  var save = document.getElementById("calc-save");
  if (!pay || !needs) return;
  function update(changed) {
    var n = parseInt(needs.value, 10), w = parseInt(wants.value, 10), s = parseInt(save.value, 10);
    if (changed === needs) { w = Math.max(5, 100 - n - s); wants.value = String(w); }
    else if (changed === wants) { s = Math.max(0, 100 - n - w); save.value = String(s); }
    else if (changed === save) { w = Math.max(5, 100 - n - s); wants.value = String(w); }
    n = parseInt(needs.value, 10); w = parseInt(wants.value, 10); s = parseInt(save.value, 10);
    document.getElementById("needs-pct").textContent = n + "%";
    document.getElementById("wants-pct").textContent = w + "%";
    document.getElementById("save-pct").textContent = s + "%";
    var income = Math.max(0, parseFloat(pay.value || "0"));
    document.getElementById("calc-needs-amt").textContent = money(income * n / 100);
    document.getElementById("calc-wants-amt").textContent = money(income * w / 100);
    document.getElementById("calc-save-amt").textContent = money(income * s / 100);
  }
  pay.addEventListener("input", function () { update(null); });
  needs.addEventListener("input", function () { update(needs); });
  wants.addEventListener("input", function () { update(wants); });
  save.addEventListener("input", function () { update(save); });
  update(null);
}

window.addEventListener("hashchange", render);
render();
