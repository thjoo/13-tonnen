/* ---------- Ablauf ---------- */
const HAND=4;
function income(f,r){if(S.chal=="knapp")return 0;const c=M.INC[f];return c[r%c.length];}
const usedH=()=>Object.values(S.alloc).reduce((a,b)=>a+b,0)+(S.palloc||0);
const freeH=()=>S.hearts-usedH();
const avail=id=>S.chosen[id]===undefined&&!gate(id); // N7 nach N3: ueber excl in mech.py
function drawHand(){
 const pool=Object.keys(M.CARDS).filter(avail),hand=[];
 const take=id=>{if(pool.includes(id)&&!hand.includes(id))hand.push(id)};
 if(S.flags.e2==S.r)take("W2"); if(S.flags.e3==S.r)take("N2");
 if(S.nextEvent=="E2")take("W2"); if(S.nextEvent=="E2m")take("W2b"); if(S.nextEvent=="E4")take("C4");
 const R=rng("hand");
 for(const a of "IWNC"){if(hand.length>=HAND)break;const c=shuffle(pool.filter(k=>k[0]==a&&!hand.includes(k)),R);if(c.length)hand.push(c[0]);}
 for(const k of shuffle(pool.filter(k=>!hand.includes(k)),R)){if(hand.length>=HAND)break;hand.push(k);}
 const ord="IWNC";hand.sort((x,y)=>ord.indexOf(x[0])-ord.indexOf(y[0]));
 S.hand=hand;
}
function startFig(f){ton("figur");S.fig=f;S.r=0;S.money=M.START[f];S.projList=pickProj();beginRound();}
function beginRound(){
 if(S.r===0){LASTFOOT=null;LASTW=null;}
 S.wishH=(wish()&&!wishBroken()&&wishBonusRound(S.r))?1:0;
 S.hearts=3+(S.carry||0)+S.wishH;S.money+=income(S.fig,S.r)+(S.moneyNext||0);if(S.moneyNext)S.freeNote=(S.freeNote?S.freeNote+" ":"")+`Du bekommst ${S.moneyNext} Geld zurück, weil du weniger ausgibst.`;S.moneyNext=0;S.thisRound=[];S.palloc=0;updPdone();announceEvent();drawHand();if(G)G.ballotFor(S.r);else drawBallot();S.results=null;S.event=null;S.waiting=false;S.mstep=1;
 let note=[];
 if(S.adopted.K6!==undefined&&S.adopted.K6<=PER[S.r].a){
  if(S.chosen.I1b!==undefined){S.money+=1;note.push("Flugticketabgabe: Du fliegst nicht mehr und bekommst 1 Geld zurück.");}
  else{const d=Math.min(1,S.money);S.money-=d;note.push("Flugticketabgabe: Du fliegst noch und zahlst 1 Geld.");}
 }
 if(S.freeNote){note.push(S.freeNote);S.freeNote=null;}
 // Hinweise auf der Prozessebene (Review Didaktik 26.11.2026), je hoechstens einmal pro Partie
 const eig=Object.keys(S.chosen);
 if(!S.tipK&&S.r>=1&&S.r<=2&&eig.length&&eig.reduce((s,id)=>s+effOwn(id),0)/eig.length<0.1){S.tipK=1;note.push("Tipp: Deine Karten bringen bisher je weniger als 0.1 t pro Jahr. Schau auf die Zahl auf jeder Karte: Welche bringt am meisten für deine Herzen und dein Geld?");}
 if(!S.tipV&&S.r===2&&CHAL[S.chal||"keine"].ban!=="alle"&&!Object.values(S.myHR||{}).some(o=>Object.values(o).some(x=>x>0))){S.tipV=1;note.push("Tipp: Du hast noch kein Herz für eine Vorlage gesetzt. Eine Vorlage wirkt für alle 9 Mio. Menschen. Vergleich einmal, was sie für die Schweiz bringt und was deine beste Karte bringt.");}
 // Herkunft der Herzen steht im Tooltip des Herz-Chips (mit «!», bis man ihn ansieht), nicht mehr als Hinweis ueber den Karten
 S.heartNote=(S.carry||S.wishH)?"Diese Runde hast du "+S.hearts+" Herzen: 3"+(S.carry?", 1 mitgenommen":"")+(S.wishH?", 1 von deinem Wunsch":"")+".":null;
 S.carry=0;
 S.roundNote=note;
 S.snap[S.r]={y:PER[S.r].a,act:val(PER[S.r].a,ACT),c:bycat(subs(PER[S.r].a,ACT))};
 S.revealed=null;
 if(S.r==0&&(!lsGet("13t_tut")||window.NEUSTART))S.coach=0;
 if(G)NET.update(G.path(),{now:+val(PER[S.r].a,ACT).toFixed(3),sumnow:S.r?Math.round(sum(2026,PER[S.r].a-1,ACT)):0,sumto:PER[S.r].a-1});
 S.screen="round";render();window.scrollTo(0,0);
}
function setBallot(b){S.ballot=b||[];S.alloc={};S.don={};S.ballot.forEach(k=>{S.alloc[k]=0;S.don[k]=0});}
function drawBallot(){setBallot(pickBallot(S.adopted,S.ballot||[],rng("ballot")));}
const SPENDE=2,SPENDEP=15;
function chance(k){
 if(G){const g=G.totals(k);return Math.min(MAXC,Math.round(M.VORL[k].c*100+bonus(k)+g.h*30/G.n()+g.d*SPENDEP/G.n()));}
 return Math.min(MAXC,Math.round(M.VORL[k].c*100)+bonus(k)+S.alloc[k]*30+(S.don[k]?SPENDEP:0))}
