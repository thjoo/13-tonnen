/* Zwischenszene: das Dorf, die Zeit vergeht, angenommene Vorlagen und gebaute Projekte */
const FARBE_VOLL=6;
function farbeP(f){return Math.max(0,Math.min(1,(START-f)/(START-FARBE_VOLL)))}
function dorfFoot(own){if(G){const ps=G.players().filter(p=>p.fig&&p.uid!==NET.uid&&typeof p.now=="number").map(p=>p.now);if(ps.length)return (ps.reduce((a,b)=>a+b,0)+own)/(ps.length+1);}return own;}
function dorfVals(){if(S.dorfFinal){const f1=val(2050,ACT);return {a0:2026,nx:2050,f0:START,f1,b0:0,b1:0,p0:0,p1:farbeP(dorfFoot(f1))};}
 const p=PER[S.r],a0=p.a,nx=S.r<LAST?PER[S.r+1].a:2050;
 const f0=S.snap[S.r]?S.snap[S.r].act:val(a0,ACT),f1=val(nx,ACT);
 return {a0,nx,f0,f1,b0:a0>2026?sum(2026,a0-1,ACT):0,b1:sum(2026,nx-1,ACT),p0:farbeP(dorfFoot(f0)),p1:farbeP(dorfFoot(f1))};}
const DORFK=["K1","K2","K3","K4","K7","K9","K12","K15","P2","P3","P4","P5"];
// Auf schmalen Bildschirmen faehrt die Kamera zu jedem neuen Element: dort mehr Zeit lassen
const dorfNarrow=()=>typeof innerWidth!=="undefined"&&innerWidth<1000;
function dorfGap(){return dorfNarrow()?3400:1600}
function dorfAll(){const L=[];for(const k in S.adopted)if(DORFK.includes(k))L.push([k,S.adopted[k]]);for(const k in (S.pdone||{}))if(DORFK.includes(k))L.push([k,S.pdone[k]]);return L.sort((a,b)=>a[1]-b[1]);}
function dorfOn(){const on={},now=typeof performance!=="undefined"?performance.now():0,rm=RM();let i=0;
 if(S.dorfFinal){const fg=dorfNarrow()?2600:1300,lead=dorfNarrow()?1100:500;dorfAll().forEach(([k],j)=>on[k]=rm?0:now+1200+j*fg);window.DORF_FOCUS=Object.keys(on).filter(k=>on[k]>0).sort((a,b)=>on[a]-on[b]).map(k=>({k,t:on[k]-lead}));return on;}
 for(const x of (S.results||[])){if(x.ok&&DORFK.includes(x.k))on[x.k]=rm?0:now+600+i*dorfGap()+300;i++;}
 const ps=projState(S.r);if(ps&&ps.done&&ps.doneAt===S.r&&DORFK.includes(ps.pid))on[ps.pid]=rm?0:now+600+i*dorfGap()+300;
 window.DORF_FOCUS=Object.keys(on).filter(k=>on[k]>0).sort((a,b)=>on[a]-on[b]).map(k=>({k,t:on[k]-(dorfNarrow()?1100:500)}));
 for(const k in S.adopted)if(DORFK.includes(k)&&on[k]===undefined)on[k]=0;
 for(const k in (S.pdone||{}))if(DORFK.includes(k)&&on[k]===undefined&&S.pdone[k]<=(S.r<LAST?PER[S.r+1].a:2050))on[k]=0;
 return on;}
