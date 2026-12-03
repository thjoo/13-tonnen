/* Lehrpersonen-Ansicht */
let TROOMS=null;
async function openTeacher(){S.screen="teacher";render();try{await netInit();NET.watch("rooms",v=>{TROOMS=v||{};render()});}catch(e){S.netErr="Verbindung nicht möglich.";render();}}
function viewTeacher(){
 const f=(S.tfilter||"").toUpperCase();
 const DAY=864e5,now=Date.now(),all=Object.entries(TROOMS||{}).filter(([c,r])=>!r.createdAt||now-r.createdAt<DAY),nTest=all.filter(([c,r])=>r.test).length;
 const rooms=all.filter(([c,r])=>(S.tshowTest||!r.test)&&(!f||String(r.klasse||"").toUpperCase()==f)).sort((a,b)=>(b[1].createdAt||0)-(a[1].createdAt||0));
 const row=([code,r])=>{const ps=Object.values(r.players||{}).filter(p=>p.fig);const ad=adoptedFrom(r);
  const ends=ps.filter(p=>p.end).map(p=>p.end.v);const av=ends.length?ends.reduce((a,b)=>a+b,0)/ends.length:null;const sums=ps.filter(p=>p.end).map(p=>p.end.sum);const avs=sums.length?sums.reduce((a,b)=>a+b,0)/sums.length:null;
  let hz=0;for(const p of ps)for(const k in (p.alloc||{}))for(const x in p.alloc[k])hz+=p.alloc[k][x]||0;
  return `<tr><td class="mono">${esc0(code)}</td><td>${esc0(r.klasse||"–")}</td><td>${r.mode=="lang"?"lang":"kurz"}</td><td>${r.status=="play"?(ends.length==ps.length&&ps.length?"fertig":"spielt"):"Lobby"}${r.test?' <span class="hint">Test</span>':""}</td><td>${esc0(ps.map(p=>p.fig).join(", "))}</td><td class="n">${av==null?"–":fmt(av)}</td><td class="n">${avs==null?"–":fmt(avs,0)}</td><td class="n">${hz}</td><td>${Object.keys(ad).filter(k=>T[k]).map(k=>esc(T[k].title)).join(", ")||"–"}</td></tr>`;};
 return `<div class="wrap"><div class="lbl">13 Tonnen · Lehrperson</div><h1 style="margin:4px 0 10px">Übersicht der Räume</h1>
 <p class="sub">Alle Gruppenräume der letzten 24 Stunden, live. Einzelspiele erscheinen hier nicht. Filtere nach dem Klassenkürzel, das beim Eröffnen eingegeben wurde.</p>
 <p class="hint">Tipp für Einzelspiele: Hängt ihr <b>?spiel=4A</b> an die Adresse an, bekommen alle dieselben Abstimmungen, Würfe und Ereignisse. Die Karten sind nur bei gleicher Figur und gleichen Entscheiden gleich. So lassen sich die Entscheide in der Nachbesprechung direkt vergleichen.</p>
 <div class="row"><input class="codein" style="width:9em" placeholder="KLASSE" value="${esc0(S.tfilter||"")}" onchange="S.tfilter=this.value;render()"><button onclick="S.screen='start';render()">Zurück</button>${nTest?`<label class="hint"><input type="checkbox" ${S.tshowTest?"checked":""} onchange="S.tshowTest=this.checked;render()"> Testräume zeigen (${nTest})</label>`:""}</div>
 ${S.netErr?`<div class="callout"><span class="ic">!</span><span>${esc0(S.netErr)}</span></div>`:""}
 <div class="sec"></div><div style="overflow-x:auto;-webkit-overflow-scrolling:touch"><table style="min-width:760px"><tr><th>Raum</th><th>Klasse</th><th>Version</th><th>Stand</th><th>Figuren</th><th class="n">Ø 2050</th><th class="n">Ø Budget</th><th class="n">Herzen Engagement</th><th>Angenommene Vorlagen</th></tr>${rooms.map(row).join("")||`<tr><td colspan="9" class="hint">${TROOMS==null?"Lade …":"Keine Räume."}</td></tr>`}</table></div>
 <div class="sec"><h2>Nachbesprechung in drei Schritten</h2></div>
 <div class="callout"><span class="ic">1</span><span><b>Erleben schildern.</b> Wie ging es euch? Wo war es knapp, wo frustrierend?</span></div>
 <div class="callout"><span class="ic">2</span><span><b>Analysieren.</b> Was brachte am meisten: eigene Karten oder Vorlagen? Warum kam keine Gruppe auf 0.6 t?</span></div>
 <div class="callout"><span class="ic">3</span><span><b>Übertragen.</b> Welche Vorlagen gibt es in der Schweiz wirklich? Was vereinfacht das Spiel?</span></div></div>`;}

