/* Comparability core. Shared by Comparability_Quiz.html and Comparability_Compare.html.

   QUESTION BANK: edit it here, once. "s" sections use the Need / Want / Either / Rather not / Dealbreaker
   scale; "t" sections show two sides, A and B. Keep 6 per section. {p} becomes partner / friend / roommate /
   family member. "o" = index where optional private items start.

   PORTABLE CODES (IIS2): every answer carries a short fingerprint of its question's wording, the number of
   answer options, and which side was A. Two people on different versions of the quiz can then be compared on
   the questions they share, even if the order, the other questions or the number of answer options differ.
   Changing the wording of a question gives it a new fingerprint, so it counts as a new question.
   Older IIS1 codes (60 answers by position) still work and are matched against this bank. */
(function () {
var S=[
{n:"Core values",t:"t",d:"Which side feels more like you?",q:[["Honesty, even when it hurts","Kindness, even if it softens the truth"],["Freedom and independence","Security and stability"],["Tradition and roots","Change and reinvention"],["Achievement and ambition","Contentment and ease"],["Community and belonging","Privacy and self-reliance"],["Fairness above all","Loyalty above all"]]},
{n:"Needs vs. wants",d:"How do you feel about having each of these in your life with a {p}?",t:"s",q:["Daily time completely alone","A predictable routine","My own private space at home","Frequent affection and touch","A say in big money decisions","Being told out loud that I am appreciated"]},
{n:"Compromise & sacrifice",t:"t",d:"What would you give, and how much?",q:[["I would relocate for someone I love","I would stay put and meet in the middle"],["I would give up a hobby to keep the peace","I would keep my hobbies and negotiate time"],["I would take less pay for more time together","I would protect the career that matters to me"],["I let small fights go","I hold my ground on principle"],["I would change a habit that bothers my {p}","I would rather my {p} accept me as I am"],["Split everything evenly","Give more when the other has less"]]},
{n:"Lifestyle",t:"s",d:"Everyday living.",q:["A tidy, organized home","Early mornings and early nights","Hosting guests at home","Pets in the home","Frequent travel","Strict budgeting and saving"]},
{n:"Activity & energy",t:"s",d:"How you move and recharge.",q:["Daily exercise or movement","Outdoor adventures like hiking or camping","Lazy days at home with no plans","Busy weekends packed with outings","Sports or active hobbies together","Planned rest days when energy is low"]},
{n:"Personality",t:"t",d:"How you show up.",q:[["Big social circles","A few close people"],["Talk out conflict right away","Cool off first, talk later"],["Plan everything ahead","Go with the flow"],["Say what I feel directly","Show it through actions"],["Deep, serious talks","Light and playful banter"],["Lead and decide","Follow and support"]]},
{n:"Quirks",t:"s",d:"Low stakes, high personality. How do you feel about these around you?",q:["Giving pets or objects their own voices","Late-night snacking","Loud singing around the house","Music or TV always on in the background","Keeping every sentimental little thing","Inside jokes and running bits"]},
{n:"Food",t:"s",d:"If a food limit is a medical need or allergy, choose Need.",q:["Eating together most days","Trying unusual or unfamiliar foods","Cooking at home over eating out","Dietary rules (religious, ethical or medical) followed in a shared kitchen","Spicy food","Set meal times"]},
{n:"Disability & access",t:"s",o:3,d:"The first three are about attitudes. The last three are about your own access needs: private by default, and always skippable.",q:["Adapting plans so everyone can take part","Slowing down or pausing for someone's pain or fatigue","Learning about my {p}'s condition or access tools","Quiet, low-sensory spaces (low noise, light or crowds)","Flexible plans, with cancelling never met by guilt","Extra time, reminders or a support person"]},
{n:"Desires & future",t:"t",d:"What you are building toward.",q:[["Kids in my future","No kids"],["A settled home base","A life on the move"],["A big business or creative project","A steady, simple life"],["Living near family","Living far from family"],["Spiritual practice woven into daily life","Spirituality kept personal and private"],["Growing old in one place","Growing old exploring"]]}];
var SC = ["Need", "Want", "Fine either way", "Rather not", "Dealbreaker"],
    TC = ["Strongly A", "Lean A", "Either", "Lean B", "Strongly B"],
    MODES = { P: "partner", F: "friend", R: "roommate", M: "family member" },
    KIND = { al: "Aligned", co: "Complementary", ne: "Negotiable", fr: "Friction", db: "Dealbreaker clash" },
    ORDER = ["al", "co", "ne", "fr", "db"];

function norm(t) { return String(t).toLowerCase().replace(/\{p\}/g, "").replace(/[^a-z0-9]+/g, " ").trim(); }
function h5(str) {
  var h = 0x811c9dc5, i;
  for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return ("00000000" + h.toString(16)).slice(-8).slice(0, 5);
}
/* o = 1 when side A of a pair is the later one alphabetically; used to line pairs up if a version swaps A and B. */
function key(f) {
  if (f.t === "s") return { id: h5("s:" + norm(f.q)), o: 0 };
  var a = norm(f.q[0]), b = norm(f.q[1]), o = a <= b ? 0 : 1;
  return { id: h5("t:" + (o ? b + "|" + a : a + "|" + b)), o: o };
}

var flat = [], keys = [], seen = {};
S.forEach(function (s, si) { s.q.forEach(function (q, qi) {
  var f = { si: si, qi: qi, t: s.t, q: q, opt: s.o !== undefined && qi >= s.o }, k = key(f);
  if (seen[k.id] && window.console) console.warn("Comparability: two questions share a fingerprint:", q);
  seen[k.id] = 1; flat.push(f); keys.push(k);
}); });

/* IIS2 item = 5 hex (question) + options count + orientation + answer = 8 characters. */
function encode(mode, ans, inc) {
  return "IIS2-" + mode + "-" + flat.map(function (f, i) {
    var a = ans[i], v = (a === undefined || a === null || a === "x" || (f.opt && !inc)) ? "x" : a;
    return keys[i].id + "5" + keys[i].o + v;
  }).join("");
}

/* Reads either code format out of any text. Returns { ver, mode, items:{id:{v,n,o}}, count } or null. */
function parse(s) {
  s = s || "";
  var m = /IIS1-([PFRM])-([0-4x]{60})(?![0-9a-z])/i.exec(s), items = {}, i;
  if (m) {
    m[2].toLowerCase().split("").forEach(function (c, i) { items[keys[i].id] = { v: c === "x" ? "x" : +c, n: 5, o: keys[i].o }; });
    return { ver: "IIS1", mode: m[1].toUpperCase(), items: items, count: 60 };
  }
  m = /IIS2-([PFRM])-((?:[0-9a-f]{5}[2-9][01][0-8x]){1,200})(?![0-9a-z])/i.exec(s);
  if (!m) return null;
  var p = m[2].toLowerCase(), n = 0;
  for (i = 0; i < p.length; i += 8) {
    var c = p.substr(i, 8), nn = +c.charAt(5), v = c.charAt(7) === "x" ? "x" : +c.charAt(7);
    if (v !== "x" && v >= nn) return null;
    items[c.substr(0, 5)] = { v: v, n: nn, o: +c.charAt(6) }; n++;
  }
  return { ver: "IIS2", mode: m[1].toUpperCase(), items: items, count: n };
}

/* Answer -> common scale: 0..4 counted from the alphabetically-first side, with fewer options spread across it. */
function canon(it) {
  var raw = it.o ? it.n - 1 - it.v : it.v;
  return { c: it.n === 5 ? raw : Math.round(raw * 4 / (it.n - 1)), approx: it.n !== 5 };
}
/* Common scale -> this bank's own orientation (what the quiz shows). */
function toOur(c, i) { return keys[i].o ? 4 - c : c; }

function classify(f, a, b) {
  var x = 2 - a, y = 2 - b;
  if (x === y || x * y > 0) return "al";
  if (!x || !y) return "co";
  if (Math.abs(x - y) === 2) return "ne";
  if (f.t === "s" && (x === -2 || y === -2)) return "db";
  return "fr";
}
function label(f, v) { return f.t === "t" ? TC[v] : SC[v]; }

window.IISCMP = { S: S, SC: SC, TC: TC, MODES: MODES, KIND: KIND, ORDER: ORDER, flat: flat, keys: keys,
  encode: encode, parse: parse, canon: canon, toOur: toOur, classify: classify, label: label };
})();
