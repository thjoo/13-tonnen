/* ===== Erweiterungen nach Game-Design-Recherche ===== */
const PFAD=Math.round((START+ZIEL)/2*25);
/* Spielziel (24.11.2026, nach Recherche zu Hoffnung und Wirksamkeit): schwierig, aber erreichbar.
   Simulation (sim3.js, 600 Partien pro Version): kurz −40 % erreichen starke Spiele etwa 80 %, mittlere etwa ein Drittel;
   lang −50 % starke 96 %, mittlere 47 %. 0.6 t bleibt der Horizont, nicht die Messlatte. */
// Ziel 2050 unter 6 t: so viel wie ein Mensch heute im weltweiten Durchschnitt (BAFU: ca. 6 t). Entscheid Thierry 24.11.2026.
// Einordnung im Spiel: Schweiz halbiert bis 2030 (CO2-Gesetz, nur Inland), Weltdurchschnitt heute rund 6 t (BAFU), weltweites Ziel 2050 rund 1 t (−84 % ggü. 2019, BAFU nach IPCC; pro Person eigene Rechnung).
const ZIELT=6.0;
function zielT(){return ZIELT;}
/* 25.11.2026, Entscheid Thierry: Ziel ist ueberall 0.6 t. 6 t ist nur noch die erste Etappe (Punkte, Gruppe).
   Am Schluss kein «erreicht/verfehlt», sondern der Kasten zum Pariser Abkommen und der Anteil des Wegs zu 0.6 t. */
function wegP(a){return Math.max(0,Math.min(100,Math.round((START-a)/(START-ZIEL)*100)));}
function parisHTML(a){const p=wegP(a),ok=a<=ZIEL;
 return `<div class="ibox paris"><div class="lbl">Was das Pariser Abkommen heisst</div>
  <p>2015 haben sich fast alle Staaten der Welt verpflichtet, auch die Schweiz: Die Erwärmung soll deutlich unter 2 °C bleiben, möglichst bei 1.5 °C. Dafür darf die Welt um 2050 unter dem Strich kein CO₂ mehr ausstossen. Die Schweiz hat das 2023 an der Urne bestätigt, mit dem Klimagesetz: Netto-Null bis 2050.</p>
  <p>Für einen Fussabdruck wie den von ${S.fig} heisst das: rund 0.6 t pro Jahr, so viel, wie die Natur wieder aufnehmen kann. ${ok?`${S.fig} ist 2050 bei <b>${fmt(a)} t</b> und damit verträglich.`:`${S.fig} ist 2050 bei <b>${fmt(a)} t</b>. ${p} % des Wegs hat ${S.fig} geschafft. Den Rest schafft man fast nicht allein. Dafür braucht es Politik, Firmen und andere Länder.`}</p>
  <div class="chrow"><span class="lbl">Weg zu 0.6 t</span><div class="cbar"><i style="width:${p}%"></i></div><span class="chance">${p} %</span></div></div>`;}
