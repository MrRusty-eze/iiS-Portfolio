/* © 2026 Internal Ink Softworks. All rights reserved. */
const $=id=>document.getElementById(id),ctx=$("c").getContext("2d");
const COL=["#8fd6c8","#8fb4ff","#c3a1ff","#ff9dc4","#ffb46b","#ffe066"];
const EL="H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
// price of Leyline gates 2 to 8
const GATE=[5e3,1e5,3e6,2e8,2e10,5e12,1e17];
const fmt=n=>new Intl.NumberFormat("en",{notation:"compact",maximumFractionDigits:1}).format(Math.floor(n));
let coins=30,gates=1,orbs=[],best=1,dmg=0,z=1,kills=0;
let foes=[],arcs=[],last=0,saved=0,spawn=0,up={v:0,f:0,m:1,q:0},phase=0,wave=1,peak=1,charges=0,sock={},shield=5,left=12,note="";
// element passives repeat in this order; each socketed charge adds the base value again
const SK=[["Damage",4,"%"],["Charge gain",5,"%"],["Fire rate",3,"%"],["Range",4,""],["Core shield",1,""],["Particle slow",1.5,"%"]];
const val=e=>SK[(e-1)%6][1]*(1+(sock[e]||0));
const filled=k=>Object.entries(sock).reduce((t,[e,n])=>t+((e-1)%6===k?n:0),0);
const bonus=k=>{let t=0;for(let e=k+1;e<=z;e+=6)t+=val(e);t*=1+.25*Math.floor(filled(k)/3);return k===4?Math.floor(t):t};
const gain=()=>1+bonus(1)/100;
const maxShield=()=>5+bonus(4)+(X.t.chesed>=3?5:0);
const orbSpeed=()=>.1*(1+.15*up.v),ring=()=>190-12*up.q;
const spdCost=()=>up.v<20?Math.round(100*1.7**up.v):null,shkCost=()=>up.f<20?Math.round(150*1.7**up.f):null;
const multiCost=()=>up.m<8?GATE[up.m-1]:null,denCost=()=>up.q<7?Math.round(500*6**up.q):null;
const baseDmg=()=>1.5**dmg*(1+bonus(0)/100),cool=()=>.5/((1+.12*up.f)*(1+bonus(2)/100)),range=()=>Math.min(440,300+bonus(3));
const rate=()=>orbs.reduce((t,o)=>t+orbSpeed()*gates*3**(o.n-1),0)*gain();
const name=e=>EL[e-1]||"E"+e;
const KEY="energyorbs",put=v=>{try{localStorage.setItem(KEY,v);return true}catch(e){return false}},got0=()=>{try{const v=localStorage.getItem(KEY);if(v)return v}catch(e){}const m=document.cookie.match(/(?:^|; )energyorbs=([^;]*)/);return m?decodeURIComponent(m[1]):null};
function save(){if(window.locked)return;
 const v=(JSON.stringify({c:Math.floor(coins),h:gates,p:orbs.map(o=>o.n),b:best,d:dmg,z,w:wave,top:peak,ch:charges,s:sock,u:up,sh:shield,x:X,t:Date.now()}));
 if(put(v))document.cookie="energyorbs=; max-age=0; path="+location.pathname;else $("jb").textContent="Saving is blocked in this browser. Export a code to keep progress.";
}
let X={sp:1,m:"idle",t:{},u:{},a:{},b:0,tu:0};
try{
 const m=got0();
 if(m){const d=JSON.parse(m);coins=+d.c||0;gates=+d.h||1;orbs=d.p.map((n,i)=>({n,x:(i*.618)%1,w:0}));
  best=d.b||Math.max(1,...d.p);dmg=d.d||0;z=d.z||1;wave=d.w||1;peak=d.top||z;sock=d.s||{};Object.assign(X,d.x);up={...up,...d.u};
  // one charge is owed for every element reached past the first
  charges=Math.max(0,peak-1-Object.values(sock).reduce((a,b)=>a+b,0));shield=d.sh||maxShield();
  // offline earnings from the UTC timestamp, up to 8 hours
  const away=d.t?Math.min(28800,Math.max(0,(Date.now()-d.t)/1000)):0,got=rate()*away*.5;
  if(got>=1){coins+=got;note="While away: +"+fmt(got)+" ⚡"}}
}catch(e){}
left=wave<5?(z<3?5+wave:10+2*wave):1;

// prices rise with each new highest orb after 3
const step=()=>Math.max(0,best-3);
const addCost=()=>10*2**step();
const mergeCost=()=>step()&&5*2**step();
const dmgCost=()=>Math.round(30*1.6**dmg);
const gateCost=()=>gates<8?GATE[gates-1]:null;
function pair(){
 let r,seen={};
 orbs.forEach((o,i)=>{if(o.n in seen){if(!r||o.n<orbs[r[0]].n)r=[seen[o.n],i]}else seen[o.n]=i});
 return r;
}
const room=()=>orbs.length<10||!pair();
const canAdd=()=>coins>=addCost()&&room();
const canMerge=()=>!!pair()&&coins>=mergeCost();
function add(){coins-=addCost();orbs.push({n:1,x:Math.random(),w:0})}
function merge(){
 const [i,j]=pair(),o=orbs[i];coins-=mergeCost();o.n++;best=Math.max(best,o.n);o.merged=performance.now();orbs.splice(j,1);
}
function ui(){
 const g=gateCost(),set=(id,on,t)=>{$(id).disabled=!on;$(id).lastChild.textContent=t};
 $("info").textContent="Wave "+wave+"/5 · Shield "+Math.max(0,shield)+(note?" · "+note:"");
 $("stats").textContent="Base damage "+(baseDmg()<100?+baseDmg().toFixed(1):fmt(baseDmg()))+" × orb level · "+(1/cool()).toFixed(1)+" shocks/s · Range "+range()+" · Lap "+(1/orbSpeed()).toFixed(1)+"s · Attackers "+up.m;
 $("coins").textContent="⚡ "+fmt(coins);
 set("maxadd",canAdd(),"Cost: "+fmt(addCost())+" each");
 const m=mergeCost()?"Cost: "+fmt(mergeCost()):"Cost: free";
set("maxmerge",canMerge(),m+(mergeCost()?" each":""));
 for(const[id,c]of[["spd",spdCost()],["shk",shkCost()],["multi",multiCost()],["den",denCost()]])set(id,c!==null&&coins>=c,c===null?"Maxed":"Cost: "+fmt(c));
 $("multi").firstChild.textContent="Attackers: "+up.m;
 set("dmg",coins>=dmgCost(),"Cost: "+fmt(dmgCost()));
 set("gate",g!==null&&coins>=g,g===null?"All open":"Cost: "+fmt(g));
}
const act=(id,fn)=>$(id).onclick=()=>{fn();ui();save()};
act("maxadd",()=>{while(canAdd())add()});
act("maxmerge",()=>{while(canMerge())merge()});
for(const[id,cost,k]of[["spd",spdCost,"v"],["shk",shkCost,"f"],["multi",multiCost,"m"],["den",denCost,"q"]])act(id,()=>{const c=cost();if(c!==null&&coins>=c){coins-=c;up[k]++}});
act("dmg",()=>{if(coins>=dmgCost()){coins-=dmgCost();dmg++}});
act("gate",()=>{const g=gateCost();if(g!==null&&coins>=g){coins-=g;gates++}});

