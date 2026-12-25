/* © 2026 Internal Ink Softworks. All rights reserved. */
/* Internal Ink Softworks: one link for every result. Needs compatibility-core.js and iis-extra-core.js; uses iis-save.js when present.
   Nothing is sent to a server. The link carries the results after the "#", which browsers do not send to the website. */
(function(){
"use strict";
var IN="iis-share-in",ORDER=["c","s","w","v","g","d"];
var Q={c:{n:"Compatibility Quiz",url:"Compatibility_Quiz.html"},s:{n:"Soul Animal Quiz",url:"Soul_Animal_Quiz.html"},v:{n:"Values & Boundaries",url:"values-boundaries.html"},d:{n:"Desires & Limits (18+)",url:"desires-limits.html"},w:{n:"Consistent Needs",url:"consistent-needs.html"},g:{n:"Community & Spirituality",url:"community-spirituality.html"}};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function get(k){try{var v=window.IISSave?IISSave.get(k):localStorage.getItem(k);return v||""}catch(e){return""}}
function json(k){try{return JSON.parse(localStorage.getItem(k)||"{}")}catch(e){return{}}}
/* A code counts only if it is complete and holds at least one answer. */
function ok(k,c){if(!c)return false;try{
 if(k==="c"){var p=window.IISCMP&&IISCMP.parse(c);return!!p&&Object.keys(p.items).some(function(i){return p.items[i].v!=="x"})}
 if(k==="s")return/^(IISA1-[EIx][SNx][TFx][JPx]-(?:[0-9a-f]{6}|x{6})|IISA2-[0-9a-fx]{12}-[0-9a-fx]{48}-(?:[0-9a-f]{6}|x{6}))$/i.test(c);
 if(k==="w"||k==="g")return!!IISM.KINDS[k].parse(c);if(k==="v")return!!IISX.parseV(c);return!!IISX.parseD(c)}catch(e){return false}}
function mine(){var o={},c={c:get("iis-compat-code"),s:get("iis-soul-code")};
 try{c.v=IISX.encV(json("iis-values-v1"));c.d=IISX.encD(json("iis-desires-v1"))}catch(e){}
 try{["w","g"].forEach(function(k){c[k]=IISM.KINDS[k].enc(json(IISM.KINDS[k].key))})}catch(e){}
 ORDER.forEach(function(k){if(ok(k,c[k]))o[k]=c[k]});return o}
/* IISALL1;c=...;v=...;n=Name;END . The END shows the whole thing was copied. */
function pack(o,name){return"IISALL1;"+ORDER.filter(function(k){return o[k]}).map(function(k){return k+"="+o[k]}).join(";")+(name?";n="+encodeURIComponent(name):"")+";END"}
/* Phones can stop a link early at punctuation, so the link holds letters and numbers only: "z" plus a letter stands for each other character. */
var SAFE={"-":"a",";":"b","=":"c",".":"d","~":"e","%":"f","_":"g",z:"z"},BACK={};Object.keys(SAFE).forEach(function(c){BACK[SAFE[c]]=c});
function safe(s){return s.replace(/[^A-Za-y0-9]/g,function(c){return"z"+(SAFE[c]||"x"+("0"+c.charCodeAt(0).toString(16)).slice(-2))})}
function unsafe(s){return s.replace(/z(x[0-9a-f]{2}|[a-gz])/g,function(m,k){return k.charAt(0)==="x"&&k.length===3?String.fromCharCode(parseInt(k.slice(1),16)):BACK[k]})}
function unpack(t){t=String(t||"");try{if(/#r=/.test(t))t=unsafe(t.split("#r=")[1].replace(/\s+/g,""));else if(/#p=/.test(t))t=decodeURIComponent(t.split("#p=")[1].trim())}catch(e){return null}
 var m=/IISALL1;([\s\S]*?);END/.exec(t.replace(/\s+/g,""));if(!m)return null;var o={codes:{},name:""};
 m[1].split(";").forEach(function(p){var i=p.indexOf("="),k=p.slice(0,i),v=p.slice(i+1);if(k==="n"){try{o.name=decodeURIComponent(v).slice(0,40)}catch(e){}}else if(Q[k]&&ok(k,v))o.codes[k]=v});
 return Object.keys(o.codes).length?o:null}
function incoming(){try{return JSON.parse(localStorage.getItem(IN)||"null")}catch(e){return null}}
function keep(o){try{if(o)localStorage.setItem(IN,JSON.stringify(o));else localStorage.removeItem(IN)}catch(e){}}
function link(text){return new URL("share.html",location.href).href.split("#")[0]+"#r="+safe(text)}
var css='#iis-pop [hidden]{display:none!important}#iis-pop{width:min(560px,calc(100% - 24px));max-height:90vh;border:2px solid #DD9B51;border-radius:22px;padding:20px;background:#2A4241;color:#F1E2C6;font-family:Montserrat,system-ui,sans-serif}#iis-pop::backdrop{background:rgba(20,10,25,.8)}#iis-pop h2{margin:0 0 .4em}#iis-pop label{display:flex;gap:10px;align-items:flex-start;margin:10px 0}#iis-pop input[type=checkbox]{width:20px;height:20px;flex:0 0 auto}#iis-pop input[type=text],#iis-pop textarea{width:100%;font:inherit;font-size:16px;color:#F1E2C6;background:#1B1220;border:2px solid rgba(241,226,198,.3);border-radius:12px;padding:9px}#iis-pop button,.iis-open{display:block;width:100%;margin-top:10px;border:0;border-radius:99px;padding:12px;font:700 .85rem Unbounded,Montserrat,sans-serif;background:#DD9B51;color:#1F1226;cursor:pointer}#iis-pop small{display:block;opacity:.8}.iis-banner{padding:12px 16px;border-radius:16px;border:1px solid #DD9B51;margin:0 0 14px}';
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function open(){var have=mine(),old=document.getElementById("iis-pop");if(old)old.remove();
 var d=document.createElement("dialog");d.id="iis-pop";d.setAttribute("aria-label","Share my results");
 d.innerHTML='<h2>Share my results</h2><p>Tick what you want to send.</p>'+ORDER.map(function(k){return have[k]?'<label><input type="checkbox" data-k="'+k+'"'+(k==="d"||k==="g"?"":" checked")+'><span>'+esc(Q[k].n)+(k==="d"?"<small>Very private. Off unless you tick it.</small>":k==="g"?"<small>Personal beliefs. Off unless you tick it.</small>":k==="w"?"<small>Sex needs are included only if you ticked that inside the quiz.</small>":"")+'</span></label>':'<label style="opacity:.6"><input type="checkbox" disabled><span>'+esc(Q[k].n)+'<small>Not completed on this device. <a href="'+Q[k].url+'" style="color:#F5BCA4">Take it</a></small></span></label>'}).join("")+
  (have.d?'<label id="iis-agew" hidden><input type="checkbox" id="iis-age"><span>I am 18 or older, and the person receiving this is an adult who wants to see it.</span></label>':"")+
  '<label style="display:block">Your first name (optional)<input type="text" id="iis-name" maxlength="40" autocomplete="given-name"></label>'+
  '<button type="button" data-do="send">Send my link</button><button type="button" data-do="link">Copy link</button><button type="button" data-do="code">Copy as one code</button><textarea id="iis-out" rows="3" readonly hidden aria-label="Your link or code"></textarea><p id="iis-msg" role="status"></p><p style="font-size:.85rem">Anyone with this link or code can read the results in it.</p><button type="button" data-do="close">Close</button>';
 document.body.appendChild(d);
 function say(m){d.querySelector("#iis-msg").textContent=m}
 d.addEventListener("change",function(){var x=d.querySelector('[data-k="d"]'),w=d.querySelector("#iis-agew");if(w)w.hidden=!x.checked;var out=d.querySelector("#iis-out");out.hidden=true;say("")});
 d.addEventListener("click",function(e){var a=e.target.dataset&&e.target.dataset.do;if(!a)return;if(a==="close"){d.close();d.remove();return}
  var pick={};d.querySelectorAll("[data-k]:checked").forEach(function(x){pick[x.dataset.k]=have[x.dataset.k]});
  if(!Object.keys(pick).length){say("Tick at least one result first.");return}
  if(pick.d&&!d.querySelector("#iis-age").checked){say("Tick the 18+ box, or untick Desires & Limits.");return}
  var text=pack(pick,d.querySelector("#iis-name").value.trim()),val=a==="code"?text:link(text),out=d.querySelector("#iis-out");
  function show(){out.value=val;out.hidden=false;out.select()}
  function copy(){function y(){say("Copied. Paste it into a message or email.")}function n(){show();say("Press and hold the text above, then choose Copy.")}try{navigator.clipboard.writeText(val).then(y,n)}catch(x){n()}}
  if(a==="send"&&navigator.share)navigator.share({title:"My quiz results",url:val}).catch(function(x){if(x.name!=="AbortError")copy()});else copy()});
 if(d.showModal)d.showModal();else d.setAttribute("open","")}
document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("[data-share-all]"))open()});
/* On a quiz page, remind someone who was sent results that the comparison is waiting. */
var app=document.getElementById("app");
if(app&&!/share\.html/.test(location.pathname)&&incoming()){var n=document.createElement("p");n.className="iis-banner noprint";n.innerHTML="Results were shared with you. <a href=\"share.html\">See what is left and compare</a>.";app.parentNode.insertBefore(n,app)}
window.IISShare={Q:Q,ORDER:ORDER,open:open,mine:mine,unpack:unpack,pack:pack,link:link,incoming:incoming,keep:keep,esc:esc};
})();