// Kamine: Anteil der ersetzten Heizungen im Dorf (Vorlagen wie K3, Projekte), dazu die eigene Heizung
function smokeOff(y){try{const v=subs(y,VO).heiz;let f=Math.max(0,Math.min(1,1-v/M.BASE.heiz));if(ownActive("W2",y)||ownActive("W2b",y)||S.events.some(e=>e.id=="E2wp"&&e.from<=y))f=Math.min(1,f+0.08);return f;}catch(e){return 0}}
function startDorf(){const d=dorfVals();window.DORF_SMOKEOFF=smokeOff(d.a0);LASTFOOT=d.f1;S.dorfAnim=null;window.DORF_P=d.p0;window.DORF_ON=dorfOn();S.screen="dorf";render();window.scrollTo(0,0);dorfPops();}
const DORFTXT={K1:["Ladestation","Neue Autos fahren elektrisch und laden Strom statt Benzin zu tanken."],
 K2:["E-Lieferwagen","Liefer- und Lastwagen fahren elektrisch. Das senkt den Ausstoss beim Transport der Waren, die du kaufst."],
 K3:["Wärmepumpe","Sie heizt mit Wärme aus der Luft und etwas Strom. Neue Öl- und Gasheizungen gibt es nicht mehr."],
 K4:["Solarzellen","Viele Dächer liefern Strom aus Sonne. Der Strom im Netz wird sauberer."],
 K7:["Foodsave-Kühlschrank","Übrige Lebensmittel werden geteilt statt weggeworfen."],
 K9:["Bushaltestelle","Mehr Bus, Bahn und Velo, halb so viele Autokilometer."],
 K12:["Moor","Ein nasses Moor speichert Kohlenstoff im Boden. Trockengelegt gibt es ihn als CO₂ ab."],
 K15:["Werkstatt","Geräte müssen reparierbar sein. Sie werden geflickt statt ersetzt."],
 P2:["Velostation und Carsharing","Autos werden geteilt, Velos stehen gedeckt beim Bahnhof."],
 P3:["Solardach auf dem Schulhaus","Eine Genossenschaft deckt das Schulhausdach mit Panels."],
 P4:["Repair-Café","Freiwillige reparieren Kleider, Velos und Geräte."],
 P5:["Hofladen","Lebensmittel aus der Region, Übriges kommt in den öffentlichen Kühlschrank."]};
// Wirkung einer angenommenen Vorlage (K) oder eines gebauten Projekts (P) fuer dich und die Schweiz
function dorfVe(k){const y=S.r<LAST?PER[S.r+1].a:2050,P=k[0]==="P",from=P?(S.pdone||{})[k]:S.adopted[k];if(from===undefined)return null;
 const yy=!P&&RAMP[k]?2050:Math.max(y,from),ve=val(yy,{...ACT,without:k})-val(yy,ACT);return {from,ve,ch:P?ve*9:chCH(k)};}
function dorfEff(k){const d=dorfVe(k);if(!d)return "";const {from,ve,ch}=d;
 const hasCh=k[0]==="K"&&M.VORL[k]&&M.VORL[k].ch!=null;
 return Math.abs(ve)<0.0005?(hasCh?`Wirkt ab ${from} für die Schweiz: ${fmt(ch,2)} Mio. t pro Jahr weniger. Für deinen Fussabdruck zählt es nicht.`:(k[0]==="K"?`Wirkt ab ${from}. ${sameTxt(k)||`Für ${S.fig} kaum spürbar.`} Für die Schweiz rund ${fmt(ch,ch<0.1?2:1)} Mio. t pro Jahr weniger${RAMP[k]?" bis 2050":""}.`:`Wirkt ab ${from}. Für ${S.fig} kaum spürbar, weil ${S.fig} davon wenig betroffen ist.`))
  :`Wirkt ab ${from}${RAMP[k]?", schrittweise. Bis 2050":""}: <b>${fmt(ve,ve<0.01?3:2)} t</b> pro Jahr weniger für dich, für die Schweiz rund ${fmt(ch,1)} Mio. t.`;}