let aff=0;
function skills(){
 const about=["Makes every zap and ability hit harder.","Increases all money from kills and gates.","Orbs charge and zap more often.","Lets orbs reach enemies farther away.","Raises the number of leaks your core survives.","Makes all enemies move slower."];
 const open=[];for(let e=aff+1;e<=z;e+=6)if((sock[e]||0)<3)open.push(e);
 const [n,,u]=SK[aff],e=open[0],now=bonus(aff),lv=filled(aff),f=v=>+v.toFixed(1)+u;
 let nx=now;if(e){sock[e]=(sock[e]||0)+1;nx=bonus(aff);sock[e]--}
 $("cards").innerHTML=`<p><b>Charges to spend: ${charges}</b></p><div class="two">${SK.map(([n],k)=>`<button data-k="${k}" style="${k===aff?"outline:3px solid #ffe066":""}">${n}<br>Level ${filled(k)}: +${+bonus(k).toFixed(1)}${SK[k][2]}</button>`).join("")}</div><div class="card"><p><b>${n}</b></p><p>${about[aff]}</p><p>Current level ${lv}: +${f(now)}</p><p>${e?`Next level ${lv+1}: +${f(nx)} (increase +${f(nx-now)})`:"No free slot. Create more elements to raise this."}</p><p>Every 3 levels multiplies this affix by an extra 25%. ${3-lv%3} to the next boost.</p><button id="add" ${e&&charges?"":"disabled"}>${e?"Raise level using "+name(e):"Locked"}</button></div><button id="refund">Take all charges back</button>`;
 $("cards").querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{aff=+b.dataset.k;skills()});
 $("add").onclick=()=>{sock[e]=(sock[e]||0)+1;charges--;save();skills()};
 $("refund").onclick=()=>{charges+=Object.values(sock).reduce((a,b)=>a+b,0);sock={};save();skills()};
}
$("openU").onclick=()=>$("up").hidden=false;
$("openS").onclick=()=>{skills();$("sk").hidden=false};
document.querySelectorAll(".x").forEach(b=>b.onclick=()=>document.querySelectorAll("section").forEach(e=>e.hidden=true));
const at=x=>{const a=x*Math.PI*2;return[300+ring()*Math.cos(a),300+ring()*Math.sin(a)]};
function next(w){wave=w;foes=[];left=w<5?(z<3?5+w:10+2*w):1;if(w===1)shield=maxShield()}
function tick(now){
 const dt=Math.min(.05,(now-last)/1000)*X.sp;last=now;
 if(document.querySelector("section:not([hidden])")||!X.sp){if(!X.sp){ui();draw(now)}requestAnimationFrame(tick);return}
 spawn-=dt;
 if(spawn<=0&&left>0&&foes.length<50){
  spawn=.9;left--;
  mkfoe();
 }
 orbs.sort((a,b)=>b.n-a.n);
 const before=phase;phase+=orbSpeed()*dt;
 orbs.forEach((o,i)=>{
  const want=((phase-i/orbs.length)%1+1)%1,gap=((want-o.x+1.5)%1)-.5;
  o.x=i?(o.x+orbSpeed()*dt+gap*Math.min(1,6*dt)+1)%1:want;
  for(let g=0;g<gates;g++){const m=g/gates+.25-i/orbs.length;if(Math.floor(phase-m)>Math.floor(before-m))coins+=3**(o.n-1)*gain()}
  o.w-=dt;
  if(i>=up.m||o.w>0)return;
  const[x,y]=at(o.x);let t,near=range();
  foes.forEach(f=>{const d=Math.hypot(f.x-x,f.y-y);if(f.hp>0&&d<near){near=d;t=f}});
  if(!t)return;
  o.w=cool();shoot(x,y,t,baseDmg()*o.n,now);
 });
 const slow=(1-Math.min(.5,bonus(5)/100))/(1+.12*up.q);
 let drop=false,won=false;
 extras(dt,now);
 foes=foes.filter(f=>{
  f.x-=Math.cos(f.a)*f.v*slow*dt;f.y-=Math.sin(f.a)*f.v*slow*dt;
  if(f.hp<=0){won=won||f.boss;reward(f);return false}
  if(Math.hypot(f.x-300,f.y-300)<45){shield-=f.hit;if(f.boss||shield<=0)drop=true;return false}
  return true;
 });
 if(drop){z=Math.max(1,z-1);next(1);note="Leak! Dropped to "+name(z)}
 else if(won){z++;note="Created "+name(z);if(z>peak){peak=z;charges++;note+=" · +1 skill charge"}next(1)}
 else if(!left&&!foes.length){next(wave+1);note=wave===5?"ANTIMATTER BOSS!":""}
 if(!orbs.length&&coins<addCost())coins=Math.min(addCost(),coins+3*dt);
 ui();draw(now);
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(tick);
}
function draw(now){
 ctx.clearRect(0,0,600,600);ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.beginPath();ctx.arc(300,300,250,0,7);ctx.lineWidth=3;ctx.strokeStyle="#7a4fd6";ctx.setLineDash([10,8]);ctx.stroke();ctx.setLineDash([]);
 ctx.beginPath();ctx.arc(300,300,ring(),0,7);ctx.lineWidth=8;ctx.strokeStyle="#2b5f7a";ctx.stroke();
 ctx.fillStyle="#ffe066";
 for(let g=0;g<gates;g++){const[x,y]=at(g/gates+.25);ctx.fillRect(x-30,y-6,10,12);ctx.fillRect(x+20,y-6,10,12);ctx.fillRect(x-30,y-1,60,3)}
 ctx.beginPath();ctx.arc(300,300,45,0,7);ctx.fillStyle="#17224a";ctx.fill();ctx.lineWidth=5;ctx.strokeStyle="#4fd6d9";ctx.stroke();
 ctx.beginPath();ctx.arc(300,300,54,-1.57,-1.57+(wave-1)/5*6.283);ctx.strokeStyle="#ffe066";ctx.stroke();
 ctx.fillStyle="#fff";ctx.font="800 34px sans-serif";ctx.fillText(EL[z-1]||"E"+z,300,296);
 ctx.font="16px sans-serif";ctx.fillText(z,300,324);
 ctx.beginPath();ctx.arc(300,300,fieldR(),0,7);ctx.fillStyle="#4fd6d918";ctx.fill();
 arcs=arcs.filter(a=>now-a.t<60);
 ctx.lineWidth=3;ctx.strokeStyle="#9ff4ff";
 arcs.forEach(a=>{ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo((a.x+a.tx)/2+Math.random()*30-15,(a.y+a.ty)/2+Math.random()*30-15);ctx.lineTo(a.tx,a.ty);ctx.stroke()});
 ctx.font="800 24px sans-serif";
 orbs.forEach(o=>{
  const[x,y]=at(o.x);ctx.fillStyle=COL[(o.n-1)%COL.length];ctx.beginPath();ctx.arc(x,y,now-o.merged<250?34:23,0,7);ctx.fill();
  ctx.fillStyle="#0d1326";ctx.fillText(o.n,x,y);
 });
 drawFoes();
}

