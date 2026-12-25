/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: sends website forms to the studio inbox.

   ONE-TIME SETUP: pick ONE of these and fill in the matching line below.

   A) Web3Forms (recommended). Go to https://web3forms.com, enter the studio email, and the access key is sent to
      that inbox. Paste it into accessKey. The key is safe to leave in a public file: it can only send mail
      to the address it was created for.

   B) FormSubmit (no key). Put the studio email in formsubmitEmail. The very first message sent makes FormSubmit
      email that inbox a one-time "Activate" link. Click it once and every message after that arrives normally.
      The address is visible in this public file, so expect some spam.

   If both are filled in, Web3Forms is used. */
window.IIS_MAIL = {
  accessKey: "ca421846-2cc7-4f92-9d2c-d7c27dbc02ed",
  endpoint: "https://api.web3forms.com/submit",
  formsubmitEmail: "",
  timeoutMs: 12000,
  /* Shown under the Soul Animal Quiz sign-up form once sending is set up. Say what the details are used for, how long
     they are kept, and how to ask for them to be deleted. Leave empty to show nothing extra. */
  privacyNote: "",
  /* Optional link to a privacy page. Leave empty to show no link. */
  privacyUrl: ""
};

/* Which form service is filled in above: "Web3Forms", "FormSubmit", or "" when neither is. The Soul Animal Quiz only asks
   for a name and email when this is not empty, so it never says details are sent when nothing is sent. */
window.iisMailService = function () {
  var cfg = window.IIS_MAIL;
  if (cfg.accessKey && !/^PASTE/i.test(cfg.accessKey)) return "Web3Forms";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.formsubmitEmail || "") ? "FormSubmit" : "";
};
window.iisMailReady = function () { return !!window.iisMailService(); };

/* iisSend({ subject, name, email, ...anything else }) -> Promise<{ ok, setup, message }>
   The visitor's email is set as Reply-To, so pressing Reply in your inbox writes back to them. */
window.iisSend = function (fields) {
  var cfg = window.IIS_MAIL, useW3 = cfg.accessKey && !/^PASTE/i.test(cfg.accessKey), useFS = !useW3 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cfg.formsubmitEmail || "");
  if (!useW3 && !useFS) return Promise.resolve({ ok: false, setup: true, message: "Email sending is not set up yet." });

  var body = {}, url, ctl = (window.AbortController ? new AbortController() : null), timer;
  Object.keys(fields).forEach(function (k) { body[k] = fields[k]; });
  if (useW3) {
    body.access_key = cfg.accessKey; body.from_name = "Internal Ink Softworks website";
    if (fields.email && !body.replyto) body.replyto = fields.email;
    url = cfg.endpoint;
  } else {
    body._subject = fields.subject || "Internal Ink Softworks website"; delete body.subject;
    body._replyto = fields.email; body._captcha = "false"; body._template = "table";
    url = "https://formsubmit.co/ajax/" + encodeURIComponent(cfg.formsubmitEmail);
  }
  if (ctl) timer = setTimeout(function () { ctl.abort(); }, cfg.timeoutMs || 12000);
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(body),
    signal: ctl ? ctl.signal : undefined
  }).then(function (r) {
    return r.json().then(function (j) {
      return { ok: j.success === true || j.success === "true", message: j.message || "" };
    }, function () { return { ok: r.ok, message: "" }; });
  }).catch(function () {
    return { ok: false, message: "Network error." };
  }).then(function (res) { if (timer) clearTimeout(timer); return res; });
};