function donate(k){if(S.results||S.waiting)return;if(S.don[k]){S.don[k]=0;S.money+=SPENDE;ton("zurueck");}else{if(moneyFree()<SPENDE){ton("nein");return;}S.don[k]=1;S.money-=SPENDE;ton("geld");}if(G)G.push();render();}
function alloc(k,d){if(S.results||S.waiting)return;
 if(d>0&&freeH()<=0){ton("nein");return;}if(d<0&&S.alloc[k]==0)return;S.alloc[k]+=d;ton(d>0?"herz":"herzweg");if(d>0)fx("heart");if(G)G.push();render();}
function mStep(n){if(typeof innerWidth!=='undefined'&&innerWidth>=700)return;const MO=S.mopen||(S.mopen={1:true,2:true});MO[n]=!MO[n];render();const h=document.querySelectorAll('.colhd.mstp')[n-1];if(h&&h.scrollIntoView)h.scrollIntoView({block:'start'});}
/* Abstimmungssonntag: Auszaehlung als kurze Animation */
/* Abstimmungssonntag wie im Fernsehen: Urnenschluss 12 Uhr, Trend, Hochrechnung, Kantone treffen ein, Schlussresultat.
   Die Kantonsresultate werden aus Vorlage und Los berechnet (gleicher Seed fuer alle in der Gruppe). Bei Gesetzen zaehlt das Volksmehr. */
