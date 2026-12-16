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
var WILL=["Must be willing","Happy to","Depends","Reluctant","I won't"],
    BND=["Need","Want","Open to it","Rather not","Hard no"];
var S=[
{n:"Core values",t:"t",d:"Which side feels more like you?",q:[["Honesty, even when it hurts","Kindness, even if it softens the truth"],["Freedom and independence","Security and stability"],["Tradition and roots","Change and reinvention"],["Achievement and ambition","Contentment and ease"],["Community and belonging","Privacy and self-reliance"],["Fairness above all","Loyalty above all"]]},
{n:"Needs vs. wants",d:"How do you feel about having each of these in your life with a {p}?",t:"s",q:["Daily time completely alone","A predictable routine","My own private space at home","Frequent affection and touch","A say in big money decisions","Being told out loud that I am appreciated"]},
{n:"Compromise & sacrifice",t:"t",d:"What would you give, and how much?",q:[["I would relocate for someone I love","I would stay put and meet in the middle"],["I would give up a hobby to keep the peace","I would keep my hobbies and negotiate time"],["I would take less pay for more time together","I would protect the career that matters to me"],["I let small fights go","I hold my ground on principle"],["I would change a habit that bothers my {p}","I would rather my {p} accept me as I am"],["Split everything evenly","Give more when the other has less"]]},
{n:"Lifestyle",t:"s",d:"Everyday living.",q:["A tidy, organized home","Early mornings and early nights","Hosting guests at home","Pets in the home","Frequent travel","Strict budgeting and saving"]},
{n:"Activity & energy",t:"s",d:"How you move and recharge.",q:["Daily exercise or movement","Outdoor adventures like hiking or camping","Lazy days at home with no plans","Busy weekends packed with outings","Sports or active hobbies together","Planned rest days when energy is low"]},
{n:"Personality",t:"t",d:"How you show up.",q:[["Big social circles","A few close people"],["Talk out conflict right away","Cool off first, talk later"],["Plan everything ahead","Go with the flow"],["Say what I feel directly","Show it through actions"],["Deep, serious talks","Light and playful banter"],["Lead and decide","Follow and support"]]},
{n:"Quirks",t:"s",d:"Low stakes, high personality. How do you feel about these around you?",q:["Giving pets or objects their own voices","Late-night snacking","Loud singing around the house","Music or TV always on in the background","Keeping every sentimental little thing","Inside jokes and running bits"]},
{n:"Food",t:"s",d:"If a food limit is a medical need or allergy, choose Need.",q:["Eating together most days","Trying unusual or unfamiliar foods","Cooking at home over eating out","Dietary rules (religious, ethical or medical) followed in a shared kitchen","Spicy food","Set meal times"]},
{n:"Disability & access",t:"s",o:3,g:"acc",d:"The first three are about attitudes. The last three are about your own access needs: private by default, and always skippable.",q:["Adapting plans so everyone can take part","Slowing down or pausing for someone's pain or fatigue","Learning about my {p}'s condition or access tools","Quiet, low-sensory spaces (low noise, light or crowds)","Flexible plans, with cancelling never met by guilt","Extra time, reminders or a support person"]},
{n:"Desires & future",t:"t",d:"What you are building toward.",q:[["Kids in my future","No kids"],["A settled home base","A life on the move"],["A big business or creative project","A steady, simple life"],["Living near family","Living far from family"],["Spiritual practice woven into daily life","Spirituality kept personal and private"],["Growing old in one place","Growing old exploring"]]},
{n:"Non-negotiables",t:"s",d:"What must be met, and what you cannot bend on. Choose Need for what has to be there, and Dealbreaker for what ends it.",q:["Being told the truth, even when it is uncomfortable","No yelling, name-calling or silent treatment in arguments","A real apology when I have been wronged","Being asked before my things are used or moved","Time and space for my own friends and interests","A {p} who keeps their word and follows through"]},
{n:"Willingness to compromise",t:"s",sc:WILL,d:"How willing are you to do each of these for a {p}? Must be willing means you need both of you to be. I won't means it is off the table for you.",q:["Changing my daily schedule to fit my {p}'s","Sharing space or things I would rather keep to myself","Letting my {p} have the final say on something that matters to me","Apologizing first when I am only partly wrong","Going to a counselor, mediator or house meeting when we are stuck","Spending time with people or family I would not choose"]},
{n:"Money beliefs",t:"t",d:"How you think about money.",q:[["Save first, spend what is left","Enjoy now, save what is left"],["Money is for security","Money is for experiences"],["Shared accounts, everything open","Separate accounts, private spending"],["Buy the best and make it last","Buy cheap and replace it"],["Avoid debt at nearly any cost","Debt is a normal tool when used well"],["Give generously to family and causes","Keep our money for ourselves first"]]},
{n:"Money habits",t:"s",d:"How you handle money day to day. How do you feel about each of these with a {p}?",q:["A written monthly budget","Regular check-ins on spending","Agreeing before any purchase over a set amount","Splitting bills by income instead of 50/50","Impulse buys and treats without asking","Knowing each other's debts, savings and credit"]},
{n:"Home rhythm",t:"s",m:"PR",d:"Living with someone is a lot. How do you feel about each of these at home?",q:["Chores on a clear schedule","Dishes and messes dealt with the same day","Quiet hours at night","Overnight guests","Shared groceries and household supplies","A heads-up before anyone comes over"]},
{n:"Shared space",t:"t",m:"PR",d:"Small habits that add up under one roof.",q:[["Tidy as I go","Tidy in one big reset"],["Door open, drop in anytime","Knock first, a closed door means privacy"],["Together at home most of the time","Often in separate rooms"],["Keep a shared calendar","Figure it out day by day"],["Fix a problem the day it appears","Let small annoyances pass"],["Everything has a place","Lived-in and a little messy"]]},
{n:"Pace & intent",t:"t",m:"P",d:"Where this is headed, and how fast.",q:[["Feel it out and see where it goes","Plan toward shared goals"],["Keep it casual and fun","Find out soon if this can be long-term"],["Live in the moment","Talk about the future early"],["Take it slow","Move as fast as it feels right"],["I can wait for answers","I do not want to spend time where this is going nowhere"],["Exclusive from the start","Open to exploring while we find out"]]},
{n:"Timeline & commitment",t:"s",m:"P",d:"What you need from the relationship, and when. How do you feel about each of these?",q:["Knowing within a few months if this could be long-term","Defining the relationship early","Exclusivity","Meeting each other's friends and family early","Talking about marriage or a lifelong commitment","A shared long-term plan for home, kids and career"]},
{n:"Intimacy: needs & desires",t:"s",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"Adults 18 and over only. Every question can be skipped, and these answers stay off your shared code unless you choose to include them.",q:["Physical intimacy at least weekly","Spontaneous intimacy","Planned intimacy and dedicated date nights","Talking openly about turn-ons and fantasies","Spoken check-ins and clear consent every time","Cuddling or talking afterward"]},
{n:"Intimacy: boundaries",t:"s",sc:BND,side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"Your limits and curiosities. Hard no means a line you will not cross. Every question can be skipped.",q:["Trying something I have never done","Kink, restraint or power play of any kind","Adult content, toys or props","Sexual messages or photos by text","Public or risky settings","Involving a third person"]},
{n:"Communication style",t:"t",side:"Communication & love language",m:"P",d:"How you talk, especially when it is hard.",q:[["Say it out loud right away","Write it down or text it first"],["Talk it through to the end","Take breaks and come back"],["Direct and blunt","Gentle and padded"],["Daily check-ins","Check in when something comes up"],["Phone calls","Texts"],["Debate to find the truth","Avoid debate to keep the peace"]]},
{n:"Love languages",t:"s",side:"Communication & love language",m:"P",d:"How you like to receive love. How do you feel about each of these?",q:["Words of affirmation","Quality time and undivided attention","Physical touch and affection","Acts of service and help with tasks","Thoughtful gifts and surprises","Remembering small details and dates"]},
{n:"Holidays & traditions",t:"t",side:"Holidays & beliefs",m:"P",d:"How you celebrate.",q:[["Big holiday gatherings","Quiet holidays, just us"],["Keep every family tradition","Make our own traditions"],["Split holidays between both families","Alternate families each year"],["Gifts matter","Time together matters more"],["Decorate everything","Keep it minimal"],["Travel for the holidays","Stay home for the holidays"]]},
{n:"Holiday needs",t:"s",side:"Holidays & beliefs",m:"P",d:"What you need around holidays and milestones. How do you feel about each of these?",q:["Observing specific religious or cultural holidays","Celebrating birthdays and anniversaries in a big way","Being with my family on the major holidays","Hosting holiday meals ourselves","Taking time off work for holidays","Skipping holidays I do not care about"]},
{n:"Family & schooling: beliefs",t:"t",side:"Family & schooling",m:"P",d:"How you picture family life and learning.",q:[["Public school","Private or religious school"],["Traditional school","Homeschool or alternative learning"],["Structured, firm parenting","Gentle, child-led parenting"],["Both of us working, shared care","One of us home more"],["Extended family helps raise the kids","Childcare stays within our home"],["Higher education matters a lot","Skills and experience matter more"]]},
{n:"Family & schooling: needs",t:"s",side:"Family & schooling",m:"P",d:"What you need from family life and education. How do you feel about each of these?",q:["Weekly time with extended family","Family having a say in our decisions","Supporting a relative financially or with care","Raising children in a particular tradition or language","Continuing my own education or training","A {p} who goes back to school or retrains"]},
{n:"Beliefs & worldview",t:"t",side:"Religion & spirituality",m:"P",d:"How faith and meaning show up in your life.",q:[["Faith guides my big decisions","Reason and evidence guide them"],["Practice together","Practice separately"],["Strict observance","Flexible observance"],["A faith community is central","Faith is personal"],["Open to a {p} of a different faith","Need the same faith"],["Talk about beliefs often","Rarely discuss beliefs"]]},
{n:"Spiritual needs",t:"s",side:"Religion & spirituality",m:"P",d:"What you need spiritually. How do you feel about each of these?",q:["Shared religious or spiritual practice","Attending services or gatherings together","Prayer, meditation or ritual at home","A {p} who shares my faith","Respect for different beliefs under one roof","Raising children in my faith, or none at all"]},
{n:"Budgeting & future plans",t:"s",side:"Budget & future plans",m:"P",d:"How you plan together. How do you feel about each of these?",q:["A regular monthly money meeting","A shared savings goal like a home or a trip","Planning big purchases together","Retirement and long-term planning together","Talking about debt openly","A written plan for big life goals"]},
{n:"Arguments & team meetings",t:"t",side:"Budget & future plans",m:"P",d:"How you work through disagreements.",q:[["Schedule a calm team meeting to settle it","Settle it in the moment"],["A written agenda and decisions","A casual conversation"],["Argue it out until it is resolved","Pause and revisit tomorrow"],["Both decide big things together","Each owns certain areas"],["One of us manages the money","Both manage everything"],["Bring in a neutral third person when stuck","Keep it between us"]]}
];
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
  var f = { si: si, qi: qi, t: s.t, q: q, opt: s.o !== undefined && qi >= s.o, g: s.g, side: !!s.side }, k = key(f);
  if (seen[k.id] && window.console) console.warn("Comparability: two questions share a fingerprint:", q);
  seen[k.id] = 1; flat.push(f); keys.push(k);
}); });

/* IIS2 item = 5 hex (question) + options count + orientation + answer = 8 characters. */
/* inc: true = share every private answer; or an object like { acc: true, int: false } by private group. */
function shared(f, inc) { return !f.opt || inc === true || !!(inc && f.g && inc[f.g]); }
function on(s, mode) { return !s.m || s.m.indexOf(mode) >= 0; }
function scale(f) { return f.t === "t" ? TC : (S[f.si].sc || SC); }
function encode(mode, ans, inc) {
  return "IIS2-" + mode + "-" + flat.map(function (f, i) {
    var a = ans[i], v = (a === undefined || a === null || a === "x" || !shared(f, inc)) ? "x" : a;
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
  m = /IIS2-([PFRM])-((?:[0-9a-f]{5}[2-9][01][0-8x]){1,400})(?![0-9a-z])/i.exec(s);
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
function label(f, v) { return scale(f)[v]; }

window.IISCMP = { S: S, SC: SC, TC: TC, MODES: MODES, KIND: KIND, ORDER: ORDER, flat: flat, keys: keys,
  encode: encode, parse: parse, on: on, scale: scale, shared: shared, canon: canon, toOur: toOur, classify: classify, label: label };
})();