function dorfEffShort(k){const d=dorfVe(k);if(!d)return "";const {ve,ch}=d;return Math.abs(ve)<0.0005?(k[0]==="K"&&ch>0.0005?`−${fmt(ch,ch<0.1?2:1)} Mio. t Schweiz`:"für dich kaum spürbar"):`−${fmt(ve,ve<0.01?3:2)} t pro Jahr für dich${RAMP[k]?" (2050)":""}`;}
function dorfBubble(k,box,cls){const T0=DORFTXT[k];if(!T0||!box)return null;const host=document.querySelector(".szene .dorfkopf");if(!host)return null;
 const b=document.createElement("div");b.className="dbub "+(cls||"");b.innerHTML=cls==="pin"?`<b>${T0[0]}</b><span class="ef">${dorfEffShort(k)}</span>`:`<div class="lbl">${k[0]==="P"?"Projekt":"Vorlage"}: ${esc(k[0]==="P"?PROJ[k].t:T[k].title)}</div>${(k[0]==="P"?PROJ[k].t:T[k].title)===T0[0]?"":`<b>${T0[0]}</b>`}<p>${T0[1]}</p><p class="ef">${dorfEff(k)}</p>`;
 host.appendChild(b);const W=host.clientWidth,H=host.clientHeight,bw=b.offsetWidth,bh=b.offsetHeight,cx=box.x+box.w/2;
 const others=cls==="hov"?[]:[...host.querySelectorAll(".dbub.pin")].filter(o=>o!==b).map(o=>[o.offsetLeft,o.offsetTop,o.offsetWidth,o.offsetHeight]);
 const free=(x,y)=>y>=8&&y+bh<=H-4&&!others.some(([ox,oy,ow,oh])=>x<ox+ow+8&&x+bw+8>ox&&y<oy+oh+8&&y+bh+8>oy);
 let best=null;for(const dx of (cls==="hov"?[0]:[0,50,-50,90,-90]))for(const up of [true,false]){let x=Math.max(8,Math.min(W-bw-8,cx-bw/2+dx));const y=up?box.y-bh-10:box.y+box.h+10;if(free(x,y)){best=[x,y,up];break;}}if(!best){const up=box.y-bh-10>=8;best=[Math.max(8,Math.min(W-bw-8,cx-bw/2)),up?box.y-bh-10:box.y+box.h+10,up];}
 const [x,y,up]=best;if(!up)b.classList.add("unten");b.style.left=Math.round(x)+"px";b.style.top=Math.round(y)+"px";
 b.style.setProperty("--ax",Math.round(Math.max(14,Math.min(bw-14,cx-x)))+"px");return b;}
function dorfTap(){const d=document.getElementById&&document.getElementById("dorf");if(!d||d.dataset.tap||!window.dorfHit)return;d.dataset.tap=1;
 d.addEventListener("click",e=>{const r=d.getBoundingClientRect(),h=window.dorfHit((e.clientX-r.left)/UQ(),(e.clientY-r.top)/UQ()),o=document.getElementById("dtap");if(!o)return;
  if(!h||!DORFTXT[h.k]){o.innerHTML="";return;}const T0=DORFTXT[h.k];o.innerHTML=`<div class="ibox"><div class="lbl">${h.k[0]==="P"?"Projekt":"Vorlage"}: ${esc(h.k[0]==="P"?PROJ[h.k].t:T[h.k].title)}</div><b>${T0[0]}</b><p style="margin:4px 0">${T0[1]}</p><p class="hint" style="margin:0">${dorfEff(h.k)}</p></div>`;});}
function dorfPops(){try{dorfTap()}catch(e){}if(typeof performance!=="undefined")(window.DORF_FOCUS||[]).forEach(f=>ton("bauen",Math.max(0,f.t+(dorfNarrow()?1100:500)-performance.now())));if(typeof innerWidth==="undefined"||innerWidth<1000||!document.querySelector)return;
 const host=document.querySelector(".szene .dorfkopf");if(!host||!window.dorfBox)return;
 const now=performance.now(),F=(window.DORF_FOCUS||[]),tok=window.DORF_TOK=(window.DORF_TOK||0)+1;
 F.forEach(f=>{const wait=Math.max(0,f.t+500-now);setTimeout(()=>{if(S.screen!=="dorf"||window.DORF_TOK!==tok)return;const b=dorfBubble(f.k,window.dorfBox(f.k),"pin");if(b)b.dataset.k=f.k;},wait);});
 const d=document.getElementById("dorf");if(!d||d.dataset.hov)return;d.dataset.hov=1;
 d.addEventListener("mousemove",e=>{const r=d.getBoundingClientRect(),h=window.dorfHit&&window.dorfHit((e.clientX-r.left)/UQ(),(e.clientY-r.top)/UQ());
  const old=host.querySelector(".dbub.hov");
  if(old&&(!h||old.dataset.k!==h.k))old.remove();if(h&&!host.querySelector(".dbub.hov")){const b=dorfBubble(h.k,h,"hov");if(b)b.dataset.k=h.k;}
  d.style.cursor=h?"help":"";});
 d.addEventListener("mouseleave",()=>{const o=host.querySelector(".dbub.hov");if(o)o.remove();});}