// Types are colours, tiers are points. weak/resist only count in Chemist mode.
const TYPE={red:["#ff5d5d",1,36,"water","fire"],blue:["#5db4ff",.6,62,"zap","water"],purple:["#b57bff",2.2,24,"acid","zap"],green:["#4dff88",1.5,30]};
const chem=()=>X.m==="chem";
function spawnFoe(){
 const boss=wave===5,q=Math.random(),k=boss?"purple":q<.07?"green":q<.4&&wave>1?"blue":q<.6&&wave>2?"purple":"red";
 const tier=boss?8:3+Math.floor(Math.random()*Math.min(4,1+Math.floor((z-1)/3)+(wave>3))),[col,h,v]=TYPE[k],a=Math.random()*7;
 const hp=2*1.5**(z-1)*1.45**Math.max(0,z-5)*(z<3?.7:1)*(1+.25*(wave-1))*(boss?Math.min(8+4*z,25+z*1.5):h*(1+.6*(tier-3)));
 foes.push({k,tier,col,x:300+250*Math.cos(a),y:300+250*Math.sin(a),a,hp,max:hp,v:(boss?14:v)*(1+Math.min(1,z*.02)),r:boss?28:10+tier*1.5,hit:boss?0:k==="green"?0:tier-2,boss});
}
function applyHit(f,d,type){
 if(chem())d*=TYPE[f.k][3]===type?2:TYPE[f.k][4]===type?.5:1;
 f.hp-=d;
}
function basePay(f){
 X.n=(X.n||0)+1;if(f.k==="green")X.g=(X.g||0)+1;if(f.boss)X.boss=(X.boss||0)+1;
 coins+=z*gain()*(f.boss?20:f.tier-2)*(f.k==="green"?15:1)*(chem()?1.25:1);
 if(Math.random()<.35+.13*L("chok")||f.boss){const e=Math.random()<.5?1:1+Math.floor(Math.random()*Math.min(20,peak));const pool=CMP.map(c=>Object.keys(c[1]).map(Number)).filter(a=>Math.max(...a)<=peak).flat(),u=Math.random()<.7&&pool.length?pool[Math.floor(Math.random()*pool.length)]:e;X.a[u]=(X.a[u]||0)+1}
}
// Tree of Life: [key, sephirah, x, y, colour, ability, cost, what it does]
const TREE=[
["keter","Keter",160,36,"#f4f4ff","Crown nova",1e6,"Every 10 s, a burst hits every enemy"],
["chok","Chokmah",265,100,"#a9b4c6","Atomic wisdom",1e5,"Kills drop atoms twice as often"],
["binah","Binah",55,100,"#4b3d6e","Deep understanding",2e5,"All enemies move 20% slower"],
["chesed","Chesed",265,215,"#3f7fe0","Mercy",2e4,"Restores 1 shield every 15 s"],
["over","Gevurah",55,215,"#d23c4a","Overcharge",2e4,"Every 5th zap hits 3×"],
["laser","Tiferet",160,275,"#f2c53d","Core laser",5e4,"The core fires a beam every 3 s"],
["splash","Netzach",265,365,"#2fa866","Plasma splash",1e3,"Zaps burn enemies nearby"],
["chain","Hod",55,365,"#e8833a","Chain lightning",1e3,"Zaps jump to a second enemy"],
["drag","Yesod",160,420,"#8a5cd0","Magnetic drag",2e3,"The EM field slows enemies"],
["coil","Malkuth",160,510,"#8b6b45","Field coil",300,"Stronger, wider EM field"]];
// the 22 paths, as pairs of positions in TREE
const PATHS="01 02 05 12 15 13 25 24 34 35 36 45 47 56 58 57 67 68 69 78 79 89".split(" ").map(p=>[+p[0],+p[1]]);
const L=k=>X.t[k]||0;
const near=i=>PATHS.filter(p=>p.includes(i)).map(p=>p[0]===i?p[1]:p[0]);
let pick=9,mercy=0,nova=0,shots=0,beam=0;
function shoot(x,y,t,d,now){
 if(L("over")&&++shots%5===0)d*=1+2*L("over");
 const zap=(f,n,px,py)=>{hurt(f,n,"zap");arcs.push({x:px,y:py,tx:f.x,ty:f.y,t:now})};
 zap(t,d,x,y);
 if(L("splash"))foes.forEach(f=>{if(f!==t&&Math.hypot(f.x-t.x,f.y-t.y)<(50+10*L("splash"))*(L("splash")>=3?2:1))hurt(f,d*.3*L("splash"),"fire")});
 let from=t;foes.filter(f=>f!==t&&f.hp>0&&Math.hypot(f.x-t.x,f.y-t.y)<160).slice(0,L("chain")).forEach(f=>{zap(f,d*(L("chain")>=3?1:.6),from.x,from.y);from=f});
}
const fieldR=()=>70+4*X.b+16*L("coil");
const push=(f,n)=>{f.x+=Math.cos(f.a)*f.v*n;f.y+=Math.sin(f.a)*f.v*n};
function coreEffects(dt,now){
 foes.forEach(f=>{if(Math.hypot(f.x-300,f.y-300)<fieldR()){
  hurt(f,baseDmg()*(.15+.06*X.b)*(1+L("coil"))*dt,"zap");
  if(L("drag"))push(f,Math.min(.5,.2+.05*L("drag"))*dt*(f.boss&&L("drag")>=3?2:1))}
  if(L("binah"))push(f,Math.min(.35,.08+.04*L("binah"))*dt)});
 if(L("laser")&&(beam+=dt)>3&&foes.length){beam=0;[...foes].sort((a,b)=>b.hp-a.hp).slice(0,L("laser")).forEach(f=>{hurt(f,baseDmg()*40*L("laser"),"fire");arcs.push({x:300,y:300,tx:f.x,ty:f.y,t:now})})}
 if(L("chesed")&&(mercy+=dt)>15){mercy=0;shield=Math.min(maxShield(),shield+L("chesed"))}
 if(L("keter")&&(nova+=dt)>10&&foes.length){nova=0;foes.forEach(f=>{hurt(f,baseDmg()*8*L("keter"),"zap");arcs.push({x:300,y:300,tx:f.x,ty:f.y,t:now})})}
 if(!chem()&&foes.length>2)CMP.forEach((c,i)=>{const k=((X.cl||{})[i]||1)+2;if(can(i)&&Object.entries(c[1]).every(([e,n])=>X.a[e]>=n*k))cast(i)});
}
function drawShapes(){
 foes.forEach(f=>{
  const R=f.r*1.35;ctx.beginPath();for(let i=0;i<f.tier*2;i++){const g=f.a+i*Math.PI/f.tier,q=i%2?R*.55:R;ctx.lineTo(f.x+q*Math.cos(g),f.y+q*Math.sin(g))}
  ctx.closePath();ctx.lineJoin="round";ctx.lineWidth=7;ctx.strokeStyle="#000";ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle="#fff";ctx.stroke();ctx.fillStyle=f.col;ctx.fill();
  if(f.k==="green"){ctx.fillStyle="#000";ctx.font="800 18px sans-serif";ctx.fillText("$",f.x,f.y)}
  if(f.hp<f.max){ctx.fillStyle="#000";ctx.fillRect(f.x-20,f.y-R-12,40,8);ctx.fillStyle="#fff";ctx.fillRect(f.x-19,f.y-R-11,38*Math.max(0,f.hp/f.max),6)}
 });
}
// compounds: [name, atoms by atomic number, type, damage, what it does]
const CMP=[["H₂ flare",{1:2},"fire",6,"Burns every enemy"],["LiH shield",{3:1,1:1},null,0,"Restores 3 shield"],["CH₄ blast",{6:1,1:4},"fire",20,"A big fire burst on every enemy"],["H₂O wave",{1:2,8:1},"water",10,"Water hits every enemy"],["HF acid",{1:1,9:1},"acid",25,"Strong acid hits every enemy"]];
const has=c=>Object.entries(c[1]).every(([e,n])=>(X.a[e]||0)>=n);
const can=i=>X.u[i]&&has(CMP[i]);
const spend=c=>{for(const[e,n]of Object.entries(c[1]))X.a[e]-=n};
const recipe=c=>Object.entries(c[1]).map(([e,n])=>name(+e)+" "+(X.a[e]||0)+"/"+n).join(", ");
function basicCast(i){
 const c=CMP[i];if(!can(i))return;spend(c);
 if(c[2])foes.forEach(f=>hurt(f,baseDmg()*c[3],c[2]));else shield=Math.min(maxShield(),shield+3);
}
function bars(){
 for(const[id,list,k]of[["speed",[[0,"Pause"],[.5,"0.5×"],[1,"1×"],[2,"2×"],[3,"3×"]],"sp"],["mode",[["idle","Brain Idler"],["chem","Chemist"]],"m"]]){
  $(id).innerHTML="";list.forEach(([v,t])=>{const b=document.createElement("button");b.textContent=t;b.className=X[k]===v?"on":"";b.onclick=()=>{X[k]=v;bars();save()};$(id).appendChild(b)})}
}
// neutrons in the most common isotope, elements 1 to 20
const NEU=[0,2,4,5,6,6,7,8,10,10,12,12,14,14,16,16,18,22,20,20];
let made=[0,0,0,0,0,0],msg="";
function builder(){
 const el=$("build"),e=X.b+1;
 if(!X.u[0]&&(X.a[1]||0)<2)X.a[1]=4;
 const goal=!X.b?"Step 1 of 2: build a hydrogen atom. It needs 1 proton and 1 electron. Tap + next to each, then Check my atom.":!X.u[0]?"Step 2 of 2: atoms join to make molecules. Tap Craft on H₂ flare below to bond two hydrogen atoms into your first ability.":"Build the next atom to grow your field and unlock more recipes. Kills drop the atoms that abilities use.";
 el.innerHTML=`<div class="card next"><b>${goal}</b></div>${msg?`<div class="card">${msg}</div>`:""}`;
 if(e<=20&&e<=z){
  let left=e;const want=[e,NEU[e-1],...[2,8,8,2].map(c=>{const n=Math.min(c,left);left-=n;return n})],bad=made.findIndex((v,i)=>v!==want[i]);
  el.insertAdjacentHTML("beforeend",`<h3>Atom: ${name(e)} (number ${e}, mass ${e+NEU[e-1]})</h3><p>An atom is a tiny centre (the nucleus) with electrons around it in layers called shells.</p>`);
  [["Protons","In the nucleus. Their count decides the element: "+e],["Neutrons","In the nucleus. Mass minus protons: "+NEU[e-1]],["Shell 1 electrons","Inner layer. Holds up to 2"],["Shell 2 electrons","Holds up to 8"],["Shell 3 electrons","Holds up to 8 here"],["Shell 4 electrons","For K and Ca"]].forEach(([t,h],i)=>{
   if(i>2&&!want[i]&&!made[i])return;
   const d=document.createElement("div");d.className="row card"+(i===bad?" next":"");d.innerHTML=`<b>${t}: ${made[i]}<br><small>${h}</small></b>`;
   for(const n of[-1,1]){const b=document.createElement("button");b.textContent=n>0?"+":"−";b.onclick=()=>{made[i]=Math.max(0,made[i]+n);msg="";builder()};d.appendChild(b)}
   el.appendChild(d)});
  const b=document.createElement("button");b.textContent="Check my atom";
  b.onclick=()=>{if(bad<0){X.b=e;made=[0,0,0,0,0,0];msg=`Correct. ${name(e)} is built and your field grew.`;save()}else msg=`Not yet. Change the highlighted row to ${want[bad]}. Electrons should equal protons, filling inner shells first.`;builder();$("bd").scrollTop=0};
  el.appendChild(b);
 }else el.insertAdjacentHTML("beforeend",`<p>${e>20?"All 20 atoms are built.":"Next atom: "+name(e)+". Create that element in battle first by clearing 5 waves."}</p>`);
 el.insertAdjacentHTML("beforeend","<h3>Molecule recipes (abilities)</h3>");
 CMP.forEach((c,i)=>{
  const top=Math.max(...Object.keys(c[1]).map(Number)),ready=X.b>=top&&has(c),d=document.createElement("div");d.className="card";
  d.innerHTML=`<p><b>${c[0]}</b>: ${c[4]}.</p><p>${X.u[i]?"Unlocked. Use it from the game screen.":X.b<top?"Locked: build "+name(top)+" first.":"Atoms: "+recipe(c)}</p>`;
  if(!X.u[i]){const b=document.createElement("button");b.textContent="Craft";b.disabled=!ready;
   b.onclick=()=>{spend(c);X.u[i]=1;if(!i)X.a[1]=(X.a[1]||0)+2;msg=`You crafted ${c[0]}. Tap Back to game, then use it. Each use costs the same atoms.`;save();builder();$("bd").scrollTop=0};d.appendChild(b)}
  el.appendChild(d)});
}
const open=id=>$(id).hidden=false;
$("openT").onclick=()=>{tree();open("tt")};
$("openB").onclick=()=>{msg="";builder();open("bd")};
const HELP=[["How do I win?","Stop enemies reaching the centre element. Clear 5 waves, including the boss, to create the next element."],["I keep dying","Tap Max add and Max merge. Buy Damage and Attackers in Upgrades. Spend charges in Affixes."],["What do enemy colours and marks mean?","Red is basic, blue fast, purple tough, green drops bonus money and is harmless. More points means a higher tier. Grey ring is armour, ×2 splits, + heals, ❄ is frozen."],["How do I get abilities?","Open Atom builder, build each atom, then craft its molecule. You can also combine atoms in Skills."],["My ability is greyed out","You need more atoms. Kills drop them. The hexagon shows how many uses you have."],["How do I upgrade or reorder abilities?","Open Skills. Tap an ability hexagon to upgrade it or move it. Tap an atom to add it to a mix or upgrade it."],["How do I get Negative Matter?","Each boss beaten for the first time drops 1. Transmuting from element 10 gives more."],["Why can't I upgrade the Tree of Life?","Levels cost Negative Matter. Higher tiers need you to hold 10, 40 or 120. Joined sephirot must also reach your current level."],["Brain Idler or Chemist?","Brain Idler uses abilities for you. Chemist is manual, pays 25% more, and weaknesses count: red to water, blue to zap, purple to acid."],["How do I keep my progress?","Use Save / load to export a code or file."],["Can I pause?","Use the speed bar at the top of the board."]];
$("openH").onclick=()=>{$("tx").innerHTML=HELP.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")+(X.u[0]?"":'<button id="first">Make your first ability</button>');if($("first"))$("first").onclick=()=>{$("tu").hidden=true;$("openB").onclick()};open("tu")};
bars();X.tu=1;
// save codes: the same data as the browser save, in base64
const say=t=>$("io_msg").textContent=t;
$("openX").onclick=()=>{$("code").value="";say("");open("io")};
$("ex").onclick=()=>{save();const m=got0();if(!m){say("Nothing to export. Check that your browser allows cookies for this page.");return}$("code").value=btoa(encodeURIComponent(m));say("Copy this code or download it, and keep it somewhere safe.")};
$("cp").onclick=()=>{$("code").select();navigator.clipboard.writeText($("code").value).then(()=>say("Copied."),()=>say("Copy the selected text by hand."))};
$("dl").onclick=()=>{if(!$("code").value){say("Tap Export progress first.");return}const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([$("code").value],{type:"text/plain"}));a.download="energy-conduits-save.txt";a.click()};
$("file").onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>{$("code").value=t;say("File loaded. Tap Import progress.")})};
// only numbers are accepted (plus the mode name), so a shared code cannot inject anything
const safe=(v,k)=>k==="m"&&typeof v==="string"?v==="idle"||v==="chem":typeof v==="number"?isFinite(v):v&&typeof v==="object"?Object.entries(v).every(([k,x])=>safe(x,k)):false;
let sure=false;
$("code").oninput=()=>sure=false;
$("im").onclick=()=>{
 let d;try{d=JSON.parse(decodeURIComponent(atob($("code").value.trim())))}catch(e){}
 if(!d||!Array.isArray(d.p)||!d.p.length||!safe(d)){say("That is not a valid save code.");return}
 if(!sure){sure=true;say("This replaces your current progress (element "+z+"). Tap Import progress again to confirm.");return}
 d.t=Date.now();window.locked=true;if(!put(JSON.stringify(d))){window.locked=false;say("Your browser is blocking saves.");return}location.reload();
};
// achievements: [name, goal, test]. Each pays coins once.
const ACH=[["First spark","Craft your first ability",()=>X.u[0]],["Chemist's shelf","Craft all 10 abilities",()=>Object.keys(X.u).length>=10],["Atom smith","Build 10 atoms",()=>X.b>=10],["Full table","Build all 20 atoms",()=>X.b>=20],["Hunter","Defeat 500 enemies",()=>X.n>=500],["Treasure seeker","Catch 25 green enemies",()=>X.g>=25],["Boss breaker","Defeat 10 bosses",()=>X.boss>=10],["Rooted","Raise every sephirah to level 1",()=>TREE.every(t=>L(t[0]))],["Transmuter","Transmute once",()=>X.st>0],["Matter hoard","Hold 25 Negative Matter",()=>X.st>=25],["Crowned","Get Keter to level 5",()=>L("keter")>=5]];
setInterval(()=>{X.ach=X.ach||{};ACH.forEach(([n,,ok],i)=>{if(!X.ach[i]&&ok()){X.ach[i]=1;coins+=z*gain()*500;$("jb").textContent="Achievement: "+n;setTimeout(()=>$("jb").textContent="",4000);save()}})},1000);
const FACT=["The lightest and most common element in the universe.","A noble gas, lighter than air.","A very light metal used in rechargeable batteries.","A stiff, light metal. Its dust is toxic.","Used in heat-resistant glass.","The backbone of the molecules in living things.","About 78% of the air.","About 21% of the air. Fuels burning.","The most reactive element.","Glows red-orange in signs.","A soft metal that reacts strongly with water.","Burns with a bright white light.","Light metal used in cans and aircraft.","The basis of computer chips.","Part of DNA and bones.","A yellow solid found near volcanoes.","A gas used to disinfect water.","A noble gas used to shield welds.","A metal your nerves depend on.","Builds bones and teeth."];
$("openJ").onclick=()=>{X.ach=X.ach||{};$("jl").innerHTML=`<p>Enemies defeated: ${X.n||0}. Bosses: ${X.boss||0}. Green caught: ${X.g||0}.</p><h3>Achievements</h3>`+ACH.map(([n,g],i)=>`<div class="card"><p><b>${X.ach[i]?"✅":"⬜"} ${n}</b>: ${g}</p></div>`).join("")+"<h3>Elements you have created</h3>"+FACT.slice(0,z).map((t,i)=>`<div class="card"><p><b>${i+1}. ${name(i+1)}</b>: ${t}</p></div>`).join("");open("jr")};
// more molecules (game effects, not real reactions)
CMP.push(["NH₃ freeze",{7:1,1:3},null,0,"Freezes every enemy for 4 s"],["CO₂ smother",{6:1,8:2},"water",30,"Smothers every enemy"],["NaOH surge",{11:1,8:1,1:1},"acid",45,"A caustic wave hits every enemy"],["NaCl crystal",{11:1,17:1},null,1,"Pays a burst of money"],["CaCO₃ wall",{20:1,6:1,8:3},null,2,"Refills your whole shield"]);
function fullCast(i){if(i===9&&shield>=maxShield())return;if(i<5)return basicCast(i);if(!can(i))return;const c=CMP[i];spend(c);
 if(c[2])foes.forEach(f=>hurt(f,baseDmg()*c[3],c[2]));else if(c[3]===0)foes.forEach(f=>f.stun=4);else if(c[3]===1)coins+=z*gain()*300;else shield=maxShield()};
