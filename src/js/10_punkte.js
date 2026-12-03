/* ---------- Punkte (Bestenliste am 24.11.2026 entfernt, Eintraege bleiben in Firebase) ---------- */
// S (Review Didaktik 26.11.2026): Wirkung fuer die ganze Schweiz zaehlt mit. Bots (je 150 Partien): nur eigene Karten und nur Politik
// kommen damit etwa gleich hoch (kurz 940 und 925, lang 1290 und 1410 Punkte), beides zusammen kurz am hoechsten. Vorher holte Politik allein rund 30 % weniger.
const PTS={B:5,E:100,V:25,P:40,S:20,ZIEL:100};
function chMio(){return Math.max(0,(val(2050,NO)-val(2050,VO))*9);}
function myParts(){const a=val(2050,ACT),no=val(2050,NO);
 return {b:+(sum(2026,2050,NO)-sum(2026,2050,ACT)).toFixed(1),e:+(no-a).toFixed(2),m:S.money+(S.moneyNext||0)};}
function scoreOf(o){ // o: {b,e,m (Schnitt pro Person), v,p (Gruppe), ziel}
 const r={B:Math.round(o.b*PTS.B),E:Math.round(o.e*PTS.E),V:o.v*PTS.V,P:o.p*PTS.P,S:Math.round((o.s||0)*PTS.S),Z:o.ziel?PTS.ZIEL:0};
 r.tot=Math.max(0,r.B+r.E+r.V+r.P+r.S+r.Z);return r;}
function scoreNow(){ // null, wenn in der Gruppe noch nicht alle fertig sind
 const v=Object.keys(S.adopted).length,p=Object.keys(S.pdone||{}).length;
 const s=+chMio().toFixed(1);
 if(!G){const x=myParts();return {n:1,...x,v,p,s,ziel:false};}
 const ps=G.players().filter(q=>q.fig);if(ps.some(q=>!q.end||q.end.b==null))return null;
 const av=k=>ps.reduce((s,q)=>s+q.end[k],0)/ps.length;
 const ga=groupAvg("end");
 return {n:ps.length,b:av("b"),e:av("e"),m:av("m"),v,p,s,ziel:ga!=null&&ga<zielT()};}
function scoreHTML(){const o=scoreNow();
 if(!o)return `<div class="sec"><h2>Punkte</h2></div><p class="hint">Sobald alle fertig sind, rechnet das Spiel eure Punkte.</p>`;
 const sc=scoreOf(o),n=o.n;
 const per=n>1?" im Schnitt pro Person":"";
 return `<div class="sec"><h2>Punkte</h2><p class="sub">${n>1?`Eure Gruppe zu ${n}: Gezählt wird der Schnitt pro Person und die gemeinsame Leistung.`:"Gezählt wird, was du gespart hast, wo du 2050 stehst und was deine Vorlagen für die ganze Schweiz bringen."}</p></div>
 <table class="pts"><tr><td>Treibhausgase gespart 2026 bis 2050${per}, gegenüber «weiter wie bisher»</td><td class="n">${fmt(o.b,0)} t × ${PTS.B}</td><td class="n">${sc.B}</td></tr>
 <tr><td>2050 unter «weiter wie bisher»${per}</td><td class="n">${fmt(o.e)} t × ${PTS.E}</td><td class="n">${sc.E}</td></tr>
 <tr><td>Angenommene Vorlagen</td><td class="n">${o.v} × ${PTS.V}</td><td class="n">${sc.V}</td></tr>
 <tr><td>Was die Vorlagen der Schweiz 2050 sparen, für alle 9 Mio. Menschen</td><td class="n">${fmt(o.s)} Mio. t × ${PTS.S}</td><td class="n">${sc.S}</td></tr>
 <tr><td>Projekte im Quartier</td><td class="n">${o.p} × ${PTS.P}</td><td class="n">${sc.P}</td></tr>
 ${n>1?`<tr><td>Erste Etappe als Gruppe (im Schnitt unter ${fmt(zielT())} t)</td><td class="n">${o.ziel?"ja":"nein"}</td><td class="n">${sc.Z}</td></tr>`:""}
 <tr class="sum"><td>Total</td><td></td><td class="n">${sc.tot}</td></tr></table>
`;}