function dorfItems(){if(S.dorfFinal){const A=dorfAll();if(!A.length)return `<li class="no"><span class="ic">·</span><span>Keine Vorlage und kein Projekt kam durch. Das Dorf hat sich nur durch den Wandel um dich herum verändert.</span></li>`;
  return A.map(([k,y],j)=>`<li class="ok" style="animation-delay:${1200+j*1300}ms"><span class="ic">✓</span><span><b>«${esc(k[0]==="P"?PROJ[k].t:T[k].title)}»</b> seit ${y}</span></li>`).join("");}
 const L=[];
 for(const x of (S.results||[]))if(x.ok&&cheaperBy(x.k).length)L.push(`<li class="no"><span class="ic">↓</span><span>Dank «${esc(T[x.k].title)}» billiger: ${cheaperBy(x.k).map(c=>"«"+esc(T[c].title)+"»").join(", ")}</span></li>`);
 const LB=L.splice(0);
 for(const x of (S.results||[]))L.push(x.ok?`<li class="ok"><span class="ic">✓</span><span><b>«${esc(T[x.k].title)}»</b> angenommen. Wirkt ab ${S.adopted[x.k]}${RAMP[x.k]?", schrittweise bis "+(S.adopted[x.k]+RAMP[x.k]-1):""}.</span></li>`:`<li class="no"><span class="ic">✗</span><span>«${esc(T[x.k].title)}» abgelehnt.</span></li>`);
 const ps=projState(S.r);if(ps&&ps.fail&&S.r===ps.last)L.push(`<li class="no"><span class="ic">✗</span><span>Projekt «${esc(PROJ[ps.pid].t)}» gescheitert: ${ps.acc} von ${ps.need} Herzen.</span></li>`);
 if(ps&&ps.done&&ps.doneAt===S.r)L.push(`<li class="ok"><span class="ic">✓</span><span><b>«${esc(PROJ[ps.pid].t)}»</b> gebaut. Wirkt ab ${S.pdone[ps.pid]}.</span></li>`);
 L.push(...LB);
 if(!L.some(x=>x.includes('class="ok"')))L.push(`<li class="no"><span class="ic">·</span><span>Im Dorf ändert sich nur, was ohnehin passiert: der Wandel um dich herum.</span></li>`);
 return L.map((x,i)=>x.replace("<li ",`<li style="animation-delay:${600+i*dorfGap()}ms" `)).join("");}
