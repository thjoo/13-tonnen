/* ---------- Netz: Firebase oder Testspeicher ---------- */
const FBCONF={apiKey:"AIzaSyA68EhbTQ5nb-SDhb25pEJ93qPdJ6KV5ss",authDomain:"dreizehn-tonnen.firebaseapp.com",
 databaseURL:"https://dreizehn-tonnen-default-rtdb.europe-west1.firebasedatabase.app",projectId:"dreizehn-tonnen",
 storageBucket:"dreizehn-tonnen.firebasestorage.app",messagingSenderId:"405923842148",appId:"1:405923842148:web:8167ec410b49fde9da3771"};
const FBV="10.14.1";
let NET=null;
async function netInit(){
 if(NET)return NET;
 if(typeof window!=="undefined"&&window.__FAKENET){NET=window.__FAKENET();await NET.init();return NET;}
 const A=await import(`https://www.gstatic.com/firebasejs/${FBV}/firebase-app.js`);
 const U=await import(`https://www.gstatic.com/firebasejs/${FBV}/firebase-auth.js`);
 const D=await import(`https://www.gstatic.com/firebasejs/${FBV}/firebase-database.js`);
 const app=A.initializeApp(FBCONF),auth=U.getAuth(app),db=D.getDatabase(app);
 const cred=await U.signInAnonymously(auth);
 const r=p=>D.ref(db,p);
 NET={uid:cred.user.uid,
  set:(p,v)=>D.set(r(p),v), update:(p,v)=>D.update(r(p),v), remove:p=>D.remove(r(p)),
  get:async p=>CL((await D.get(r(p))).val()),
  watch:(p,cb)=>D.onValue(r(p),s=>cb(CL(s.val()))),
  txn:async(p,fn)=>(await D.runTransaction(r(p),c=>fn(CL(c)))).committed,
  onDisc:(p,v)=>D.onDisconnect(r(p)).update(v),
  now:{".sv":"timestamp"},
  cleanup:async()=>{const q=D.query(r("rooms"),D.orderByChild("createdAt"),D.endAt(Date.now()-86400000),D.limitToFirst(20));
   const s=await D.get(q);const v=s.val()||{};for(const k in v)await D.remove(r("rooms/"+k));}};
 return NET;
}

const COLORS=["blau","rot","grün","gelb","violett","orange","grau","braun","türkis","rosa","schwarz","weiss"];
const ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let ROOM=null, UNWATCH=null;