const ZIELVGL="Zum Vergleich: Die Schweiz will ihren Ausstoss bis 2030 halbieren. Weltweit sollten es 2050 noch rund 1 t pro Person sein.";
const CONTRA={
 K1:"E-Autos sind in der Anschaffung teurer, auf dem Land fehlen Ladestationen. Manche wollen selbst entscheiden, was sie fahren.",
 K2:"Elektrische Lastwagen sind teuer und fahren weniger weit. Transporte und Waren könnten teurer werden.",
 K3:"Ein Verbot greift ins Eigentum ein. Für Hausbesitzer:innen mit wenig Geld bleibt der Ersatz trotz Förderung schwierig.",
 K4:"Kostet Steuergeld. Manche stören sich an Anlagen in Landschaft und Ortsbild.",
 K5:"Höhere Kosten für Firmen. Arbeitsplätze könnten ins Ausland abwandern.",
 K6:"Fliegen wird teurer, auch für Familien. Eine Abgabe nur in der Schweiz bringe wenig, solange andere Länder nicht mitziehen.",
 K7:"Neue Vorschriften für Handel und Gastronomie bedeuten Aufwand und Kontrollen.",
 K8:"Wie viel Platz man bewohnt, sehen viele als Privatsache.",
 K9:"Wer auf dem Land wohnt, braucht oft das Auto. Ausbau von ÖV und Velowegen kostet viel.",
 K10:"Bevormundung beim Essen. Fleischproduzierende Betriebe fürchten um ihren Absatz.",
 K11:"Klimafreundlich bauen kann anfangs teurer sein. Das zahlen die Steuerzahlenden.",
 K12:"Auf Moorböden wächst heute viel Gemüse. Werden sie nass, fällt gutes Ackerland weg, und Bäuerinnen und Bauern müssten entschädigt werden.",
 K15:"Hersteller warnen vor höheren Preisen und weniger neuen Produkten.",
 K17:"Kostet Kantone und Gemeinden Geld und schränkt ihre Freiheit ein. Bei der Armee sollen Sicherheit und Einsatzbereitschaft vorgehen.",
 K16:"Vieles wird teurer, besonders für Haushalte mit wenig Geld, falls die Rückverteilung nicht reicht. Der Grenzausgleich ist kompliziert und kann Handelspartner verärgern."};
const CHAL={keine:{t:"Keine",d:"Normales Spiel."},
 flieger:{t:"Ich fliege weiter",d:"Alle Flugkarten sind gesperrt. Wie weit kommst du ohne?",ban:["I1a","I1b","I5"]},
 politik:{t:"Nur Politik",d:"Du wählst keine eigenen Karten. Alle Herzen gehen ins Engagement.",ban:"alle"},
 knapp:{t:"Knappes Geld",d:"Du bekommst nur das Startgeld, nichts pro Runde."}};
function chalBan(id){const c=CHAL[S.chal||"keine"];return c.ban==="alle"||(c.ban||[]).includes(id)}

/* Ereignisse: Kandidaten, Ankündigung */
function eventCands(){const f=fig(),c=[];
 if((S.chosen.I3!==undefined||S.chosen.I7!==undefined)&&!S.happened.includes("E1"))c.push("E1");
 if(!f.ban.includes("W2")&&!chalBan("W2")&&S.chosen.W2===undefined&&!S.flags.w2locked&&!S.happened.includes("E2")&&S.r<LAST)c.push("E2");
 if(f.ban.includes("W2")&&!f.ban.includes("W2b")&&!chalBan("W2b")&&S.chosen.W2b===undefined&&!S.flags.w2locked&&!S.happened.includes("E2m"))c.push("E2m");
 if(!f.ban.includes("N2")&&!chalBan("N2")&&S.chosen.N2===undefined&&S.chosen.N3===undefined&&!S.happened.includes("E3")&&S.r<LAST)c.push("E3");
 if(S.chosen.C4===undefined&&!S.happened.includes("E4"))c.push("E4");
 for(const e of KLIMA)if(!S.happened.includes(e))c.push(e);
 if(copOn()&&!S.happened.includes("E9"))c.push("E9");
 return c;}
// Ersatzzyklus: Eine Heizung haelt 20 bis 25 Jahre. Hat sie bis zur zweitletzten Runde nicht versagt, geht sie dann sicher kaputt.
function announceEvent(){if(S.r===0){S.nextEvent="ruhig";return;}const R=rng("event");
 if(copOn()&&PER[S.r]&&PER[S.r].a===COPY&&!S.happened.includes("E9")){S.nextEvent="E9";return;}
 const must=["E2","E2m"].find(e=>eventCands().includes(e));if(must&&S.r>=LAST-1){S.nextEvent=must;return;}
 const k=KLIMA.filter(e=>!S.happened.includes(e));
 if(k.length&&R()<klimaP()){S.nextEvent=k[Math.floor(R()*k.length)];return;}
 const c=eventCands().filter(e=>!KLIMA.includes(e)&&e!=="E9");c.push("ruhig");S.nextEvent=c[Math.floor(R()*c.length)];}
