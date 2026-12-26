/* © 2026 Internal Ink Softworks. All rights reserved. */
(function () {
  var B = window.BUDGET, N = B.num, KEY = "iis-budget-v1", app = document.getElementById("app");
  var now = new Date(), NOW = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2);
  var MONTH_LISTS = ["income", "bills", "subs", "recur", "cats", "tx"];
  var BUILTIN = [["summary", "Month at a glance"], ["income", "Income"], ["bills", "Bills"], ["subs", "Subscriptions"], ["recur", "Recurring purchases"],
    ["cats", "Spending limits"], ["tx", "Spending log"], ["debt", "Get out of debt"], ["emergency", "Emergency fund"], ["goals", "Savings planner"],
    ["sinking", "Irregular expenses"], ["worth", "Net worth"]];
  var FREQS = [["monthly", "Monthly"], ["weekly", "Weekly"], ["biweekly", "Every 2 weeks"], ["semimonthly", "Twice a month"], ["quarterly", "Every 3 months"], ["yearly", "Yearly"], ["once", "Just this month"]];
  var TYPES = [["need", "Need"], ["want", "Want"], ["save", "Saving"]];

  var F = {
    income: [["name", "Source"], ["amount", "Take-home amount", "money"], ["freq", "How often", FREQS]],
    bills: [["name", "Bill"], ["amount", "Amount", "money"], ["freq", "How often", FREQS], ["day", "Due day (1-31)", "num"], ["type", "Kind", TYPES], ["paid", "Paid", "check"]],
    subs: [["name", "Subscription"], ["amount", "Price", "money"], ["freq", "Billed", FREQS], ["day", "Renews on day", "num"], ["type", "Kind", TYPES, "want"], ["paid", "Paid", "check"]],
    recur: [["name", "Purchase"], ["amount", "Usual cost", "money"], ["freq", "How often", FREQS], ["type", "Kind", TYPES], ["paid", "Bought", "check"]],
    cats: [["name", "Category"], ["amount", "Monthly limit", "money"], ["type", "Kind", TYPES]],
    tx: [["date", "Date", "date"], ["name", "What it was"], ["amount", "Amount", "money"], ["cat", "Category", "cats"]],
    custom: [["name", "Item"], ["amount", "Amount", "money"], ["freq", "How often", FREQS], ["type", "Kind", TYPES], ["paid", "Done", "check"]],
    debts: [["name", "Debt"], ["balance", "Balance owed", "money"], ["apr", "Interest rate (APR %)", "num"], ["min", "Minimum payment", "money"], ["promo", "Months left at 0% (if any)", "num"]],
    goals: [["name", "Goal"], ["target", "Target", "money"], ["saved", "Saved so far", "money"], ["monthly", "I'll add each month", "money"], ["date", "Needed by (optional)", "month"], ["apy", "Savings rate APY % (optional)", "num"]],
    sinking: [["name", "Expense (car registration, gifts…)"], ["cost", "Expected cost", "money"], ["saved", "Set aside so far", "money"], ["due", "Due month", "month"]],
    assets: [["name", "Account or item"], ["amount", "Value", "money"]]
  };

  function fresh() {
    return { v: 1, months: {}, debts: [], goals: [], sinking: [], assets: [], custom: [], order: BUILTIN.map(function (m) { return m[0]; }), off: {}, closed: {},
      debt: { months: 12, extra: "", method: "avalanche" }, em: { months: 3, saved: "", monthly: "" } };
  }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function money(n) { return (n < -0.004 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function monthName(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" }); }
  function span(m) { if (m === null) return "never at this pace"; if (!m) return "done"; var y = Math.floor(m / 12), r = m % 12; return (y ? y + " yr " : "") + (r ? r + " mo" : ""); }

  /* Fill in anything a saved or imported file is missing, and keep ids safe. */
  function clean(d) {
    var base = fresh(), k;
    if (!d || typeof d !== "object" || !d.months) return null;
    for (k in base) if (d[k] === undefined || d[k] === null) d[k] = base[k];
    function rows(a) { return (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x === "object"; }).map(function (x) { if (!/^[a-z0-9]{1,12}$/.test(x.id)) x.id = uid(); return x; }); }
    ["debts", "goals", "sinking", "assets", "custom"].forEach(function (n) { d[n] = rows(d[n]); });
    Object.keys(d.months).forEach(function (mk) {
      var m = d.months[mk] || {}; if (!/^\d{4}-\d{2}$/.test(mk)) { delete d.months[mk]; return; }
      MONTH_LISTS.forEach(function (n) { m[n] = rows(m[n]); });
      m.custom = m.custom || {}; Object.keys(m.custom).forEach(function (id) { m.custom[id] = rows(m.custom[id]); });
      d.months[mk] = m;
    });
    BUILTIN.forEach(function (b) { if (d.order.indexOf(b[0]) < 0) d.order.push(b[0]); });
    d.custom.forEach(function (c) { if (d.order.indexOf(c.id) < 0) d.order.push(c.id); });
    return d;
  }

  var S, cur = NOW, msg = "", picking = false;
  try { S = clean(JSON.parse(IISSave.get(KEY))); } catch (e) {}
  if (!S) S = fresh();
  function save() { IISSave.set(KEY, JSON.stringify(S)); }
  function blankMonth() { var m = { custom: {} }; MONTH_LISTS.forEach(function (n) { m[n] = []; }); return m; }
  function M() { return S.months[cur] || blankMonth(); }
  function Mw() { if (!S.months[cur]) S.months[cur] = blankMonth(); return S.months[cur]; }
  function listOf(name, write) {
    var m = write ? Mw() : M();
    if (name.indexOf("c:") === 0) { var id = name.slice(2); if (write && !m.custom[id]) m.custom[id] = []; return m.custom[id] || []; }
    return MONTH_LISTS.indexOf(name) >= 0 ? m[name] : S[name];
  }
  function title(id) { var b = BUILTIN.filter(function (x) { return x[0] === id; })[0]; if (b) return b[1]; var c = S.custom.filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; }

  /* ---------- totals ---------- */
  function totals() {
    var m = M(), t = { income: B.sum(m.income, B.monthly), need: 0, want: 0, save: 0 };
    var fixed = m.bills.concat(m.subs, m.recur);
    S.custom.forEach(function (c) { fixed = fixed.concat(m.custom[c.id] || []); });
    fixed.forEach(function (x) { t[x.type || "need"] += B.monthly(x); });
    var logged = 0;
    m.cats.forEach(function (c) {
      var spent = B.sum(m.tx.filter(function (x) { return x.cat === c.id; }), function (x) { return N(x.amount); });
      t[c.type || "need"] += Math.max(spent, N(c.amount)); logged += spent;
    });
    var all = B.sum(m.tx, function (x) { return N(x.amount); });
    t.want += all - logged; // spending with no category
    var active = S.debts.filter(function (d) { return N(d.balance) > 0; });
    t.mins = S.off.debt ? 0 : B.sum(active, function (d) { return Math.min(N(d.min), N(d.balance) * (1 + N(d.apr) / 1200)); });
    t.extra = S.off.debt || !active.length ? 0 : N(S.debt.extra);
    t.goals = S.off.goals ? 0 : B.sum(S.goals, function (g) { return B.goal(g, cur).months === 0 ? 0 : N(g.monthly); });
    t.em = S.off.emergency ? 0 : N(S.em.monthly);
    t.sink = S.off.sinking ? 0 : B.sum(S.sinking, function (s) { return B.sinking(s, cur); });
    t.need += t.mins;
    t.save += t.extra + t.goals + t.em + t.sink;
    t.out = t.need + t.want + t.save;
    t.left = t.income - t.out;
    // essentials for the emergency fund: needs only
    t.essential = t.need;
    return t;
  }

  /* ---------- building blocks ---------- */
  function field(list, row, f) {
    var k = f[0], kind = f[2], v = row[k] === undefined ? (typeof f[3] === "string" ? f[3] : "") : row[k], at = 'data-list="' + list + '" data-id="' + row.id + '" data-key="' + k + '" id="f-' + row.id + "-" + k + '"';
    if (kind === "check") return '<div class="fld"><label class="chk"><input type="checkbox" ' + at + (v ? " checked" : "") + "> " + f[1] + "</label></div>";
    var input;
    if (Array.isArray(kind) || kind === "cats") {
      var opts = kind === "cats" ? [["", "No category"]].concat(M().cats.map(function (c) { return [c.id, c.name || "Unnamed"]; })) : kind;
      input = "<select " + at + ">" + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") + "</select>";
    } else {
      var type = kind === "date" || kind === "month" ? kind : "text";
      input = '<input type="' + type + '" ' + at + ' value="' + esc(v) + '"' + (kind === "money" || kind === "num" ? ' inputmode="decimal"' : "") + ">";
    }
    return '<div class="fld"><label for="f-' + row.id + "-" + k + '">' + f[1] + "</label>" + input + "</div>";
  }
  function table(list, fields, addLabel, extra) {
    var rows = listOf(list);
    return rows.map(function (r) {
      return '<div class="trow"><div class="tcells">' + fields.map(function (f) { return field(list, r, f); }).join("") + "</div>" + (extra ? extra(r) : "") +
        '<button type="button" class="chip" data-act="del" data-list="' + list + '" data-id="' + r.id + '">Remove</button></div>';
    }).join("") + '<div class="tbtns"><button type="button" class="btn sm" data-act="add" data-list="' + list + '">+ ' + addLabel + "</button></div>";
  }
  function stats(pairs) { return '<div class="stat">' + pairs.map(function (p) { return "<div><b>" + p[1] + "</b>" + p[0] + "</div>"; }).join("") + "</div>"; }
  function bar(pct, over) { return '<div class="bar' + (over ? " over" : "") + '"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div>'; }
  function setting(path, label, kind, opts) {
    var p = path.split("."), v = S[p[0]][p[1]], id = "s-" + p.join("-"), input;
    if (opts) input = '<select id="' + id + '" data-set="' + path + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>";
    else input = '<input type="text" inputmode="decimal" id="' + id + '" data-set="' + path + '" value="' + esc(v) + '">';
    return '<div class="fld"><label for="' + id + '">' + label + "</label>" + input + "</div>";
  }

  /* ---------- modules ---------- */
  var VIEW = {
    summary: function () {
      var t = totals(), base = t.income || 1;
      var h = stats([["Income", money(t.income)], ["Planned outgoing", money(t.out)], [t.left < 0 ? "Short this month" : "Left to assign", money(t.left)]]);
      if (t.left < -0.004) h += '<p class="crisis">This plan spends ' + money(-t.left) + " more than comes in. Trim wants, lower extra payments or savings, or add income.</p>";
      h += "<h3>50 / 30 / 20 check</h3>";
      [["Needs", t.need, 50], ["Wants", t.want, 30], ["Savings and extra debt payments", t.save, 20]].forEach(function (r) {
        var pct = t.income ? r[1] / base * 100 : 0;
        h += '<p class="mini">' + r[0] + ": " + money(r[1]) + " (" + Math.round(pct) + "%, guide " + r[2] + "%)</p>" + bar(pct, r[2] !== 20 && pct > r[2]);
      });
      var m = M(), due = m.bills.concat(m.subs).filter(function (x) { return !x.paid && N(x.day); }).sort(function (a, b) { return N(a.day) - N(b.day); });
      if (due.length) h += "<h3>Still to pay</h3><ul class=\"gaplist\">" + due.map(function (x) { return "<li>Day " + N(x.day) + ": " + esc(x.name || "Unnamed") + ", " + money(N(x.amount)) + "</li>"; }).join("") + "</ul>";
      return h;
    },
    income: function () { return table("income", F.income, "Add income"); },
    bills: function () { return table("bills", F.bills, "Add bill") + '<p class="sumline">Monthly equivalent: ' + money(B.sum(M().bills, B.monthly)) + "</p>"; },
    subs: function () { var t = B.sum(M().subs, B.monthly), yr = B.sum(M().subs.filter(function (x) { return x.freq !== "once"; }), B.monthly) * 12; return table("subs", F.subs, "Add subscription") + '<p class="sumline">' + money(t) + " a month, about " + money(yr) + " a year</p>"; },
    recur: function () { return table("recur", F.recur, "Add recurring purchase") + '<p class="sumline">Monthly equivalent: ' + money(B.sum(M().recur, B.monthly)) + "</p>"; },
    cats: function () {
      return table("cats", F.cats, "Add category", function (c) {
        var spent = B.sum(M().tx.filter(function (x) { return x.cat === c.id; }), function (x) { return N(x.amount); }), lim = N(c.amount);
        return '<p class="mini">' + money(spent) + " spent, " + money(lim - spent) + " left</p>" + bar(lim ? spent / lim * 100 : (spent ? 100 : 0), spent > lim);
      });
    },
    tx: function () { return table("tx", F.tx, "Log a purchase") + '<p class="sumline">Logged this month: ' + money(B.sum(M().tx, function (x) { return N(x.amount); })) + '</p><p class="stepl">Log only spending that is not already listed under bills, subscriptions or recurring purchases.</p>'; },
    debt: function () {
      var target = Math.max(1, Math.round(N(S.debt.months)) || 12);
      var h = '<p class="note">Interest builds on any balance that is charging a rate. Extra payments shrink it. Only paying a balance off (or a card statement in full every month) stops it.</p>' +
        '<div class="fgrid">' + setting("debt.months", "I want each debt gone in (months)") + "</div>";
      h += table("debts", F.debts, "Add debt", function (d) {
        if (!N(d.balance)) return "";
        var i = B.debtInfo(d, target), x = stats([["Interest this month", money(i.interest)], ["Extra each month to clear it in " + target + " months", money(i.targetExtra)], ["Total payment for that", money(Math.max(i.targetPay, N(d.min)))]]);
        if (i.stopGrowth) x += '<p class="crisis">The minimum does not cover the interest, so this balance grows. Pay at least ' + money(i.stopGrowth) + " extra just to start shrinking it.</p>";
        if (i.promoPay) x += '<p class="note">To clear it before the 0% period ends, pay ' + money(i.promoPay) + " a month (" + money(i.promoExtra) + " extra). After that, interest is about " + money(i.laterInterest) + " a month on this balance. Check your terms for deferred interest, which can be charged back to the purchase date.</p>";
        x += '<p class="mini">Minimum only: ' + span(i.minOnly.months) + (i.minOnly.never ? "" : ", " + money(i.minOnly.interest) + " interest") + ". " + target + "-month plan: " + span(i.atTarget.months) + (i.atTarget.never ? "" : ", " + money(i.atTarget.interest) + " interest") + ".</p>";
        return x;
      });
      if (S.debts.some(function (d) { return N(d.balance) > 0; })) {
        var plan = B.simulate(S.debts, S.debt.extra, S.debt.method, true), min = B.simulate(S.debts, 0, S.debt.method, false);
        h += "<h3>Payoff plan for all debts</h3><div class=\"fgrid\">" + setting("debt.extra", "Extra I can pay each month") +
          setting("debt.method", "Pay off first", "", [["avalanche", "Highest rate (saves most)"], ["snowball", "Smallest balance (quick wins)"]]) + "</div>";
        h += stats([["Debt-free in", span(plan.months)], ["Total interest", plan.never ? "n/a" : money(plan.interest)], ["Saved vs minimums only", plan.never || min.never ? "n/a" : money(Math.max(0, min.interest - plan.interest))]]);
        h += "<ol class=\"gaplist\">" + plan.order.map(function (o) { return "<li>" + esc(o.name) + ": " + (o.done ? "paid off " + monthName(B.addMonths(cur, o.done - 1)) : "not paid off at this pace") + "</li>"; }).join("") + "</ol>";
        h += '<p class="stepl">Estimates using monthly interest and fixed minimums. Lenders often charge interest daily and card minimums fall as the balance falls, so real figures will differ.</p>';
      }
      return h;
    },
    emergency: function () {
      var t = totals(), months = N(S.em.months) || 3, target = t.essential * months, g = B.goal({ target: target, saved: S.em.saved, monthly: S.em.monthly }, cur);
      return '<div class="fgrid">' + setting("em.months", "Cover how long", "", [[1, "1 month (starter)"], [3, "3 months"], [6, "6 months"], [9, "9 months"], [12, "12 months"]]) +
        setting("em.saved", "Saved so far") + setting("em.monthly", "I'll add each month") + "</div>" +
        stats([["Essential costs a month", money(t.essential)], ["Target", money(target)], ["Still needed", money(g.left)], ["Time to get there", target ? span(g.months) : "add your needs first"]]) + bar(g.pct) +
        '<p class="stepl">Essentials are everything marked Need, plus debt minimums.</p>';
    },
    goals: function () {
      return table("goals", F.goals, "Add savings goal", function (g) {
        if (!N(g.target)) return "";
        var r = B.goal(g, cur), x = bar(r.pct) + '<p class="mini">' + Math.round(r.pct) + "% there, " + money(r.left) + " to go. ";
        if (r.need !== null) x += "Save " + money(r.need) + " a month to hit " + monthName(g.date) + ". ";
        x += r.months === null ? "Add a monthly amount to see a finish date." : r.months ? "At your pace: " + monthName(B.addMonths(cur, r.months)) + "." : "Reached!";
        return x + "</p>";
      });
    },
    sinking: function () {
      return '<p class="note">Costs that do not come every month. The amount to set aside is counted in your plan.</p>' + table("sinking", F.sinking, "Add expense", function (s) {
        return '<p class="mini">Set aside ' + money(B.sinking(s, cur)) + " a month</p>";
      });
    },
    worth: function () {
      var a = B.sum(S.assets, function (x) { return N(x.amount); }), d = B.sum(S.debts, function (x) { return N(x.balance); });
      return table("assets", F.assets, "Add account or item") + stats([["You own", money(a)], ["You owe (from debts)", money(d)], ["Net worth", money(a - d)]]) + '<p class="stepl">Never enter account or card numbers.</p>';
    }
  };

  /* ---------- page ---------- */
  function prevKey() { return Object.keys(S.months).filter(function (k) { return k < cur; }).sort().pop(); }
  function carryable() {
    var p = prevKey(), out = []; if (!p) return out;
    var src = S.months[p], names = ["income", "bills", "subs", "recur", "cats"].concat(S.custom.map(function (c) { return "c:" + c.id; }));
    names.forEach(function (n) {
      var rows = n.indexOf("c:") === 0 ? src.custom[n.slice(2)] || [] : src[n];
      var have = listOf(n).map(function (x) { return String(x.name).toLowerCase() + "|" + x.amount; });
      rows.forEach(function (r) { if (r.freq !== "once" && have.indexOf(String(r.name).toLowerCase() + "|" + r.amount) < 0) out.push({ list: n, row: r }); });
    });
    return out;
  }

  function render() {
    var focus = document.activeElement && document.activeElement.id, y = window.scrollY;
    var h = '<div class="panel noprint"><div class="monthbar"><button type="button" class="chip" data-act="prev" aria-label="Previous month">&larr;</button><h2>' + monthName(cur) +
      '</h2><button type="button" class="chip" data-act="next" aria-label="Next month">&rarr;</button></div>';
    var c = carryable();
    if (c.length) {
      h += '<button type="button" class="btn sm" data-act="pick">Bring over from ' + monthName(prevKey()) + " (" + c.length + ")</button>";
      if (picking) h += '<div id="picks">' + c.map(function (x, i) {
        return '<label class="chk"><input type="checkbox" data-pick="' + i + '" checked> ' + esc(title(x.list.replace("c:", ""))) + ": " + esc(x.row.name || "Unnamed") + ", " + money(N(x.row.amount)) + "</label>";
      }).join("") + '<button type="button" class="btn sm alt" data-act="carry">Add the ticked items</button></div>';
    }
    h += '<p class="iis-msg" role="status">' + esc(msg) + "</p></div>";
    h += '<p class="printhead">' + monthName(cur) + "</p>";

    S.order.forEach(function (id) {
      if (S.off[id]) return;
      var custom = S.custom.some(function (x) { return x.id === id; });
      if (!custom && !VIEW[id]) return;
      h += '<details class="lsec" data-mod="' + id + '"' + (S.closed[id] ? "" : " open") + '><summary><span class="tt">' + esc(title(id)) + "</span></summary>" +
        (custom ? table("c:" + id, F.custom, "Add item") : VIEW[id]()) +
        '<div class="tbtns noprint"><button type="button" class="chip" data-act="up" data-id="' + id + '">Move up</button><button type="button" class="chip" data-act="down" data-id="' + id + '">Move down</button>' +
        '<button type="button" class="chip" data-act="hide" data-id="' + id + '">Hide section</button>' + (custom ? '<button type="button" class="chip" data-act="delmod" data-id="' + id + '">Delete section</button>' : "") + "</div></details>";
    });

    var hidden = S.order.filter(function (id) { return S.off[id]; });
    h += '<div class="panel noprint"><h2>Build your budget</h2>';
    if (hidden.length) h += '<p>Hidden sections (not counted in totals for debt, savings, emergency and irregular expenses):</p><div class="lprompts">' + hidden.map(function (id) { return '<button type="button" class="chip" data-act="show" data-id="' + id + '">+ ' + esc(title(id)) + "</button>"; }).join("") + "</div>";
    h += '<div class="addbar"><div class="fld"><label for="newmod">Make your own section (Pets, Kids, Side business…)</label><input type="text" id="newmod" maxlength="40"></div><button type="button" class="btn sm" data-act="addmod">Add section</button></div>';
    h += '<div class="toolbar"><button type="button" class="btn sm" data-act="export">Save budget file</button><label class="btn sm alt">Open budget file<input type="file" id="importfile" accept=".json,.txt"></label>' +
      '<button type="button" class="btn sm" data-act="csv">Export month to CSV</button><button type="button" class="btn sm" data-act="print">Print</button></div>';
    h += '<p class="stepl">Your budget is saved only in this browser. Save a budget file now and then as a backup.</p></div>';
    app.innerHTML = h;
    window.scrollTo(0, y);
    var el = focus && document.getElementById(focus); if (el) el.focus({ preventScroll: true });
  }

  function download(name, text, type) {
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function csv() {
    var rows = [["Section", "Name", "Amount", "How often", "Date or due day"]], m = M();
    function cell(v) { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    S.order.forEach(function (id) {
      var list = m[id] && Array.isArray(m[id]) ? m[id] : m.custom[id];
      (list || []).forEach(function (r) { rows.push([title(id), r.name, N(r.amount), r.freq || "", r.date || r.day || ""]); });
    });
    download("budget-" + cur + ".csv", rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n"), "text/csv");
  }

  app.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var a = b.dataset.act, id = b.dataset.id, list = b.dataset.list, i, j;
    msg = "";
    if (a === "prev" || a === "next") { cur = B.addMonths(cur, a === "next" ? 1 : -1); picking = false; }
    else if (a === "add") {
      var row = { id: uid() };
      if (list === "tx") row.date = cur === NOW ? cur + "-" + ("0" + now.getDate()).slice(-2) : cur + "-01";
      else if (list === "subs") { row.freq = "monthly"; row.type = "want"; }
      listOf(list, true).push(row);
    } else if (a === "del") {
      if (!window.confirm("Remove this entry?")) return;
      var l = listOf(list, true); for (i = 0; i < l.length; i++) if (l[i].id === id) { l.splice(i, 1); break; }
    } else if (a === "pick") picking = !picking;
    else if (a === "carry") {
      var c = carryable(), n = 0;
      app.querySelectorAll("[data-pick]:checked").forEach(function (box) {
        var x = c[+box.dataset.pick], copy = JSON.parse(JSON.stringify(x.row)); copy.paid = false;
        if (x.list !== "cats") copy.id = uid(); // categories keep their id
        listOf(x.list, true).push(copy); n++;
      });
      picking = false; msg = "Brought over " + n + " item" + (n === 1 ? "" : "s") + ".";
    } else if (a === "up" || a === "down") {
      var shown = S.order.filter(function (x) { return !S.off[x]; }); j = shown.indexOf(id) + (a === "up" ? -1 : 1);
      if (shown[j]) { var p = S.order.indexOf(id), q = S.order.indexOf(shown[j]); S.order[p] = shown[j]; S.order[q] = id; }
    } else if (a === "hide") S.off[id] = true;
    else if (a === "show") delete S.off[id];
    else if (a === "addmod") {
      var name = document.getElementById("newmod").value.trim(); if (!name) return;
      var nid = "x" + uid(); S.custom.push({ id: nid, name: name }); S.order.push(nid);
    } else if (a === "delmod") {
      if (!window.confirm("Delete this section and its entries in every month?")) return;
      S.custom = S.custom.filter(function (x) { return x.id !== id; }); S.order = S.order.filter(function (x) { return x !== id; });
      Object.keys(S.months).forEach(function (k) { delete S.months[k].custom[id]; });
    } else if (a === "export") { download("iis-budget-" + NOW + ".json", JSON.stringify(S, null, 1), "application/json"); return; }
    else if (a === "csv") { csv(); return; }
    else if (a === "print") { window.print(); return; }
    save(); render();
  });

  app.addEventListener("change", function (e) {
    var t = e.target, d = t.dataset;
    if (t.id === "importfile") {
      var file = t.files[0]; if (!file) return;
      var r = new FileReader();
      r.onload = function () {
        var data = null; try { data = clean(JSON.parse(r.result)); } catch (x) {}
        if (!data) msg = "That is not a budget file, so nothing changed.";
        else if (window.confirm("Replace the budget on this device with this file?")) { S = data; msg = "Budget opened."; save(); }
        render();
      };
      r.readAsText(file); return;
    }
    if (d.list) {
      listOf(d.list, true).forEach(function (x) { if (x.id === d.id) x[d.key] = t.type === "checkbox" ? t.checked : t.value; });
    } else if (d.set) { var p = d.set.split("."); S[p[0]][p[1]] = t.value; }
    else return;
    save(); setTimeout(render, 0); // let focus move to the next box first
  });
  app.addEventListener("toggle", function (e) {
    var id = e.target.dataset && e.target.dataset.mod; if (!id) return;
    if (e.target.open) delete S.closed[id]; else S.closed[id] = true;
    save();
  }, true);

  render();
})();
