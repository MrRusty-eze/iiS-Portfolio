/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: Consistent Needs and Community & Spirituality. Data, share codes, comparison and the quiz pages.
   CODES NAME EACH ITEM BY ITS POSITION. Only ever add new items at the END of the LAST group, or as a new group at the end.
   Never reorder or delete, or codes already shared will read wrongly. */
(function(){
"use strict";
/* Consistent Needs: [what I need, what I give]. A group with adult:true stays off the share code unless the person chooses. */
var NEEDS=[
{t:"Words",i:[["Hearing “I love you”","Saying “I love you”"],["Being complimented on how I look","Complimenting how they look"],["Being thanked for what I do","Thanking them for what they do"],["Hearing that they are proud of me","Telling them I am proud of them"],["Reassurance that we are okay","Reassuring them that we are okay"],["Sweet or thinking-of-you messages","Sending sweet or thinking-of-you messages"],["Apologies when something hurt","Apologizing when I have hurt them"]]},
{t:"Touch",i:[["Hugs","Giving hugs"],["Kisses","Giving kisses"],["Cuddling","Cuddling them"],["Holding hands","Holding their hand"],["Small touches in passing","Touching them in passing"],["Massages or back rubs","Giving massages or back rubs"],["Falling asleep touching","Falling asleep touching them"]]},
{t:"Hellos and goodbyes",i:[["A kiss or hug when we part","Kissing or hugging them when we part"],["A warm greeting when I get home","Greeting them warmly when they get home"],["A good morning","Saying good morning"],["A goodnight","Saying goodnight"],["A message that they arrived safely","Telling them I arrived safely"],["A check-in while we are apart","Checking in while we are apart"]]},
{t:"Conversation and sharing",i:[["Real conversation, beyond chores and plans","Starting real conversations"],["Being asked about my day","Asking about their day"],["Hearing about their day and updates","Sharing my day and updates"],["Them showing interest in what I love","Showing interest in what they love"],["Them sharing their interests with me","Sharing my interests with them"],["Talking about feelings","Talking about my feelings"],["Talking about our future","Bringing up our future"],["Laughing and being silly together","Starting something silly or playful"],["Being listened to without fixing","Listening without trying to fix"]]},
{t:"Time together",i:[["Undivided attention, phones away","Giving undivided attention"],["Meals together","Making time to eat together"],["Date nights or planned time","Planning dates or time together"],["Doing a hobby or activity together","Inviting them into an activity"],["Quiet time in the same room","Keeping them quiet company"],["Time alone to recharge","Giving them time alone"]]},
{t:"Care and support",i:[["Help with everyday tasks","Helping with their everyday tasks"],["Small surprises or gifts","Giving small surprises or gifts"],["Being looked after when I am worn out","Looking after them when they are worn out"],["Being asked what I need","Asking what they need"],["Encouragement with my goals","Encouraging their goals"]]},
{t:"Sex and intimacy (18+)",adult:true,i:[["Sex","Making time for sex"],["Them initiating sex","Initiating sex"],["Flirting and teasing","Flirting with and teasing them"],["Being told I am wanted","Telling them I want them"],["Making out without it going further","Making out without it going further"],["Closeness after sex","Staying close after sex"]]}];
var NEED_L=["Several times a day","Daily","A few times a week","Weekly","Now and then","I don’t need this"],GIVE_L=["Several times a day","Daily","A few times a week","Weekly","Now and then","Rarely or never"];
/* Community & Spirituality. t:"pair" items are [A,B] answered on five steps; t:"rate" items are statements. */
var COMM=[
{t:"Where you stand",k:"pair",i:[["I believe in a god or higher power","I do not believe in a god or higher power"],["I am certain about what I believe","I am unsure, and comfortable not knowing"],["Faith or spirituality guides my big decisions","Reason and ethics guide my big decisions"],["Meaning comes from something beyond this world","Meaning comes from this life: people, work and nature"],["Morals come from a divine source","Morals come from people, empathy and shared agreement"],["I want to stay in the beliefs I was raised with","I am open to my beliefs changing"],["I call myself religious","I call myself spiritual, or neither"],["One path is true for me","Many paths can be true"]]},
{t:"Big questions",k:"pair",i:[["There is something after death","This life is all there is"],["Things happen for a reason","Things happen by chance and choice"],["Hard times test or teach us","Hard times are simply hard"],["I find the sacred in nature","Nature is wonderful, but not sacred to me"],["I like mystery","I like evidence and clear answers"],["My purpose is given to me","I make my own purpose"]]},
{t:"Practice in daily life",k:"pair",i:[["Practice together","Practice separately, or not at all"],["Strict observance","Flexible observance"],["Regular services, rituals or meditation","Rarely or never"],["Prayer, ritual or reflection at home","A secular home"],["Open to each other’s practices and traditions","Keep our practices separate"],["Dietary, dress or day-of-rest rules matter to me","I keep no such rules"],["I talk about my beliefs openly","My beliefs are private"],["Giving money to a faith or cause is a duty","Giving is a personal choice each time"]]},
{t:"Respect and differences",k:"rate",i:["A partner who shares my religion or worldview","A partner who respects my beliefs, or lack of them, without trying to change them","Not being pressured to believe, convert or pray","Talking about belief openly without mocking or arguing","Religious or spiritual items and symbols in our home","A home free of religious items","A partner who is comfortable with me practicing something they do not","A partner who attends important services or events with me","A partner willing to convert or join my tradition"]},
{t:"Children and ceremonies",k:"rate",i:["Raising children in my religion or tradition","Raising children with no religious instruction","Letting children explore and choose their own beliefs","Some kind of ceremony, religious or not, for weddings, births and funerals","A religious wedding","Keeping cultural holidays and traditions even if we do not believe","Children attending a faith school or classes","Coming-of-age ceremonies for children","Relatives’ beliefs having a say in how we live"]},
{t:"Rituals and seasons",k:"rate",i:["Observing religious holidays","Keeping a weekly day of rest","Fasting or seasonal observances","Grace or a moment of thanks before meals","Pilgrimage, retreats or spiritual travel","Seasonal or nature-based celebrations","Family rituals we invent ourselves","Marking anniversaries of people we have lost"]},
{t:"Where you belong",k:"pair",i:[["A faith or belief community is central to my life","My community is friends, family and shared interests"],["I like knowing my neighbors","I like keeping to myself"],["A large community","A small, close circle"],["I join groups and clubs","I prefer informal friendships"],["I like to organize and lead","I like to attend or help quietly"],["In person","Online communities suit me"],["Staying rooted in one place","Finding community wherever I go"],["We share one community","We each have our own"]]},
{t:"What you need from community",k:"rate",i:["Belonging to a faith or spiritual community","Belonging to a secular group, club or cause","A community that shares my culture or language","A community where my identity is welcomed","People we can call on in an emergency","Regular time with friends","Hosting people in our home","A partner who joins my community events","Time for my community without my partner","Leaving a group that treats either of us badly"]},
{t:"Giving and service",k:"rate",i:["Volunteering regularly","Volunteering together","Giving part of our income to faith or charity","Helping neighbors and friends with meals, rides or care","Taking part in local civic life","Mentoring or teaching others","Opening our home to someone in need","Limits so that serving others does not drain our household"]}];
var RATE_L=["Need","Want","Fine either way","Rather not","Dealbreaker"];
function flat(groups){var r=[];groups.forEach(function(g,gi){g.i.forEach(function(x){r.push({g:gi,k:g.k,adult:!!g.adult,x:x})})});return r}
var NF=flat(NEEDS),CF=flat(COMM);
var C="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function check(s){var a=0,b=0,i;for(i=0;i<s.length;i++){a=(a+s.charCodeAt(i))%64;b=(b+a)%64}return C[a]+C[b]}
function pack(prefix,vals,w){var bits="",out="",i;vals.forEach(function(v){bits+=("0000000"+v.toString(2)).slice(-w)});
 while(bits.length>=w&&!/1/.test(bits.slice(-w)))bits=bits.slice(0,-w);if(!bits)return"";
 for(i=0;i<bits.length;i+=6)out+=C[parseInt((bits.substr(i,6)+"00000").slice(0,6),2)];return prefix+out+"~"+check(out)}
function unpack(prefix,s,w){s=String(s).replace(/\s+/g,"");var i=s.indexOf(prefix);if(i<0)return null;var m=/^([A-Za-z0-9_-]+)~([A-Za-z0-9_-]{2})/.exec(s.slice(i+prefix.length));if(!m||check(m[1])!==m[2])return null;
 var bits="",out=[];m[1].split("").forEach(function(c){bits+=("00000"+C.indexOf(c).toString(2)).slice(-6)});for(i=0;i+w<=bits.length;i+=w)out.push(parseInt(bits.substr(i,w),2));return out}
/* state: needs {need:{i:1-6},give:{i:1-6},have:{i:1},own:[...],shareAdult,adult}; community {a:{i:1-5},db:{i:1}} */
var KINDS={
w:{n:"Consistent Needs",key:"iis-needs-v1",url:"consistent-needs.html",file:"consistent-needs",kind:"consistent-needs",ph:"IISN1-…",
 blank:function(){return{need:{},give:{},have:{},own:[],shareAdult:false,adult:false}},
 enc:function(st){st=st||{};return pack("IISN1-",NF.map(function(f,i){if(f.adult&&!st.shareAdult)return 0;var n=(st.need||{})[i]||0,g=(st.give||{})[i]||0;return n*16+((st.have||{})[i]&&n?8:0)+g}),7)},
 parse:function(s){var v=unpack("IISN1-",s,7);if(!v)return null;var o={need:{},give:{},have:{}};v.forEach(function(x,i){if(i>=NF.length)return;var n=x>>4,g=x&7;if(n>0&&n<7)o.need[i]=n;if(x&8)o.have[i]=1;if(g>0&&g<7)o.give[i]=g});return o},
 compare:compareN},
g:{n:"Community & Spirituality",key:"iis-community-v1",url:"community-spirituality.html",file:"community-and-spirituality",kind:"community-spirituality",ph:"IISC1-…",
 blank:function(){return{a:{},db:{}}},
 enc:function(st){st=st||{};return pack("IISC1-",CF.map(function(f,i){var a=(st.a||{})[i]||0;return a?a+((st.db||{})[i]&&f.k==="pair"?8:0):0}),4)},
 parse:function(s){var v=unpack("IISC1-",s,4);if(!v)return null;var o={a:{},db:{}};v.forEach(function(x,i){if(i>=CF.length)return;var a=x&7;if(a>0&&a<6){o.a[i]=a;if(x&8)o.db[i]=1}});return o},
 compare:compareC}};
function ul(a){return a.length?"<ul>"+a.map(function(x){return"<li>"+esc(x)+"</li>"}).join("")+"</ul>":"<p>None.</p>"}
function sec(t,a,open){return"<details"+(open?" open":"")+"><summary>"+esc(t)+" ("+a.length+")</summary>"+ul(a)+"</details>"}
function low(s){return s.charAt(0).toLowerCase()+s.slice(1)}
function compareN(a,b,na,nb){var first=[],gap=[],close=[],good=[],extra=[],unk=[];
 NF.forEach(function(f,i){[[a,b,na,nb],[b,a,nb,na]].forEach(function(p){var me=p[0],them=p[1],who=p[2],other=p[3],n=me.need[i],g=them.give[i];if(!n)return;
  var need=f.x[0]+": "+who+(n===6?" answered “I don’t need this”":(who==="You"?" need":" needs")+" it "+low(NEED_L[n-1]));
  if(n===6){if(g&&g<=2)extra.push(need+"; "+other+" "+(other==="You"?"give":"gives")+" it "+low(GIVE_L[g-1]));return}
  if(!g){unk.push(need);return}
  var t=need+"; "+other+" "+(other==="You"?"give":"gives")+" it "+low(GIVE_L[g-1]);
  if(g<=n&&g<6)good.push(t);else if(me.have[i])first.push(t+" (a have-to-have)");else if(g===n+1&&g<6)close.push(t);else gap.push(t)})});
 return'<h3>Consistent needs</h3><p class="note">This puts what one of you needs beside how often the other says they naturally give it. A gap is something to talk about, not a failing.</p>'+sec("Talk about first: have-to-haves that fall short",first,1)+sec("Gaps",gap,1)+sec("Close",close)+sec("Met",good)+sec("Given often, not needed",extra)+sec("Not answered by the other person",unk)}
function cl(f,v){return f.k==="pair"?["Strongly: "+f.x[0],"Leans: "+f.x[0],"In between","Leans: "+f.x[1],"Strongly: "+f.x[1]][v-1]:RATE_L[v-1]}
function compareC(a,b,na,nb){var first=[],diff=[],close=[],same=[],one=0;
 CF.forEach(function(f,i){var x=a.a[i],y=b.a[i];if(!x||!y){if(x||y)one++;return}
  var t=(f.k==="pair"?f.x[0]+" / "+f.x[1]:f.x)+" ("+na+": "+cl(f,x)+"; "+nb+": "+cl(f,y)+")",p=3-x,q=3-y;
  if(x===y||p*q>0)same.push(t);else{var db=a.db[i]||b.db[i]||(f.k==="rate"&&(x===5||y===5));if(db)first.push(t);else if(p*q<0)diff.push(t);else close.push(t)}});
 return'<h3>Community and spirituality</h3><p class="note">Different beliefs can live well together. The list to talk about first is where one of you marked a firm line.</p>'+sec("Talk about first: a firm line",first,1)+sec("On opposite sides",diff,1)+sec("Close: one of you is in the middle",close)+sec("Alike",same)+(one?"<p>"+one+" items were answered by only one of you and are not compared.</p>":"")}

/* ---------- the two quiz pages ---------- */
function page(k){var K=KINDS[k],F=k==="w"?NF:CF,G=k==="w"?NEEDS:COMM,app=document.getElementById("app"),openSecs={0:1};
 function load(){var d=K.blank();try{Object.assign(d,JSON.parse((window.IISSave?IISSave.get(K.key):localStorage.getItem(K.key))||"{}"))}catch(e){}return d}
 var st=load();
 function save(){var v=JSON.stringify(st);try{if(window.IISSave)IISSave.set(K.key,v);else localStorage.setItem(K.key,v)}catch(e){}}
 function radios(name,i,map,labels){return'<div class="opts">'+labels.concat(["Skip"]).map(function(l,n){var v=n<labels.length?n+1:0;return'<label class="opt"><input type="radio" name="'+name+i+'" data-m="'+map+'" data-i="'+i+'" value="'+v+'"'+(v&&st[map][i]===v?" checked":"")+'><span>'+esc(l)+'</span></label>'}).join("")+'</div>'}
 function box(map,i,text){return'<div class="tog"><label><input type="checkbox" data-m="'+map+'" data-i="'+i+'"'+(st[map][i]?" checked":"")+'><span>'+text+'</span></label></div>'}
 function item(f,i){
  if(k==="w")return'<div class="item"><h3 style="margin:0 0 .5em">'+esc(f.x[0])+'</h3><p style="margin:.4em 0"><b>How often I need this</b></p>'+radios("n",i,"need",NEED_L)+box("have",i,"<b>Have to have this.</b> I cannot go without it.")+'<p style="margin:1em 0 .4em"><b>How often I naturally do my side:</b> '+esc(f.x[1])+'</p>'+radios("g",i,"give",GIVE_L)+'</div>';
  if(f.k==="pair")return'<div class="item"><p style="margin:0 0 .5em"><b>A:</b> '+esc(f.x[0])+'<br><b>B:</b> '+esc(f.x[1])+'</p>'+radios("c",i,"a",["Strongly A","Leaning A","In between","Leaning B","Strongly B"])+box("db",i,"This is a dealbreaker for me")+'</div>';
  return'<div class="item"><b>'+esc(f.x)+'</b>'+radios("c",i,"a",RATE_L)+'</div>'}
 function answered(i){return k==="w"?!!(st.need[i]||st.give[i]):!!st.a[i]}
 function count(gi){var n=0,t=0;F.forEach(function(f,i){if(f.g===gi){t++;if(answered(i))n++}});return n+" of "+t}
 function ownHtml(){return'<div class="panel"><h2 style="margin-top:0">Your own needs</h2><p class="stepl">Add anything missing. These show in your results, PDF and saved file, but not in the share code.</p>'+st.own.map(function(o,n){return'<div class="item"><input type="text" maxlength="100" data-own="'+n+'" data-f="t" value="'+esc(o.t||"")+'" placeholder="What I need" aria-label="Own need '+(n+1)+'"><p style="margin:.6em 0 .4em">How often?</p><div class="opts">'+NEED_L.slice(0,5).map(function(l,v){return'<label class="opt"><input type="radio" name="o'+n+'" data-own="'+n+'" data-f="f" value="'+(v+1)+'"'+(o.f===v+1?" checked":"")+'><span>'+l+'</span></label>'}).join("")+'</div><div class="tog"><label><input type="checkbox" data-own="'+n+'" data-f="h"'+(o.h?" checked":"")+'><span><b>Have to have this.</b></span></label></div></div>'}).join("")+'<button type="button" class="btn" data-act="add">Add a need</button></div>'}
 function guide(){return'<div class="panel"><h2 style="margin-top:0">How this works</h2>'+(k==="w"?'<p>Each need asks two things: how often <b>you need it</b>, and how often <b>you naturally give it</b>. When you compare, your need is matched with their giving.</p><p>Tick <b>Have to have this</b> only for things you cannot go without. Skip anything.</p><p class="note">No need is too much or too little. Needs change, so retake this whenever life does.</p>':'<p>Written for every worldview: religious, spiritual, agnostic, atheist, humanist or still exploring.</p><p>Some questions give two ends, A and B, with a middle. Others are statements you rate from <b>Need</b> to <b>Dealbreaker</b>. Skip anything.</p>')+'<p class="stepl">Your answers save on this device as you go.</p></div>'}
 function tools(){return'<div class="btns noprint"><button type="button" class="btn" data-act="results">See my results</button><button type="button" class="btn" data-share-all="1">Share my results</button><button type="button" class="btn alt" data-act="save">Save to a file</button><label class="btn alt" style="cursor:pointer">Open a saved file<input type="file" id="file" accept=".json" hidden></label><button type="button" class="btn alt" data-act="erase">Erase my answers</button></div>'}
 function draw(){app.innerHTML=guide()+G.map(function(g,gi){var body="";
   if(g.adult&&!st.adult)body='<p>This group asks about sex. Open it only if you are 18 or older.</p><p><button type="button" class="btn" data-act="adult">I am 18 or older, show these</button></p>';
   else{F.forEach(function(f,i){if(f.g===gi)body+=item(f,i)});if(g.adult)body='<div class="tog" style="margin-bottom:12px"><label><input type="checkbox" data-act2="shareAdult"'+(st.shareAdult?" checked":"")+'><span>Include this group when I share my results. It is left out unless you tick this.</span></label></div>'+body}
   return'<details data-s="'+gi+'"'+(openSecs[gi]?" open":"")+'><summary>'+esc(g.t)+'<small>'+count(gi)+'</small></summary>'+body+'</details>'}).join("")+(k==="w"?ownHtml():"")+tools()+'<div id="res"></div>'+(window.IISPDF?IISPDF.panel():"")}
 function groups(){
  function names(fn){return F.map(function(f,i){return fn(f,i)}).filter(Boolean)}
  if(k==="w"){var own=st.own.filter(function(o){return o.t});
   var r=[["My have-to-haves",names(function(f,i){return st.have[i]&&st.need[i]&&st.need[i]<6?f.x[0]+": "+low(NEED_L[st.need[i]-1]):""}).concat(own.filter(function(o){return o.h}).map(function(o){return o.t+(o.f?": "+low(NEED_L[o.f-1]):"")}))]];
   NEED_L.slice(0,5).forEach(function(l,n){r.push(["I need: "+low(l),names(function(f,i){return st.need[i]===n+1&&!st.have[i]?f.x[0]:""}).concat(own.filter(function(o){return o.f===n+1&&!o.h}).map(function(o){return o.t}))])});
   r.push(["What I give daily or more",names(function(f,i){return st.give[i]&&st.give[i]<=2?f.x[1]:""})]);return r}
  return G.map(function(g,gi){return[g.t,names(function(f,i){var v=st.a[i];if(f.g!==gi||!v)return"";return(f.k==="pair"?cl(f,v)+(v===3?" ("+f.x[0]+" / "+f.x[1]+")":""):f.x+": "+RATE_L[v-1])+(st.db[i]?" (dealbreaker)":"")})]})}
 function results(){var g=groups().filter(function(x){return x[1].length});
  return(g.length?'<div class="panel noprint"><h2 style="margin-top:0">Share and compare</h2><p>Send one link holding the results you choose.</p><button type="button" class="btn" data-share-all="1">Share my results</button></div>':"")+'<div class="panel"><h2 style="margin-top:0">My results</h2>'+(g.length?g.map(function(x){return"<h3>"+esc(x[0])+" ("+x[1].length+")</h3>"+ul(x[1])}).join(""):"<p>Answer a few questions first.</p>")+'<button type="button" class="btn alt noprint" data-act="print">Print or save as PDF</button></div>'}
 app.addEventListener("change",function(e){var t=e.target,d=t.dataset;
  if(t.id==="file"){if(!t.files[0])return;var rd=new FileReader();rd.onload=function(){try{var j=JSON.parse(rd.result);if(j.kind!==K.kind)throw 0;st=Object.assign(K.blank(),j.data);save();draw()}catch(x){alert("That file is not a saved file from this quiz.")}};rd.readAsText(t.files[0]);return}
  if(d.act2){st[d.act2]=t.checked;save();return}
  if(d.own!==undefined){var o=st.own[+d.own];o[d.f]=d.f==="h"?(t.checked?1:0):d.f==="f"?+t.value:t.value;save();return}
  if(!d.m)return;var v=t.type==="checkbox"?(t.checked?1:0):+t.value;if(v)st[d.m][d.i]=v;else delete st[d.m][d.i];save();
  var s=t.closest("details");s.querySelector("small").textContent=count(+s.dataset.s)});
 app.addEventListener("input",function(e){var d=e.target.dataset;if(d.own!==undefined&&d.f==="t"){st.own[+d.own].t=e.target.value;save()}});
 app.addEventListener("toggle",function(e){var d=e.target;if(d.dataset&&d.dataset.s!==undefined)openSecs[d.dataset.s]=d.open},true);
 app.addEventListener("click",function(e){var b=e.target.closest("button[data-act]");if(!b)return;var a=b.dataset.act;
  if(a==="adult"){st.adult=true;save();draw()}
  else if(a==="add"){st.own.push({t:"",f:0,h:0});save();draw();var f=app.querySelectorAll('[data-f="t"]');f[f.length-1].focus()}
  else if(a==="save"){var el=document.createElement("a");el.href=URL.createObjectURL(new Blob([JSON.stringify({kind:K.kind,data:st},null,1)],{type:"application/json"}));el.download=K.file+".json";document.body.appendChild(el);el.click();el.remove()}
  else if(a==="erase"){if(confirm("Erase every answer on this page?")){try{if(window.IISSave)IISSave.del(K.key);else localStorage.removeItem(K.key)}catch(x){}location.reload()}}
  else if(a==="results"){var r=document.getElementById("res");r.innerHTML=results();r.scrollIntoView()}
  else if(a==="print"){app.querySelectorAll("details").forEach(function(x){x.open=true});window.print()}});
 if(window.IISPDF)IISPDF.provide(function(){var b=[{h1:"My "+(k==="w"?"consistent needs":"community and spirituality")}];groups().forEach(function(g){if(!g[1].length)return;b.push({h2:g[0]});g[1].forEach(function(x){b.push({p:"• "+x})})});
  return{file:K.file+".pdf",subject:"My "+K.n+" results",summary:"My results are in the PDF.",blocks:b}});
 draw()}
window.IISM={KINDS:KINDS,NEEDS:NEEDS,COMM:COMM,page:page};
})();