const KT=[["BS",2,0],["BL",3,0],["SH",5,0],["TG",6,0],["JU",1,1],["SO",2,1],["AG",3,1],["ZH",4,1],["SG",5,1],["AR",6,1],["AI",7,1],["NE",1,2],["BE",2,2],["LU",3,2],["ZG",4,2],["SZ",5,2],["GL",6,2],["VD",1,3],["FR",2,3],["OW",3,3],["NW",4,3],["UR",5,3],["GR",6,3],["GE",0,4],["VS",2,4],["TI",4,4]];
const KW={ZH:18,BE:12,LU:4.8,UR:.4,SZ:1.9,OW:.4,NW:.5,GL:.5,ZG:1.5,FR:3.8,SO:3.2,BS:2.2,BL:3.3,SH:1,AR:.6,AI:.2,SG:5.9,GR:2.3,AG:8,TG:3.3,TI:4,VD:9.4,VS:4,NE:2,GE:5.8,JU:.8};
const KB={ZH:3,BE:0,LU:-3,UR:-8,SZ:-10,OW:-9,NW:-8,GL:-7,ZG:-2,FR:2,SO:-4,BS:12,BL:2,SH:-3,AR:-6,AI:-11,SG:-4,GR:-2,AG:-4,TG:-6,TI:-3,VD:5,VS:-6,NE:4,GE:9,JU:3};
const KORD=["AI","AR","OW","NW","UR","GL","JU","SH","ZG","SZ","TG","SO","NE","FR","GR","LU","BL","VS","TI","SG","AG","BS","BE","GE","VD","ZH"];
// Vorlagentyp: Volksinitiativen brauchen Volk und Staende (23 Standesstimmen, Halbkantone halb), Gesetze mit Referendum nur das Volksmehr.
const TYP={K8:"init",K9:"init",K10:"init",K12:"init"};
const HALB=new Set(["OW","NW","BS","BL","AR","AI"]);
function staende(k){let n=0;for(const [c] of KT)if(k[c]>50)n+=HALB.has(c)?0.5:1;return n;}
const stF=n=>String(n).replace(".5","½");
function typTxt(k){return TYP[k]?"Volksinitiative: Volk und Stände müssen Ja sagen.":"Gesetz mit Referendum: Es zählt nur das Volksmehr.";}
function rngS(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function hashS(t){let h=2166136261;for(const ch of String(t)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function urne(x){const R=rngS(hashS(x.k+"|"+x.roll+"|"+S.r+"|"+x.c)),init=!!TYP[x.k];
 let ja=50+(x.c-x.roll-0.5)*0.17+(R()-0.5)*1.2;
 let split=init&&!x.ok&&R()<0.08; // Volk Ja, Staende Nein: real selten (KVI 2020 war die 10. von 637 Vorlagen)
 ja=x.ok||split?Math.max(50.3,ja):Math.min(49.7,ja);if(split)ja=Math.min(ja,52.5);ja=Math.max(28,Math.min(72,ja));
 const nz={};for(const [c] of KT)nz[c]=(R()-0.5)*4;
 const mk=j=>{const k={};let sw=0,sm=0;for(const [c] of KT){k[c]=j+KB[c]+nz[c];sw+=KW[c];sm+=KW[c]*k[c];}const d=j-sm/sw;for(const c in k)k[c]=Math.max(10,Math.min(90,k[c]+d));return k;};
 let k=mk(ja);
 if(init&&x.ok)while(staende(k)<12&&ja<72){ja+=0.5;k=mk(ja);}
 if(split){while(staende(k)>=12&&ja>50.4){ja-=0.3;k=mk(ja);}if(staende(k)>=12){split=false;ja=49.6;k=mk(ja);}}
 const ord=KORD.map((c,i)=>[c,i+R()*4]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]);
 return {ja,k,ord,bet:Math.round(38+R()*16),init,split,st:staende(k)};}
const f1=x=>x.toFixed(1);
function voteShow(done){if(typeof document==="undefined"||!document.body||!document.createElement||!S.results){done&&done();return;}
 const old=document.querySelector(".vov");if(old)old.remove();
 const U=S.results.map(urne),yr=vorlFrom(S.r)-1;
 const o=document.createElement("div");o.className="vov";ton("glocke");
 o.innerHTML=`<div class="vbox urne" role="dialog" aria-modal="true"><div class="vhd"><div><div class="lbl">Abstimmungssonntag ${yr}</div><h2 style="margin:2px 0 0">Die Schweiz stimmt ab</h2></div><div class="vclock" id="vclock">12:00</div></div>
 <div class="vnews"><div class="anchor" id="vanc" style="background-image:url(${SPR.anchor||""})"></div><div class="vsay" id="vsay"><span class="pname">Studio</span><p id="vtick"></p><span class="dnext" id="vnx">▼</span></div></div>
 <div class="vsum" id="vsum" hidden></div><div class="vcols">${S.results.map((x,i)=>`<div class="vrow" data-i="${i}"><div class="vti">${esc(T[x.k].title)}</div>
  <div class="hint vtyp">${typTxt(x.k)}</div><div class="vstat">Umfrage vorher: ${x.c} % Chance auf ein Ja</div>
  <div class="kgrid">${KT.map(([c,gx,gy])=>`<i class="kt" data-k="${c}" style="grid-column:${gx+1};grid-row:${gy+1}">${c}</i>`).join("")}</div>
  <div class="vcount"><div class="vjn"><i class="vj" style="width:0%"></i><b class="v50"></b></div><div class="vnum"><span class="vpct">Ja –</span><span class="vk">0 von 26 Kantonen${TYP[x.k]?" · Stände 0":""}</span></div></div>
  <div class="vres"></div></div>`).join("")}</div>
 <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px"><button class="small" id="vskip">Zum Schlussresultat</button><button class="primary" id="vnext" style="display:none">Weiter</button><button class="primary" id="vgo">Weiter</button></div></div>`;
 document.body.appendChild(o);let fin=false,end=false;const T0=[];const go=()=>{if(fin)return;fin=true;T0.forEach(clearTimeout);o.remove();done&&done();};o.querySelector("#vgo").onclick=go;
 const rows=[...o.querySelectorAll(".vrow")],clock=o.querySelector("#vclock"),tick0=o.querySelector("#vtick"),anc=o.querySelector("#vanc");
 const first=!S.voteSeen;S.voteSeen=1;const SPD=first?32:22,vsay=o.querySelector("#vsay"),nx=o.querySelector("#vnx");
 /* «Weiter» erst beim Schlussresultat, sonst klickt man es weg (Rueckmeldung Thierry 2.12.2026) */
 nx.style.visibility="hidden";o.querySelector("#vgo").style.display="none";
 let sayIv=null,cur=null,wait=null;
 const vnb=o.querySelector("#vnext");const say=(t,next)=>{if(sayIv)clearInterval(sayIv);sayIv=null;wait=null;nx.style.visibility="hidden";vnb.style.display=next&&!fin?"":"none";
  const done=()=>{if(sayIv)clearInterval(sayIv);sayIv=null;cur=null;tick0.textContent=t;anc.classList.remove("talk");if(next&&!fin){wait=next;nx.style.visibility="visible";}};
  if(RM()||fin){done();return;}let n=0;tick0.textContent="";anc.classList.add("talk");cur=done;
  sayIv=setInterval(()=>{if(fin){clearInterval(sayIv);return;}n++;tick0.textContent=t.slice(0,n);if(n>=t.length)done();},SPD);};
 vsay.onclick=()=>{if(cur){cur();return;}if(wait){const f=wait;wait=null;nx.style.visibility="hidden";f();}};vnb.onclick=vsay.onclick;
 const cnt=U.map(()=>({n:0,w:0,s:0,ja:0,st:0}));
 const showK=(i,c)=>{const u=U[i],r=rows[i],t=r.querySelector(`.kt[data-k="${c}"]`);if(!t||t.classList.contains("in"))return;const y=u.k[c];
  t.classList.add("in",y>50?"j":"n");t.title=`${c}: ${f1(y)} % Ja`;const q=cnt[i];q.n++;q.w+=KW[c];q.s+=KW[c]*y;if(y>50){q.ja++;q.st+=HALB.has(c)?0.5:1;}
  const pj=q.s/q.w;ton("kanton");r.querySelector(".vjn").classList.add("on");r.querySelector(".vj").style.width=pj+"%";r.querySelector(".vpct").textContent=`Ja ${f1(pj)} %`;r.querySelector(".vk").textContent=`${q.n} von 26 Kantonen`+(u.init?` · Stände ${stF(q.st)} Ja`:"");};
 const final=()=>{if(end||fin)return;end=true;T0.forEach(clearTimeout);clock.textContent="17:00";ton((S.results||[]).some(x=>x.ok)?"ja":"nein_abst",250);
  U.forEach((u,i)=>{u.ord.forEach(c=>showK(i,c));const r=rows[i],x=S.results[i],q=cnt[i];
   r.querySelector(".vj").style.width=u.ja+"%";r.querySelector(".vpct").textContent=`Ja ${f1(u.ja)} %`;
   r.querySelector(".vstat").textContent=`Schlussresultat · Stimmbeteiligung ${u.bet} %`;
   const res=r.querySelector(".vres");res.className="vres "+(x.ok?"ok":"no");
   res.innerHTML=`${x.ok?"Angenommen":u.split?"Abgelehnt: Ständemehr fehlt":"Abgelehnt"}<span class="hint">${u.init?`Initiative: Volk ${f1(u.ja)} % Ja, Stände ${stF(u.st)} von 23 Ja (nötig sind 12)`:`Gesetz: Es zählt nur das Volksmehr. ${q.ja} von 26 Kantonen sagen Ja`} · Chance vorher ${x.c} %</span>`;});
  const nOk=S.results.filter(x=>x.ok).length;
  try{const sm=o.querySelector("#vsum");if(sm){sm.innerHTML=S.results.map((x,i)=>`<span class="${x.ok?"ok":"no"}"><b>${x.ok?"✓ Angenommen":U[i].split?"✗ Abgelehnt, Ständemehr fehlt":"✗ Abgelehnt"}</b> ${esc(T[x.k].title)}, ${f1(U[i].ja)} % Ja</span>`).join("");sm.hidden=false;}}catch(e){}
  say(nOk===0?"Das Volk hat entschieden: Diesmal kommt nichts durch.":`Das Volk hat entschieden: ${nOk===S.results.length?"Beide Vorlagen sind":"Eine Vorlage ist"} angenommen. ${nOk===S.results.length&&nOk>1?"Sie wirken":"Sie wirkt"} ab ${vorlFrom(S.r)}.`+(U.some(u=>u.split)?" Bei der Initiative sagt das Volk Ja, aber die Mehrheit der Stände fehlt.":""));
  const sk=o.querySelector("#vskip");if(sk)sk.remove();const b=o.querySelector("#vgo");if(b){b.style.display="";b.textContent=S.screen==="round"&&!G?"Weiter ins Dorf":"Weiter";if(!RM()){b.disabled=true;setTimeout(()=>{b.disabled=false;},1500);}}};
 o.querySelector("#vskip").onclick=final;
 if(RM()){final();return;}
 const at=(ms,f)=>T0.push(setTimeout(()=>{if(!fin&&!end)f();},ms));
 const nm=i=>S.results.length>1?(i?"der zweiten":"der ersten"):"der";
 const trend=()=>{clock.textContent="12:30";U.forEach((u,i)=>rows[i].querySelector(".vstat").textContent=Math.abs(u.ja-50)>=3?`Trend: ${u.ja>50?"Ja":"Nein"}`:"Trend: zu knapp");
  return "Erster Trend: "+U.map((u,i)=>Math.abs(u.ja-50)>=3?`Bei ${nm(i)} Vorlage zeichnet sich ein ${u.ja>50?"Ja":"Nein"} ab.`:`Bei ${nm(i)} Vorlage ist es noch zu knapp für einen Trend.`).join(" ");};
 const hoch=()=>{clock.textContent="13:00";U.forEach((u,i)=>rows[i].querySelector(".vstat").textContent=`Hochrechnung: ${Math.round(u.ja)} % Ja (± 2)`);};
 const n=26;
 const kantone=(t0,dt)=>{for(let j=0;j<n;j++)at(t0+j*dt,()=>{const mins=13*60+Math.round((j+1)/n*210);clock.textContent=`${Math.floor(mins/60)}:${String(mins%60).padStart(2,"0")}`;
   U.forEach((u,i)=>showK(i,u.ord[j]));if(j===n-5)say("Jetzt fehlen nur noch die grossen Kantone: Bern, Genf, Waadt und Zürich.");});
  T0.push(setTimeout(()=>{if(!fin)final();},t0+n*dt+700));};
 if(first){
  say(`Grüezi mitenand. Um 12 Uhr haben die Urnen geschlossen, jetzt wird ausgezählt. Vor der Abstimmung sagten die Umfragen ${S.results.map(x=>x.c+" %").join(" und ")} Chance auf ein Ja.`,()=>{
   say(trend(),()=>{hoch();say("Die erste Hochrechnung ist da, sie liegt meist auf zwei Prozent genau. Gleich treffen die Resultate aus den Kantonen ein, zuerst die kleinen und ländlichen.",()=>{
    say("Achtung, die ersten Kantone sind da.");kantone(1200,280);});});});
 }else{
  say("Die Urnen sind zu, gezählt wird.");
  at(1700,()=>say(trend()));at(4200,()=>{hoch();say("Hochrechnung ist da. Jetzt kommen die Kantone.");});kantone(5600,170);
 }}
function voteScroll(){if(typeof innerWidth==='undefined'||innerWidth>=1000||!document.getElementById)return;setTimeout(()=>{const p=document.getElementById('panel');if(p&&p.scrollIntoView)p.scrollIntoView({block:'start',behavior:'smooth'});},120);}
function lostH(){return Math.max(0,freeH()-1);}
function vote(force){
 if(S.coach!=null)coachDone();
 if(!force&&lostH()>0&&!S.waiting){S.askVote=S.r;render();const f=document.getElementById&&document.getElementById("finish2");if(f&&f.focus)f.focus();return;}
 S.askVote=null;
 S.carry=Math.min(1,freeH());
 S.myHR=S.myHR||{};S.myHR[S.r]={};for(const k in S.alloc)S.myHR[S.r][k]=(S.alloc[k]||0)+(S.don&&S.don[k]?1:0);
 if(G){G.ready();return;}
 S.plog[S.r]=projState(S.r)&&!projState(S.r).done?(S.palloc||0):0;updPdone();
 S.results=S.ballot.map(k=>{const c=chance(k),roll=Math.floor(rng("vote|"+k)()*100);const ok=roll<c;
  if(ok)S.adopted[k]=vorlFrom(S.r);else{S.rejects=S.rejects||{};S.rejects[k]=(S.rejects[k]||0)+1;}return {k,c,ok,roll}});
 logRound();
 voteShow(()=>toEvent());
}
function logRound(){S.log.push({r:S.r,cards:[...S.thisRound],votes:S.results,hearts:Object.values(S.alloc).reduce((a,b)=>a+b,0),proj:S.palloc||0,don:Object.values(S.don).reduce((a,b)=>a+b,0)*SPENDE});}
function toEvent(){
 let e=S.nextEvent||"ruhig";
 if(e!=="ruhig"&&!eventCands().includes(e)){S.event="abgewendet";S.averted=e;}
 else{S.event=e;S.averted=null;
  const nextY=vorlFrom(S.r);
  if(e!=="ruhig"){S.happened.push(e);}
  if(e=="E1")S.events.push({id:"E1",from:nextY});
  if(e=="E2"){if(k3()){S.e2Res="wp";S.events.push({id:"E2wp",from:nextY});}else{S.e2Res="oel";S.flags.e2=S.r+1;}}
  if(e=="E2m"){S.e2mRes=k3()||rng("e2m")()<E2WP?"wp":"oel";if(S.e2mRes=="wp")S.events.push({id:"E2wp",from:nextY});else S.flags.w2locked=true;}
  if(e=="E3")S.flags.e3=S.r+1;
  if(e=="E4"){S.money=Math.max(0,S.money-2);S.events.push({id:"E4",from:nextY});}
  if(e=="E9")S.cop=nextY;
  if(KLIMA.includes(e)){const c=evCost(e);if(c)S.money=Math.max(0,S.money-c);S.events.push({id:e,from:nextY,to:nextY+(e=="E6"?0:2)});}}
 S.log[S.log.length-1].event=S.event=="abgewendet"?"abgewendet":S.event;
 if(G)try{const nx=S.r<LAST?PER[S.r+1].a:2051;NET.update(G.path(),{now:+val(Math.min(nx,2050),ACT).toFixed(3),sumnow:Math.round(sum(2026,nx-1,ACT)),sumto:nx-1});}catch(e){}
 startDorf();
}
function nextRound(){
 if(S.flags.e2===S.r&&S.chosen.W2===undefined){if(k3()&&!hasWP()){S.events.push({id:"E2wp",from:vorlFrom(S.r)});S.freeNote=(S.freeNote?S.freeNote+" ":"")+"Die notdürftig reparierte Ölheizung musste ersetzt werden. Dank dem Verbot heizt du jetzt erneuerbar.";}else if(!hasWP())S.flags.w2locked=true;}
 if(S.r<LAST){S.r++;beginRound();}else{S.dorfFinal=true;startDorf();}
}

