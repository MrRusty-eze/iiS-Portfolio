/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: "Email my results to myself", shared by the quizzes.

   Builds a PDF in the visitor's browser and hands it to their own email app or share sheet. Nothing is sent to the studio
   or to any server, and the email address is not saved. This is the only place a quiz asks for an email.

   A page calls IISPDF.provide(fn). fn() returns { file, subject, summary, blocks }.
   Blocks: {h1} {h2} {h3} {p} {small} {code} {bar:{left,right,marks:[{s,w,l}]}} {link:{text,url}}   (s runs from 100, left, to -100, right) */
(function () {
  "use strict";
  var W = 612, H = 792, M = 48, CW = W - 2 * M;
  function nums(s) { return s.split(" ").map(Number); }
  /* Helvetica and Helvetica Bold character widths for ASCII 32 to 126, per 1000 units. */
  var REG = nums("278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584");
  var BOLD = nums("278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584");
  var WIN = { "\u2018": "\x91", "\u2019": "\x92", "\u201C": "\x93", "\u201D": "\x94", "\u2022": "\x95", "\u2013": "\x96", "\u2014": "\x97", "\u2026": "\x85", "\u2192": "->", "\u2194": "<->", "\u2248": "~", "\u25CF": "*" };

  /* Text the built-in PDF fonts can show. Anything else becomes "?". */
  function clean(s) {
    return String(s).replace(/\s+/g, " ").replace(/[^\x20-\x7E\xA0-\xFF]/g, function (c) { return WIN.hasOwnProperty(c) ? WIN[c] : "?"; });
  }
  function width(s, size, bold) {
    var t = bold ? BOLD : REG, n = 0, i, c;
    for (i = 0; i < s.length; i++) { c = s.charCodeAt(i) - 32; n += t[c] || 556; }
    return n * size / 1000;
  }
  function wrap(text, size, bold, max) {
    var lines = [], cur = "";
    clean(text).split(" ").forEach(function (word) {
      var next = cur ? cur + " " + word : word;
      if (width(next, size, bold) <= max) { cur = next; return; }
      if (cur) lines.push(cur);
      while (width(word, size, bold) > max) { /* very long words, such as result codes */
        var k = word.length - 1;
        while (k > 1 && width(word.slice(0, k), size, bold) > max) k--;
        lines.push(word.slice(0, k)); word = word.slice(k);
      }
      cur = word;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function pdfStr(s) { return "(" + s.replace(/[\\()]/g, "\\$&") + ")"; }
  function f(n) { return Math.round(n * 100) / 100; }

  function make(blocks) {
    var pages = [], page, y;
    function newPage() { page = { ops: [], links: [] }; pages.push(page); y = H - M; }
    function need(h) { if (y - h < M) newPage(); }
    function text(x, yy, s, size, bold, grey) { page.ops.push((grey || 0) + " g BT /F" + (bold ? 2 : 1) + " " + size + " Tf " + f(x) + " " + f(yy) + " Td " + pdfStr(s) + " Tj ET"); }
    function rect(x, yy, w, h, grey) { page.ops.push(grey + " g " + f(x) + " " + f(yy) + " " + f(w) + " " + f(h) + " re f"); }
    function para(s, size, bold, grey, before, after, keep) {
      var lines = wrap(s, size, bold, CW), lh = size * 1.38;
      y -= before; need(lh * Math.min(lines.length, 3) + (keep || 0));
      lines.forEach(function (l) { need(lh); y -= lh; text(M, y, l, size, bold, grey); });
      y -= after;
    }
    function bar(b) {
      need(38);
      var L = clean(b.left), R = clean(b.right);
      y -= 12; text(M, y, L, 8, false, 0.35); text(W - M - width(R, 8, false), y, R, 8, false, 0.35);
      y -= 16;
      var x = function (s) { return M + 10 + (CW - 20) * Math.max(0, Math.min(100, (100 - s) / 2)) / 100; };
      rect(M, y + 3, CW, 6, 0.9); rect(W / 2 - 0.5, y, 1, 12, 0.6);
      (b.marks || []).forEach(function (m) { var a = x(Math.min(100, m.s + m.w)), z = x(Math.max(-100, m.s - m.w)); if (m.w) rect(a, y + 3, Math.max(1, z - a), 6, 0.68); });
      (b.marks || []).forEach(function (m) { var l = clean(m.l || ""), w = Math.max(11, width(l, 7, true) + 5); rect(x(m.s) - w / 2, y + 0.5, w, 11, 0.15); text(x(m.s) - width(l, 7, true) / 2, y + 3.5, l, 7, true, 1); });
      y -= 6;
    }
    newPage();
    blocks.forEach(function (b) {
      if (b.h1 !== undefined) para(b.h1, 22, true, 0, 0, 6, 0);
      else if (b.h2 !== undefined) para(b.h2, 14, true, 0, 14, 4, 40);
      else if (b.h3 !== undefined) para(b.h3, 11, true, 0, 8, 1, 30);
      else if (b.p !== undefined) para(b.p, 10.5, false, 0, 0, 3, 0);
      else if (b.small !== undefined) para(b.small, 9, false, 0.35, 0, 3, 0);
      else if (b.code !== undefined) para(b.code, 8, false, 0.2, 2, 4, 0);
      else if (b.bar) bar(b.bar);
      else if (b.link) {
        need(20); y -= 16;
        var t = clean(b.link.text);
        page.ops.push("0 0.2 0.7 rg BT /F1 10.5 Tf " + M + " " + f(y) + " Td " + pdfStr(t) + " Tj ET");
        page.links.push({ r: [M, y - 3, M + width(t, 10.5, false), y + 11], url: b.link.url });
        y -= 4;
      }
    });

    var objs = ["<< /Type /Catalog /Pages 2 0 R >>", "", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"];
    var kids = [];
    function add(o) { objs.push(o); return objs.length; }
    pages.forEach(function (p, i) {
      var label = "Internal Ink Softworks  \xB7  page " + (i + 1) + " of " + pages.length;
      var stream = p.ops.concat("0.45 g BT /F1 8 Tf " + M + " 26 Td " + pdfStr(label) + " Tj ET").join("\n");
      var content = add("<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");
      var annots = p.links.map(function (l) {
        return add("<< /Type /Annot /Subtype /Link /Rect [" + l.r.map(f).join(" ") + "] /Border [0 0 0] /A << /S /URI /URI " + pdfStr(encodeURI(decodeURI(l.url))) + " >> >>") + " 0 R";
      });
      kids.push(add("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + W + " " + H + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + content + " 0 R" + (annots.length ? " /Annots [" + annots.join(" ") + "]" : "") + " >>") + " 0 R");
    });
    objs[1] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + kids.length + " >>";

    var out = "%PDF-1.4\n", at = [];
    objs.forEach(function (o, i) { at.push(out.length); out += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var xref = out.length;
    out += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n" + at.map(function (n) { return ("000000000" + n).slice(-10) + " 00000 n \n"; }).join("");
    out += "trailer\n<< /Size " + (objs.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
    var bytes = new Uint8Array(out.length), i;
    for (i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return bytes;
  }

  /* ---------- the box on the page ---------- */
  var provider = null;
  function canShareFiles() {
    try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] })); } catch (e) { return false; }
  }
  function steps(list) { return "<ol>" + list.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>"; }
  function panel(o) {
    var share = canShareFiles(); o = o || {};
    return '<div class="panel noprint" id="email-panel"><h2 style="margin-top:0">' + (o.title || "Email my results to myself") + "</h2>" +
      "<p>" + (o.intro || "Your results are made on this device. You send them from your own email, so your address and results do not go to Internal Ink Softworks.") + "</p><p><b>Choose the way that suits you.</b></p>" +
      '<h3>Easiest: copy and paste</h3>' + steps(["Press <b>Copy my results</b> below.", "Open your email the way you normally do (app or website).", "Press <b>Compose</b>, <b>New mail</b> or the pencil button.", "Type your own email address in the <b>To</b> box.", "Click or press and hold in the big message area, then choose <b>Paste</b>.", "Press <b>Send</b>."]) +
      '<button type="button" class="btn wide" data-pdf="copy">Copy my results</button>' +
      (share ? '<h3>Send the PDF with your share menu</h3>' + steps(["Press <b>Share the PDF</b> below. A box of apps opens.", "Choose your email app, such as Mail, Gmail or Outlook. If you do not see it, look for <b>More</b>.", "Type your address in the <b>To</b> box and press <b>Send</b>.", "No email app in the box? Close it and use another way on this page."]) + '<button type="button" class="btn wide" data-pdf="share">Share the PDF</button>' : "") +
      '<h3>Attach the PDF yourself</h3>' + steps(["Press <b>Download the PDF</b> below.", "Open your email and press <b>Compose</b>.", "Press the paperclip or <b>Attach</b>.", "Pick the PDF from your <b>Downloads</b> or <b>Files</b>, then send."]) +
      '<button type="button" class="btn alt wide" data-pdf="save">Download the PDF</button>' +
      '<details><summary>My device opens email from links</summary><p class="stepl">This only works if an email app is set up on this device. The PDF downloads and a draft opens. You still need to attach the PDF.</p><label for="pdf-to"><b>Your email</b></label><input type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" id="pdf-to" maxlength="120"><button type="button" class="btn alt wide" data-pdf="mail">Download and open a draft</button></details>' +
      '<p class="err" id="pdf-msg" role="status"></p></div>';
  }
  /* The same content as the PDF, as plain text for pasting. */
  function plain(blocks) {
    return blocks.map(function (b) {
      if (b.bar) return b.bar.left + " / " + b.bar.right + ": " + (b.bar.marks || []).map(function (m) { return Math.round((100 - m.s) / 2) + "% toward " + b.bar.right; }).join(", ");
      if (b.link) return b.link.text + ": " + b.link.url;
      var t = b.h1 !== undefined ? b.h1 : b.h2 !== undefined ? "\n" + b.h2.toUpperCase() : b.h3 !== undefined ? "\n" + b.h3 : b.p !== undefined ? b.p : b.small !== undefined ? b.small : b.code;
      return t === undefined ? "" : t;
    }).join("\n");
  }
  function copy(text, say) {
    var ok = function () { say("Copied. Now open your email, press Compose and paste."); };
    var fallback = function () { var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); var done = false; try { done = document.execCommand("copy"); } catch (e) {} t.remove(); if (done) ok(); else say("Copying did not work here. Use Download the PDF instead."); };
    try { navigator.clipboard.writeText(text).then(ok, fallback); } catch (e) { fallback(); }
  }
  /* Used by iis-forms.js: adds typed text to a block list, one paragraph per line. */
  function lines(out, value, label) { String(value).split(/\r?\n/).forEach(function (l, i) { if (l.trim()) out.push({ p: (label && !i ? label + ": " : "") + l }); }); }
  function save(name, bytes) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-pdf]");
    if (!b || !provider) return;
    var msg = document.getElementById("pdf-msg"), say = function (t) { if (msg) msg.textContent = t; };
    var kind = b.getAttribute("data-pdf"), input = document.getElementById("pdf-to"), to = input ? input.value.trim() : "";
    if (kind === "mail" && !/^[^\s@?&#,;]+@[^\s@?&#,;]+\.[^\s@?&#,;]+$/.test(to)) { say("Please enter a valid email address."); if (input) input.focus(); return; }
    var d, bytes;
    try { d = provider(); bytes = d && make(d.blocks); } catch (x) { say("The PDF could not be made. Refresh the page and try again."); return; }
    if (!d) { say("There is nothing to send yet."); return; }
    if (kind === "copy") { copy(plain(d.blocks), say); return; }
    if (kind === "share") {
      navigator.share({ files: [new File([bytes], d.file, { type: "application/pdf" })], title: d.subject, text: d.summary })
        .then(function () { say("Shared."); }, function (x) { if (!x || x.name !== "AbortError") say("Sharing did not work here. Use one of the other buttons."); });
      return;
    }
    save(d.file, bytes);
    if (kind === "save") { say("Saved " + d.file + " to your downloads."); return; }
    say("Saved " + d.file + ". Attach it to the email that opens. If no email opens, attach it to a new message yourself.");
    var body = "Attach the file " + d.file + " from your downloads before sending.\n\n" + d.summary;
    location.href = "mailto:" + encodeURIComponent(to).replace(/%40/g, "@") + "?subject=" + encodeURIComponent(d.subject) + "&body=" + encodeURIComponent(body);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target && e.target.id === "pdf-to") { e.preventDefault(); var b = document.querySelector('[data-pdf="mail"]'); if (b) b.click(); }
  });

  window.IISPDF = { make: make, panel: panel, lines: lines, provide: function (fn) { provider = fn; } };
})();
