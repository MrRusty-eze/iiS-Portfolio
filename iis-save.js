/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: keeps people's progress safe on their own device, shared by every quiz, journal and form.

   WHAT IT DOES
   - Saves through one place (IISSave.set), so every page behaves the same and never throws if saving is blocked.
   - Keeps a copy in memory too, so a private window still works until the tab is closed.
   - Asks the browser to treat this site's saved data as "persistent", which protects it from automatic clean-up.
   - A page can also register IISSave.onCode(fn) so the same box accepts a pasted result code.
   - Adds a "Back up or restore my progress" box (IISSave.panelHtml). It writes ONE small file with everything the
     person has saved on this site, and reads it back on any device. That file is the real safety net: browsers can
     clear a site's saved data (Safari does after about 7 days without a visit, and anyone can clear site data).

   WHAT IT NEVER DOES
   - Never deletes anything by itself. Updating the website cannot wipe saved progress, because saved data lives in
     the visitor's browser, not in the site files. Pages must read old save formats and migrate them, not drop them.
   - Only keys starting with "iis-" or "story:" are ever backed up or restored. */
(function () {
  var PREFIXES = ["iis-", "story:"], mem = {}, store = null, ok = false, asked = false, codeHandler = null;
  try { store = window.localStorage; store.setItem("__iis_t", "1"); store.removeItem("__iis_t"); ok = true; } catch (e) { store = null; }

  function mine(k) { if (k === "iis-desires-v1" || k === "iis-share-in") return false; return PREFIXES.some(function (p) { return String(k).indexOf(p) === 0; }); }
  function persist() {
    if (asked) return; asked = true;
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  }
  function get(k) {
    try { if (store) { var v = store.getItem(k); if (v !== null) return v; } } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }
  function set(k, v) {
    v = String(v); mem[k] = v;
    try { if (store) { store.setItem(k, v); persist(); return true; } } catch (e) {}
    return false;
  }
  function del(k) { delete mem[k]; try { if (store) store.removeItem(k); } catch (e) {} }
  function all() {
    var out = {}, i, k;
    Object.keys(mem).forEach(function (k) { if (mine(k)) out[k] = mem[k]; });
    try { if (store) for (i = 0; i < store.length; i++) { k = store.key(i); if (mine(k)) out[k] = store.getItem(k); } } catch (e) {}
    return out;
  }

  function exportAll() {
    var data = all(), n = Object.keys(data).length;
    if (!n) return 0;
    var blob = new Blob([JSON.stringify({ app: "internal-ink-softworks", v: 1, saved: new Date().toISOString(), data: data }, null, 1)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "iis-progress-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    return n;
  }
  function importText(text) {
    var d = JSON.parse(text), n = 0;
    if (!d || d.app !== "internal-ink-softworks" || !d.data || typeof d.data !== "object") throw new Error("not a backup");
    Object.keys(d.data).forEach(function (k) {
      if (mine(k) && typeof d.data[k] === "string" && d.data[k].length < 2000000) { set(k, d.data[k]); n++; }
    });
    return n;
  }

  function say(el, text) {
    var box = el.closest ? el.closest(".iis-backup") : null, m = box && box.querySelector('[data-iis="msg"]');
    if (m) m.textContent = text;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[data-iis="export"]');
    if (!b) return;
    var n = exportAll();
    say(b, n ? "Saved " + n + " item" + (n === 1 ? "" : "s") + " to a file. Keep it somewhere safe, like your cloud storage or email." : "There is nothing saved on this device yet.");
  });
  /* Pages that can rebuild their progress from a pasted code register a handler with IISSave.onCode(fn).
     fn(text) returns how many answers it restored (0 or less = not a valid code). */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest('[data-iis="coderestore"]');
    if (!b || !codeHandler) return;
    var box = b.closest(".iis-backup"), inp = box && box.querySelector('input[data-iis="codein"]'), n = 0;
    if (!inp || !inp.value.trim()) { say(b, "Paste your result code first."); return; }
    try { n = codeHandler(inp.value); } catch (x) { n = 0; }
    if (!(n > 0)) { say(b, "That does not look like a result code, or it holds no answers, so nothing was changed."); return; }
    say(b, "Restored " + n + " answer" + (n === 1 ? "" : "s") + " from your code. Reloading…");
    setTimeout(function () { location.reload(); }, 900);
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.matches || !t.matches('input[data-iis="import"]')) return;
    var f = t.files && t.files[0];
    if (!f) return;
    if (!window.confirm("Restore from this file? It replaces any progress on this device that is also in the file.")) { t.value = ""; return; }
    var r = new FileReader();
    r.onload = function () {
      try {
        var n = importText(String(r.result));
        say(t, "Restored " + n + " item" + (n === 1 ? "" : "s") + ". Reloading…");
        setTimeout(function () { location.reload(); }, 900);
      } catch (x) { say(t, "That file is not an Internal Ink Softworks backup, so nothing was changed."); }
      t.value = "";
    };
    r.onerror = function () { say(t, "That file could not be read."); };
    r.readAsText(f);
  });

  /* A box any page can drop in. opts.btn = the page's own button classes, e.g. "btn alt". */
  function panelHtml(opts) {
    var cls = "iis-btn" + ((opts && opts.btn) ? " " + opts.btn : "");
    return '<details class="iis-backup noprint"><summary>Back up or restore my progress</summary>' +
      '<p>Your answers are saved on this device as you go. Browsers can clear saved site data, for example after a week without visiting or when history is cleared, so a backup file is the safe copy. It also moves your progress to another phone or computer.</p>' +
      (ok ? "" : '<p class="iis-warn"><b>Heads up:</b> this browser is not letting the site save here (a private window can do this). Progress is kept only until you close the page, so save a backup file before you leave.</p>') +
      '<div class="iis-row"><button type="button" class="' + cls + '" data-iis="export">Save a backup file</button>' +
      '<label class="' + cls + '" style="cursor:pointer">Restore from a file<input type="file" accept="application/json,.json" data-iis="import" hidden></label></div>' +
      (codeHandler ? '<p style="margin:10px 0 4px"><b>Or restore from a result code.</b> Paste the code you got at the end of the quiz. Answers you chose not to share in it (such as private ones) are not in the code.</p>' +
        '<div class="iis-row"><input type="text" data-iis="codein" placeholder="IIS2-P-…" aria-label="Result code to restore from" autocomplete="off" spellcheck="false" style="flex:1 1 220px;min-width:0;padding:9px 12px;border-radius:10px;border:2px solid currentColor;background:transparent;color:inherit;font:inherit;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.85rem">' +
        '<button type="button" class="' + cls + '" data-iis="coderestore">Restore from code</button></div>' : "") +
      '<p class="iis-msg" role="status" data-iis="msg"></p></details>';
  }

  var css = document.createElement("style");
  css.textContent =
    ".iis-backup{margin:18px 0 0;padding:4px 16px;border:1px solid rgba(128,128,128,.4);border-radius:14px;font-size:.93rem}" +
    ".iis-backup summary{cursor:pointer;padding:10px 0;font-weight:700}" +
    ".iis-backup .iis-row{display:flex;flex-wrap:wrap;gap:10px;margin:6px 0 10px}" +
    ".iis-backup .iis-msg{min-height:1.4em;margin:0 0 10px;font-weight:600}" +
    ".iis-backup .iis-warn{padding:8px 12px;border-radius:10px;border:1px solid currentColor}" +
    ":where(.iis-btn){border:2px solid currentColor;background:transparent;color:inherit;border-radius:10px;padding:9px 14px;font:inherit;font-weight:600;cursor:pointer;display:inline-block}" +
    "@media print{.iis-backup{display:none}}";
  (document.head || document.documentElement).appendChild(css);

  window.IISSave = { get: get, set: set, del: del, all: all, ok: ok, exportAll: exportAll, importText: importText, panelHtml: panelHtml, onCode: function (fn) { codeHandler = fn; } };
})();
