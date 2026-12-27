/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Budget math only: no page code, so it can be tested on its own. */
(function (root) {
  var FREQ = { once: 1, weekly: 52 / 12, biweekly: 26 / 12, semimonthly: 2, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };
  var CAP = 1200; // 100 years: anything longer counts as "never"

  function num(v) { var n = parseFloat(String(v == null ? "" : v).replace(/[$,\s%]/g, "")); return isFinite(n) && n > 0 ? n : 0; }
  function monthly(item) { return num(item.amount) * (FREQ[item.freq] || 1); }
  function sum(list, fn) { return (list || []).reduce(function (t, x) { return t + fn(x); }, 0); }
  function addMonths(key, n) {
    var p = key.split("-"), t = +p[0] * 12 + (+p[1] - 1) + n;
    return Math.floor(t / 12) + "-" + ("0" + (t % 12 + 1)).slice(-2);
  }
  function monthsBetween(a, b) { var x = a.split("-"), y = b.split("-"); return (+y[0] - +x[0]) * 12 + (+y[1] - +x[1]); }

  /* APR for month i (0 = this month). promo = months left at 0%. */
  function rate(d, i) { return i < num(d.promo) ? 0 : num(d.apr) / 1200; }

  /* Level payment that clears the debt in n months, allowing for a 0% promo period first. */
  function payFor(d, n) {
    var B = num(d.balance), r = num(d.apr) / 1200, z = Math.min(Math.floor(num(d.promo)), n), m = n - z;
    if (!B || n < 1) return 0;
    if (!r || !m) return B / n;
    var a = (1 - Math.pow(1 + r, -m)) / r; // value of m payments at the end of the promo
    return B / (z + a);
  }

  /* Pay several debts. extra = money on top of the minimums. When roll is true, freed minimums move to the next debt. */
  function simulate(debts, extra, order, roll) {
    var list = (debts || []).filter(function (d) { return num(d.balance) > 0; }).map(function (d) {
      return { d: d, name: d.name || "Debt", bal: num(d.balance), min: num(d.min), done: null };
    });
    list.sort(function (a, b) { return order === "snowball" ? a.bal - b.bal : num(b.d.apr) - num(a.d.apr) || a.bal - b.bal; });
    var budget = sum(list, function (x) { return x.min; }) + num(extra), interest = 0, paid = 0, m = 0;
    function open() { return list.some(function (x) { return x.bal > 0.005; }); }
    while (open() && m < CAP) {
      var pool = budget;
      list.forEach(function (x) {
        if (x.bal <= 0.005) return;
        var i = x.bal * rate(x.d, m); x.bal += i; interest += i;
        var p = Math.min(x.min, x.bal); x.bal -= p; pool -= p; paid += p;
      });
      if (roll) list.forEach(function (x) {
        if (x.bal <= 0.005 || pool <= 0) return;
        var p = Math.min(pool, x.bal); x.bal -= p; pool -= p; paid += p;
      });
      m++;
      list.forEach(function (x) { if (x.bal <= 0.005 && x.done === null) x.done = m; });
      if (sum(list, function (x) { return x.bal; }) > 1e9) break;
    }
    var never = open();
    return { never: never, months: never ? null : m, interest: never ? null : interest, paid: paid,
      order: list.map(function (x) { return { name: x.name, done: x.done }; }) };
  }

  function debtInfo(d, targetMonths) {
    var bal = num(d.balance), min = num(d.min), promo = Math.floor(num(d.promo));
    var interest = bal * rate(d, 0), laterInterest = bal * num(d.apr) / 1200;
    var target = payFor(d, targetMonths);
    return {
      interest: interest,
      // smallest extra that makes the balance go down at all
      stopGrowth: interest > 0 && min <= interest ? interest - min + 1 : 0,
      targetPay: target, targetExtra: Math.max(0, target - min),
      promoPay: promo && bal ? bal / promo : 0, promoExtra: promo && bal ? Math.max(0, bal / promo - min) : 0,
      laterInterest: laterInterest,
      minOnly: simulate([d], 0, "avalanche", false),
      atTarget: simulate([{ balance: bal, apr: d.apr, promo: d.promo, min: Math.max(min, target) }], 0, "avalanche", false)
    };
  }

  /* Savings goal. With a date: monthly amount needed. Without: months until reached at the planned amount. */
  function goal(g, nowKey) {
    var target = num(g.target), saved = num(g.saved), r = num(g.apy) ? Math.pow(1 + num(g.apy) / 100, 1 / 12) - 1 : 0;
    var out = { left: Math.max(0, target - saved), pct: target ? Math.min(100, saved / target * 100) : 0, need: null, months: null };
    if (g.date) {
      var n = Math.max(1, monthsBetween(nowKey, g.date)), grow = Math.pow(1 + r, n);
      out.need = Math.max(0, r ? (target - saved * grow) * r / (grow - 1) : (target - saved) / n);
    }
    var add = num(g.monthly), bal = saved, m = 0;
    if (bal >= target) out.months = 0;
    else if (add || (r && saved)) {
      while (bal < target && m < CAP) { bal = bal * (1 + r) + add; m++; }
      if (bal >= target) out.months = m;
    }
    return out;
  }

  /* Irregular cost: how much to set aside each month until it is due. */
  function sinking(s, nowKey) {
    var left = Math.max(0, num(s.cost) - num(s.saved));
    if (!s.due) return left / 12;
    return left / Math.max(1, monthsBetween(nowKey, s.due));
  }

  var MONTH_LISTS = ["income", "bills", "subs", "recur", "cats", "tx", "gifts"];
  var BUILTIN = [["summary", "Month at a glance"], ["income", "Income"], ["bills", "Bills"], ["subs", "Subscriptions"], ["recur", "Recurring purchases"],
    ["cats", "Spending limits"], ["tx", "Spending log"], ["gifts", "Gift money"], ["lines", "Lines of credit"], ["debt", "Get out of debt"],
    ["emergency", "Emergency fund"], ["goals", "Savings planner"], ["sinking", "Irregular expenses"], ["worth", "Net worth"]];

  function fresh() {
    return { v: 1, months: {}, lines: [], debts: [], goals: [], sinking: [], assets: [], custom: [], order: BUILTIN.map(function (m) { return m[0]; }), off: {}, closed: {},
      debt: { months: 12, extra: "", method: "avalanche" }, em: { months: 3, saved: "", monthly: "" } };
  }
  function uid() { return Math.random().toString(36).slice(2, 9); }
  /* Fill in anything a saved or imported file is missing, and keep ids safe. */
  function clean(d) {
    var base = fresh(), k;
    if (!d || typeof d !== "object" || !d.months) return null;
    for (k in base) if (k !== "order" && (d[k] === undefined || d[k] === null)) d[k] = base[k];
    if (!Array.isArray(d.order)) d.order = base.order;
    function rows(a) { return (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x === "object"; }).map(function (x) { if (!/^[a-z0-9]{1,12}$/.test(x.id)) x.id = uid(); return x; }); }
    ["lines", "debts", "goals", "sinking", "assets", "custom"].forEach(function (n) { d[n] = rows(d[n]); });
    Object.keys(d.months).forEach(function (mk) {
      var m = d.months[mk] || {}; if (!/^\d{4}-\d{2}$/.test(mk)) { delete d.months[mk]; return; }
      MONTH_LISTS.forEach(function (n) { m[n] = rows(m[n]); });
      m.custom = m.custom || {}; Object.keys(m.custom).forEach(function (id) { m.custom[id] = rows(m.custom[id]); });
      d.months[mk] = m;
    });
    // new sections slot in after the section that normally comes before them
    BUILTIN.forEach(function (b, i) { if (d.order.indexOf(b[0]) < 0) d.order.splice(i ? d.order.indexOf(BUILTIN[i - 1][0]) + 1 : 0, 0, b[0]); });
    d.custom.forEach(function (c) { if (d.order.indexOf(c.id) < 0) d.order.push(c.id); });
    return d;
  }
  function blankMonth() { var m = { custom: {} }; MONTH_LISTS.forEach(function (n) { m[n] = []; }); return m; }

  /* Every figure for one month. */
  function totals(S, key) {
    var m = S.months[key] || blankMonth(), off = S.off, byLine = {};
    var t = { income: sum(m.income, monthly), need: 0, want: 0, save: 0, charged: 0, linePay: 0, borrowed: 0, mins: 0, lines: [] };
    var lines = off.lines ? [] : S.lines;
    lines.forEach(function (l) { byLine[l.id] = 0; });
    function charge(x, amount) { if (x.credit && byLine[x.credit] !== undefined) byLine[x.credit] += amount; }
    function spend(x, amount, type) { t[x.type || type] += amount; charge(x, amount); }
    var fixed = [];
    ["bills", "subs", "recur"].forEach(function (n) { if (!off[n]) fixed = fixed.concat(m[n]); });
    S.custom.forEach(function (c) { if (!off[c.id]) fixed = fixed.concat(m.custom[c.id] || []); });
    fixed.forEach(function (x) { spend(x, monthly(x), "need"); });
    var cats = off.cats ? [] : m.cats, tx = off.tx ? [] : m.tx, inCat = {};
    cats.forEach(function (c) {
      var mine = tx.filter(function (x) { return x.cat === c.id; }), spent = sum(mine, function (x) { return num(x.amount); });
      inCat[c.id] = true; t[c.type || "need"] += Math.max(spent, num(c.amount));
      mine.forEach(function (x) { charge(x, num(x.amount)); });
    });
    tx.forEach(function (x) { if (!inCat[x.cat]) spend({ credit: x.credit }, num(x.amount), "want"); });
    t.gifts = 0;
    if (!off.gifts) m.gifts.forEach(function (g) { t.gifts += num(g.amount); spend({ credit: g.credit }, num(g.amount), "want"); });
    t.sink = 0;
    if (!off.sinking) S.sinking.forEach(function (s) { var a = sinking(s, key); t.sink += a; t[s.type || "need"] += a; });

    // lines of credit: the payment covers this month's charges first, then the older balance
    lines.forEach(function (l) {
      var bal = num(l.balance), charged = byLine[l.id], interest = bal * rate(l, 0), owed = bal + charged + interest;
      var pay = Math.min(String(l.pay || "").trim() ? num(l.pay) : num(l.min), owed);
      var old = Math.max(0, pay - charged), minPart = Math.min(num(l.min), old);
      t.need += minPart; t.save += old - minPart;
      t.charged += charged; t.linePay += pay; t.borrowed += Math.max(0, charged - pay);
      t.lines.push({ line: l, charged: charged, interest: interest, pay: pay, old: old, after: owed - pay, limit: num(l.limit),
        use: num(l.limit) ? (bal + charged) / num(l.limit) * 100 : null });
    });

    var loans = off.debt ? [] : S.debts.filter(function (d) { return num(d.balance) > 0; });
    t.mins = sum(loans, function (d) { return Math.min(num(d.min), num(d.balance) * (1 + rate(d, 0))); });
    // everything the payoff plan works on: loans plus lines of credit carrying a balance
    t.debts = loans.concat(t.lines.filter(function (x) { return num(x.line.balance) > 0; }).map(function (x) {
      var l = x.line; return { id: l.id, name: l.name, balance: l.balance, apr: l.apr, promo: l.promo, min: Math.max(num(l.min), x.old) };
    }));
    t.extra = off.debt || !t.debts.length ? 0 : num(S.debt.extra);
    t.goals = off.goals ? 0 : sum(S.goals, function (g) { return goal(g, key).months === 0 ? 0 : num(g.monthly); });
    t.em = off.emergency ? 0 : num(S.em.monthly);
    t.need += t.mins;
    t.save += t.extra + t.goals + t.em;
    t.out = t.need + t.want + t.save;
    t.cash = t.out - t.borrowed;
    t.left = t.income - t.cash;
    return t;
  }

  var api = { MONTH_LISTS: MONTH_LISTS, BUILTIN: BUILTIN, fresh: fresh, clean: clean, uid: uid, blankMonth: blankMonth, totals: totals, rate: rate, FREQ: FREQ, num: num, monthly: monthly, sum: sum, addMonths: addMonths, monthsBetween: monthsBetween, payFor: payFor, simulate: simulate, debtInfo: debtInfo, goal: goal, sinking: sinking };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BUDGET = api;
})(this);
