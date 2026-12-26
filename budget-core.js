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

  var api = { FREQ: FREQ, num: num, monthly: monthly, sum: sum, addMonths: addMonths, monthsBetween: monthsBetween, payFor: payFor, simulate: simulate, debtInfo: debtInfo, goal: goal, sinking: sinking };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BUDGET = api;
})(this);