let born=[],clock=0,healT=0,bossT=0;
const say2=t=>{$("jb").textContent=t;setTimeout(()=>$("jb").textContent="",5000)};
const BOSS=[["Summoner","calls helpers"],["Regenerator","heals itself"],["Bulwark","has a huge armour ring"]];
function addPowers(){const f=foes[foes.length-1];
 if(f.boss){f.bt=z%3;if(f.bt===2)f.armor=f.max;say2(BOSS[f.bt][0]+" boss: "+BOSS[f.bt][1]);window.FX&&FX.boss(BOSS[f.bt][0])}
 else if(f.k!=="green"&&z>1&&Math.random()<Math.min(.45,.1+z*.03)){f.ab=["split","armor","heal"][Math.floor(Math.random()*(z>3?3:2))];if(f.ab==="armor")f.armor=f.max*.6}};
function armourHit(f,d,t){d*=1+.25*(X.st||0);if(f.armor>0){const a=Math.min(f.armor,d*.7);f.armor-=a;d-=a}applyHit(f,d,t)};
function matterPay(f){const c=coins;basePay(f);coins+=(coins-c)*.25*(X.st||0);
 if(f.ab==="split")for(const o of[-25,25])born.push({...f,ab:null,x:f.x+o,hp:f.max*.3,max:f.max*.3,r:f.r*.7,tier:3,hit:1})};
