/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: shared engine for the guided questionnaires (Love Me, Caregiver Handoff, Life Inventory,
   Family Recipes, Worldbuilding, Habit Check-in).

   A page describes its questions as data and calls IISFORM.create({...}). The engine then gives every page the same:
   - autosave on this device (through IISSave, so it is also in "Back up or restore my progress"),
   - "Save as .txt" and "Open a saved file" (readable, editable text; the lines that start with @@ are the keys),
   - undo for imports, clears and deletes, print / save as PDF, copy as plain text,
   - "Email this to myself" (through IISPDF in iis-pdf.js): a PDF the visitor sends from their own email,
   - repeatable items (recipes, characters, check-ins) that can be saved one at a time.

   Field types: text, area, date, chk, sel, num, note, tbl (a list of rows). Never delete saved data on a format change:
   keep old ids readable, and add new ones. */
(function () {
"use strict";
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
var pad = function (n) { return String(n).padStart(2, "0"); };
var today = function () { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
var $ = function (s, r) { return (r || document).querySelector(s); };
var F = function (t, id, l, o) { return Object.assign({ t: t, id: id, l: l }, o || {}); };
var T = function (id, l, o) { return F("text", id, l, o); };
var A = function (id, l, o) { return F("area", id, l, o); };
var D = function (id, l, o) { return F("date", id, l, o); };
var C = function (id, l, o) { return F("chk", id, l, o); };
var NUM = function (id, l, o) { return F("num", id, l, o); };
var S = function (id, l, opts, o) { return F("sel", id, l, Object.assign({ opts: opts }, o || {})); };
var N = function (text) { return { t: "note", text: text }; };
var TB = function (id, l, cols, rows, o) { return F("tbl", id, l, Object.assign({ cols: cols, rows: rows }, o || {})); };
var H = { half: { w: "half" } };
var pl = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };
var safe = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "item"; };

/* ---------- Small charts, for pages that want them ---------- */
var COL = ["#DD9B51", "#90BBB3", "#D98A99", "#A593E6"];
function radar(labels, series, ariaLabel) {
  var n = labels.length, S = 480, cx = S / 2, cy = S / 2, R = 150, i, k, out = "";
  var pt = function (i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n, r = R * v / 10; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  out += '<svg viewBox="0 0 ' + S + " " + S + '" role="img" aria-label="' + esc(ariaLabel || "Chart") + '" style="width:100%;max-width:520px;height:auto;display:block;margin:0 auto">';
  [2, 4, 6, 8, 10].forEach(function (v) {
    var p = []; for (i = 0; i < n; i++) p.push(pt(i, v).join(","));
    out += '<polygon points="' + p.join(" ") + '" fill="none" stroke="#F1E2C6" stroke-opacity="' + (v === 10 ? ".35" : ".14") + '"/>';
  });
  for (i = 0; i < n; i++) {
    var e = pt(i, 10), a = -Math.PI / 2 + i * 2 * Math.PI / n, c = Math.cos(a), lx = cx + (R + 14) * c, ly = cy + (R + 14) * Math.sin(a);
    out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="#F1E2C6" stroke-opacity=".14"/>';
    out += '<text x="' + lx + '" y="' + (ly + 4) + '" fill="#F1E2C6" font-size="13" font-family="Montserrat,sans-serif" font-weight="600" text-anchor="' + (c > .3 ? "start" : c < -.3 ? "end" : "middle") + '">' + esc(labels[i]) + "</text>";
  }
  series.forEach(function (s, si) {
    var p = [], any = false;
    for (i = 0; i < n; i++) { var v = s.vals[i]; if (v !== null && v !== undefined) any = true; p.push(pt(i, v === null || v === undefined ? 0 : v).join(",")); }
    if (!any) return;
    var col = s.color || COL[si % COL.length];
    out += '<polygon points="' + p.join(" ") + '" fill="' + col + '" fill-opacity="' + (s.dashed ? "0" : ".22") + '" stroke="' + col + '" stroke-width="2.5"' + (s.dashed ? ' stroke-dasharray="6 5"' : "") + "/>";
    if (!s.dashed) for (i = 0; i < n; i++) { var v2 = s.vals[i]; if (v2 !== null && v2 !== undefined) { var q = pt(i, v2); out += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="' + col + '"/>'; } }
  });
  return out + "</svg>";
}
function line(xs, series, o) {
  o = o || {};
  var W = 600, Hh = 250, l = 34, r = 14, t = 14, b = 30, max = o.max || 10, n = xs.length, out = "";
  var X = function (i) { return n <= 1 ? l + (W - l - r) / 2 : l + (W - l - r) * i / (n - 1); };
  var Y = function (v) { return t + (Hh - t - b) * (1 - v / max); };
  out += '<svg viewBox="0 0 ' + W + " " + Hh + '" role="img" aria-label="' + esc(o.label || "Chart") + '" style="width:100%;height:auto;display:block">';
  [0, max / 2, max].forEach(function (v) {
    out += '<line x1="' + l + '" x2="' + (W - r) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#F1E2C6" stroke-opacity=".16"/><text x="' + (l - 6) + '" y="' + (Y(v) + 4) + '" fill="#CDB9A7" font-size="12" text-anchor="end" font-family="Montserrat,sans-serif">' + v + "</text>";
  });
  if (n) {
    out += '<text x="' + X(0) + '" y="' + (Hh - 8) + '" fill="#CDB9A7" font-size="12" text-anchor="' + (n > 1 ? "start" : "middle") + '" font-family="Montserrat,sans-serif">' + esc(xs[0]) + "</text>";
    if (n > 1) out += '<text x="' + X(n - 1) + '" y="' + (Hh - 8) + '" fill="#CDB9A7" font-size="12" text-anchor="end" font-family="Montserrat,sans-serif">' + esc(xs[n - 1]) + "</text>";
  }
  series.forEach(function (s, si) {
    var col = s.color || COL[si % COL.length], seg = [], i, d = "";
    for (i = 0; i < n; i++) {
      var v = s.vals[i];
      if (v === null || v === undefined) { if (seg.length) d += '<polyline points="' + seg.join(" ") + '" fill="none" stroke="' + col + '" stroke-width="2.5"/>'; seg = []; continue; }
      seg.push(X(i) + "," + Y(v));
    }
    if (seg.length) d += '<polyline points="' + seg.join(" ") + '" fill="none" stroke="' + col + '" stroke-width="2.5"/>';
    out += d;
    for (i = 0; i < n; i++) if (s.vals[i] !== null && s.vals[i] !== undefined) out += '<circle cx="' + X(i) + '" cy="' + Y(s.vals[i]) + '" r="4" fill="' + col + '"/>';
  });
  return out + "</svg>";
}
function legend(items) { return '<p class="legend">' + items.map(function (x, i) { return '<span><i style="background:' + (x[1] || COL[i % COL.length]) + '"></i>' + esc(x[0]) + "</span>"; }).join("") + "</p>"; }

/* ---------- The engine ---------- */
function create(cfg) {
  var PFX = "iis-" + cfg.id + ":", CP = PFX + "c.", UNDO = "undo:" + cfg.id;
  var FIELD = {}, TBL = {}, COLL = {}, openSecs = {}, pending = null, app = $(cfg.mount || "#app");
  var secs = cfg.secs || [], colls = cfg.coll || [], extras = cfg.extras || [];

  secs.forEach(function (s, si) {
    s.sid = "s" + si; s.fields = s.f;
    s.fields.forEach(function (f) {
      if (f.t === "note") return;
      f.fid = f.id;
      if (f.t === "tbl") { f.cols = f.cols.map(function (c) { return { k: c[0], l: c[1], t: c[2] || "text", opts: c[3] }; }); TBL[f.fid] = f; } else FIELD[f.fid] = f;
    });
  });
  if (secs[0]) openSecs.s0 = true;
  colls.forEach(function (c) { COLL[c.id] = c; c.fmap = {}; c.f.forEach(function (f) { c.fmap[f.id] = f; }); });

  /* storage */
  var key = function (id) { return PFX + id; };
  var getv = function (id) { var v = IISSave.get(key(id)); return v === null || v === undefined ? "" : v; };
  var setv = function (id, v) { if (v === "" || v === null || v === undefined || String(v).trim() === "") IISSave.del(key(id)); else IISSave.set(key(id), String(v)); };
  var mine = function () { var a = IISSave.all(), o = {}; Object.keys(a).forEach(function (k) { if (k.indexOf(PFX) === 0) o[k] = a[k]; }); return o; };
  function wipeMain() { Object.keys(mine()).forEach(function (k) { if (k.indexOf(CP) !== 0) IISSave.del(k); }); }
  function wipeAll() { Object.keys(mine()).forEach(function (k) { IISSave.del(k); }); }
  function wipeItem(cid, uid) { var p = CP + cid + "." + uid + "."; Object.keys(mine()).forEach(function (k) { if (k.indexOf(p) === 0) IISSave.del(k); }); }
  var itemId = function (cid, uid, fid) { return "c." + cid + "." + uid + "." + fid; };
  function uids(cid) {
    var a = mine(), p = CP + cid + ".", s = {}, c = COLL[cid];
    Object.keys(a).forEach(function (k) { if (k.indexOf(p) !== 0) return; var m = /^([a-z0-9]+)\.([a-z0-9]+)$/.exec(k.slice(p.length)); if (m && (m[2] === "created" || c.fmap[m[2]])) s[m[1]] = 1; });
    return Object.keys(s);
  }
  function itemList(cid) {
    var c = COLL[cid], us = uids(cid);
    us.sort(function (a, b) {
      if (c.sort) { var x = getv(itemId(cid, a, c.sort)).toLowerCase(), y = getv(itemId(cid, b, c.sort)).toLowerCase(); if (x !== y) return x < y ? -1 : 1; }
      return a < b ? -1 : a > b ? 1 : 0;
    });
    if (c.desc) us.reverse();
    return us;
  }
  function rowCount(f) {
    var n = f.rows, rv = parseInt(IISSave.get(PFX + "~rows:" + f.fid) || "0", 10), a = mine(), p = PFX + f.fid + ".";
    if (rv > n) n = rv;
    Object.keys(a).forEach(function (k) { if (k.indexOf(p) === 0) { var m = /^(\d+)\./.exec(k.slice(p.length)); if (m && +m[1] > n) n = +m[1]; } });
    return n;
  }

  /* context handed to page hooks */
  var ctx = {
    get: getv, set: function (id, v) { setv(id, v); },
    num: function (id) { var v = parseFloat(String(getv(id)).replace(/[^0-9.\-]/g, "")); return isNaN(v) ? null : v; },
    items: function (cid) { return itemList(cid).map(function (u) { return { uid: u, get: function (f) { return getv(itemId(cid, u, f)); }, num: function (f) { var v = parseFloat(String(getv(itemId(cid, u, f))).replace(/[^0-9.\-]/g, "")); return isNaN(v) ? null : v; } }; }); },
    addItem: function (cid, vals) {
      var uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      setv(itemId(cid, uid, "created"), today());
      Object.keys(vals || {}).forEach(function (f) { setv(itemId(cid, uid, f), vals[f]); });
      openSecs["c." + cid + "." + uid] = true; renderAll(); return uid;
    },
    today: today, refresh: function () { refresh(); }
  };

  /* ---------- render ---------- */
  function opt(opts, v) {
    var h = '<option value="">Choose...</option>', found = !v;
    opts.forEach(function (o) { var sel = o === v; if (sel) found = true; h += '<option value="' + esc(o) + '"' + (sel ? " selected" : "") + ">" + esc(o) + "</option>"; });
    if (!found) h += '<option value="' + esc(v) + '" selected>' + esc(v) + "</option>";
    return h;
  }
  function fieldHtml(f, id, label) {
    var v = getv(id), lab = esc(label), hint = f.h ? '<span class="hint">' + esc(f.h) + "</span>" : "", cls = "fld" + (f.w === "half" ? " half" : ""), ph = f.ph ? ' placeholder="' + esc(f.ph) + '"' : "";
    switch (f.t) {
      case "area": return '<div class="' + cls + '"><label for="' + id + '">' + lab + '</label><textarea id="' + id + '" data-id="' + id + '" rows="' + (f.rows || 3) + '" maxlength="30000"' + ph + ">" + esc(v) + "</textarea>" + hint + "</div>";
      case "date": return '<div class="' + cls + '"><label for="' + id + '">' + lab + '</label><input type="date" id="' + id + '" data-id="' + id + '" value="' + esc(v) + '">' + hint + "</div>";
      case "chk": return '<div class="' + cls + '"><label class="chk"><input type="checkbox" id="' + id + '" data-id="' + id + '"' + (v ? " checked" : "") + "><span>" + lab + "</span></label>" + hint + "</div>";
      case "sel": return '<div class="' + cls + '"><label for="' + id + '">' + lab + '</label><select id="' + id + '" data-id="' + id + '">' + opt(f.opts, v) + "</select>" + hint + "</div>";
      case "num": return '<div class="' + cls + '"><label for="' + id + '">' + lab + '</label><input type="text" inputmode="decimal" id="' + id + '" data-id="' + id + '" value="' + esc(v) + '" maxlength="40" autocomplete="off"' + ph + ">" + hint + "</div>";
      default: return '<div class="' + cls + '"><label for="' + id + '">' + lab + '</label><input type="text" id="' + id + '" data-id="' + id + '" value="' + esc(v) + '" maxlength="300" autocomplete="off"' + ph + ">" + hint + "</div>";
    }
  }
  function tblHtml(f) {
    var n = rowCount(f), rows = "", r;
    for (r = 1; r <= n; r++) rows += '<div class="trow"><span class="rn">' + esc(f.item || "Row") + " " + r + '</span><div class="tcells">' + f.cols.map(function (c) { return fieldHtml(c, f.fid + "." + r + "." + c.k, c.l); }).join("") + "</div></div>";
    return '<div class="tbl" data-tbl="' + f.fid + '"><p class="tl">' + esc(f.l) + "</p>" + (f.h ? '<p class="th">' + esc(f.h) + "</p>" : "") + rows +
      '<div class="tbtns noprint"><button type="button" class="btn sm" data-addrow="' + f.fid + '">' + esc(f.add || "Add another") + '</button><button type="button" class="btn sm alt" data-delrow="' + f.fid + '"' + (n <= f.rows ? " disabled" : "") + ">Remove last</button></div></div>";
  }
  function secHtml(s) {
    var body = s.fields.map(function (f) {
      if (f.t === "note") return '<p class="note">' + esc(f.text) + "</p>";
      if (f.t === "tbl") return tblHtml(f);
      return fieldHtml(f, f.fid, f.l);
    }).join("");
    return '<details class="lsec" data-sid="' + s.sid + '"' + (openSecs[s.sid] ? " open" : "") + '><summary><span class="tt">' + esc(s.t) + '</span><span class="cnt" data-cnt="' + s.sid + '"></span></summary><div class="fgrid">' + body + "</div></details>";
  }
  function itemTitle(c, uid, i) { var t = c.title ? getv(itemId(c.id, uid, c.title)).trim() : ""; return (c.item || "Item") + " " + (i + 1) + (t ? ": " + t : ""); }
  function itemHtml(c, uid, i) {
    var sid = "c." + c.id + "." + uid;
    return '<details class="lsec item" data-sid="' + sid + '"' + (openSecs[sid] ? " open" : "") + '><summary><span class="tt" data-ititle="' + c.id + "." + uid + '">' + esc(itemTitle(c, uid, i)) + '</span></summary><div class="fgrid">' +
      c.f.map(function (f) { return f.t === "note" ? '<p class="note">' + esc(f.text) + "</p>" : fieldHtml(f, itemId(c.id, uid, f.id), f.l); }).join("") +
      '<div class="lactions noprint"><button type="button" class="btn sm" data-dlitem="' + c.id + "." + uid + '">Save this one (.txt)</button><button type="button" class="btn sm alt" data-delitem="' + c.id + "." + uid + '">Delete this one</button></div></div></details>';
  }
  function collHtml(c) {
    var us = itemList(c.id);
    return '<div class="coll" data-coll="' + c.id + '"><h2>' + esc(c.t) + ' <span class="cnt" data-ccnt="' + c.id + '"></span></h2>' + (c.intro ? '<p class="note">' + esc(c.intro) + "</p>" : "") +
      '<div data-list="' + c.id + '">' + (us.length ? us.map(function (u, i) { return itemHtml(c, u, i); }).join("") : '<p class="empty">' + esc(c.empty || "Nothing here yet.") + "</p>") + "</div>" +
      '<div class="addbar noprint"><button type="button" class="btn" data-additem="' + c.id + '">' + esc(c.add || "Add one") + "</button></div></div>";
  }
  function extraHtml(at) {
    return extras.map(function (x, i) { return (x.at || "bottom") === at ? '<div class="extra" data-extra="' + i + '">' + (x.html ? x.html(ctx) : "") + "</div>" : ""; }).join("");
  }
  function topHtml() {
    return '<div class="panel noprint" style="margin-top:0">' + (cfg.notice ? '<p class="note">' + cfg.notice + "</p>" : "") +
      '<p style="margin:14px 0 0"><b>Private by design.</b> What you type stays in this browser on this device and nothing is sent anywhere. You can save it as a <b>.txt file</b> and open it here later, on any device, to carry on. Those files hold what you wrote, so keep them somewhere safe.</p>' +
      '<div class="toolbar"><button type="button" class="btn" data-dlall="1">Save as .txt</button>' + (window.IISPDF ? '<button type="button" class="btn" data-toemail="1">Email to myself</button>' : "") + '<label class="btn alt" style="cursor:pointer">Open a saved file<input type="file" id="importFile" accept=".txt,text/plain"></label>' +
      '<button type="button" class="btn sm alt" data-copytext="1">Copy as plain text</button><button type="button" class="btn sm alt" data-print="1">Print or save as PDF</button><button type="button" class="btn sm alt" data-clear="1">Clear everything</button><button type="button" class="btn sm" id="undoBtn" data-undo="1" hidden>Undo last import or clear</button></div>' +
      '<p class="stepl" id="totals" style="margin-top:8px"></p><div id="importBox" class="imp" role="status" aria-live="polite"></div></div>';
  }
  function renderAll() {
    app.innerHTML = topHtml() + extraHtml("top") + secs.map(secHtml).join("") + colls.map(collHtml).join("") + extraHtml("bottom") + mailPanel() + '<div class="panel noprint" id="backupPanel"><h2>Back up or restore everything</h2><p class="legal">This backs up every questionnaire on this site that saves on your device, in one file, and brings it all back on another device. The .txt file above is for just this one.</p>' + IISSave.panelHtml({ btn: "btn alt" }) + "</div>";
    app.querySelectorAll("textarea").forEach(grow);
    var f = $("#importFile"); if (f) f.addEventListener("change", onFile);
    updateUndo(); refresh();
  }
  function grow(t) { t.style.height = "auto"; t.style.height = Math.max(96, t.scrollHeight + 2) + "px"; }

  function refresh() {
    var a = mine(), keys = Object.keys(a).filter(function (k) { return k.indexOf(PFX + "~") !== 0 && k.indexOf(CP) !== 0 && String(a[k]).trim() !== ""; }), total = 0;
    var has = function (id) { return a[key(id)] !== undefined && String(a[key(id)]).trim() !== ""; };
    secs.forEach(function (s) {
      var n = 0;
      s.fields.forEach(function (f) {
        if (f.t === "note") return;
        if (f.t === "tbl") { var p = PFX + f.fid + "."; if (keys.some(function (k) { return k.indexOf(p) === 0; })) n++; } else if (has(f.fid)) n++;
      });
      total += n;
      var el = app.querySelector('[data-cnt="' + s.sid + '"]'); if (el) el.textContent = n ? n + " answered" : "";
    });
    var parts = [total + " answered"];
    colls.forEach(function (c) {
      var n = uids(c.id).length; parts.push(pl(n, (c.item || "item").toLowerCase()));
      var el = app.querySelector('[data-ccnt="' + c.id + '"]'); if (el) el.textContent = n ? "(" + n + ")" : "";
    });
    var tt = $("#totals"); if (tt) tt.textContent = secs.length ? parts.join(" \u00B7 ") : parts.slice(1).join(" \u00B7 ");
    extras.forEach(function (x, i) { var el = app.querySelector('[data-extra="' + i + '"]'); if (el && x.update) x.update(el, ctx); });
  }

  /* ---------- toast ---------- */
  var toastTimer;
  function toast(text, label, fn) {
    var t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = "<span></span>"; t.firstChild.textContent = text;
    if (label) { var b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = function () { t.hidden = true; fn(); }; t.appendChild(b); }
    t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, label ? 12000 : 6000);
  }

  /* ---------- export ---------- */
  var indent = function (v) { return String(v).replace(/\r\n?/g, "\n").split("\n").map(function (l) { return "  " + l; }).join("\n"); };
  var block = function (id, label, val) { return "@@" + id + "@@ " + label + "\n" + indent(val) + "\n\n"; };
  function mainText() {
    var out = "";
    secs.forEach(function (s) {
      var b = "";
      s.fields.forEach(function (f) {
        if (f.t === "note") return;
        if (f.t === "tbl") {
          var n = rowCount(f), r;
          for (r = 1; r <= n; r++) f.cols.forEach(function (c) { var id = f.fid + "." + r + "." + c.k, v = getv(id); if (v.trim()) b += block(id, f.l + ", " + (f.item || "row") + " " + r + " - " + c.l, v); });
        } else { var v = getv(f.fid); if (v.trim()) b += block(f.fid, f.l, v); }
      });
      if (b) out += "@@@ ---------- " + s.t + " ----------\n\n" + b;
    });
    return out;
  }
  function collText(c, only) {
    var out = "";
    itemList(c.id).forEach(function (u, i) {
      if (only && u !== only) return;
      var b = "", fl = [["created", "Started on"]].concat(c.f.filter(function (f) { return f.t !== "note"; }).map(function (f) { return [f.id, f.l]; }));
      fl.forEach(function (x) { var id = itemId(c.id, u, x[0]), v = getv(id); if (v.trim()) b += block(id, (c.item || "Item") + " " + (i + 1) + " - " + x[1], v); });
      if (b) out += "@@@ ---------- " + c.t + ": " + itemTitle(c, u, i).replace(/\n/g, " ") + " ----------\n\n" + b;
    });
    return out;
  }
  function buildFile(only) {
    var head = "@@@ INTERNAL INK SOFTWORKS - " + cfg.title.toUpperCase() + "\n@@@ File format: IIS-FORM-TXT 1\n@@@ Form: " + cfg.id + "\n@@@ Saved on: " + today() + "\n@@@\n" +
      "@@@ HOW TO USE THIS FILE\n@@@ Open the page for this questionnaire, choose \"Open a saved file\", and pick this file to carry on where you stopped.\n" +
      "@@@ You can also read it, or edit the text under any heading, in a plain text editor. Please leave the lines that start with @@ exactly as they are.\n" +
      (only ? "@@@ This file holds a single entry. Opening it adds that entry, or updates it if you already have it. Everything else is kept.\n" : "") +
      "@@@ This file holds what you wrote. Keep it somewhere safe.\n\n";
    var body = only ? collText(COLL[only.cid], only.uid) : mainText() + colls.map(function (c) { return collText(c); }).join("");
    return head + body;
  }
  function download(name, text) {
    var b = new Blob([text], { type: "text/plain;charset=utf-8" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  var countIn = function (t) { return (t.match(/^@@[A-Za-z0-9._~-]+@@/gm) || []).length; };
  function saveFile(only, name) {
    var text = buildFile(only), n = countIn(text);
    if (!n) { toast("There is nothing to save yet. Fill in a few answers first."); return; }
    download(name, text); toast("Saved " + pl(n, "answer") + " to a .txt file. Keep it somewhere safe.");
  }
  function readable() {
    var out = cfg.title + "\n" + new Array(cfg.title.length + 1).join("=") + "\n\n", v;
    var lab = function (l, val) { return val.indexOf("\n") >= 0 ? l + ":\n" + val + "\n" : l + ": " + val + "\n"; };
    secs.forEach(function (s) {
      var b = "";
      s.fields.forEach(function (f) {
        if (f.t === "note") return;
        if (f.t === "tbl") {
          var n = rowCount(f), r;
          for (r = 1; r <= n; r++) { var cells = f.cols.map(function (c) { var x = getv(f.fid + "." + r + "." + c.k); return x.trim() ? c.l + ": " + x.replace(/\n/g, " ") : ""; }).filter(Boolean); if (cells.length) b += "- " + (f.item || "Row") + " " + r + " (" + f.l + "): " + cells.join("; ") + "\n"; }
        } else { v = getv(f.fid); if (v.trim()) b += lab(f.l, f.t === "chk" ? "Yes" : v); }
      });
      if (b) out += "## " + s.t + "\n" + b + "\n";
    });
    colls.forEach(function (c) {
      var us = itemList(c.id); if (!us.length) return;
      out += "## " + c.t + "\n\n";
      us.forEach(function (u, i) {
        out += "### " + itemTitle(c, u, i) + "\n";
        c.f.forEach(function (f) { if (f.t === "note") return; var x = getv(itemId(c.id, u, f.id)); if (x.trim()) out += lab(f.l, f.t === "chk" ? "Yes" : x); });
        out += "\n";
      });
    });
    return out.replace(/\n{3,}/g, "\n\n");
  }
  /* ---------- PDF for "Email this to myself" ---------- */
  function pdfDoc() {
    var out = [], n = 0, L = IISPDF.lines;
    secs.forEach(function (s) {
      var b = [];
      s.fields.forEach(function (f) {
        if (f.t === "note") return;
        if (f.t === "tbl") {
          var rows = [], r, max = rowCount(f);
          for (r = 1; r <= max; r++) {
            var cells = f.cols.map(function (c) { var x = getv(f.fid + "." + r + "." + c.k).trim(); return x ? c.l + ": " + x : ""; }).filter(Boolean);
            if (cells.length) { n += cells.length; rows.push({ p: (f.item || "Row") + " " + r + ". " + cells.join("; ") }); }
          }
          if (rows.length) b = b.concat({ h3: f.l }, rows);
        } else { var v = getv(f.fid); if (v.trim()) { n++; b.push({ h3: f.l }); L(b, f.t === "chk" ? "Yes" : v); } }
      });
      if (b.length) out = out.concat({ h2: s.t }, b);
    });
    colls.forEach(function (c) {
      var us = itemList(c.id); if (!us.length) return;
      out.push({ h2: c.t });
      us.forEach(function (u, i) {
        out.push({ h3: itemTitle(c, u, i) });
        c.f.forEach(function (f) { if (f.t === "note") return; var x = getv(itemId(c.id, u, f.id)); if (x.trim()) { n++; L(out, f.t === "chk" ? "Yes" : x, f.l); } });
      });
    });
    if (!n) return null;
    var head = [{ h1: cfg.title }, { small: "Saved on " + today() + ". Internal Ink Softworks." }];
    return { file: fileBase() + "-" + today() + ".pdf", subject: "My " + cfg.title,
      summary: cfg.title + ", saved on " + today() + ". The answers are in the attached PDF.",
      blocks: head.concat(cfg.results ? cfg.results(ctx) : [], out) };
  }
  var mailPanel = function () {
    return window.IISPDF ? IISPDF.panel({ title: "Email this to myself", intro: "This makes a PDF of what you have written here, on this device. You send it from your own email, so your address and answers do not go to Internal Ink Softworks. The PDF holds everything you typed, so only send it to an inbox you trust." }) : "";
  };

  function copyText(text) {
    var done = function () { toast("Copied. You can paste it into a message or a document."); };
    var fb = function () { var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { toast("Could not copy. Use Save as .txt instead."); } t.remove(); };
    try { navigator.clipboard.writeText(text).then(done, fb); } catch (e) { fb(); }
  }

  /* ---------- import ---------- */
  function resolve(id) {
    if (FIELD[id]) return FIELD[id];
    var m = /^(.+)\.(\d+)\.([a-z0-9]+)$/.exec(id);
    if (m && TBL[m[1]]) { var c = TBL[m[1]].cols.filter(function (x) { return x.k === m[3]; })[0]; if (c && +m[2] >= 1 && +m[2] <= 300) return c; }
    m = /^c\.([a-z0-9]+)\.([a-z0-9]{6,16})\.([a-z0-9]+)$/.exec(id);
    if (m && COLL[m[1]]) { if (m[3] === "created") return { t: "date" }; var f = COLL[m[1]].fmap[m[3]]; if (f && f.t !== "note") return f; }
    return null;
  }
  function normalize(def, val) {
    val = String(val);
    if (def.t === "chk") return /^\s*(y|yes|true|x|1|checked)/i.test(val) ? "Yes" : "";
    if (def.t === "date") { val = val.trim(); return /^\d{4}-\d{2}-\d{2}$/.test(val) ? val : null; }
    if (def.t === "sel") { var low = val.trim().toLowerCase(), hit = (def.opts || []).filter(function (o) { return o.toLowerCase() === low; })[0]; return hit || val.trim(); }
    if (def.t === "area") return val;
    return val.replace(/\s*\n\s*/g, " ").trim();
  }
  function parseFile(text) {
    text = String(text).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    var cur = null, buf = [], raw = [], p = { fields: {}, items: {}, main: 0, skipped: 0, header: false, form: "" };
    function flush() { if (cur !== null) raw.push([cur, buf.join("\n").replace(/\s+$/, "")]); cur = null; buf = []; }
    text.split("\n").forEach(function (ln) {
      if (ln.indexOf("@@@") === 0) { flush(); if (/IIS-FORM-TXT/.test(ln)) p.header = true; var fm = /^@@@ Form:\s*(\S+)/.exec(ln); if (fm) p.form = fm[1]; return; }
      var m = /^@@([A-Za-z0-9._~-]+)@@ ?(.*)$/.exec(ln);
      if (m) { flush(); cur = m[1]; return; }
      if (cur !== null) buf.push(ln.indexOf("  ") === 0 ? ln.slice(2) : ln);
    });
    flush();
    raw.forEach(function (x) {
      var id = x[0], def = resolve(id);
      if (!def) { p.skipped++; return; }
      var v = normalize(def, x[1]);
      if (v === null) { p.skipped++; return; }
      if (v === "") return;
      p.fields[id] = v;
      var m = /^c\.([a-z0-9]+)\.([a-z0-9]+)\./.exec(id);
      if (m) { (p.items[m[1]] = p.items[m[1]] || {})[m[2]] = 1; } else p.main++;
    });
    p.total = Object.keys(p.fields).length;
    return p;
  }
  var box = function (html) { var b = $("#importBox"); if (b) b.innerHTML = html; };
  function onFile(e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var p = parseFile(String(r.result));
      if (p.header && p.form && p.form !== cfg.id) box('<p class="stepl" style="margin:14px 0 0">That file is from a different questionnaire (' + esc(p.form) + "), so nothing was changed. Open it on that questionnaire's own page.</p>");
      else if (!p.header && !p.total) box('<p class="stepl" style="margin:14px 0 0">That does not look like a file saved from this questionnaire, so nothing was changed. If it is a "Back up or restore my progress" file (.json), use the box at the bottom of the page instead.</p>');
      else if (!p.total) box('<p class="stepl" style="margin:14px 0 0">That file has no answers in it, so nothing was changed.</p>');
      else { pending = p; showImport(f.name, p); }
      e.target.value = "";
    };
    r.onerror = function () { box('<p class="stepl" style="margin:14px 0 0">That file could not be read.</p>'); };
    r.readAsText(f);
  }
  function showImport(name, p) {
    var parts = [], how = [];
    if (p.main) { parts.push("<b>Answers:</b> " + p.main); how.push("Restoring replaces the answers on this page with the ones in the file."); }
    var anyItems = false;
    Object.keys(p.items).forEach(function (cid) { var n = Object.keys(p.items[cid]).length; anyItems = true; parts.push("<b>" + esc(COLL[cid].t) + ":</b> " + n); });
    if (anyItems) how.push("Entries in the file are added, or updated if you already have them. Your other entries are kept.");
    box('<p style="margin:14px 0 0">File <b>' + esc(name) + "</b> has " + parts.join(" &middot; ") + '.</p><p class="stepl" style="margin:6px 0 0">' + how.join(" ") + " You can undo it right after." + (p.skipped ? " " + pl(p.skipped, "line") + " could not be used and will be skipped." : "") + '</p><div class="toolbar"><button type="button" class="btn sm" data-importgo="1">Restore from this file</button><button type="button" class="btn sm alt" data-importcancel="1">Cancel</button></div>');
  }
  function snapshot(what) { IISSave.set(UNDO, JSON.stringify({ t: Date.now(), what: what, data: mine() })); updateUndo(); }
  function updateUndo() { var b = $("#undoBtn"); if (b) b.hidden = !IISSave.get(UNDO); }
  function undo() {
    var u; try { u = JSON.parse(IISSave.get(UNDO) || "null"); } catch (e) { u = null; }
    if (!u) return;
    wipeAll(); Object.keys(u.data).forEach(function (k) { IISSave.set(k, u.data[k]); });
    IISSave.del(UNDO); renderAll(); toast("Undone. Your earlier answers are back.");
  }
  function applyImport(p) {
    snapshot("import");
    if (p.main) wipeMain();
    Object.keys(p.items).forEach(function (cid) { Object.keys(p.items[cid]).forEach(function (u) { wipeItem(cid, u); }); });
    var maxRow = {};
    Object.keys(p.fields).forEach(function (id) {
      setv(id, p.fields[id]);
      var m = /^(.+)\.(\d+)\.([a-z0-9]+)$/.exec(id);
      if (m && TBL[m[1]]) maxRow[m[1]] = Math.max(maxRow[m[1]] || 0, +m[2]);
    });
    Object.keys(maxRow).forEach(function (t) { if (maxRow[t] > TBL[t].rows) IISSave.set(PFX + "~rows:" + t, String(maxRow[t])); });
    renderAll(); toast("Restored " + pl(p.total, "answer") + " from your file.", "Undo", undo);
  }

  /* ---------- events ---------- */
  function rerenderTbl(fid) { var el = app.querySelector('[data-tbl="' + fid + '"]'), tmp = document.createElement("div"); tmp.innerHTML = tblHtml(TBL[fid]); el.replaceWith(tmp.firstChild); refresh(); }
  function setArmed(b, txt) { b.dataset.armed = "1"; b.dataset.old = b.textContent; b.textContent = txt; setTimeout(function () { if (b.dataset.armed === "1") { b.textContent = b.dataset.old; b.dataset.armed = ""; } }, 4500); }
  function disarm(b) { if (b.dataset.old) b.textContent = b.dataset.old; b.dataset.armed = ""; }
  var fileBase = function () { return cfg.file || cfg.id; };

  app.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var d = b.dataset;
    if (d.act && cfg.actions && cfg.actions[d.act]) { cfg.actions[d.act](ctx, b); return; }
    if (d.toemail) { $("#email-panel").scrollIntoView(); return; }
    if (d.dlall) { saveFile(null, fileBase() + "-" + today() + ".txt"); return; }
    if (d.copytext) { copyText(readable()); return; }
    if (d.print) { window.print(); return; }
    if (d.dlitem) { var pr = d.dlitem.split("."), c0 = COLL[pr[0]]; saveFile({ cid: pr[0], uid: pr[1] }, fileBase() + "-" + safe(c0.title ? getv(itemId(pr[0], pr[1], c0.title)) : c0.item) + "-" + today() + ".txt"); return; }
    if (d.addrow) { var f = TBL[d.addrow]; IISSave.set(PFX + "~rows:" + f.fid, String(rowCount(f) + 1)); rerenderTbl(f.fid); return; }
    if (d.delrow) {
      var tf = TBL[d.delrow], n = rowCount(tf), used = tf.cols.some(function (c) { return getv(tf.fid + "." + n + "." + c.k).trim(); });
      if (used && d.armed !== "1") { setArmed(b, "Tap again to remove row " + n + " and its answers"); return; }
      tf.cols.forEach(function (c) { IISSave.del(key(tf.fid + "." + n + "." + c.k)); });
      IISSave.set(PFX + "~rows:" + tf.fid, String(Math.max(tf.rows, n - 1))); rerenderTbl(tf.fid); return;
    }
    if (d.clear) {
      if (d.armed !== "1") { setArmed(b, "Tap again to erase everything here"); return; }
      disarm(b); snapshot("clear"); wipeAll(); renderAll(); toast("Cleared.", "Undo", undo); return;
    }
    if (d.undo) { undo(); return; }
    if (d.additem) {
      var uid = ctx.addItem(d.additem, {}), el = app.querySelector('[data-sid="c.' + d.additem + "." + uid + '"]');
      if (el) { el.scrollIntoView(); var inp = el.querySelector("input[type=text],textarea"); if (inp) inp.focus(); } return;
    }
    if (d.delitem) {
      if (d.armed !== "1") { setArmed(b, "Tap again to delete"); return; }
      var q = d.delitem.split("."); snapshot("delete"); wipeItem(q[0], q[1]); renderAll(); toast("Deleted.", "Undo", undo); return;
    }
    if (d.importgo) { if (pending) applyImport(pending); pending = null; box(""); return; }
    if (d.importcancel) { pending = null; box(""); return; }
  });
  function onEdit(e) {
    var el = e.target, id = el.dataset && el.dataset.id; if (!id) return;
    setv(id, el.type === "checkbox" ? (el.checked ? "Yes" : "") : el.value);
    if (el.tagName === "TEXTAREA") grow(el);
    var m = /^c\.([a-z0-9]+)\.([a-z0-9]+)\.([a-z0-9]+)$/.exec(id);
    if (m && COLL[m[1]].title === m[3]) { var t = app.querySelector('[data-ititle="' + m[1] + "." + m[2] + '"]'); if (t) t.textContent = itemTitle(COLL[m[1]], m[2], itemList(m[1]).indexOf(m[2])); }
    refresh();
  }
  app.addEventListener("input", onEdit);
  app.addEventListener("change", function (e) { if (e.target.type !== "text" && e.target.tagName !== "TEXTAREA") onEdit(e); });
  app.addEventListener("toggle", function (e) { var d = e.target; if (d.dataset && d.dataset.sid) openSecs[d.dataset.sid] = d.open; }, true);

  var beforeOpen = null;
  window.addEventListener("beforeprint", function () { beforeOpen = []; app.querySelectorAll("details").forEach(function (d) { beforeOpen.push([d, d.open]); d.open = true; }); app.querySelectorAll("textarea").forEach(grow); });
  window.addEventListener("afterprint", function () { if (beforeOpen) beforeOpen.forEach(function (x) { x[0].open = x[1]; }); beforeOpen = null; });

  if (window.IISPDF) IISPDF.provide(pdfDoc);
  renderAll();
  return { ctx: ctx, render: renderAll, readable: readable };
}

window.IISFORM = { create: create, F: F, T: T, A: A, D: D, C: C, S: S, N: N, NUM: NUM, TB: TB, H: H, util: { radar: radar, line: line, legend: legend, esc: esc, today: today } };
})();
