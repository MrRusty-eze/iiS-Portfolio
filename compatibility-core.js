/* Compatibility core. Shared by Compatibility_Quiz.html and Compatibility_Compare.html.

   QUESTION BANK: edit it here, once. "s" sections use the Need / Want / Either / Rather not / Dealbreaker
   scale; "t" sections show two sides, A and B. About 6 per section. {p} becomes partner / friend / roommate /
   family member. "o" = index where optional private items start (skippable, and left out of the shared code unless the person includes them; "g" names the group). "k" = index where skippable items start that ARE shared when answered.

   PORTABLE CODES: the result code now written is IIS3 (short; see the block marked IIS3 below, and MASTER, the list of question ids that must only ever grow). IIS2 and IIS1 codes are still read. In IIS2 every answer carries a short fingerprint of its question's wording, the number of
   answer options, and which side was A. Two people on different versions of the quiz can then be compared on
   the questions they share, even if the order, the other questions or the number of answer options differ.
   Changing the wording of a question gives it a new fingerprint, so it counts as a new question.
   Older IIS1 codes (60 answers by position) still work: they are read against LEGACY, the fixed list of those 60 questions, so growing a section never shifts them. */
(function () {
/* kq (optional) = the original wording of each question in a section. It keeps the saved-answer fingerprint steady when the wording is improved, so old answers and codes still match. */
/* Answer scales. A section picks one with sk:"will" | "bnd" | "int" | "imp" | "line" | "give" | "acc"; no sk means the default Need to Dealbreaker scale.
   A section can switch scale part way with sk2 (the scale) and sk2at (the first question index that uses it).
   "l" = the five labels, strongest yes first. "d" = what each label means, shown on the data sheets. */
var SCALES = {
  def:  { l: ["Need", "Want", "Fine either way", "Rather not", "Dealbreaker"],
          d: ["A must-have. It has to be part of this for it to work for me.", "I would like this and be glad to have it, but I could live without it.", "No strong feeling. I am fine with it or without it.", "I would rather avoid this, though I could talk about it.", "I cannot accept this. A firm line for me."] },
  will: { l: ["Must be willing", "Happy to", "Depends", "Reluctant", "I won't"],
          d: ["I need both of us to be willing to do this.", "I am glad to do this.", "It depends on the situation.", "I am reluctant and would need a good reason.", "I will not do this. It is off the table for me."] },
  bnd:  { l: ["Need", "Want", "Open to it", "Rather not", "Hard no"],
          d: ["I need this to be part of how we are together.", "I would like this and am open to it.", "I am open to it if my {p} wants to.", "I would rather not, though I could talk about it.", "A hard limit. I will not do or accept this."] },
  line: { l: ["Fine with me", "Fine if I know", "Depends", "Crosses a line", "Cheating, no matter what"],
          d: ["I see nothing wrong with this.", "I am fine with it as long as my {p} knows about it.", "It depends on the situation and how it is handled.", "I would feel this crosses a line, even if we could talk about it.", "I would count this as cheating or a betrayal, no matter what."] },
  imp:  { l: ["Need", "Want", "Fine either way", "Rather not", "Not for me"],
          d: ["A must-have. I need this in my life with a {p}.", "I would like this and be glad to have it, but I could live without it.", "No strong feeling. I am fine with it or without it.", "I would rather avoid this, though I could talk about it.", "I do not want this in my life. It only becomes a firm line if I also mark it a dealbreaker."] },
  give: { l: ["Eager to", "Happy to", "Depends", "Reluctant", "Can't or won't"],
          d: ["I would gladly take this on for my partner and would be glad to be the one who does it.", "I am glad to do this for my partner.", "It depends on the situation and what my partner needs.", "I am reluctant and would need a good reason, or some support, to do this.", "I cannot or will not do this for my partner. It only becomes a firm line if I also mark it a dealbreaker."] },
  acc:  { l: ["Essential", "Would help", "Nice to have", "Not needed", "Don't want this"],
          d: ["I need this from my partner. It has to be there for life with them to work.", "This would help me a lot, though I could manage without it.", "A bonus, but not something I rely on.", "I do not need this from my partner.", "I do not want this from my partner, even if offered. It only becomes a firm line if I also mark it a dealbreaker."] },
  int:  { l: ["Love it", "Curious", "Open if you want", "Rather not", "Hard no"],
          d: ["I love this and want it in our life together.", "I am curious and would like to explore it.", "I am open to it if my {p} wants to.", "I would rather not.", "A hard limit. I will not do or accept this."] }
};
/* Disability & access (section 9). Every topic is asked both ways.
   ACC[i] = [what I would do for my partner, what I would want from my partner].
   "Partner" is written out on purpose, so the wording is the same in every mode.
   All "Me for Partner" questions come first and all "Partner for Me" questions (your own access needs, private by default)
   come last, because private items must sit together at the end of a section. Only the first 3 are required (k:3); the rest can be skipped.
   ACC_KQ keeps the original wording of the 6 original questions, so answers and codes made before this change still match.
   Edit a topic's text here and both directions update. Changing the words gives the question a new fingerprint. */
var ACC = [
  ["adapting plans so everyone can take part", "adapting plans so everyone can take part"],
  ["slowing down or pausing for pain or fatigue", "slowing down or pausing for pain or fatigue"],
  ["learning about their condition or access tools", "learning about my condition or access tools"],
  ["quiet, low-sensory spaces (low noise, light or crowds)", "quiet, low-sensory spaces (low noise, light or crowds)"],
  ["flexible plans, with canceling never met by guilt", "flexible plans, with canceling never met by guilt"],
  ["extra time, reminders or being a support person", "extra time, reminders or a support person"],
  ["helping with their wheelchair, walker, cane or other mobility device, such as pushing, loading it into the car or keeping it charged", "helping with my wheelchair, walker, cane or other mobility device, such as pushing, loading it into the car or keeping it charged"],
  ["planning outings and trips around step-free access, elevators, accessible parking and accessible restrooms", "planning outings and trips around step-free access, elevators, accessible parking and accessible restrooms"],
  ["making changes to our home for access, such as ramps, grab bars, wider doorways, a step-free shower or clear walkways", "making changes to our home for access, such as ramps, grab bars, wider doorways, a step-free shower or clear walkways"],
  ["keeping adaptive hand tools around the home, such as easy-grip utensils, jar openers, reachers and ergonomic handles", "keeping adaptive hand tools around the home, such as easy-grip utensils, jar openers, reachers and ergonomic handles"],
  ["taking over tasks that need grip, strength or fine hand control, such as jars, lids, lifting, carrying or repairs", "taking over tasks that need grip, strength or fine hand control, such as jars, lids, lifting, carrying or repairs"],
  ["dividing household tasks by ability and energy on the day, not strictly evenly", "dividing household tasks by ability and energy on the day, not strictly evenly"],
  ["using communication supports such as captions, sign language, text instead of calls, large print or screen readers", "using communication supports such as captions, sign language, text instead of calls, large print or screen readers"],
  ["having a service or assistance animal in our home and on outings", "having a service or assistance animal in our home and on outings"],
  ["believing and planning around symptoms that are invisible or change from day to day", "believing and planning around symptoms that are invisible or change from day to day"],
  ["helping with personal care, medication, treatments or medical equipment, such as bathing, dressing, reminders or supplies", "helping with personal care, medication, treatments or medical equipment, such as bathing, dressing, reminders or supplies"],
  ["paid carers, aides or support workers coming into our home", "paid carers, aides or support workers coming into our home"],
  ["sharing the cost of equipment, therapies and home changes", "sharing the cost of equipment, therapies and home changes"],
  ["asking first before helping, instead of assuming or taking over", "asking first before helping, instead of assuming or taking over"]
];
var ACC_Q = ACC.map(function (t) { return "Me for Partner: " + t[0]; }).concat(ACC.map(function (t) { return "Partner for Me: " + t[1]; }));
var ACC_KQ = ACC_Q.map(function () { return null; });
["For my {p}: adapting plans so everyone can take part", "For my {p}: slowing down or pausing for pain or fatigue", "For my {p}: learning about their condition or access tools"].forEach(function (t, i) { ACC_KQ[i] = t; });
["For me: quiet, low-sensory spaces (low noise, light or crowds)", "For me: flexible plans, with canceling never met by guilt", "For me: extra time, reminders or a support person"].forEach(function (t, i) { ACC_KQ[ACC.length + 3 + i] = t; });
var S=[
{n:"Core values",t:"t",d:"In each pair, which sounds more like you? Go with the side that matches your own values. Choose the middle option if both fit you equally.",q:[["Honesty, even when it hurts","Kindness, even if it softens the truth"],["Freedom and independence","Security and stability"],["Tradition and roots","Change and reinvention"],["Achievement and ambition","Contentment and ease"],["Community and belonging","Privacy and self-reliance"],["Fairness above all","Loyalty above all"]]},
{n:"Needs vs. wants",sk:"imp",d:"How much do you need each of these in your life with a {p}? Need means it has to be there. Want means you would like it. Not for me means you would rather not have it at all.",t:"s",q:["Daily time completely alone","A predictable routine","My own private space at home","Frequent affection and touch","A say in big money decisions","Being told out loud that I am appreciated"]},
{n:"Compromise & sacrifice",t:"t",d:"When you and a {p} want different things, which side sounds more like you? Choose the middle option if you could go both ways.",q:[["I would relocate for someone I love","I would stay put and meet in the middle"],["I would give up a hobby to keep the peace","I would keep my hobbies and negotiate time"],["I would take less pay for more time together","I would protect the career that matters to me"],["I let small fights go","I hold my ground on principle"],["I change a habit if my {p} asks","I keep my habits and we work around them"],["Split things evenly, whatever each of us earns","Split things by what each of us can afford","Which would you prefer?"]]},
{n:"Everyday lifestyle",sk:"imp",t:"s",d:"How do you feel about each of these in daily life with a {p}?",q:["A tidy, organized home","Early nights","Hosting guests at home","Pets in the home","Frequent travel","A strict household budget"]},
{n:"Lifestyle flexibility",t:"s",sk:"will",d:"Life shifts: schedules, homes, money and plans. How willing are you to bend for a {p}?",q:["Changing or dropping plans at short notice when my {p} needs me","Shifting when I sleep or eat to fit around work shifts","Trying my {p}'s way of doing an everyday thing before insisting on mine","Reworking our routines when life changes","Moving home if work, money or family called for it","Cutting back on comforts for a while when money is tight"]},
{n:"Handling change",t:"t",d:"How easily do you adapt day to day? In each pair, which sounds more like you?",q:[["A change of plan is no big deal","A change of plan throws me off"],["I like my days to look different","I like my days to look much the same"],["Say yes to last-minute invites","Need notice before saying yes"],["House rules can bend","Once we agree, we stick to it"],["Try a new way of doing things","Stick with what I know works"],["Build a new routine when life changes","Protect my old routine as long as I can"]]},
{n:"Activity & energy",sk:"imp",t:"s",d:"How active do you want life with a {p} to be, and how do you like to rest?",q:["Daily exercise or movement","Outdoor adventures like hiking or camping","Lazy days at home with no plans","Busy weekends packed with outings","Sports or active hobbies together","Planned rest days when energy is low"]},
{n:"Hobbies & free time",t:"s",sk:"imp",d:"What do you need your free time with a {p} to hold?",q:["A {p} who shares at least one of my hobbies","Time each week for my own hobbies","Trying new hobbies together","Creative projects such as art, crafts, writing or music","Video, board, card or tabletop games","Doing separate quiet hobbies side by side","Room at home and in the budget for hobby gear or collections"]},
{n:"Entertainment & going out",t:"t",d:"How do you like to have fun? In each pair, which sounds more like you?",q:[["A night in with a show or movie","A night out"],["Concerts, festivals and big events","Small, quiet places"],["Watch shows together, no skipping ahead","Each watch what we like, when we like"],["Spend freely on fun","Look for free or cheap fun"],["Competitive games","Cooperative or relaxed games"],["Talk and react during a movie","Stay quiet until the credits"]]},
{n:"Personality & social style",t:"t",d:"In each pair, which sounds more like how you act around people? Choose the middle option if it depends.",q:[["Big social circles","A few close people"],["Talk out conflict right away","Cool off first, talk later"],["Plan everything ahead","Go with the flow"],["Say what I feel directly","Show it through actions"],["Deep, serious talks","Light and playful banter"],["Lead and decide","Follow and support"]]},
{n:"Quirks & habits",sk:"imp",t:"s",d:"Small, low-stakes personality quirks. How do you feel about having these around you?",q:["Giving pets or objects their own voices","Late-night snacking","Loud singing around the house","Music or TV always on in the background","Keeping every sentimental little thing","Inside jokes and running bits"]},
{n:"Food & eating",t:"s",d:"How do you feel about each of these when it comes to food? If a limit is a medical need or an allergy, choose Need.",q:["Eating together most days","Trying unusual or unfamiliar foods","Cooking at home over eating out","Dietary rules followed in a shared kitchen","Spicy food","Set meal times"]},
{n:"Disability & access",t:"s",sk:"give",sk2:"acc",sk2at:ACC.length,k:3,o:ACC.length,g:"acc",d:"Every topic is asked both ways. For \"Me for Partner\" questions, choose how willing you are. For \"Partner for Me\" questions, choose how much you need it. Questions marked \"Me for Partner\" ask what you would do for your partner. Questions marked \"Partner for Me\" ask what you would want from your partner. You can skip any question. Your \"Partner for Me\" answers are private by default.",q:ACC_Q,kq:ACC_KQ},
{n:"Future & life goals",t:"t",lg:"pref",d:"What kind of life do you want to build over the long run? In each pair, which would you prefer?",q:[["Kids in my future","No kids"],["A settled home base","A life on the move"],["A big business or creative project","A steady, simple life"],["Living near family","Living far from family"],["Spiritual practice woven into daily life","Spirituality kept personal and private"],["Growing old in one place","Growing old exploring"]]},
{n:"Non-negotiables",t:"s",d:"What must be true for this to work? Choose Need for what has to be there. Dealbreaker means you could not accept it, so keep it for lines you would not cross.",q:["Being told the truth, even when it is uncomfortable","No yelling or name-calling in arguments","No silent treatment in arguments","A real apology when I have been wronged","Being asked before my things are used or moved","Time and space for my own friends and interests","A {p} who keeps their word and follows through"]},
{n:"Willingness to compromise",t:"s",sk:"will",d:"How willing are you to do each of these for a {p}? Must be willing means you need both of you to be. I won't means it is off the table for you.",q:["Changing my daily schedule to fit my {p}'s","Sharing space or things I would rather keep to myself","Letting my {p} have the final say on something that matters to me","Apologizing first when I am only partly wrong","Going to a counselor, mediator or house meeting when we are stuck","Spending time with people or family I would not choose"]},
{n:"Money beliefs",t:"t",d:"In each pair, which sounds more like how you think about money?",q:[["Save first, spend what is left","Enjoy now, save what is left"],["Money is for security","Money is for experiences"],["Shared accounts, everything open","Separate accounts, private spending"],["Buy the best and make it last","Buy cheap and replace it"],["Avoid debt at nearly any cost","Debt is a normal tool when used well"],["Give generously to family and causes","Keep our money for ourselves first"]]},
{n:"Money habits",k:5,t:"s",d:"How do you want to handle money day to day with a {p}? How do you feel about each of these?",q:["A written monthly budget","Regular check-ins on spending","Agreeing before any purchase over a set amount","Splitting bills by income instead of 50/50","Impulse buys and treats without asking","Knowing each other's debts, savings and credit"]},
{n:"Living together: daily routines",t:"s",m:"PR",d:"Living with someone is a lot. How do you feel about each of these at home?",q:["Chores on a clear schedule","Dishes and messes dealt with the same day","Quiet hours at night","Overnight guests","Shared groceries and household supplies","A heads-up before anyone comes over"]},
{n:"Living together: shared space",t:"t",m:"PR",d:"In each pair, which sounds more like how you live in a shared space? Small habits add up under one roof.",q:[["Tidy as I go","Tidy in one big reset"],["Door open, drop in anytime","Knock first, a closed door means privacy"],["Together at home most of the time","Often in separate rooms"],["Keep a shared calendar","Figure it out day by day"],["Fix a problem the day it appears","Let small annoyances pass"],["Everything has a place","Lived-in and a little messy"]]},
{n:"Pace & intent",k:5,t:"t",lg:"pref",m:"P",d:"With a life partner, where is this headed, and how soon do I need to know how we each feel?",q:[["Feel it out and see where it goes","Plan toward shared goals","When a relationship is new, how do you want to approach where it is going?"],["Keep it casual and fun","Find out soon if this can be long-term","In the early months, what are you looking for?"],["Live in the moment","Talk about the future early","How do you want to handle conversations about the future?"],["I can wait for answers","I do not want to spend time where this is going nowhere","If you are unsure this is going anywhere, how long are you willing to wait to find out?"],["Exclusive from the start","Open to exploring while we find out","While you are getting to know each other, what do you expect about exclusivity?"],["Relatively early, as one of the first steps in building intimacy","After we've had time to get to know each other and establish familiarity","When beginning a relationship, when would you generally feel comfortable introducing sex?"],["No milestone needed first","After we've gotten married","What relationship milestone would you prefer to reach before having sex?"]]},
{n:"Timeline & commitment",t:"s",m:"P",d:"How soon do you need to know, and what do you need from the relationship? How do you feel about each of these?",q:["Knowing within a few months if this could be long-term","Defining the relationship early","Being exclusive with each other for the long term","Meeting each other's friends and family early","Talking about marriage or a lifelong commitment","Being legally married","Living together before marriage","A shared long-term plan for home, kids and career"]},
{n:"Marriage: how you picture it",t:"t",lg:"pref",side:"Marriage",m:"P",d:"What does marriage look like to you? In each pair, which would you prefer?",q:[["Marriage is part of my future","A committed life without marriage is enough"],["A long engagement","A short engagement"],["A big wedding celebration","A small ceremony or courthouse signing"],["A religious or traditional ceremony","A ceremony written our own way"],["Marriage is for life and we work through almost anything","Marriage can end if it stops being good for us"],["Traditional roles for each spouse","Roles we work out for ourselves"]]},
{n:"Marriage: what you need",t:"s",side:"Marriage",m:"P",d:"What do you need before and during a marriage? How do you feel about each of these with a {p}?",q:["A planned, meaningful proposal","Wearing rings or another symbol of commitment","Premarital counseling or a serious talk-through first","Being financially stable before we marry","Our families supporting the marriage","Regular check-ins on how our marriage is going","Putting our marriage ahead of relatives' wishes"]},
{n:"Intimacy: needs & desires",t:"s",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What do you need and want from intimacy? Adults 18 and over only. Every question can be skipped, and these answers stay off your shared code unless you choose to include them.",q:["Spontaneous intimacy","Planned intimacy and dedicated date nights","Talking openly about turn-ons and fantasies","Cuddling or talking afterward"]},
{n:"Intimacy: limits & curiosities",t:"s",sk:"bnd",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What are you open to, and what is off the table? Hard no means a line you will not cross. Every question can be skipped.",q:["Trying something I have never done","Kink, restraint or power play of any kind","Adult content, toys or props","Sexual messages or photos by text","Public or risky settings","Involving a third person"]},
{n:"Intimacy: how often",t:"s",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"How often do you want intimacy, and how do you want to talk about it? How do you feel about each of these?",q:["Intimacy several times a week", "Intimacy even when stressed or tired, as a way to reconnect", "A {p} who initiates often", "Being able to say not tonight without it turning into an argument", "Talking about frequency before it becomes a problem", "Intimacy staying a priority through busy seasons, kids and aging"]},
{n:"Intimacy: style & mood",t:"t",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What sets the mood for you? In each pair, which sounds more like you?",q:[["I like to initiate", "I like to be pursued"], ["Spontaneous", "Planned"], ["Slow and sensual", "Fast and passionate"], ["Lights on", "Lights off"], ["Playful and laughing", "Serious and intense"], ["Mornings", "Nights"]]},
{n:"Intimacy: consent & communication",t:"s",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"How do you want to talk about intimacy with a {p}? How do you feel about each of these?",q:["Asking before trying something new", "Checking in with each other during", "A safeword or stop signal", "Talking about desires outside the bedroom first", "Saying so honestly when something did not work", "Feeling free to change my mind partway through without guilt"]},
{n:"Intimacy: health & safety",t:"s",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"How do you want to look after each other's bodies and health? How do you feel about each of these?",q:["Both of us testing for STIs before becoming intimate", "Regular testing for as long as we are together", "Talking about birth control and pregnancy prevention", "Honesty about past partners and exposures", "Using condoms or other barriers", "Talking through what we would do if there were a pregnancy"]},
{n:"Affection & closeness",t:"s",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"How much closeness do you want that has nothing to do with sex? How do you feel about each of these?",q:["Cuddling and non-sexual touch every day", "Kissing hello and goodbye", "Sharing a bed every night", "Sleeping apart sometimes", "Holding hands or showing affection in public", "Massage and touch with no expectation of more"]},
{n:"Exploring & variety",t:"s",sk:"int",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What would you like to try together? Love it means you want it. Hard no means a limit. Skip anything you like.",q:["Trying new places or positions", "Role-play or costumes", "Lingerie or dressing up", "Themed or planned date nights", "Watching adult films or reading erotica together", "Using toys together"]},
{n:"Power & sensation",t:"s",sk:"int",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"How do you feel about control, touch and sensation? Love it means you want it. Hard no means a limit. Skip anything you like.",q:["Taking the lead and being in charge", "Giving up control and being led", "Blindfolds or restraints", "Temperature, texture and feather-light touch", "Spanking or light impact play", "Agreed roles such as dominant and submissive"]},
{n:"Fantasies & talk",t:"s",sk:"int",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What do you imagine, and what would you share with a {p}? Love it means you want it. Hard no means a limit. Skip anything you like.",q:["Dirty talk", "Sharing fantasies out loud", "Acting out a fantasy together", "Being watched, or watching my {p}", "Writing or reading erotica to each other", "Keeping some fantasies private even from my {p}"]},
{n:"Digital & public",t:"s",sk:"bnd",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What are you comfortable sharing digitally or in public? Hard no means a limit. Skip anything you like.",q:["Sexual texts or voice notes", "Sharing intimate photos", "Filming or recording anything", "Being intimate in risky or semi-public places", "Joking or talking about our intimate life with friends", "A {p} using adult content or subscriptions on their own"]},
{n:"Hard limits & relationship structure",t:"s",sk:"bnd",side:"Intimacy & boundaries",m:"P",o:0,g:"int",d:"What are your biggest lines? Hard no means a limit. Skip anything you like.",q:["An open or non-monogamous arrangement", "Sexual or romantic contact with someone else, with agreement", "Flirting with other people", "Staying close friends with exes", "Pain beyond light play", "A permanent no-go list we agree on and never pressure each other about"]},
{n:"Communication style",t:"t",side:"Communication & love language",m:"P",d:"How do you talk with a {p}, especially about hard things? In each pair, which sounds more like you?",q:[["Say it out loud right away","Write it down or text it first"],["Talk it through to the end","Take breaks and come back"],["Direct and blunt","Gentle and padded"],["Daily check-ins","Check in when something comes up"],["Phone calls","Texts"],["Debate to find the truth","Avoid debate to keep the peace"]]},
{n:"Love languages",t:"s",side:"Communication & love language",m:"P",d:"How do you like to receive love? How much do you want each of these from a {p}?",q:["Words of affirmation","Quality time and undivided attention","Physical touch and affection","Acts of service and help with tasks","Thoughtful gifts and surprises","Remembering small details and dates"]},
{n:"Holidays & traditions",t:"t",lg:"pref",side:"Holidays & beliefs",m:"P",d:"How do you want to celebrate with a {p}? In each pair, which would you prefer?",q:[["Big holiday gatherings","Quiet holidays, just us"],["Keep every family tradition","Make our own traditions"],["Split holidays between both families","Alternate families each year"],["Gifts matter","Time together matters more"],["Decorate everything","Keep it minimal"],["Travel for the holidays","Stay home for the holidays"]]},
{n:"Holidays & milestones: what you need",t:"s",side:"Holidays & beliefs",m:"P",d:"What do you need around holidays and milestones? How do you feel about each of these?",q:["Observing specific religious or cultural holidays","Celebrating birthdays and anniversaries in a big way","Being with my family on the major holidays","Hosting holiday meals ourselves","Taking time off work for holidays","Skipping holidays I do not care about"]},
{n:"Family & schooling: how you picture it",t:"t",lg:"pref",side:"Family & schooling",m:"P",d:"How do you picture family life and learning? In each pair, which would you prefer?",q:[["Public school","Private or religious school"],["Traditional school","Homeschool or alternative learning"],["Structured, firm parenting","Gentle, child-led parenting"],["Both of us working, shared care","One of us home more"],["Extended family helps raise the kids","Childcare stays within our home"],["Higher education matters a lot","Skills and experience matter more"]]},
{n:"Family & schooling: what you need",t:"s",side:"Family & schooling",m:"P",d:"What do you need from family life and education? How do you feel about each of these?",q:["Weekly time with extended family","Family having a say in our decisions","Supporting a relative financially or with care","Raising children in a particular tradition or language","Continuing my own education or training","A {p} who goes back to school or retrains"]},
{n:"Belief: where you stand",o:0,g:"rel",t:"t",side:"Religion & spirituality",m:"P",d:"Written for every worldview: religious, spiritual, agnostic, atheist, humanist or still exploring. In each pair, which sounds more like you? Each pair has two ends and a middle, so choose the middle option if you sit between them.",q:[["I believe in a god or higher power","I do not believe in a god or higher power"],["I am certain about what I believe","I am unsure, and comfortable not knowing"],["Faith or spirituality guides my big decisions","Reason, science and ethics guide my big decisions"],["Meaning comes from something beyond this world","Meaning comes from this life: people, work and nature"],["Morals come from a divine source","Morals come from people, empathy and shared agreement"],["I want to stay in the beliefs I was raised with","I am open to my beliefs changing"]]},
{n:"Belief: daily practice & community",o:0,g:"rel",t:"t",side:"Religion & spirituality",m:"P",d:"How does your belief, or lack of it, show up in daily life? In each pair, which sounds more like you?",q:[["Practice together","Practice separately, or not at all"],["Strict observance","Flexible observance"],["A faith or belief community is central to my life","My community is friends, family and shared interests"],["Regular services, rituals or meditation","Rarely or never"],["Prayer, ritual or quiet reflection at home","A secular home"],["Open to trying each other's practices and traditions","Keep our own practices separate"]]},
{n:"Belief: respect & differences",o:0,g:"rel",t:"s",side:"Religion & spirituality",m:"P",d:"What do you need around belief, whatever yours is? How do you feel about each of these?",q:["A {p} who shares my religion or worldview","A {p} who respects my beliefs, or lack of them, without trying to change them","Not being pressured to believe, convert or pray","Talking about belief openly without mocking or arguing","Religious or spiritual items and symbols in our home","A {p} who is comfortable with me practicing something they do not"]},
{n:"Belief: children & ceremonies",o:0,g:"rel",t:"s",side:"Religion & spirituality",m:"P",d:"How should belief shape raising children and the big moments in life? How do you feel about each of these?",q:["Raising children in my religion or tradition","Raising children with no religious instruction","Letting children explore and choose their own beliefs","Some kind of ceremony, religious or not, for weddings, births and funerals","Keeping cultural holidays and traditions even if we do not believe","Relatives' beliefs having a say in how we live"]},
{n:"Planning money & the future",t:"s",side:"Budget & future plans",m:"P",d:"How do you want to plan money and the future together? How do you feel about each of these?",q:["A regular monthly money meeting","A shared savings goal like a home or a trip","Planning big purchases together","Retirement and long-term planning together","A written plan for big life goals"]},
{n:"Making decisions & settling disagreements",t:"t",lg:"pref",side:"Budget & future plans",m:"P",d:"When you and a {p} need to decide something or work through a disagreement, which would you prefer?",q:[["Schedule a calm team meeting to settle it","Settle it in the moment"],["A written agenda and decisions","A casual conversation"],["Argue it out until it is resolved","Pause and revisit tomorrow"],["Both decide big things together","Each owns certain areas"],["One of us manages the money","Both manage everything"],["Bring in a neutral third person when stuck","Keep it between us"]]}
,
/* newer sections. keep these at the end or old codes shift */
{n:"Alcohol & drinking",k:0,t:"s",m:"PR",d:"How do you feel about alcohol in your home life with a {p}?",q:["Alcohol kept in our home","A drink with dinner or on a regular evening","Drinking at parties and nights out","Getting drunk now and then","A {p} who does not drink at all","Never driving after any drinking"]},
{n:"Cannabis, drugs, gambling & other habits",k:0,o:4,g:"rec",t:"s",m:"PR",d:"How do you feel about each of these in your home life? If a habit is a medical need or part of recovery, choose Need.",q:["Cannabis used at home","Smoking or vaping in the home","Recreational drugs of any kind","Gambling, including apps and lottery tickets","A {p} who is sober or in recovery, and a home that supports that","Talking honestly if a habit starts to feel out of control"]},
{n:"What counts as cheating",t:"s",sk:"line",side:"Trust & fidelity",m:"P",d:"How would you feel if your {p} did each of these? Everyone draws this line in a different place, so it helps to know where yours is.",q:["Confiding deeply in someone they are attracted to","Flirting in person or by message","Keeping a secret account, chat or phone","Meeting or messaging an ex in private","A private dinner or trip with someone they are attracted to","Staying on a dating app or profile after we are together"]},
{n:"Trust & openness",t:"s",side:"Trust & fidelity",m:"P",d:"How open and transparent do you want to be with a {p}? How do you feel about each of these?",q:["Telling each other where we are when we are apart","Honesty about small things, with no white lies","Telling my {p} when I feel drawn to someone else","Being told right away about a mistake or slip","A clear plan to rebuild trust after it is broken"]},
{n:"Trust: how you think about it",t:"t",side:"Trust & fidelity",m:"P",d:"In each pair, which sounds more like how you think about trust?",q:[["Trust is given from the start","Trust is earned over time"],["Couples should have no secrets","Everyone is entitled to some privacy, even in a couple"],["I could forgive a serious betrayal and rebuild","A serious betrayal would end it for me"],["Close friendships with people we might be attracted to are fine","Those friendships need clear boundaries"],["Talk through my past in full detail","What is in the past stays in the past"],["Raise a worry as soon as something feels off","Wait and see before raising a worry"]]},
{n:"Fighting fair & making up",t:"s",side:"Conflict & repair",m:"P",d:"How do you want to handle a disagreement with a {p}? How do you feel about each of these?",q:["Apologizing within a day of a fight","Saying what I need instead of going quiet","A pause or time-out when it gets heated","Never going to bed angry","Forgiving fully once a real apology is made","Not bringing up old arguments in a new one"]},
{n:"When things get tense",t:"t",side:"Conflict & repair",m:"P",d:"What do you do when stress or conflict rises? In each pair, which sounds more like you?",q:[["Vent or cry it out","Go quiet and process alone"],["Raise my voice, then move on","Stay calm even when upset"],["Settle it tonight","Take a day to cool down"],["Want a hug during a fight","Need space during a fight"],["Say sorry first","Wait for the other person to"],["Use humor to ease the tension","Keep it serious until it is settled"]]},
{n:"Being supported when you're upset",t:"s",side:"Conflict & repair",m:"P",d:"When you are upset or stressed, how do you feel about each of these from your {p}?",q:["Space to be alone","Practical solutions and advice","Someone who just listens","Physical comfort and closeness","A distraction or something fun","A check-in later, once the moment has passed"]},
{n:"Children: how you picture it",t:"t",lg:"pref",side:"Kids & parenting",m:"P",d:"If children are part of your future, which would you prefer?",q:[["Kids soon","Kids later, or only when we feel ready"],["One or two children","Three or more children"],["Biological children matter to me","Adoption or fostering feels just as right"],["Keep trying for children as long as it takes","Stop at a point we agree on"],["One of us stays home with a baby","Both back to work quickly with childcare"],["Decide together before any pregnancy","Open to letting it happen"]]},
{n:"Children: hard questions",t:"s",sk:"will",side:"Kids & parenting",m:"P",d:"The questions couples often avoid until they are living them. How willing are you?",q:["Fertility treatment such as IVF","Adoption or fostering","Donor eggs or sperm, or a surrogate","Raising a child with a disability or serious illness","Staying together and building a good life if we could not have children","Blending families with a {p}'s children from before"]},
{n:"Parenting day to day",t:"s",side:"Kids & parenting",m:"P",d:"How do you feel about each of these in raising children with a {p}?",q:["Sharing night wake-ups, school runs and appointments evenly","Agreed rules on screens, phones and social media for children","Discipline we decide on together beforehand","Backing each other up in front of the children and disagreeing in private","One-on-one time with each child","Teaching children about money, chores and responsibility early"]},
{n:"Mental health & care",o:0,g:"mh",t:"s",sk:"will",side:"Mental health & hard times",m:"P",d:"How willing are you to do each of these for yourself or for a {p}?",q:["Going to individual therapy when I need it","Going to couples counseling before problems get big","Taking medication for mental health if a doctor advises it","Telling my {p} openly when I am struggling","Learning my {p}'s warning signs and what helps","Stepping back from work or chores for a while so my {p} can recover"]},
{n:"Hard times together",o:0,g:"mh",t:"s",sk:"will",side:"Mental health & hard times",m:"P",d:"Life does not stay easy. How willing are you to do each of these with a {p}?",q:["Caring for my {p} through a long illness or recovery","Changing our whole life if one of us became disabled","Living on one income if one of us lost a job","Downsizing or selling things in a money crisis","Supporting my {p} through grief or a death in the family","Working through a bankruptcy or major debt together"]},
{n:"Looking after your health",o:0,g:"mh",t:"s",side:"Mental health & hard times",m:"P",d:"How do you look after your health, and each other's? How do you feel about each of these?",q:["Regular check-ups and health screenings","Sleeping and waking at steady times","Looking after health with food and movement","Telling each other soon after learning of a new diagnosis","Going with my {p} to important medical appointments","Respecting my {p}'s medical choices even when I would choose differently"]},
{n:"Career priorities",t:"t",side:"Work & home",m:"P",d:"When work and life pull in different directions, which sounds more like you?",q:[["My career comes first when we must choose","Whoever has the better opportunity leads"],["Move for the better job","Stay near family and friends"],["Long hours now for security later","Balanced hours now"],["Chase a risky dream like a business or art","Keep steady employment"],["Work from home","Work away from home"],["Retire early on less","Work longer for more"]]},
{n:"Career in practice",t:"s",side:"Work & home",m:"P",d:"How do you feel about each of these in your work life with a {p}?",q:["A {p} who works long or irregular hours","A {p} who travels often for work","Taking turns on whose career leads","Pausing my career to raise a family","A {p} who starts a business, with the risk it brings","Talking about work stress each evening"]},
{n:"Fairness at home",t:"t",lg:"pref",side:"Work & home",m:"P",d:"Who carries the load at home, and who notices what needs doing? In each pair, which would you prefer?",q:[["Split chores by preference and strengths","Rotate every chore evenly"],["Hire help if we can afford it","Do it ourselves"],["Keep a clear list of who does what","Trust that it evens out"],["One of us plans the social and family calendar","We share the planning equally"],["Do things the same way, together","Each handle our own tasks our own way"],["Notice a task and do it without being asked","Ask for what needs doing, then do it","Which sounds more like you?"]]},
{n:"Where & how we live",t:"t",lg:"pref",side:"Work & home",m:"P",d:"Where and how do you want to live? In each pair, which would you prefer?",q:[["City life","Countryside or a small town"],["Own a home","Rent and stay flexible"],["A small, simple space","Plenty of room"],["Live abroad at some point","Stay in my home country"],["Close neighbors and community","Distance and quiet"],["Live where the job market is best","Live where we feel happiest, jobs second"]]},
{n:"Phones & privacy",t:"s",sk:"bnd",side:"Digital life",m:"P",d:"Where is the line between private and shared on your phones? Hard no means a limit.",q:["Shared passwords or open phones","Always-on location sharing between our phones","Phones away during meals and time together","Posting our relationship on social media","Posting photos of our children online","A {p} keeping private chats or accounts"]},
{n:"Online life",t:"t",side:"Digital life",m:"P",d:"How much of your life do you want to live on a screen? In each pair, which sounds more like you?",q:[["Share a lot online","Keep our life mostly offline"],["Always reachable","Often unplugged"],["Gaming or streaming together","Separate screen hobbies"],["Reply to messages right away","Reply when I can"],["Follow each other everywhere online","Keep some online spaces separate"],["Friends mostly online","Friends mostly in person"]]},
{n:"Caring for aging family",t:"s",sk:"will",side:"Family care & values",m:"P",d:"How willing are you to do each of these for a parent or relative?",q:["Having a parent move in with us","Paying for a parent's care","Taking time off work to care for a parent","Moving closer to a parent who needs help","Sharing the care of a sibling or relative with needs","Choosing a care home when care at home is no longer possible"]},
{n:"Extended family boundaries",t:"t",lg:"pref",side:"Family care & values",m:"P",d:"How close and how involved should extended family be? In each pair, which would you prefer?",q:[["In-laws visit often","In-laws visit rarely"],["Family advice is welcome","Our decisions stay ours"],["Parents and relatives live nearby","Everyone keeps independence"],["Help relatives financially when asked","Set a firm limit on helping"],["Say no to relatives together","Each handles our own family"],["Elders live with us as they age","Elders keep their own home"]]},
{n:"Politics & causes",o:0,g:"pol",t:"s",side:"Family care & values",m:"P",d:"How do you want politics and causes to show up in your life with a {p}? How do you feel about each of these?",q:["Talking about politics at home","Sharing broadly the same political views","Disagreeing about politics without it becoming a fight","Volunteering or giving time to a cause","Taking part in protests or public advocacy","Keeping our politics off social media"]},
{n:"Social values",t:"t",side:"Family care & values",m:"P",d:"How do you hold your values? In each pair, which sounds more like you?",q:[["Shared views on big issues matter to me","Respect matters more than agreement"],["Speak up publicly on issues","Keep my views private"],["Teach our children our values openly","Let children form their own views"],["Follow the news closely","Step back from the news"],["Choose by ethics, even if it costs more","Choose by cost and convenience"],["Stay within my own community","Seek out different people and views"]]},
{n:"Marriage & legal",t:"s",side:"Legal & money structure",m:"P",d:"How do you feel about the legal side of a life together? How do you feel about each of these with a {p}?",q:["A prenuptial or postnuptial agreement","Owning a home or other property together","Wills and life insurance naming each other","Combining or changing names after marriage","Power of attorney and health-care decisions for each other"]},
{n:"Debt & joint money",t:"s",side:"Legal & money structure",m:"P",d:"How do you feel about shared money, debt and risk with a {p}?",q:["Paying off a {p}'s debt before big shared goals","Cosigning a loan for my {p} or their family","Joint credit cards or a joint account for bills","A shared emergency fund","Sharing income, credit and debts before merging money","Backing a {p}'s business or big risk with shared savings"]}

];
var SC = SCALES.def.l,
    TC = ["Strongly A", "Lean A", "In the middle", "Lean B", "Strongly B"],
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
  if (f.t === "s") return { id: h5("s:" + norm((S[f.si].kq && S[f.si].kq[f.qi]) || f.q)), o: 0 };
  var a = norm(f.q[0]), b = norm(f.q[1]), o = a <= b ? 0 : 1;
  return { id: h5("t:" + (o ? b + "|" + a : a + "|" + b)), o: o };
}

/* The original 60 questions in their original positions (5-character fingerprint + orientation digit). IIS1 codes and the oldest saved
   answers are by position, so they are read against this list. Never edit it. */
var LEGACY = ["8ebb70","c82320","980001","175e70","7ec5d0","2b7f30","fa3240","cdc240","9946b0","09b450","355c90","8cea40","872c10","6a2720","ef1761","f52841","6b10b0","acd431","aea910","3115c0","e1a840","a9d120","ba1740","b8bb90","7a8a00","47bae0","d07d60","383f40","5cf4b0","f04590","aa1dd1","5dffb1","775021","acbdb0","9542c0","cfb6f1","8f0d10","2c9980","c90290","fb2210","3c9de0","3edfd0","0101b0","471860","64ecd0","974bd0","df9c60","2e3b60","fce660","2d1e80","0a83e0","b21c50","70fef0","d62590","10b7a0","fae141","98d5c0","b2ed41","ff93a0","6d4251"];
/* Pair questions where a person may tick "this is a dealbreaker for me" (named by the A side of the pair). */
var DB_OK = ["Marriage is part of my future", "Kids in my future", "Exclusive from the start", "Spiritual practice woven into daily life", "I believe in a god or higher power",
  "I would relocate for someone I love", "Live abroad at some point", "Shared accounts, everything open", "Avoid debt at nearly any cost"];
/* Core topics: listed first under "Talk about these first". Pair questions are named by their A side. */
var HOT = DB_OK.concat(["Being legally married", "Being exclusive with each other for the long term", "Talking about marriage or a lifelong commitment",
  "Raising children in my religion or tradition", "Raising children with no religious instruction", "An open or non-monogamous arrangement",
  "A {p} who shares my religion or worldview", "Living together before marriage"]);
var dbSet = {}, hotSet = {};
DB_OK.forEach(function (t) { dbSet[norm(t)] = 1; }); HOT.forEach(function (t) { hotSet[norm(t)] = 1; });
/* Private groups: answers stay off the shared code unless the person includes the group. */
var GROUPS = {
  acc: { inc: "Include my access needs (the \"Partner for Me\" questions in the Disability & access section) in my shared code.", note: "Your access needs are never included in a shared code unless you choose that at the end." },
  int: { inc: "Include my intimacy answers (Intimacy & boundaries extra topic) in my shared code.", note: "Private by default. These answers are never included in a shared code unless you tick the box on the results page. Skip anything you like." },
  rel: { inc: "Include my religion and belief answers (Religion & spirituality extra topic) in my shared code.", note: "Private by default. These answers are never included in a shared code unless you tick the box on the results page. Skip anything you like." },
  mh: { inc: "Include my mental health and hard-times answers (Mental health & hard times extra topic) in my shared code.", note: "Private by default. These answers are never included in a shared code unless you tick the box on the results page. Skip anything you like." },
  pol: { inc: "Include my politics and causes answers in my shared code.", note: "Private by default. These answers are never included in a shared code unless you tick the box on the results page. Skip anything you like." },
  rec: { inc: "Include my answers about recovery and habits that feel out of control (the last two questions of Cannabis, drugs, gambling & other habits) in my shared code.", note: "The last two questions are private by default. They are never included in a shared code unless you tick the box on the results page. Skip anything you like." }
};
var GKEYS = Object.keys(GROUPS);

var flat = [], keys = [], seen = {};
S.forEach(function (s, si) { s.q.forEach(function (q, qi) {
  var f = { si: si, qi: qi, t: s.t, q: q, opt: s.o !== undefined && qi >= s.o, skip: s.k !== undefined && qi >= s.k, g: s.g, side: !!s.side }, k = key(f),
      first = norm(s.t === "t" ? q[0] : q);
  f.dbOk = true; f.hot = !!hotSet[first];
  if (seen[k.id] && window.console) console.warn("Compatibility: two questions share a fingerprint:", q);
  seen[k.id] = 1; flat.push(f); keys.push(k);
}); });

/* legacyIdx[i] = where original question i now sits in this bank (or -1). Used to carry the oldest saved answers forward. */
var legacyIdx = LEGACY.map(function (c) { var id = c.slice(0, 5), j; for (j = 0; j < keys.length; j++) if (keys[j].id === id) return j; return -1; });

/* IIS2 item = 5 hex (question) + options count + orientation + answer = 8 characters. */
/* inc: true = share every private answer; or an object like { acc: true, int: false } by private group. */
function shared(f, inc) { return !f.opt || inc === true || !!(inc && f.g && inc[f.g]); }
function on(s, mode) { return !s.m || s.m.indexOf(mode) >= 0; }
/* Which scale a question uses: the section's, or its second scale (sk2) from question sk2at on. "imp" and "acc" are soft: their far end is only a firm line if the dealbreaker box is ticked. */
function skOf(f) { var s = S[f.si]; return (s.sk2 && f.qi >= s.sk2at) ? s.sk2 : s.sk; }
function soft(f) { var k = skOf(f); return k === "imp" || k === "acc" || k === "give"; }
function scale(f) { return f.t === "t" ? TC : SCALES[skOf(f) || "def"].l; }
/* The question shown above each pair. Most pairs describe the person ("like"). A section can set lg:"pref" when its pairs are
   about what the person would choose. A single pair can still set its own as a third item (see Pace & intent). With a name, it asks about that person. */
var ASK = { like: ["Which sounds more like you?", "Which sounds more like {n}?"], pref: ["Which would you prefer?", "Which would {n} prefer?"] };
function ask(f, name) { var a = ASK[S[f.si].lg] || ASK.like; return name ? a[1].replace("{n}", name) : a[0]; }
/* What an answer means, in words, for the data sheets. {p} is left in for the page to fill. */
function meaning(f, v) {
  if (f.t === "t") return ["Strongly toward A: " + f.q[0] + ".", "Leans toward A: " + f.q[0] + ".", "No lean either way. Comfortable with both sides.", "Leans toward B: " + f.q[1] + ".", "Strongly toward B: " + f.q[1] + "."][v];
  return SCALES[skOf(f) || "def"].d[v];
}
/* ---------- IIS3: the short code ----------
   A question is named by its POSITION in MASTER, the list of question ids in the order they were first published, so the code carries no ids.
   MASTER ONLY EVER GROWS. Never reorder it and never delete from it. When you add a question, add its id to the END of the list (the browser
   console prints the exact ids to add if you forget). A question that is missing from MASTER is not lost: it travels in the code's "loose" part, at about 6 characters instead of half a character.
   Layout, all in lower-case 0-9a-z (so it survives being typed or upper-cased):
     IIS3-<mode>-<body><check>
     body  = which questions are present  (run lengths, or a bit map when that is shorter)
           + the answers, two to a character (each answer is one of 6: 0-4 or skipped, and 6 x 6 = 36)
           + one flag character, then the dealbreaker list and the loose list when the flag says they exist
     check = two characters, so a code that was cut short, mistyped or merged with other text is refused rather than misread.
   Every answer is written the way the alphabetically-first side of a pair would read it, so no orientation is stored. */
var B36 = "0123456789abcdefghijklmnopqrstuvwxyz";
var MASTER = [
  "8ebb7 c8232 98000 175e7 7ec5d 2b7f3 fa324 cdc24 9946b 09b45 355c9 8cea4",
  "872c1 6a272 ef176 f5284 6b10b acd43 aea91 3115c e1a84 a9d12 ba174 b8bb9",
  "7a8a0 47bae d07d6 383f4 5cf4b f0459 aa1dd 5dffb 77502 acbdb 9542c cfb6f",
  "8f0d1 2c998 c9029 fb221 3c9de 3edfd 0101b 47186 64ecd 974bd df9c6 2e3b6",
  "fce66 2d1e8 0a83e 53efa d14a2 2015b 23e49 69eb8 0810a f0fc9 233c9 117ff",
  "58c4b cb6e1 49701 f5999 3592b 805e5 06eea 0ffc4 3a569 024ae b21c5 70fef",
  "d6259 690ca bd4fa 23238 a7b0e 3d8a0 31653 18d7c 386a8 ff3fe b9d17 39e8d",
  "7d86a b2cb5 10b7a fae14 98d5c b2ed4 ff93a 6d425 4c5dc b6d1b e29ce e5da6",
  "6ffdd 9affb 7b75a 66df0 db0fd adea1 2b546 93f5f d894f 64f9f 82577 80dfa",
  "2bc33 011dc 86cca e77df e3615 64a2a 4f53e 42325 02b59 3bd70 22920 a7de5",
  "7d845 f828c 459eb 6fd47 4a0d3 f1e3d c2db7 93d67 57687 6fdbc 7ae8e 3092c",
  "257dc 241dc 1714d cda70 53432 61431 a9c54 03328 76645 29ddc feb21 9ff86",
  "1ef0a 09e9b 972a2 330f4 99329 363f8 630ef 701ad fd137 a4c10 c5c14 8a518",
  "574ac e3ff3 b3f82 3d9ce fb482 35588 d67c3 8dbae 6483a 0e1a5 87c07 86f85",
  "dd64a dd9d0 86f92 bf363 3754a 67f70 35aa8 98781 d8e69 d4063 1210e 6a615",
  "6d0f0 bac2a c7be7 f740d 98eda 8af64 e7e6a 7bb32 0e2a9 3a861 1ae40 59044",
  "e970d aed43 9fa8b bbcff a3652 3c1ff 3019f e27f4 c8094 888f0 0c63a ea3ff",
  "f9ea6 d0d02 851b3 bfb05 009b8 fbab2 f33e0 42789 1c775 10fb1 9ff2c 99c90",
  "b81ec 50ca9 0b51a 3adc1 93d3b 20779 156a1 eca56 43237 f66c7 eed65 c8d97",
  "2b292 2a154 b4ba7 397c9 e1909 23472 80e10 93cc0 bf368 42b73 bd664 f7dd1",
  "b7d27 e0d78 d6581 8a454 e720e 7ee1f 5aac5 fe6a9 05335 c7f57 c0722 b4fd8",
  "62a8e de883 03487 296e1 bb0b8 f0232 86cbb faca9 c4cb8 27043 cc662 da0b2",
  "38479 b76f8 36e3d 8468c 660e5 eff10 9c574 efc98 0c0c5 9cd36 3f3cf 521f7",
  "0c778 e99c1 9d03a ca95a e0b29 aedf5 c3fd4 7d6df febcb 74d68 4d22f 0caa8",
  "2e5af 5f320 a3fda 03d84 193cb 10b26 0a051 faf60 abb75 0a28a 47edd 20974",
  "fee35 51057 b2396 9ea09 f1aac 1d1f8 42a9e b5cda e1078 7d7c8 d3bcf 8acda",
  "57186 68bd7 a44a4 5f1b7 ef478 ba8c2 03eb3 d2348 a431d dd84e 53502 702ad",
  "7940d e83eb 07a9a b4625 5f9c9 33895 7368d b1075 72307 851f5 6028a 10105",
  "b932f 31b88 1b86f cadf9 0b6ba 192e3 cc1ef 7cf57 27a25 2a5fc 6f38e 99cfc",
  "96bd5 c692e 2ff88 b833f 79e5e 79793 d035a d85ee eb71e 3d6cf df2d6 26933",
  "b31ae 45f61 1d4f8 5a38e 8115d 90243 2846b d7204 67907 51c61 0b7ca 62de4",
  "1b6d0 e014e 0ae89 be308 f873c 50061 f9813 5fca7 3b657 d7bee 7a2b1 bd166",
  "2c0c8 d988f 2b101 1dd26 20371 e4fae 34f00 359c8 a8099 6ccc0 a3dfb 799f3",
  "9e2ce 1b9a9 96f1b 62b3a f934e afdc2 d2c67 e5793 cc04b e2d0f c5487 befa5",
  "a6448 d443a 3fa99 8ea96 77946 04101 0dc13 5f63e 81906 b06f0 5bd29 24cee",
  "c1cc8 8c655 e38ce 6f741 e0806 43dc8 6682a b6f77 7bbea e22e0 526cb 12871",
  "27e44 8c6c1 d9bd4 08f15 c921f 3cbb1 af88c",
  "6151f 988fb 26371 c0bc9 a0702 b9be2 e3071 d894c 88ebd ca5bf 17a63 31e37",
  "f337c 58436 10dfc c8eae 69f03 ec2fb 0a805 b08cf 7f8e2 c7793 890d2 c254a",
  "7594a 07555 8112f dc6a2 bb946 54677 34bf8 c75cf 3c2e7 c942e 34830 00e05",
  "0a989 dce2c"
].join(" ").split(" ");
var mpos = {}, posIdx = [];
MASTER.forEach(function (id, p) { if (mpos[id] !== undefined && window.console) console.warn("Compatibility: MASTER lists an id twice:", id); mpos[id] = p; });
var loose = [];
flat.forEach(function (f, i) { var p = mpos[keys[i].id]; if (p === undefined) loose.push(i); else posIdx[p] = i; });
if (window.console) {
  if (loose.length) console.warn("Compatibility: " + loose.length + " question(s) are not in MASTER, so their answers are carried the long way. Add these ids to the END of MASTER (in compatibility-core.js), in this order:\n" + loose.map(function (i) { return keys[i].id; }).join(" "));
  flat.forEach(function (f) { if (scale(f).length !== 5) console.warn("Compatibility: the short code assumes 5 answer options, but this question has " + scale(f).length + ":", f.q); });
}
/* Whole numbers as base-18 digits: a character 0-h ends the number, i-z says another character follows. 0-17 take one character, up to 323 take two. */
function wv(n) {
  var out = B36.charAt(n % 18);
  n = Math.floor(n / 18);
  while (n > 0) { out = B36.charAt(18 + n % 18) + out; n = Math.floor(n / 18); }
  return out;
}
function rv(r) {
  var v = 0, k = 0, c;
  while (r.i < r.s.length && k < 4) {
    c = B36.indexOf(r.s.charAt(r.i++)); k++;
    if (c < 0) return -1;
    if (c < 18) return v * 18 + c;
    v = v * 18 + (c - 18);
  }
  return -1;
}
/* Two check characters over the mode letter and the body. Any single wrong character, and any two neighbouring characters swapped, changes them. */
function check3(mode, body) {
  var s1 = 0, s2 = 0, t = (mode + body).toLowerCase(), i;
  for (i = 0; i < t.length; i++) { s1 = (s1 + B36.indexOf(t.charAt(i))) % 36; s2 = (s2 + s1) % 36; }
  return B36.charAt(s1) + B36.charAt(s2);
}
/* What goes in the code for one question, or null. This is the one place that decides it, for both code versions: only questions this kind of
   relationship asks, only private ones that were included, and an unanswered extra-topic or private question is left out, while an unanswered main
   question is written as skipped. s = 0-4 as the alphabetically-first side reads it, or 5 for skipped. d = ticked "dealbreaker for me". */
function wanted(mode, ans, inc, dbk, i) {
  var f = flat[i], a = ans[i], s;
  if (!on(S[f.si], mode) || !shared(f, inc)) return null;
  if (a === undefined || a === null) { if (f.side || f.opt) return null; a = "x"; }
  s = (typeof a === "number" && a >= 0 && a <= 4) ? (keys[i].o ? 4 - a : a) : 5;
  return { s: s, d: (f.dbOk && dbk && dbk[i] && s !== 5 && s !== 2) ? 1 : 0 };
}
function encode(mode, ans, inc, dbk) {
  var at = [], lo = [], K = 0, p, i, j, w, last = -1;
  for (p = 0; p < MASTER.length; p++) if (posIdx[p] !== undefined) { w = wanted(mode, ans, inc, dbk, posIdx[p]); if (w) { at[p] = w; K++; last = p; } }
  loose.forEach(function (i) { var w = wanted(mode, ans, inc, dbk, i); if (w) lo.push({ id: keys[i].id, w: w }); });
  /* which questions are present: run lengths, or a bit map, whichever is shorter */
  var runs = "", nr = 0, a = 0, b;
  for (p = 0; p <= last;) {
    for (a = 0; !at[p]; p++) a++;
    for (b = 0; p <= last && at[p]; p++) b++;
    runs += wv(a) + wv(b); nr++;
  }
  var pres = wv(nr * 2) + runs, bits = wv((last + 1) * 2 + 1), c, v;
  for (p = 0; p <= last; p += 5) { for (v = 0, j = 0; j < 5; j++) if (at[p + j]) v |= 1 << j; bits += B36.charAt(v); }
  if (last < 0) pres = wv(0);
  var body = bits.length < pres.length ? bits : pres, syms = [], dbs = [];
  at.forEach(function (x) { if (x) { if (x.d) dbs.push(syms.length); syms.push(x.s); } });
  for (i = 0; i < syms.length; i += 2) body += B36.charAt(syms[i] * 6 + (i + 1 < syms.length ? syms[i + 1] : 0));
  body += B36.charAt((dbs.length ? 1 : 0) + (lo.length ? 2 : 0));
  if (dbs.length) { body += wv(dbs.length); dbs.forEach(function (x, n) { body += wv(n ? x - dbs[n - 1] - 1 : x); }); }
  if (lo.length) { body += wv(lo.length); lo.forEach(function (x) { body += x.id + B36.charAt(x.w.s + 6 * x.w.d); }); }
  return "IIS3-" + mode + "-" + body + check3(mode, body);
}
/* Reads one IIS3 code out of text. Returns the same shape as the older formats (plus "code", the clean code text), or null if it is damaged in any way.
   The code says how long it is, so the check characters are found by reading it, not by counting back from the end. strict = the code must end exactly where the
   letters and digits stop. Not strict = ignore whatever follows it, for a code copied with line breaks that ran into the next word once they were removed. */
function readV3(s, strict) {
  var m = /IIS3-([PFRM])-([0-9a-z]+)/i.exec(s), mode, all, body, r, first, cnt, list = [], K, p, i, j, syms = [], x, items = {}, dbs = {}, n = 0, id, g, t;
  if (!m) return null;
  mode = m[1].toUpperCase(); all = m[2].toLowerCase(); body = all;
  r = { s: body, i: 0 };
  first = rv(r); if (first < 0) return null;
  cnt = Math.floor(first / 2);
  if (cnt > 3000) return null;
  if (first % 2) {
    for (p = 0; p < cnt; p += 5) {
      if (r.i >= body.length) return null;
      x = B36.indexOf(body.charAt(r.i++)); if (x < 0 || x > 31) return null;
      for (j = 0; j < 5 && p + j < cnt; j++) if (x >> j & 1) list.push(p + j);
      if (p + 5 > cnt && (x >> (cnt - p)) !== 0) return null;
    }
  } else {
    p = 0;
    for (i = 0; i < cnt; i++) {
      var a = rv(r), b = rv(r);
      if (a < 0 || b < 1 || p + a + b > 3000) return null;
      p += a; for (j = 0; j < b; j++) list.push(p++);
    }
  }
  K = list.length;
  if (!K) return null;
  for (i = 0; i < K; i += 2) {
    if (r.i >= body.length) return null;
    x = B36.indexOf(body.charAt(r.i++)); if (x < 0) return null;
    syms.push(Math.floor(x / 6));
    if (i + 1 < K) syms.push(x % 6); else if (x % 6) return null;
  }
  if (r.i >= body.length) return null;
  x = B36.indexOf(body.charAt(r.i++)); if (x < 0 || x > 3) return null;
  if (x & 1) {
    t = rv(r); if (t < 1 || t > K) return null;
    for (g = -1, i = 0; i < t; i++) { j = rv(r); if (j < 0) return null; g = g + 1 + j; if (g >= K) return null; dbs[g] = 1; }
  }
  for (i = 0; i < K; i++) {
    id = MASTER[list[i]] || ("?" + list[i]);
    items[id] = { v: syms[i] === 5 ? "x" : syms[i], n: 5, o: 0, d: (dbs[i] && syms[i] < 5) ? 1 : 0 }; n++;
  }
  if (x & 2) {
    t = rv(r); if (t < 1 || t > 3000) return null;
    for (i = 0; i < t; i++) {
      if (r.i + 6 > body.length) return null;
      id = body.substr(r.i, 5); r.i += 5;
      if (!/^[0-9a-f]{5}$/.test(id)) return null;
      j = B36.indexOf(body.charAt(r.i++)); if (j < 0 || j > 11) return null;
      if (!items[id]) { items[id] = { v: j % 6 === 5 ? "x" : j % 6, n: 5, o: 0, d: (j > 5 && j % 6 < 5) ? 1 : 0 }; n++; }
    }
  }
  if (r.i + 2 > body.length || (strict && r.i + 2 !== body.length)) return null;
  if (body.substr(r.i, 2) !== check3(mode, body.slice(0, r.i))) return null;
  return { ver: "IIS3", mode: mode, items: items, count: n, code: "IIS3-" + mode + "-" + body.slice(0, r.i + 2) };
}
/* The older code, kept so it can still be written (a page that has not been refreshed only reads this one) and for testing. IIS2 item = 5 hex (question) + options count + orientation + answer = 8 characters. */
function encode2(mode, ans, inc, dbk) {
  var out = [];
  flat.forEach(function (f, i) {
    var w = wanted(mode, ans, inc, dbk, i);
    if (!w) return;
    var v = w.s === 5 ? "x" : (keys[i].o ? 4 - w.s : w.s);
    out.push(keys[i].id + "5" + (keys[i].o + 2 * w.d) + v);
  });
  return "IIS2-" + mode + "-" + out.join("");
}

/* Reads any of the three code formats out of any text. Returns { ver, mode, items:{id:{v,n,o}}, count } or null. */
function parse(s) {
  var got = read(s || ""), flat1;
  /* A code copied out of a PDF or an email can pick up spaces or line breaks. Try again without them. */
  if (got) return got;
  flat1 = String(s || "").replace(/\s+/g, "");
  /* Last resort: without the line breaks, the code may now run straight into the next word. An IIS3 code knows where it ends. */
  return read(flat1) || readV3(flat1, false);
}
function read(s) {
  var v3 = readV3(s, true);
  if (v3) return v3;
  var m = /IIS1-([PFRM])-([0-4x]{60})(?![0-9a-z])/i.exec(s), items = {}, i;
  if (m) {
    m[2].toLowerCase().split("").forEach(function (c, i) { items[LEGACY[i].slice(0, 5)] = { v: c === "x" ? "x" : +c, n: 5, o: +LEGACY[i].charAt(5) }; });
    return { ver: "IIS1", mode: m[1].toUpperCase(), items: items, count: 60 };
  }
  m = /IIS2-([PFRM])-((?:[0-9a-f]{5}[2-9][0-3][0-8x]){1,1000})(?![0-9a-z])/i.exec(s);
  if (!m) return null;
  var p = m[2].toLowerCase(), n = 0;
  for (i = 0; i < p.length; i += 8) {
    var c = p.substr(i, 8), nn = +c.charAt(5), v = c.charAt(7) === "x" ? "x" : +c.charAt(7);
    if (v !== "x" && v >= nn) return null;
    var oc = +c.charAt(6);
    items[c.substr(0, 5)] = { v: v, n: nn, o: oc & 1, d: oc >> 1 }; n++;
  }
  return { ver: "IIS2", mode: m[1].toUpperCase(), items: items, count: n };
}

/* Finds one readable result code in pasted text, a share link, or a saved results file ({ ..., "code": "IIS2-…" }). Returns it, or "" if there is none.
   Like parse(), it tries again with spaces and line breaks removed, since a code copied out of a PDF or an email can pick them up. */
function fromText(t) {
  t = String(t || "");
  var re = /IIS3-[PFRM]-[0-9a-z]+|IIS[12]-[PFRM]-[0-9a-fx]+/i, m = null, j, tries, i, p;
  try { j = JSON.parse(t); if (j && typeof j.code === "string") t = j.code; } catch (e) {}
  tries = [t, t.replace(/\s+/g, "")];
  for (i = 0; i < tries.length; i++) { m = re.exec(tries[i]); p = m && parse(m[0]); if (p) return p.code || m[0]; }
  return "";
}

/* Answer -> common scale: 0..4 counted from the alphabetically-first side, with fewer options spread across it. */
function canon(it) {
  var raw = it.o ? it.n - 1 - it.v : it.v;
  return { c: it.n === 5 ? raw : Math.round(raw * 4 / (it.n - 1)), approx: it.n !== 5 };
}
/* Common scale -> this bank's own orientation (what the quiz shows). */
function toOur(c, i) { return keys[i].o ? 4 - c : c; }

/* da, db: that person ticked "dealbreaker for me" on a pair question. They only count when the two answers sit on opposite sides. */
function classify(f, a, b, da, db) {
  var x = 2 - a, y = 2 - b;
  if (x === y || x * y > 0) return "al";
  if (!x || !y) return "co";
  if (da || db) return "db";
  if (Math.abs(x - y) === 2) return "ne";
  if (f.t === "s" && !soft(f) && (x === -2 || y === -2)) return "db";
  return "fr";
}
function label(f, v) { return scale(f)[v]; }
/* A hard line: ticked as a dealbreaker, or the far end of a scale whose far end already means one. */
function isHard(f, v, flag) { if (typeof v !== "number") return false; if (flag && v !== 2) return true; return f.t === "s" && !soft(f) && v === 4; }

window.IISCMP = { S: S, SC: SC, TC: TC, MODES: MODES, KIND: KIND, ORDER: ORDER, flat: flat, keys: keys, legacy: legacyIdx,
  encode: encode, encode2: encode2, MASTER: MASTER, parse: parse, fromText: fromText, on: on, scale: scale, ask: ask, skOf: skOf, soft: soft, meaning: meaning, SCALES: SCALES, shared: shared, canon: canon, toOur: toOur, classify: classify, label: label, isHard: isHard, GROUPS: GROUPS, GKEYS: GKEYS };
})();