function enemyPowers(dt,now){
 foes.push(...born);born=[];
 foes.forEach(f=>{if(f.stun>0){f.stun-=dt;push(f,f.v?dt:0)}
  if(f.ab==="heal")foes.forEach(g=>{if(g!==f&&Math.hypot(g.x-f.x,g.y-f.y)<80)g.hp=Math.min(g.max,g.hp+g.max*.04*dt)});
  if(f.boss&&f.bt===1)f.hp=Math.min(f.max,f.hp+f.max*.012*dt);
  if(f.boss&&f.bt===0&&(bossT+=dt)>4){bossT=0;born.push({...f,boss:false,bt:null,armor:0,stun:0,x:f.x+30,hp:f.max*.04,max:f.max*.04,r:12,tier:3,hit:1,v:f.v*2,col:"#5db4ff",k:"blue"})}});
 if((clock+=dt)>75){clock=0;const e=Math.floor(Math.random()*3);
  if(e===0){for(let i=0;i<5;i++){const a=i*1.26;born.push({k:"green",tier:3,col:"#4dff88",x:300+270*Math.cos(a),y:300+270*Math.sin(a),a,hp:baseDmg()*6,max:baseDmg()*6,v:28,r:15,hit:0})}say2("Event: green rush!")}
  else if(e===1){CMP.forEach((c,i)=>{if(X.u[i])for(const[k,n]of Object.entries(c[1]))X.a[k]=(X.a[k]||0)+n});say2("Event: atom rain! One free use of each ability.")}
  else{shield=maxShield();say2("Event: calm field. Shield refilled.")}}};
