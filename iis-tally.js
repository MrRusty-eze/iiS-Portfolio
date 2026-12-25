/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: the anonymous soul animal tally.

   WHAT IT SENDS
   When someone finishes the Soul Animal Quiz, one small row goes to your Supabase table: the animal's name and that animal's personality type.
   Nothing else. No answers, no result code, no name, no email, no age. The tracker page reads only the totals, never the rows.

   TO TURN IT ON (two steps, once)
   1. Supabase > SQL Editor > paste supabase-setup.sql > Run.
   2. Paste your Project URL and your public "anon" key between the quotes below (Supabase > Project Settings > API Keys).
      The anon key is meant to be public. The setup file limits it to adding a row and reading totals.
   Leave both blank and nothing is sent anywhere: the quiz hides its count notice and the tracker says it is not switched on.

   IISTALLY.on()                  true when both values are filled in
   IISTALLY.send(type, animal)    adds one row; resolves true if it was saved
   IISTALLY.counts()              resolves the totals as [{stage, group_name, animal, n}], or null if they could not be loaded */
(function () {
  var PROJECT_URL = "";   // for example "https://abcdefghijkl.supabase.co"
  var ANON_KEY = "";      // the long public key

  function base() { return String(PROJECT_URL).trim().replace(/\/rest\/v1.*$/i, "").replace(/\/+$/, ""); }
  function key() { return String(ANON_KEY).trim(); }
  function on() { return /^https:\/\/[^\s\/]+$/i.test(base()) && key().length > 20; }

  function call(path, body, prefer) {
    if (!on() || !window.fetch) return Promise.resolve(null);
    var h = { "Content-Type": "application/json", apikey: key() }, ctl = window.AbortController ? new AbortController() : null, timer = null;
    /* The older anon keys are signed tokens and are also sent as the login. The newer "publishable" keys are not tokens and go in the apikey header only. */
    if (/^eyJ/.test(key())) h.Authorization = "Bearer " + key();
    if (prefer) h.Prefer = prefer;
    if (ctl) timer = setTimeout(function () { ctl.abort(); }, 10000);
    return fetch(base() + path, { method: "POST", headers: h, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined }).then(
      function (r) { clearTimeout(timer); return r; },
      function () { clearTimeout(timer); return null; });
  }

  function send(type, animal) {
    return call("/rest/v1/quiz_results", { quiz: "soul-animal", stage: "animal", group_name: String(type).slice(0, 40), animal: String(animal).slice(0, 60) }, "return=minimal")
      .then(function (r) { return !!(r && r.ok); });
  }

  function counts() {
    return call("/rest/v1/rpc/get_quiz_counts", {})
      .then(function (r) { return r && r.ok ? r.json() : null; })
      .then(function (rows) { return Array.isArray(rows) ? rows : null; }, function () { return null; });
  }

  window.IISTALLY = { on: on, send: send, counts: counts };
})();
