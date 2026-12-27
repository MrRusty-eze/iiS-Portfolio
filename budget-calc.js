/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Read-only page: every figure for one month and how it was worked out. Never writes to the saved budget. */
(function () {
  var B = window.BUDGET, N = B.num, app = document.getElementById("app");
  var now = new Date(), asked = (/[?&]m=(\d{4}-(0[1-9]|1[0-2]))/.exec(location.search) || [])[1];
  var cur = asked || now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2), S = null;
  try { S = B.clean(JSON.parse(IISSave.get("iis-budget-v1"))); } catch (e) {}
  if (!S) S = B.fresh();
  var TIMES = { once: "× 1", monthly: "× 1", weekly: "× 52 ÷ 12", biweekly: "× 26 ÷ 12", semimonthly: "× 2", quarterly: "÷ 3", yearly: "÷ 12" };
  var KIND = { need: "Need", want: "Want", save: "Saving" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function money(n) { return (n < -0.004 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function monthName(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, 1).toLocaleString("en-US", { month: "long", year: "numeric" }); }
  function span(m) { if (m === null) return "never at this pace"; if (!m) return "done"; var y = Math.floor(m / 12), r = m % 12; return (y ? y + " yr " : "") + (r ? r + " mo" : ""); }
  function paidWith(x) { var l = S.lines.filter(function (l) { return l.id === x.credit; })[0]; return l ? "Credit: " + (l.name || "Unnamed line") : "Cash or debit"; }
  function name(x) { return x.name || "Unnamed"; }
  function table(head, rows) {
    if (!rows.length) return '<p class="stepl">Nothing entered.</p>';
    return '<div class="scroll"><table><thead><tr>' + head.map(function (h) { return "<th>" + h + "</th>"; }).join("") + "</tr></thead><tbody>" +
      rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function block(id, title, body) {
    return '<details class="lsec" open><summary><span class="tt">' + esc(title) + (id && S.off[id] ? " (hidden, not counted)" : "") + "</span></summary>" + body + '<p></p></details>';
  }
  function title(id) { return B.BUILTIN.filter(function (b) { return b[0] === id; })[0][1]; }

  function render() {
    var m = S.months[cur] || B.blankMonth(), t = B.totals(S, cur);
    var h = '<div class="panel noprint"><div class="monthbar"><button type="button" class="chip" data-go="-1" aria-label="Previous month">&larr;</button><h2>' + monthName(cur) +
      '</h2><button type="button" class="chip" data-go="1" aria-label="Next month">&rarr;</button></div><button type="button" class="btn sm" data-print>Print</button></div><p class="printhead">' + monthName(cur) + "</p>";

    h += block("", "Totals", table(["Figure", "How", "Amount"], [
      ["Income", "All income, as monthly amounts", money(t.income)],
      ["Needs", "Items marked Need + loan minimums + credit line minimums on older balances", money(t.need)],
      ["Wants", "Items marked Want + gifts + spending with no category", money(t.want)],
      ["Savings and extra debt payments", "Goals " + money(t.goals) + " + emergency " + money(t.em) + " + extra on debts " + money(t.extra) + " + items marked Saving and card payments above the minimum", money(t.save)],
      ["Planned spending and saving", money(t.need) + " + " + money(t.want) + " + " + money(t.save), money(t.out)],
      ["Paid with credit", "Purchases charged to a line this month", money(t.charged)],
      ["Added to what you owe", "Charges not covered by this month's card payments", money(t.borrowed)],
      ["Cash going out", money(t.out) + " − " + money(t.borrowed), money(t.cash)],
      ["Left to assign", money(t.income) + " − " + money(t.cash), money(t.left)]
    ].concat([["Needs", 50, t.need], ["Wants", 30, t.want], ["Savings", 20, t.save]].map(function (r) {
      return [r[0] + " share of income", "Guide: " + r[1] + "%", t.income ? Math.round(r[2] / t.income * 100) + "%" : "n/a"];
    }))));

    function flows(rows, fallback) {
      return table(["Name", "Amount", "To monthly", "Monthly", "Kind", "Paid with"], rows.map(function (x) {
        return [name(x), money(N(x.amount)), TIMES[x.freq] || "× 1", money(B.monthly(x)), KIND[x.type || fallback], paidWith(x)];
      }));
    }
    h += block("income", title("income"), table(["Source", "Amount", "To monthly", "Monthly"], m.income.map(function (x) { return [name(x), money(N(x.amount)), TIMES[x.freq] || "× 1", money(B.monthly(x))]; })));
    ["bills", "subs", "recur"].forEach(function (n) { h += block(n, title(n), flows(m[n], "need")); });
    S.custom.forEach(function (c) { h += block(c.id, c.name, flows(m.custom[c.id] || [], "need")); });
    h += block("cats", title("cats"), table(["Category", "Limit", "Spent", "Counted (the larger)", "Left", "Kind"], m.cats.map(function (c) {
      var spent = B.sum(m.tx.filter(function (x) { return x.cat === c.id; }), function (x) { return N(x.amount); });
      return [name(c), money(N(c.amount)), money(spent), money(Math.max(spent, N(c.amount))), money(N(c.amount) - spent), KIND[c.type || "need"]];
    })));
    h += block("tx", title("tx"), table(["Date", "What", "Amount", "Category", "Paid with"], m.tx.map(function (x) {
      var c = m.cats.filter(function (c) { return c.id === x.cat; })[0];
      return [x.date || "", name(x), money(N(x.amount)), c ? name(c) : "No category (a Want)", paidWith(x)];
    })));
    h += block("gifts", title("gifts"), table(["For", "Gift or occasion", "Cost", "Status", "Paid with"], m.gifts.map(function (x) {
      return [name(x), x.what || "", money(N(x.amount)), x.status === "bought" ? "Already purchased" : "Planned", paidWith(x)];
    })) + '<p class="sumline">Gift total: ' + money(B.sum(m.gifts, function (x) { return N(x.amount); })) + "</p>");
    h += block("lines", title("lines"), table(["Line", "Balance", "Charged", "Interest (balance × APR ÷ 12)", "Payment", "After (balance + charged + interest − payment)", "Limit used"], B.totals(Object.assign({}, S, { off: Object.assign({}, S.off, { lines: false }) }), cur).lines.map(function (x) {
      return [name(x.line), money(N(x.line.balance)), money(x.charged), money(x.interest), money(x.pay), money(x.after), x.use === null ? "no limit entered" : Math.round(x.use) + "% of " + money(x.limit)];
    })));

    var target = Math.max(1, Math.round(N(S.debt.months)) || 12), debts = t.debts, body = table(["Debt", "Balance", "APR", "Interest this month", "Monthly to clear in " + target + " mo", "At minimum"], debts.map(function (d) {
      var i = B.debtInfo(d, target);
      return [name(d), money(N(d.balance)), N(d.apr) + "%" + (N(d.promo) ? " (0% for " + N(d.promo) + " mo)" : ""), money(i.interest), money(i.targetPay), span(i.minOnly.months) + (i.minOnly.never ? "" : ", " + money(i.minOnly.interest) + " interest")];
    }));
    if (debts.length) {
      var plan = B.simulate(debts, S.debt.extra, S.debt.method, true);
      body += "<h3>Payoff plan: " + (S.debt.method === "snowball" ? "smallest balance first" : "highest rate first") + ", " + money(t.extra) + " extra a month</h3>" +
        table(["Order", "Debt", "Paid off"], plan.order.map(function (o, i) { return [i + 1, o.name, o.done ? monthName(B.addMonths(cur, o.done - 1)) : "not at this pace"]; })) +
        '<p class="sumline">Debt-free in ' + span(plan.months) + (plan.never ? "" : ", total interest " + money(plan.interest)) + "</p>";
    }
    h += block("debt", title("debt"), body);

    var em = B.goal({ target: t.need * (N(S.em.months) || 3), saved: S.em.saved, monthly: S.em.monthly }, cur);
    h += block("emergency", title("emergency"), table(["Needs a month", "Months covered", "Target", "Saved", "Still needed", "Time left"], [[money(t.need), N(S.em.months) || 3, money(t.need * (N(S.em.months) || 3)), money(N(S.em.saved)), money(em.left), t.need ? span(em.months) : "add your needs first"]]));
    h += block("goals", title("goals"), table(["Goal", "Target", "Saved", "Still needed", "Adding monthly", "Needed monthly for date", "Finish at your pace"], S.goals.map(function (g) {
      var r = B.goal(g, cur);
      return [name(g), money(N(g.target)), money(N(g.saved)), money(r.left), money(N(g.monthly)), r.need === null ? "no date set" : money(r.need), r.months === null ? "add a monthly amount" : r.months ? monthName(B.addMonths(cur, r.months)) : "reached"];
    })));
    h += block("sinking", title("sinking"), table(["Expense", "Kind", "Cost − set aside", "Months", "Set aside monthly"], S.sinking.map(function (s) {
      return [name(s), KIND[s.type || "need"], money(N(s.cost)) + " − " + money(N(s.saved)), s.due ? Math.max(1, B.monthsBetween(cur, s.due)) : 12, money(B.sinking(s, cur))];
    })));
    var own = B.sum(S.assets, function (x) { return N(x.amount); }), owe = B.sum(S.debts.concat(S.lines), function (x) { return N(x.balance); });
    h += block("worth", title("worth"), table(["Account or item", "Value"], S.assets.map(function (x) { return [name(x), money(N(x.amount))]; })) +
      '<p class="sumline">' + money(own) + " owned − " + money(owe) + " owed = " + money(own - owe) + "</p>");
    app.innerHTML = h;
  }

  app.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-print")) { window.print(); return; }
    if (b.dataset.go) {
      cur = B.addMonths(cur, +b.dataset.go);
      try { history.replaceState(null, "", "?m=" + cur); } catch (x) {}
      document.querySelector("a.back").href = "budget.html?m=" + cur;
      render();
    }
  });
  document.querySelector("a.back").href = "budget.html?m=" + cur;
  render();
})();