function drawFoes(){drawShapes();foes.forEach(f=>{ctx.lineWidth=4;
 if(f.armor>0){ctx.strokeStyle="#cfd8e8";ctx.beginPath();ctx.arc(f.x,f.y,f.r*1.35+7,0,7);ctx.stroke()}
 const m=f.stun>0?"❄":f.ab==="split"?"×2":f.ab==="heal"?"+":"";
 if(m){ctx.font="800 20px sans-serif";ctx.strokeStyle="#000";ctx.strokeText(m,f.x,f.y);ctx.fillStyle="#fff";ctx.fillText(m,f.x,f.y)}})};
// transmutation: restart the climb for permanent bonuses
let sureP=false;
$("openP").onclick=()=>{sureP=false;const got=Math.max(0,peak-9);
 $("pl").innerHTML=`<p>Transmute turns your run into Negative Matter. Each Negative Matter you hold gives +25% damage and +25% kill money forever.</p><p><b>You hold ${X.st||0}. Transmuting now gives ${got}.</b></p><p>Restarts: element, waves, money, orbs, upgrades and skill charges.</p><p>Keeps: Tree of Life, atoms, abilities, achievements and Negative Matter.</p><button id="go" ${got?"":"disabled"}>${got?"Transmute":"Reach element 10 (Ne) first"}</button>`;
 $("go").onclick=()=>{if(!sureP){sureP=true;$("go").textContent="Tap again to confirm";return}
  X.st=(X.st||0)+got;window.locked=true;put(JSON.stringify({c:30,h:1,p:[],x:X,t:Date.now()}));location.reload()};
 open("pr")};
