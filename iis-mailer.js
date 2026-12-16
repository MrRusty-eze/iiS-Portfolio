/* Internal Ink Softworks: sends website forms to the studio inbox (Web3Forms).
   ONE-TIME SETUP: get a free access key at https://web3forms.com (enter your email, the key is sent to you),
   then paste it between the quotes below. The key is safe to leave in a public file: it can only send
   mail to the address it was created for. */
window.IIS_MAIL = {
  accessKey: "PASTE-YOUR-WEB3FORMS-ACCESS-KEY-HERE",
  endpoint: "https://api.web3forms.com/submit"
};

/* iisSend({ subject, name, email, ...anything else }) -> Promise<{ ok, setup, message }>
   The visitor's email is set as Reply-To, so pressing Reply in your inbox writes back to them. */
window.iisSend = function (fields) {
  var cfg = window.IIS_MAIL;
  if (!cfg.accessKey || /^PASTE/i.test(cfg.accessKey)) {
    return Promise.resolve({ ok: false, setup: true, message: "Email sending is not set up yet." });
  }
  var body = { access_key: cfg.accessKey, from_name: "Internal Ink Softworks website" };
  Object.keys(fields).forEach(function (k) { body[k] = fields[k]; });
  if (fields.email && !body.replyto) body.replyto = fields.email;
  return fetch(cfg.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify(body)
  }).then(function (r) {
    return r.json().then(function (j) { return { ok: !!j.success, message: j.message || "" }; });
  }).catch(function () {
    return { ok: false, message: "Network error." };
  });
};