function viewDorf(){const d=dorfVals();
 const B=S.dorfFinal?`<span>2026 bis 2050</span><button class="primary" onclick="toEnd()">Zur Auswertung</button>`:`<span>Die Zeit vergeht: ${PER[S.r].l}</span><button class="primary" onclick="toSummary()">Weiter zur Bilanz</button>`;
 return header()+`<div class="szene"><div class="dorfkopf"><div class="dorf" id="dorf"></div><h1 class="dtitel" aria-live="polite"><span class="o" id="szj1">${d.a0}</span><span class="f" id="szj2">${d.a0}</span></h1></div>
 <div class="wrap"><div class="layout half sz-info"><div><div class="lbl">${S.dorfFinal?"Was sich bis 2050 verändert hat":"Was sich im Dorf verändert"}</div><ul class="szl">${dorfItems()}</ul><p class="hint lapo">Fahre über eine Massnahme im Dorf.</p><p class="hint tapo">Tippe auf eine Massnahme im Dorf, dann erscheint hier die Erklärung.</p><div id="dtap"></div></div>
 <div><div class="lbl">Farbe im Dorf</div><div class="bmeter"><i id="szf" style="width:${(d.p0*100).toFixed(1)}%"></i></div>
 <div class="szscale"><span>${fmt(START)} t: grau</span><span>${FARBE_VOLL} t: ganz farbig</span></div><p class="hint">Ganz farbig wird das Dorf schon bei ${FARBE_VOLL} t${G?", der ersten Etappe der Gruppe":""}. Verträglich wären erst 0.6 t.</p></div></div></div></div>
 <div class="actbar"><div class="in">${B}</div></div>`;}
function toEnd(){S.dorfFinal=false;S.screen="end";if(S.outroSeen)fx("end");render();window.scrollTo(0,0);if(!S.outroSeen)startOutro();}
function dorfTween(){const key=S.dorfFinal?"F":S.r;if(S.dorfAnim===key)return;S.dorfAnim=key;const d=dorfVals(),DUR=S.dorfFinal?6000:3200,t0=typeof performance!=="undefined"?performance.now():0,ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const set=t=>{const e=ez(t),yr=Math.round(d.a0+(d.nx-d.a0)*e),q=id=>document.getElementById(id);
  for(const id of ["szj1","szj2"]){const el=q(id);if(el)el.textContent=yr;}
  const fv=q("footv");if(fv)fv.textContent=fmt(d.f0+(d.f1-d.f0)*e)+" t";
  const bv=q("budv");if(bv)bv.textContent=fmt(d.b0+(d.b1-d.b0)*e,0)+" t";
  if(set.y!==yr){set.y=yr;window.DORF_SMOKEOFF=smokeOff(yr);}
  const pv=d.p0+(d.p1-d.p0)*e;window.DORF_P=pv;const sf=q("szf");if(sf&&sf.style)sf.style.width=(pv*100).toFixed(1)+"%";
  if(window.dorfRender&&RM())window.dorfRender();};
 if(typeof requestAnimationFrame==="undefined"||typeof performance==="undefined"||RM()){set(1);return;}
 set(0);const step=n=>{if(S.screen!=="dorf")return;const t=Math.min(1,(n-t0)/DUR);set(t);if(t<1)requestAnimationFrame(step);
  else{const fd=document.getElementById("fdelta");if(fd){fd.textContent=sgn(d.f1-d.f0)+" t";fd.classList.remove("go");void fd.offsetWidth;fd.classList.add("go");}}};
 requestAnimationFrame(step);}

/* Intro: Figur geht durchs Dorf, bleibt stehen und erzaehlt (Dialogbox wie in Pixel-RPGs) */
const INTRO=[n=>`Hoi, ich bin ${n}! In unserem Dorf verursacht jede Person rund 13 Tonnen Treibhausgase pro Jahr, gerechnet in CO₂-Äquivalenten.`,
 n=>`Woher? Einiges verbrennen wir direkt. Das meiste steckt in dem, was für uns hergestellt wird, oft im Ausland.`,
 n=>`Verträglich wären 0.6 Tonnen. Bis 2050 müssen wir also gewaltig runter.`,
 n=>`Du spielst eine Figur. Pro Runde hast du 3 Herzen für Mühe und Verzicht: für Karten in deinem Alltag oder für Vorlagen und Projekte. Geld brauchst du für Anschaffungen.`,
 n=>`Angenommene Vorlagen und Projekte werden im Dorf gebaut, zum Beispiel Solardächer. Dein Ziel: so nah wie möglich an 0.6 Tonnen. Eine erste Etappe sind 6 Tonnen, so viel stösst ein Mensch heute im weltweiten Durchschnitt aus. Los geht's!`];