// Negative Matter tree: 8 levels in 4 tiers
const NEED=[0,0,10,10,40,40,120,120],COST=[5,3,3,3,3,4,2,2,2,1];
const PERK=["Nova also freezes for 1.5 s","Abilities have a 25% chance to keep their atoms","Armour is stripped from all enemies","+5 maximum shield","Zaps finish enemies below 15% health","Beamed enemies freeze for 1 s","Splash radius doubles","Chain jumps hit at full damage","Drag is doubled on bosses","The field pays money while it has enemies"];
function tree(){
 const what=[l=>`Nova every 10 s for ${8*l}× damage`,l=>`${Math.min(100,35+13*l)}% atom drop chance`,l=>`Enemies ${Math.min(35,8+4*l)}% slower`,l=>`+${l} shield every 15 s`,l=>`Every 5th zap hits ${1+2*l}×`,l=>`Beams ${l} enemies for ${40*l}× damage`,l=>`Splash deals ${30*l}%`,l=>`Zaps jump to ${l} more enemies`,l=>`Field slows ${Math.min(50,20+5*l)}%`,l=>`Wider field, ${1+l}× damage`];
 const nm=X.st||0;let g="";
 for(const[a,b]of PATHS){const p=TREE[a],q=TREE[b];g+=`<line x1="${p[2]}" y1="${p[3]}" x2="${q[2]}" y2="${q[3]}" stroke="${L(p[0])&&L(q[0])?"#ffe066":"#3a4a7a"}" stroke-width="4"/>`}
 TREE.forEach(([k,n,x,y,col],i)=>{g+=`<g data-i="${i}" tabindex="0" role="button" aria-label="${n}"><circle cx="${x}" cy="${y}" r="29" fill="${L(k)?col:"#090d1f"}" stroke="${i===pick?"#fff":col}" stroke-width="${i===pick?6:4}"/><text text-anchor="middle" font-size="12" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke"><tspan x="${x}" y="${y}">${n}</tspan><tspan x="${x}" y="${y+14}">${L(k)}/8</tspan></text></g>`});
 const[k,n,,,,ab]=TREE[pick],l=L(k),cost=COST[pick]*(l+1),block=near(pick).filter(i=>L(TREE[i][0])<l).map(i=>TREE[i][1]),lock=nm<NEED[l];
 $("tree").innerHTML=`<p><b>Negative Matter: ${nm}</b>. Tiers II, III and IV open while you hold 10, 40 and 120.</p><svg viewBox="0 0 320 545" style="width:100%;max-height:52vh">${g}</svg><div class="card"><p><b>${n}: ${ab}, level ${l} of 8</b></p>${l?`<p>Now: ${what[pick](l)}.</p>`:""}${l<8?`<p>Next (tier ${["I","II","III","IV"][l>>1]}): ${what[pick](l+1)}.</p>`:""}<p>Level 3: ${PERK[pick]}. Level 5: +15% damage. Level 7: +25% kill money.</p>${l<8&&block.length?`<p>First raise to level ${l}: ${block.join(", ")}.</p>`:""}<button id="buy" ${l>=8||block.length||lock||nm<cost?"disabled":""}>${l>=8?"Fully upgraded":lock?"Hold "+NEED[l]+" Negative Matter to open":"Upgrade for "+cost+" Negative Matter"}</button></div>`;
 $("tree").querySelectorAll("g").forEach(e=>{e.onclick=()=>{pick=+e.dataset.i;tree()};e.onkeydown=v=>{if(v.key==="Enter")e.onclick()}});
 $("buy").onclick=()=>{X.st-=cost;X.t[k]=l+1;save();tree()};
};
const count=n=>TREE.filter(t=>L(t[0])>=n).length;
let boost=1;
function hurt(f,d,t){const h=f.hp;if(L("binah")>=3)f.armor=0;armourHit(f,d*boost*(1+.15*count(5)),t);if(L("over")>=3&&!f.boss&&f.hp<f.max*.15)f.hp=0;window.FX&&FX.hit(f,h-f.hp)};
function reward(f){const c=coins;matterPay(f);coins+=(coins-c)*.25*count(7);if(f.boss&&z>=(X.top||1)){X.top=z+1;X.st=(X.st||0)+1}};
function extras(dt,now){const n=nova,b=beam;coreEffects(dt,now);enemyPowers(dt,now);
 if(L("keter")>=3&&nova<n)foes.forEach(f=>f.stun=1.5);
 if(L("laser")>=3&&beam<b)foes.slice(0,L("laser")).forEach(f=>f.stun=1);
 if(L("coil")>=3&&foes.some(f=>Math.hypot(f.x-300,f.y-300)<fieldR()))coins+=z*gain()*dt*2};
// abilities and atoms can both be levelled
const cl=i=>(X.cl||{})[i]||1,al=e=>(X.al||{})[e]||1;
const power=i=>(1+.5*(cl(i)-1))*(1+Object.keys(CMP[i][1]).reduce((t,e)=>t+.1*(al(e)-1),0));
function cast(i){if(!can(i)||(i===9&&shield>=maxShield()))return;const keep=L("chok")>=3&&Math.random()<.25,had={...X.a},c=coins,p=power(i);
 boost=p;fullCast(i);boost=1;window.FX&&FX.ability(CMP[i][0]);
 if(i===1)shield=Math.min(maxShield(),shield+cl(i)-1);
 if(i===5)foes.forEach(f=>f.stun=4*p);
 if(i===8)coins+=(coins-c)*(p-1);
 if(i===9)shield=maxShield()+cl(i)-1;
 if(keep)X.a=had};
const order=()=>{const o=(X.o||[]).filter(i=>X.u[i]);CMP.forEach((c,i)=>{if(X.u[i]&&!o.includes(i))o.push(i)});return o};
function comb(el,cells){const box=document.createElement("div");box.className="comb";
 for(let i=0,w=5;i<cells.length;i+=w,w=9-w){const row=document.createElement("div");row.className="hrow";
  cells.slice(i,i+w).forEach(([top,sub,fn,cls,label])=>{const b=document.createElement("button");b.className="hex "+cls;b.innerHTML=`<b>${top}</b>${sub}`;b.setAttribute("aria-label",label);b.onclick=fn;row.appendChild(b)});box.appendChild(row)}
 el.appendChild(box)}
const form=i=>CMP[i][0].split(" ")[0],uses=c=>Math.min(...Object.entries(c[1]).map(([e,n])=>Math.floor((X.a[e]||0)/n)));
let cmpKey="";
function compounds(){const o=order(),key=JSON.stringify([o,X.a]);if(key===cmpKey)return;cmpKey=key;
 $("cmp").innerHTML=o.length?"":"<p>No abilities yet. Open Atom builder to make your first one.</p>";
 if(o.length)comb($("cmp"),o.map(i=>[form(i),"×"+uses(CMP[i]),()=>{cast(i);save()},can(i)?"on":"dim",CMP[i][0]]))};
