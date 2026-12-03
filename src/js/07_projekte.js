/* ---------- Projekte im Quartier (Schwelle statt Würfel) ---------- */
const PROJ={
 P1:{t:"Wärmeverbund im Quartier",d:"Ein Netz mit Holz und Abwärme soll die Öl- und Gasheizungen in deiner Strasse ersetzen. Es kommt nur, wenn genug Leute mitziehen.",mult:{heiz:0.25},
  back:"Ein Wärmeverbund versorgt viele Häuser aus einer zentralen Anlage, oft mit Holz, Abwärme oder Seewasser. Eine Kilowattstunde Wärme aus einem Schweizer Wärmeverbund verursacht im Schnitt rund 66 g CO₂ (ewz), aus einer Ölheizung rund 265 g (BAFU). Im Spiel wird dein Haus angeschlossen, deine Heizung verursacht darum drei Viertel weniger."},
 P2:{t:"Carsharing und Velostation",d:"Beim Bahnhof soll es Autos zum Teilen und eine gedeckte Velostation geben. Dafür braucht es Unterschriften und Leute, die mithelfen.",mult:{auto:0.7},
  back:"Wer Carsharing nutzt, fährt meist weniger Auto, weil jede Fahrt etwas kostet, und viele schaffen das eigene Auto ab. Ein Mobility-Auto ersetzt im Schnitt 18 private Autos (BSS und OST für Mobility, 2025). Pro abgeschafftes Auto rechnet der deutsche Carsharing-Verband mit 0.5 bis 1.2 t weniger Treibhausgasen im Jahr. Im Spiel sinken deine Autoemissionen um 30 Prozent (Modellannahme)."},
 P3:{t:"Solardach auf dem Schulhaus",d:"Eine Genossenschaft will das Schulhausdach mit Solarpanels decken. Wer mitmacht, bezieht den Strom.",mult:{strom:0.6},
  back:"Solarstrom vom eigenen Dach ersetzt Strom aus dem Netz, der im Winter teils aus dem Ausland kommt. Im Spiel sinkt der Stromanteil um 40 Prozent. Das bringt wenig, weil Strom in der Schweiz schon heute fast ohne CO₂ entsteht, vor allem aus Wasserkraft und Kernenergie. Wichtig wird Solarstrom, wenn Heizungen und Autos elektrisch laufen: Dann braucht es viel mehr Strom, und der soll sauber bleiben. Gut gemeint heisst also nicht immer viel Wirkung."},
 P4:{t:"Repair-Café und Tauschbörse",d:"Einmal im Monat reparieren Freiwillige Kleider, Velos und Geräte. Daneben gibt es eine Tauschbörse.",mult:{kleider:0.8,moebel:0.85,elek:0.8},
  back:"Jedes Ding, das länger hält, muss nicht neu hergestellt werden. Das meiste davon entsteht im Ausland. Im Spiel sinken Kleider, Möbel und Elektronik um 15 bis 20 Prozent."},
 P5:{t:"Foodsave-Kühlschrank und Hofladen",d:"Ein öffentlicher Kühlschrank für übrige Lebensmittel und ein Laden mit Gemüse aus der Region.",mult:{waste:0.6,saison:0.7},
  back:"Rund ein Drittel der Lebensmittel geht verloren. Was geteilt statt weggeworfen wird, muss nicht produziert werden. Im Spiel sinken Food Waste und Treibhausgemüse."}};
const PWIN=2, PNEED=2;
/* Projekte (2.12.2026, Rueckmeldung Thierry: brachten zu wenig): Wirkung im Quartier zeigen, gerechnet mit 1000 Menschen,
   die so leben wie die eigene Figur. Waermeverbund und Carsharing staerker, mit Quelle; Solardach bleibt klein, mit Erklaerung. */
const QUARTIER=1000;
function projList(){return G?((ROOM&&ROOM.proj)||[]):(S.projList||[])}
function projOf(r){return projList()[Math.floor(r/PWIN)]}
function projNeed(){return PNEED*(G?G.n():1)}
function projRounds(r){const w=Math.floor(r/PWIN),a=w*PWIN;return [a,Math.min(LAST,a+PWIN-1)]}
function projHist(r){ // Herzen der ganzen Gruppe in Runde r (abgeschlossen)
 if(G){const st=ROOM&&ROOM.stage&&ROOM.stage[r];if(!st||!st.contrib)return null;return Object.values(st.contrib).reduce((s,c)=>s+(c.p||0),0);}
 return S.plog&&S.plog[r]!=null?S.plog[r]:null;}