const IST=[{x:1400},{x:1475},{x:1550},{x:1730,on:["K12","K4"],p:.25},{x:1905,on:["P4","K3"],p:.6}],IX0=1290;
function startIntro(){S.intro=null;S.screen="intro";render();window.scrollTo(0,0);}
function introInit(){if(S.intro)return;S.intro={n:["Lia","Noah","Ruth","Elif","Daniel"][Math.floor(Math.random()*5)],i:0,ph:"walk",typ:0};
 window.DORF_FOLLOW=S.intro.n;window.DORF_WALK0=IX0;window.DORF_WALK=IST[0].x;window.DORF_P=0;window.DORF_ON={};window.DORF_FOCUS=[];
 if(!window.__ikey&&typeof addEventListener!=="undefined"){window.__ikey=1;addEventListener("keydown",e=>{if(S.screen==="intro"&&(e.key===" "||e.key==="Enter")){e.preventDefault();introNext();}});}}
function viewIntro(){introInit();const I=S.intro;setTimeout(introTick,0);
 return `<div class="szene intro"><div class="iframe"><div class="dorfkopf"><div class="dorf" id="dorf" onclick="introNext()"></div><div class="pbub" id="pbub" onclick="introNext()"><div class="pname">${I.n}</div><p id="dtxt"></p><div class="ibar" id="dbar">${(()=>{const d=M.BASE.heiz+M.BASE.auto+M.BASE.flug,g=M.BASE.oeff+M.BASE.oeffbesch,k=START-d-g,P=[[d,"direkt verbrannt: Heizung, Auto, Flüge"],[k,"Essen, Wohnen, Dinge"],[g,"gemeinsam: Schulen, Spitäler, Strassen"]];return `<div class="dseg">${P.map(p=>`<i style="flex:${p[0]}"></i>`).join("")}</div>${P.map((p,j)=>`<div class="dleg"><i class="c${j}"></i><b>${fmt(p[0])} t</b><span>${p[1]}</span></div>`).join("")}`;})()}</div><span class="dnext" id="dnext">▼</span></div></div>
 <div class="introbar"><div class="idots">${INTRO.map((_,j)=>`<i class="${j<=I.i?"on":""}"></i>`).join("")}</div><div class="row"><button onclick="introEnd()">Überspringen</button><button class="primary" id="igo" onclick="introNext()">Weiter</button></div></div></div></div>`;}
function introNext(){const I=S.intro;if(!I)return;
 if(I.ph==="walk"){if(window.dorfSkipWalk)window.dorfSkipWalk();return;}
 if(I.ph==="type"){I.typ=1e9;return;}
 if(I.ph!=="done")return;
 if(I.i>=INTRO.length-1)return introEnd();
 I.i++;ton("seite");I.ph="walk";window.DORF_WALK=IST[I.i].x;const t=document.getElementById("dtxt");if(t)t.textContent="";const b0=document.getElementById("pbub");if(b0)b0.classList.remove("on");
 document.querySelectorAll(".idots i").forEach((d,j)=>d.classList.toggle("on",j<=I.i));}
function introDone(anim){lsSet("13t_intro","1");window.DORF_FOLLOW=null;window.DORF_WALK=null;window.DORF_WALK0=null;window.DORF_OUT=null;window.DORF_P=0;window.DORF_ON={};S.intro=null;S.introOut=0;S.screen="start";render();window.scrollTo(0,0);
 if(anim&&document.querySelector){const hd=document.querySelector("header.dorfkopf"),w=document.querySelector(".wrap");if(hd)hd.classList.add("drop");if(w)w.classList.add("fadein");}}