setInterval(compounds,250);
let mix={},sel=null,atom=null;
function lab(){
 const el=$("kb");el.innerHTML="<h3>Your abilities</h3><p>Tap one to see, upgrade or move it.</p>";
 const o=order();comb(el,o.map(i=>[form(i),"Lv "+cl(i),()=>{sel=i;lab()},sel===i?"on":"",CMP[i][0]]));
 const card=html=>{const d=document.createElement("div");d.className="card";d.innerHTML=html;el.appendChild(d);return d};
 const btn=(d,t,off,fn)=>{const b=document.createElement("button");b.textContent=t;b.disabled=off;b.onclick=()=>{fn();cmpKey="";save();lab()};d.appendChild(b)};
 if(sel!==null&&X.u[sel]){const c=CMP[sel],l=cl(sel),need=Object.fromEntries(Object.entries(c[1]).map(([e,n])=>[e,n*(l+1)])),d=card(`<p><b>${c[0]}, level ${l} of 5</b></p><p>${c[4]}.</p><p>Power ${Math.round(power(sel)*100)}%${l<5?`, next level +50% base`:""}</p>`);
  btn(d,l<5?"Upgrade: "+recipe([0,need]):"Max level",l>=5||!has([0,need]),()=>{spend([0,need]);X.cl={...X.cl,[sel]:l+1}});
  for(const[t,m]of[["Move left",-1],["Move right",1]])btn(d,t,!o[o.indexOf(sel)+m]&&o[o.indexOf(sel)+m]!==0,()=>{const a=o.indexOf(sel);[o[a],o[a+m]]=[o[a+m],o[a]];X.o=o})}
 el.insertAdjacentHTML("beforeend","<h3>Atoms</h3><p>Tap atoms to add them to the mix.</p>");
 comb(el,[1,3,6,7,8,9,11,17,20].map(e=>[name(e),(X.a[e]||0)+(mix[e]?" −"+mix[e]:""),()=>{atom=e;if((mix[e]||0)<(X.a[e]||0))mix[e]=(mix[e]||0)+1;lab()},atom===e?"on":X.a[e]?"":"dim",name(e)]));
 const same=c=>Object.keys(c[1]).length===Object.keys(mix).length&&Object.entries(c[1]).every(([e,n])=>mix[e]===n),m=CMP.findIndex(same),locked=m>=0&&Math.max(...Object.keys(CMP[m][1]).map(Number))>X.b;
 const d=card(`<p><b>Mix:</b> ${Object.entries(mix).map(([e,n])=>name(+e)+(n>1?n:"")).join(" + ")||"empty"}</p><p>${m<0?"No known compound yet.":CMP[m][0]+": "+CMP[m][4]+"."+(locked?" Build its atoms in the Atom builder first.":"")}</p>`);
 btn(d,m>=0&&X.u[m]?"Already made":"Combine",m<0||locked||X.u[m]||!has(CMP[m]),()=>{spend(CMP[m]);X.u[m]=1;sel=m;mix={}});
 btn(d,"Clear mix",!Object.keys(mix).length,()=>mix={});
 if(atom){const l=al(atom),cost=5*l,a=card(`<p><b>${name(atom)} atom, level ${l} of 5</b></p><p>Each level gives +10% power to compounds containing it.</p>`);
  btn(a,l<5?`Upgrade for ${cost} ${name(atom)} atoms`:"Max level",l>=5||(X.a[atom]||0)<cost,()=>{X.a[atom]-=cost;mix={};X.al={...X.al,[atom]:l+1}})}
}
$("openK").onclick=()=>{mix={};lab();open("kl")};
// wallet, save slots and a start that opens one space at a time
const read=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
function slots(){const el=$("slots");el.innerHTML="";
 for(let i=1;i<4;i++){const k=KEY+"-slot"+i,v=read(k),d=document.createElement("div");d.className="card";
  let info="empty";try{if(v){const o=JSON.parse(v);info="element "+(o.z||1)+", "+new Date(o.t).toLocaleString()}}catch(e){}
  d.innerHTML=`<p><b>Slot ${i}</b>: ${info}</p>`;
  for(const[t,fn,off]of[["Save here",()=>{save();try{localStorage.setItem(k,got0())}catch(e){}},false],["Load",()=>{const o=JSON.parse(v);o.t=Date.now();window.locked=true;put(JSON.stringify(o));location.reload()},!v]]){
   const b=document.createElement("button");b.textContent=t;b.disabled=off;let sure=!v;
   b.onclick=()=>{if(!sure){sure=true;b.textContent="Tap again to confirm";return}fn();slots()};d.appendChild(b)}
  el.appendChild(d)}}
$("openG").onclick=()=>{slots();open("st")};
// [button, unlock test, what it is for]
const SPACE=[["openU",()=>best>=2,"Upgrades: spend ⚡ to zap harder and faster."],["openB",()=>wave>=2||z>1,"Atom builder: make your first ability."],["openK",()=>X.u[0],"Skills: see, move, combine and level your abilities."],["openS",()=>peak>=2,"Affixes: spend skill charges on permanent boosts."],["openJ",()=>(X.n||0)>=25,"Journal: achievements and element facts."],["openT",()=>X.st>0||Object.keys(X.t).length,"Tech tree: spend Negative Matter."],["openP",()=>peak>=10,"Transmute: restart for Negative Matter."]];
const goal=()=>!orbs.length||best<2&&orbs.length<2?"Tap Max add to get orbs. They zap enemies for you.":best<2?"Tap Max merge to join two orbs into a stronger one.":!X.b?(wave<2&&z<2?"Survive wave 1. Kills and gates earn ⚡.":"Open Atom builder and build hydrogen."):!X.u[0]?"In Atom builder, craft H₂ flare.":z<2?"Clear 5 waves and the boss to create helium.":peak<10?"Keep creating elements. Spend charges in Affixes.":"You can Transmute for Negative Matter.";
function guide(){
 X.seen=X.seen||{};let note2="";
 for(const[id,ok,text]of SPACE){if(!X.seen[id]&&ok())X.seen[id]=1;$(id).hidden=!X.seen[id];if(X.seen[id]===1)note2=note2||"New space! "+text}
 $("openX").hidden=false;
 $("coach").textContent=note2||"Next: "+goal();
 $("wallet").innerHTML=`<span>⚡ ${fmt(coins)}</span><span>Negative Matter ${X.st||0}</span><span>Charges ${charges}</span><span>Atoms ${Object.values(X.a).reduce((a,b)=>a+b,0)}</span>`;
 $("maxmerge").hidden=orbs.length<2&&best<2;
}
SPACE.forEach(([id,,text])=>{const open0=$(id).onclick;$(id).onclick=()=>{X.seen[id]=2;open0();save();guide()}});
if(!X.seen&&(peak>1||(X.n||0)>25)){X.seen={};SPACE.forEach(([id,ok])=>{if(ok())X.seen[id]=2})}
guide();setInterval(guide,400);
function mkfoe(){spawnFoe();addPowers()}
addEventListener("pagehide",save);
ui();requestAnimationFrame(tick);