const E2WP=0.5; // Anteil erneuerbar beim Heizungsersatz je nach Kanton 16 bis 58 % (EBP 2024)
const AVERT={E2m:"Du hast schon überzeugt: Statt Öl kommt eine Wärmepumpe.",E1:"Du fährst kein E-Auto. Der Rebound trifft dich nicht.",E2:"Deine Heizung ist schon ersetzt. Der Ausfall kostet dich nichts.",E3:"Du isst schon vegetarisch.",E4:"Du kaufst bewusst weniger. Die Aktionen lassen dich kalt."};

/* Pech-Ausgleich */
function bonus(k){let n=0;
 if(G&&ROOM&&ROOM.stage){for(const r in ROOM.stage){if(+r>=S.r)continue;for(const x of (ROOM.stage[r].res||[]))if(x.k===k&&!x.ok)n++;}}
 else n=(S.rejects&&S.rejects[k])||0;
 return Math.min(20,n*10);}

/* Verlaufskurve als Pixelgrafik */
function chartSVG(toYear,opts){
 const nar=typeof innerWidth!=='undefined'&&innerWidth<700,W=nar?360:640,H=200,L=nar?24:34,R=nar?12:22,T=10,B=24,y0=2026,y1=2050,vmax=13.5;
 const q=v=>Math.round(v/2)*2, X=y=>q(L+(y-y0)/(y1-y0)*(W-L-R)), Y=v=>q(T+(1-v/vmax)*(H-T-B)), zp=y=>START+(ZIEL-START)*(y-y0)/(y1-y0);
 const path=(f,to)=>{let d="";for(let y=y0;y<=to;y++){const v=f(y);const x=X(y),x2=X(Math.min(y+1,y1));d+=(y==y0?"M":"L")+x+" "+Y(v)+"L"+x2+" "+Y(v);}return d};
 let g="";
 for(const v of [0,4,8,12]){g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--g5)" stroke-width="1"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" class="ct">${v}</text>`;}
 for(const y of nar?[2026,2035,2050]:[2026,2030,2035,2040,2045,2050])g+=`<text x="${X(y)}" y="${H-6}" text-anchor="middle" class="ct">${y}</text>`;
 g+=`<line x1="${L}" x2="${W-R}" y1="${Y(ZIEL)}" y2="${Y(ZIEL)}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 4"/><text x="${W-R}" y="${Y(ZIEL)-5}" text-anchor="end" class="ct">Ziel 0.6</text>`;
 g+=`<path d="${path(zp,y1)}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="2 4"/>`;
 g+=`<path d="${path(y=>val(y,NO),y1)}" fill="none" stroke="var(--g3)" stroke-width="4" stroke-dasharray="4 4"/>`;
 if(opts&&opts.vo)g+=`<path d="${path(y=>val(y,VO),y1)}" fill="none" stroke="var(--g2)" stroke-width="4"/>`;
 g+=`<path d="${path(y=>val(y,ACT),toYear)}" fill="none" stroke="var(--ink)" stroke-width="4"/>`;
 return `<svg viewBox="0 0 ${W} ${H}" class="chart" shape-rendering="crispEdges" role="img" aria-label="Verlauf des Fussabdrucks">${g}</svg>
 <div class="legend"><span class="k"><i style="background:var(--ink)"></i>du</span>${opts&&opts.vo?`<span class="k"><i style="background:var(--g2)"></i>ohne eigene Karten</span>`:""}<span class="k"><i style="background:var(--g3)"></i>weiter wie bisher</span><span class="k">- - Ziel 0.6 t</span><span class="k">· · Zielpfad</span></div>`;}