function projLive(){if(G){let h=0;for(const p of G.players()){if(p.uid===NET.uid){h+=S.palloc||0;continue;}h+=(p.palloc&&p.palloc[S.r])||0;}return h;}return S.palloc||0;}
function projState(r){ // {pid,acc,need,done,doneAt,fail,first,last}
 const pid=projOf(r);if(!pid)return null;const [a,b]=projRounds(r),need=projNeed();let acc=0,doneAt=null;
 for(let q=a;q<=b;q++){const h=projHist(q);if(h==null)break;acc+=h;if(doneAt==null&&acc>=need)doneAt=q;}
 const closed=projHist(b)!=null;
 return {pid,acc,need,done:doneAt!=null,doneAt,fail:closed&&doneAt==null,first:a,last:b};}
function updPdone(){const d={};const ws=Math.ceil(PER.length/PWIN);for(let w=0;w<ws;w++){const s=projState(w*PWIN);if(s&&s.done)d[s.pid]=vorlFrom(s.doneAt);}S.pdone=d;}
function palloc(d){if(S.results||S.waiting)return;const s=projState(S.r);if(!s||s.done)return;
 if(d>0&&(freeH()<=0||s.acc+projLive()>=s.need)){ton("nein");return;}if(d<0&&!(S.palloc>0))return;S.palloc=(S.palloc||0)+d;ton(d>0?"herz":"herzweg");if(d>0)fx("heart");if(G)G.push();render();}
function vProj(pid){const y=vorlFrom(S.r);return val(y,ACT)-val(y,{...ACT,extraProj:pid});}
function projHTML(){
 const s=projState(S.r);if(!s)return"";const p=PROJ[s.pid],live=S.results?0:projLive(),tot=s.acc+live,need=s.need;
 const rleft=s.last-S.r;
 let h=`<div class="lbl">Projekt im Quartier · Runde ${S.r-s.first+1} von ${s.last-s.first+1}</div><h3 style="margin:2px 0 6px">${esc0(p.t)}</h3><p class="tx" style="font-size:14px;margin:0 0 6px">${esc0(p.d)}</p>`;
 if(s.done){h+=`<div class="callout"><span class="ic">✓</span><span>Steht. Wirkt sicher ab ${S.pdone[s.pid]}, für alle${G?" in der Gruppe":""}.</span></div>`;return h+`<hr>`;}
 const pct=Math.min(100,tot/need*100);
 // kompakt (23.11.2026): Balken mit Zahl in einer Zeile, Bedienung und Wirkung in der naechsten
 const pm=`<span class="meta2"><span>bringt dir <b>${sgn(-vProj(s.pid),2)} t</b>/Jahr, dem Quartier rund <b>${fmt(vProj(s.pid)*QUARTIER,0)} t</b></span></span>`;
 h+=`<div class="chrow"><span class="lbl">Herzen${G?" der Gruppe":""}</span><div class="cbar"><i style="width:${pct}%"></i></div><span class="chance">${tot} / ${need}</span></div>`;
 h+=S.results?`<div class="ctl">${pm}</div>`:`<div class="ctl"><button class="small" onclick="palloc(-1)">−</button><span class="mono">${HZ(S.palloc||0)}</span><button class="small" onclick="palloc(1)">+</button>${G?`<span class="hint">davon du</span>`:""}<span style="margin-left:auto">${pm}</span></div>`;
 h+=`<details><summary>Mehr dazu</summary><p>Anders als bei den Vorlagen entscheidet hier nicht der Zufall: Kommen bis Ende ${rleft>0?"nächster Runde":"dieser Runde"} ${need} Herzen zusammen, wird das Projekt gebaut. Das Quartier hat im Spiel rund ${QUARTIER} Menschen; die Zahl fürs Quartier rechnet so, als lebten alle wie du. ${G?`Das sind 2 pro Person, wer wie viel gibt, ist eure Sache.`:`Den Rest übernimmt die Nachbarschaft.`} Sonst scheitert es, und die Herzen sind weg.</p><p>${esc0(p.back)}</p></details>`;
 return h+`<hr>`;}
function projResultHTML(){const s=projState(S.r);if(!s)return"";const p=PROJ[s.pid];
 if(s.done&&s.doneAt===S.r)return `<div class="callout"><span class="ic">✓</span><span>«${esc0(p.t)}» kommt zustande. Wirkt ab ${S.pdone[s.pid]}.</span></div>`;
 if(s.fail)return `<div class="callout"><span class="ic">✗</span><span>«${esc0(p.t)}» ist gescheitert: ${s.acc} von ${s.need} Herzen.</span></div>`;
 if(!s.done)return `<div class="callout"><span class="ic">…</span><span>«${esc0(p.t)}»: ${s.acc} von ${s.need} Herzen. Es fehlen noch ${s.need-s.acc}, nächste Runde ist die letzte Chance.</span></div>`;
 return"";}
function shuffle(a,R=Math.random){return a.map(x=>[R(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);}
function pickProj(){return shuffle(Object.keys(PROJ),rng("proj"));}