const Group={
 async create(){
  try{S.netErr=null;await netInit();await NET.cleanup().catch(()=>{});
   let code;for(let i=0;i<5;i++){code=Array.from({length:5},()=>ABC[Math.floor(Math.random()*ABC.length)]).join("");
    if(!(await NET.get("rooms/"+code)))break;}
   const kl=((document.getElementById&&document.getElementById("klasse")&&document.getElementById("klasse").value)||"").replace(/[^A-Za-z0-9]/g,"").slice(0,6);
   await NET.set("rooms/"+code,{createdAt:NET.now,host:NET.uid,mode:S.mode||"kurz",status:"lobby",klasse:kl});
   await Group.enter(code);
  }catch(e){S.netErr="Verbindung nicht möglich ("+(e.code||e.message)+"). Spielt sonst allein.";render();}
 },
 async join(code){
  code=String(code||"").trim().toUpperCase();
  if(!/^[A-Z0-9]{5}$/.test(code)){S.netErr="Der Code hat fünf Zeichen.";render();return;}
  try{S.netErr=null;await netInit();const room=await NET.get("rooms/"+code);
   if(!room){S.netErr="Diesen Raum gibt es nicht.";render();return;}
   if(room.status!=="lobby"&&!(room.players&&room.players[NET.uid])){S.netErr="Dieses Spiel hat schon begonnen.";render();return;}
   await Group.enter(code);
  }catch(e){S.netErr="Verbindung nicht möglich ("+(e.code||e.message)+").";render();}
 },
 async enter(code){
  const base="rooms/"+code+"/players/"+NET.uid;
  const room=await NET.get("rooms/"+code);
  const me=room.players&&room.players[NET.uid];
  if(!me){let order=0;
   await NET.txn("rooms/"+code+"/seq",cur=>{order=(cur||0);return order+1;});
   await NET.set(base,{color:COLORS[order]||("Nr. "+(order+1)),order,online:true,fig:""});}
  else await NET.update(base,{online:true});
  NET.onDisc(base,{online:false});
  G=makeG(code);
  S.screen="lobby";
  if(UNWATCH)UNWATCH();
  UNWATCH=NET.watch("rooms/"+code,v=>{ROOM=v;onRoom();});
 },
 async pickFig(f){if(!ROOM)return;const mine=(ROOM.players[NET.uid]||{}).fig;if(mine===f)return;
  const ok=await NET.txn("rooms/"+G.code+"/taken/"+f,cur=>{if(cur&&cur!==NET.uid&&ROOM.players[cur]&&ROOM.players[cur].online!==false)return;return NET.uid;});
  if(!ok){S.netErr=f+" ist schon vergeben.";render();return;}
  if(mine)await NET.remove("rooms/"+G.code+"/taken/"+mine);
  S.netErr=null;await NET.update("rooms/"+G.code+"/players/"+NET.uid,{fig:f});},
 setMode(m){NET.update("rooms/"+G.code,{mode:m});},
 async start(){
  const ps=Object.keys(ROOM.players).filter(u=>ROOM.players[u].online!==false);
  setMode(ROOM.mode);
  await NET.update("rooms/"+G.code,{status:"play",n:ps.length,ballot0:pickBallot({},[]),proj:pickProj()});
 },
 viewLobby(){
  if(!ROOM)return `<div class="wrap"><p>Verbinde …</p></div>`;
  const ps=G.players(),me=ROOM.players[NET.uid]||{},host=ROOM.host===NET.uid;
  const ready=ps.length>=1&&ps.every(p=>p.fig);
  return `<div class="wrap"><div class="lbl">13 Tonnen · Gruppenspiel</div><h1 style="margin:4px 0 14px">Raum ${G.code}</h1>
  <div class="boxes"><div class="ibox hi"><div class="lbl">Code für die anderen</div><div class="code">${G.code}</div></div>
  <div class="ibox"><div class="lbl">Version</div>${host?`<div class="tabs" style="margin:8px 0 0">
   <label class="tab ${ROOM.mode=="kurz"?"on":""}" style="cursor:pointer"><input type="radio" style="display:none" onchange="Group.setMode('kurz')"><span class="n">4</span>Kurz</label>
   <label class="tab ${ROOM.mode=="lang"?"on":""}" style="cursor:pointer"><input type="radio" style="display:none" onchange="Group.setMode('lang')"><span class="n">8</span>Lang</label></div>`:`<div class="v" style="font-family:var(--titel);font-weight:800;font-size:28px">${ROOM.mode=="lang"?"Lang":"Kurz"}</div><div class="hint">wählt, wer den Raum eröffnet hat</div>`}</div></div>
  <div class="callout"><span class="ic">!</span><span>Verträglich wären 0.6 t pro Person und Jahr. Als Gruppe habt ihr eine erste Etappe: im Schnitt 2050 unter ${fmt(zielT())} t, so viel wie ein Mensch heute im weltweiten Durchschnitt. Das schafft ihr nur gemeinsam.</span></div>${ROOM.klasse?`<div class="lbl">Klasse ${esc0(ROOM.klasse)}</div>`:""}<div class="sec"><h2>Mitspielende</h2></div><div class="bankrow lobby">${benchHTML(ps.filter(p=>p.fig),p=>["ok","bereit"])}</div><table><tr><th>Figur</th><th></th></tr>${ps.map(p=>`<tr><td>${p.fig?`<span class="row" style="gap:8px">${figImg(p.fig,1)}${p.fig}${p.uid===NET.uid?" (du)":""}${p.bot?' <span class="hint">Testfigur</span>':""}</span>`:`<span class='hint'>${p.uid===NET.uid?"du, ":""}wählt noch</span>`}</td><td class="hint">${p.online===false?"offline":""}</td></tr>`).join("")}</table>
  <div class="sec"><h2>Deine Figur</h2></div><div class="figs">${Object.keys(M.FIG).map(f=>{const by=ps.find(p=>p.fig===f&&p.uid!==NET.uid&&p.online!==false);return by?figCard(f,"",false).replace('class="fig ','class="fig taken ').replace(/<div class="fgo">[^<]*<\/div>/,`<div class="fgo">vergeben${by.bot?" (Testfigur)":""}</div>`):figCard(f,`Group.pickFig('${f}')`,me.fig==f);}).join("")}</div>${ps.filter(p=>p.online!==false).length>Object.keys(M.FIG).length?`<p class="hint">Mehr Personen als Figuren: Wer keine Figur mehr bekommt, schaut zu oder eröffnet einen zweiten Raum.</p>`:""}${S.netErr?`<div class="callout"><span class="ic">!</span><span>${esc0(S.netErr)}</span></div>`:""}
  <div class="row" style="margin-top:18px">${host?`<button class="primary" ${ready?"":"disabled"} onclick="Group.start()">Spiel starten (${ps.length} ${ps.length==1?"Person":"Personen"})</button><span class="hint">Starten geht, sobald alle eine Figur gewählt haben.</span>`:`<span class="hint">Warten, bis das Spiel gestartet wird …</span>`}
  <button onclick="G.leave();fresh();render()">Raum verlassen</button></div>
  ${host?`<details class="rules" style="margin-top:22px"${ROOM.test?" open":""}><summary>Testmodus</summary><p class="hint">Zum Ausprobieren allein oder zu zweit. Testfiguren setzen sich auf die Bank, entscheiden zufällig und sind jede Runde nach ein paar Sekunden fertig. Sie spielen nur, solange dieses Gerät offen ist.</p><div class="row"><button onclick="Bots.add(1)">1 Testfigur dazu</button><button onclick="Bots.add(3)">3 Testfiguren dazu</button></div></details>`:""}</div>`;
 }
};

