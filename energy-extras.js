/* © 2026 Internal Ink Softworks. All rights reserved. */
// ---------- Effects: each has an on/off switch and a strength slider ----------
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const FXL={num:["Damage numbers",1,1],flash:["Ability flash",calm?0:1,.4],boss:["Boss warning",1,.9],sound:["Sound",0,.4]};
X.fx=X.fx||{};for(const k in FXL)X.fx[k]=X.fx[k]||{on:FXL[k][1],a:FXL[k][2]};
let pops=[],flash=0,warn=["",0],audio;
function beep(freq,len){const o=X.fx.sound;if(!o.on||!o.a)return;try{audio=audio||new AudioContext();audio.resume();const v=audio.createOscillator(),g=audio.createGain();v.frequency.value=freq;g.gain.setValueAtTime(o.a*.2,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+len);v.connect(g).connect(audio.destination);v.start();v.stop(audio.currentTime+len)}catch(e){}}
window.FX={
 hit(f,d){f.acc=(f.acc||0)+Math.max(0,d);const t=performance.now();if(X.fx.num.on&&(t-(f.pt||0)>500||f.hp<=0)&&f.acc>=1){pops.push({x:f.x,y:f.y-f.r,n:fmt(f.acc),t});f.acc=0;f.pt=t;if(pops.length>25)pops.shift()}},
 ability(){flash=performance.now();beep(660,.2)},
 boss(name){warn=[name,performance.now()];beep(110,.8)}};
const baseDraw=draw;
draw=now=>{baseDraw(now);const F=X.fx,t=performance.now();ctx.save();
 if(F.flash.on&&t-flash<250){ctx.globalAlpha=F.flash.a*(1-(t-flash)/250);ctx.fillStyle="#9ff4ff";ctx.fillRect(0,0,600,600)}
 pops=pops.filter(p=>t-p.t<700);
 if(F.num.on){ctx.globalAlpha=F.num.a;ctx.font="800 22px sans-serif";ctx.lineWidth=4;ctx.strokeStyle="#000";ctx.fillStyle="#ffe066";for(const p of pops){const y=p.y-(t-p.t)/25;ctx.strokeText(p.n,p.x,y);ctx.fillText(p.n,p.x,y)}}
 if(F.boss.on&&warn[0]&&t-warn[1]<2500){ctx.globalAlpha=F.boss.a;ctx.fillStyle="#a01830";ctx.fillRect(0,60,600,80);ctx.fillStyle="#fff";ctx.font="800 34px sans-serif";ctx.fillText("⚠ "+warn[0]+" boss",300,100)}
 ctx.restore()};
function fxMenu(){const el=$("fx");el.innerHTML="";for(const[k,[label]]of Object.entries(FXL)){const o=X.fx[k],d=document.createElement("div");d.className="card";
 d.innerHTML=`<label><input type="checkbox" ${o.on?"checked":""}> ${label}</label>${o.on?`<label style="display:block">${k==="sound"?"Volume":"Visibility"} <input type="range" min="10" max="100" value="${o.a*100}" style="width:100%"></label>`:""}`;
 const[c,sl]=d.querySelectorAll("input");c.onchange=()=>{o.on=c.checked?1:0;save();fxMenu()};if(sl)sl.oninput=()=>{o.a=sl.value/100;save()};el.appendChild(d)}}
const openSettings=$("openG").onclick;$("openG").onclick=()=>{openSettings();fxMenu()};

// ---------- Player roster: the MVP of each country and state ----------
// Fill these in from Supabase > Project Settings > API, after running energy-roster.sql.
const DB_URL="",DB_KEY="";
const US="Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,District of Columbia,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming".split(",");
const CC="AE AR AT AU BD BE BR CA CH CL CN CO CZ DE DK EG ES FI FR GB GR HK HU ID IE IL IN IT JP KE KR LK MA MX MY NG NL NO NP NZ PE PH PK PL PT RO RS RU SA SE SG TH TR TW UA US VE VN ZA".split(" ");
const place=new Intl.DisplayNames(["en"],{type:"region"});
const rpc=(fn,body)=>fetch(DB_URL+"/rest/v1/rpc/"+fn,{method:"POST",headers:{apikey:DB_KEY,Authorization:"Bearer "+DB_KEY,"Content-Type":"application/json"},body:JSON.stringify(body)}).then(r=>{if(!r.ok)throw 0;return r.status===204?null:r.json()});
const local=(k,v)=>{try{if(v!==undefined)localStorage.setItem(k,v);return localStorage.getItem(k)}catch(e){return null}};
setInterval(()=>{X.hi=Math.max(X.hi||1,peak)},2000);
const row=t=>{const p=document.createElement("p");p.className="card";p.textContent=t;return p};
function roster(){
 const el=$("rb");if(!DB_URL){el.textContent="The roster is not switched on yet.";return}
 let me={};try{me=JSON.parse(local("ec-player"))||{}}catch(e){}
 el.innerHTML=`<p>Joining is optional. Your name, country, state and best element are shown to everyone.</p><input id="rn" maxlength="16" placeholder="Player name" aria-label="Player name"><select id="rc" aria-label="Country">${CC.map(c=>`<option value="${c}">${place.of(c)}</option>`).join("")}</select><span id="rs"></span><button id="rj">Post my best (element ${X.hi||peak})</button><p id="rm" role="status"></p><h3>Country MVPs</h3><div id="world"></div><h3>State MVPs in <span id="rl"></span></h3><div id="states"></div>`;
 $("rn").value=me.name||"";$("rc").value=me.country||"US";
 const field=()=>{$("rs").innerHTML=$("rc").value==="US"?`<select id="rg" aria-label="State">${US.map(x=>`<option>${x}</option>`).join("")}</select>`:'<input id="rg" maxlength="30" placeholder="State or province" aria-label="State or province">';if(me.country===$("rc").value)$("rg").value=me.region};
 const show=(id,list,label)=>{$(id).innerHTML="";if(!list.length)$(id).append(row("No players yet."));for(const m of list)$(id).append(row(`${label(m)}: ${m.name}, element ${m.element}`))};
 const load=()=>{const c=$("rc").value;$("rl").textContent=place.of(c);rpc("ec_country_mvps",{}).then(l=>show("world",l,m=>place.of(m.country))).catch(()=>$("rm").textContent="Could not reach the roster.");rpc("ec_state_mvps",{p_country:c}).then(l=>show("states",l,m=>m.region)).catch(()=>{})};
 $("rc").onchange=()=>{field();load()};field();load();
 $("rj").onclick=()=>{const m={name:$("rn").value.trim(),country:$("rc").value,region:$("rg").value.trim()};
  if(m.name.length<2||!m.region){$("rm").textContent="Add a name (2 letters or more) and a state.";return}
  let id=local("ec-id");if(!id)id=local("ec-id",crypto.randomUUID());local("ec-player",JSON.stringify(m));
  rpc("ec_post",{p_id:id,p_name:m.name,p_country:m.country,p_region:m.region,p_element:X.hi||peak}).then(()=>{$("rm").textContent="Posted.";load()}).catch(()=>$("rm").textContent="Could not post. Try again later.")};
}
$("openR").onclick=()=>{roster();$("ro").hidden=false};