/* Abschluss: Verbesserungen verschwinden, Dorf wird grau, rutscht nach oben, wird breit und flach wie der Header; dann faellt der Titel herab. */
function introEnd(){if(S.introOut)return;const fr=document.querySelector&&document.querySelector(".szene.intro .iframe"),kopf=fr&&fr.querySelector(".dorfkopf");
 if(!fr||!kopf||RM()||typeof requestAnimationFrame==="undefined"){introDone(false);return;}
 S.introOut=1;window.scrollTo(0,0);const q=UQ(),r0=fr.getBoundingClientRect(),ds0=+getComputedStyle(kopf).getPropertyValue("--ds")||1.4;
 const ds1=+getComputedStyle(document.documentElement).getPropertyValue("--ds")||.75,W1=innerWidth/(window.UIZ||1),P0=+(window.DORF_P||0);
 window.DORF_FOLLOW=null;window.DORF_WALK=null;window.DORF_OUT=performance.now();
 const bb=document.getElementById("pbub");if(bb)bb.classList.remove("on");
 fr.closest(".szene").classList.add("iout");kopf.classList.add("nosnap");
 const L0=r0.left/q,T0=r0.top/q,W0=r0.width/q;Object.assign(fr.style,{position:"fixed",left:L0+"px",top:T0+"px",width:W0+"px",margin:0,zIndex:50});
 const t0=performance.now(),ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,cl=x=>Math.max(0,Math.min(1,x));
 const step=()=>{if(S.screen!=="intro")return;const t=performance.now()-t0;
  window.DORF_P=P0*(1-cl((t-250)/700));
  const f=ease(cl((t-700)/1000));fr.style.left=(L0*(1-f))+"px";fr.style.top=(T0*(1-f))+"px";fr.style.width=(W0+(W1-W0)*f)+"px";
  kopf.style.setProperty("--ds",String(ds0+(ds1-ds0)*f));dispatchEvent(new Event("resize"));
  if(t<1750)requestAnimationFrame(step);else introDone(true);};
 requestAnimationFrame(step);}
function schritte(o){const n=performance.now();if(o.ph==="walk"&&!RM()&&n-(o.st||0)>340){o.st=n;ton("schritt");}}
function introTick(){if(S.screen!=="intro"||!S.intro)return;const I=S.intro,now=performance.now();
 const bb=document.getElementById("pbub"),t=document.getElementById("dtxt"),nx=document.getElementById("dnext"),go=document.getElementById("igo");
 if(I.ph==="walk"&&window.dorfArrived&&window.dorfArrived()){I.ph="type";I.typ=0;I.t0=now+250;const st=IST[I.i];
  if(st.on)st.on.forEach((k,j)=>{window.DORF_ON[k]=now+500+j*350;ton("bauen",500+j*350);});
  if(st.p){const t0=now,p0=window.DORF_P||0;const f=n=>{if(S.screen!=="intro")return;const q=Math.min(1,(n-t0)/1800);window.DORF_P=p0+(st.p-p0)*q;if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f);}}
 if(I.ph==="type"){const full=INTRO[I.i](I.n);I.typ=Math.max(I.typ,Math.floor((now-I.t0)/30));const n=Math.max(0,Math.min(full.length,I.typ));if(t&&t.textContent.length!==n)t.textContent=full.slice(0,n);if(n>=full.length)I.ph="done";}
 schritte(I);if(bb)bb.classList.toggle("on",I.ph!=="walk");
 if(nx)nx.style.visibility=I.ph==="done"?"visible":"hidden";
 const db=document.getElementById("dbar");if(db)db.classList.toggle("on",I.i===1&&I.ph!=="walk");
 if(go){go.textContent=I.ph==="done"&&I.i>=INTRO.length-1?"Los geht's":"Weiter";}
 const p=window.dorfEnt&&window.dorfEnt();
 if(bb&&p&&bb.parentElement){const W=bb.parentElement.clientWidth,bw=bb.offsetWidth,bh=bb.offsetHeight;let x=Math.max(8,Math.min(W-bw-8,p.x-bw/2)),y=Math.max(8,p.y-bh-16);
  bb.style.left=Math.round(x)+"px";bb.style.top=Math.round(y)+"px";bb.style.setProperty("--ax",Math.round(Math.max(18,Math.min(bw-18,p.x-x)))+"px");}
 requestAnimationFrame(introTick);}