function pickBallot(adopted,prev,R=Math.random){
 let pool=Object.keys(M.VORL).filter(k=>adopted[k]===undefined&&!prev.includes(k));
 if(pool.length<2)pool=Object.keys(M.VORL).filter(k=>adopted[k]===undefined);
 const b=[];while(b.length<2&&pool.length)b.push(pool.splice(Math.floor(R()*pool.length),1)[0]);
 return b;
}
function adoptedFrom(room){
 const a={};const st=room.stage||{};
 for(const r in st)for(const x of (st[r].res||[]))if(x.ok)a[x.k]=vorlFrom(+r);
 return a;
}

function makeG(code){
 return {code,
  n(){return (ROOM&&ROOM.n)||1},
  players(){const p=(ROOM&&ROOM.players)||{};return Object.keys(p).map(u=>({uid:u,...p[u]})).sort((a,b)=>a.order-b.order)},
  path(){return "rooms/"+code+"/players/"+NET.uid},
  totals(k){let h=0,d=0;const r=S.r;
   for(const p of this.players()){
    if(p.uid===NET.uid){h+=S.alloc[k]||0;d+=S.don[k]?1:0;continue;}
    const a=p.alloc&&p.alloc[r];const dn=p.don&&p.don[r];
    h+=(a&&a[k])||0;d+=(dn&&dn[k])||0;}
   return {h,d};},
  push(){NET.update(this.path(),{["alloc/"+S.r]:S.alloc,["don/"+S.r]:S.don,["palloc/"+S.r]:S.palloc||0});},
  ballotFor(r){const b=r==0?ROOM.ballot0:(ROOM.stage&&ROOM.stage[r-1]&&ROOM.stage[r-1].next);
   setBallot(b);this.push();},
  ready(){S.waiting=true;NET.update(this.path(),{["alloc/"+S.r]:S.alloc,["don/"+S.r]:S.don,["palloc/"+S.r]:S.palloc||0,["ready/"+S.r]:true});render();tryResolve();},
  unready(){if(ROOM.stage&&ROOM.stage[S.r])return;S.waiting=false;NET.update(this.path(),{["ready/"+S.r]:false});render();},
  active(){return this.players().filter(p=>p.online!==false&&p.fig)},
  missing(){return this.active().filter(p=>p.uid!==NET.uid&&!(p.ready&&p.ready[S.r])).map(p=>p.fig)},
  finish(){if(S.finished)return;S.finished=true;
   const Y=2050;NET.update(this.path(),{end:{v:+val(Y,ACT).toFixed(2),sum:Math.round(sum(2026,Y,ACT)),
    own:+(val(Y,ACT)-val(Y,VO)).toFixed(2),cards:Object.keys(S.chosen).length,...myParts()}});},
  endTable(){const ps=this.players();const vo=val(2050,VO);
   const ga=groupAvg("end");const gb=groupAvg("endsum");const okA=ga!=null&&ga<zielT();
   return `<h2>Eure Gruppe</h2><div class="callout"><span class="ic">${okA?"✓":"!"}</span><span>Ihr liegt 2050 im Schnitt bei <b>${ga==null?"–":fmt(ga)+" t"}</b>${gb!=null?`, Budget 2026 bis 2050 im Schnitt ${fmt(gb,0)} t`:""}. ${ga==null?"Noch nicht alle fertig.":`Das sind ${wegP(ga)} % des Wegs zu 0.6 t. ${okA?`Die erste Etappe unter ${fmt(zielT())} t habt ihr geschafft.`:`Bis zur ersten Etappe unter ${fmt(zielT())} t fehlen euch im Schnitt ${fmt(ga-zielT())} t.`}`}</span></div><p class="hint">Alle in der Gruppe profitieren gleich von den angenommenen Vorlagen. Ohne eigene Karten stünde jede Figur 2050 bei ${fmt(vo)} t.</p>
   <table><tr><th>Figur</th><th class="n">2050 pro Jahr</th><th class="n">davon eigene Entscheide</th><th class="n">Budget bis 2050</th><th class="n">Karten</th></tr>
   ${ps.map(p=>`<tr><td><span class="row" style="gap:8px">${figImg(p.fig,1)}${p.fig}</span>${p.uid===NET.uid?" · du":""}</td>${p.end?`<td class="n">${fmt(p.end.v)}</td><td class="n">${sgn(p.end.own)}</td><td class="n">${p.end.sum}</td><td class="n">${p.end.cards}</td>`:`<td colspan="4" class="hint">spielt noch</td>`}</tr>`).join("")}</table>`;},
  leave(){if(UNWATCH)UNWATCH();UNWATCH=null;NET.update(this.path(),{online:false});try{localStorage.removeItem("13t_g_"+code);localStorage.removeItem("13t_lastroom")}catch(e){}G=null;ROOM=null;}
 };
}

/* Testmodus: Testfiguren, die vom Geraet der Spielleitung gesteuert werden. Sie waehlen zufaellig und sind nach 3 bis 8 Sekunden fertig. */
const Bots={pend:{},
 async add(n){if(!G||!ROOM||ROOM.host!==NET.uid)return;const figs=Object.keys(M.FIG);await NET.update("rooms/"+G.code,{test:true});
  const used=G.players().map(p=>p.fig).filter(Boolean);
  for(let i=0;i<n;i++){let order=0;await NET.txn("rooms/"+G.code+"/seq",cur=>{order=cur||0;return order+1;});
   const free=figs.filter(f=>!used.includes(f));if(!free.length)break;const fig=free[0];used.push(fig);
   const bid="test"+Date.now().toString(36)+i;await NET.set("rooms/"+G.code+"/players/"+bid,{color:COLORS[order]||("Nr. "+(order+1)),order,online:true,fig,bot:true});await NET.set("rooms/"+G.code+"/taken/"+fig,bid);}},
 tick(){if(!G||!ROOM||ROOM.host!==NET.uid||S.screen==="lobby"||!ROOM.players)return;const r=S.r;
  const ballot=r==0?ROOM.ballot0:(ROOM.stage&&ROOM.stage[r-1]&&ROOM.stage[r-1].next);
  for(const p of G.players()){if(!p.bot)continue;const path="rooms/"+G.code+"/players/"+p.uid;
   if(ballot&&!(p.ready&&p.ready[r])&&!(ROOM.stage&&ROOM.stage[r])&&!Bots.pend[p.uid+":"+r]){Bots.pend[p.uid+":"+r]=1;
    setTimeout(()=>{if(!G||!ROOM)return;const al={},dn={};ballot.forEach(k=>{al[k]=Math.floor(Math.random()*3);dn[k]=Math.random()<.25?1:0;});
     const now=+(START-r*(START-5)/PER.length-Math.random()).toFixed(2);
     NET.update(path,{["alloc/"+r]:al,["don/"+r]:dn,["palloc/"+r]:Math.random()<.6?1:0,["ready/"+r]:true,now,sumnow:r?Math.round((START+now)/2*(PER[r].a-2026)):0});},3000+Math.random()*5000);}
   if(S.finished&&!p.end&&!Bots.pend[p.uid+":end"]){Bots.pend[p.uid+":end"]=1;const v=+(4.5+Math.random()*3.5).toFixed(2);
    const sm=Math.round(170+Math.random()*60);NET.update(path,{end:{v,sum:sm,own:-+(1+Math.random()*3).toFixed(2),cards:4+Math.floor(Math.random()*6),b:+(sum(2026,2050,NO)-sm).toFixed(1),e:+(val(2050,NO)-v).toFixed(2)}});}}}};

async function tryResolve(){
 if(!G||!ROOM)return;const r=S.r;
 if(ROOM.stage&&ROOM.stage[r])return;
 const act=G.active();
 if(!act.every(p=>p.uid===NET.uid?S.waiting:(p.ready&&p.ready[r])))return;
 const ballot=r==0?ROOM.ballot0:ROOM.stage[r-1].next;
 const adoptedBefore=adoptedFrom(ROOM);
 await NET.txn("rooms/"+G.code+"/stage/"+r,cur=>{
  if(cur)return;  // schon entschieden
  const res=ballot.map(k=>{const c=chance(k),roll=Math.floor(Math.random()*100);return {k,c,ok:roll<c,roll}});
  const ad={...adoptedBefore};res.forEach(x=>{if(x.ok)ad[x.k]=1});
  const contrib={};for(const p of act){const a=p.uid===NET.uid?S.alloc:((p.alloc||{})[r]||{});const dn=p.uid===NET.uid?S.don:((p.don||{})[r]||{});
   const pa=p.uid===NET.uid?(S.palloc||0):((p.palloc||{})[r]||0);
   contrib[p.uid]={fig:p.fig,color:p.color,h:Object.values(a).reduce((x,y)=>x+(y||0),0),d:Object.values(dn).reduce((x,y)=>x+(y||0),0),p:pa};}
  return {res,contrib,next:r<LAST?pickBallot(ad,ballot):[]};
 });
}

function onRoom(){
 if(!ROOM||!G){return;}
 try{Bots.tick()}catch(e){}
 if(S.screen==="lobby"){
  if(ROOM.status==="play"){
   const me=ROOM.players[NET.uid];
   S.mode=ROOM.mode;setMode(ROOM.mode);
   // Wiederbeitritt nach Neuladen: eigenen Spielstand aus diesem Browser holen (UX-Test 21.11.)
   const sv=loadSave("13t_g_"+G.code);if(sv&&sv.fig===me.fig&&sv.r!=null){S=sv;setMode(S.mode);S.lastScr=null;if(!["round","summary","dorf","end","event"].includes(S.screen))S.screen="round";render();onRoom();return;}
   S.fig=me.fig;S.r=0;S.money=M.START[S.fig];beginRound();return;
  }
  render();return;
 }
 S.adopted=adoptedFrom(ROOM);updPdone();
 const st=ROOM.stage&&ROOM.stage[S.r];
 if(S.screen==="round"){
  if(st&&!S.results){
   S.results=st.res;S.waiting=false;setTimeout(()=>{if(S.screen==="round")voteShow(()=>{fx((S.results||[]).some(x=>x.ok)?"yay":"sad");voteScroll();});},50);
   logRound();
   render();return;
  }
  if(S.waiting)tryResolve();
  const y=window.scrollY;render();window.scrollTo(0,y);
 }
 if(S.screen==="end")render();
}

render();
if(typeof location!=="undefined"&&location.hash==="#lehrperson")openTeacher();
