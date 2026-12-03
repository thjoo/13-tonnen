/* ---------- Krisen offen ---------- */
const EVKIND={E1:"Krise",E2:"Krise",E2m:"Krise",E3:"Gelegenheit",E4:"Krise",E5:"Klima",E6:"Klima",E7:"Klima",E8:"Klima",E9:"Historisch"};
const EVGUT=new Set(["Gelegenheit","Historisch"]);
const KLIMA=["E5","E6","E7","E8"];
/* Klimakonferenz (E9, 24.11.2026): kommt in jeder kurzen Partie nach der Runde, die 2035 beginnt (Runde 3).
   Ab dem Folgejahr wird alles, was im Ausland hergestellt wird, zusaetzlich um COPRM pro Jahr sauberer.
   Nur in der kurzen Version (5 Runden), als Ausgleich zur langen (8 Runden). sim3.js, 600 Partien, Ziel halbieren:
   Konferenz kurz 2.5 %, lang keine. Entscheid Thierry 24.11.2026. Erreichungsquoten fuer das Ziel 6 t: siehe Commit-Nachricht und memory.md.
   Betrifft nicht, was in der Schweiz direkt verbrannt oder erzeugt wird (COPEX). Gilt fuer alle, auch «weiter wie bisher». */
function copOn(){return S.mode==="kurz";}
const COPY=2035, COPRM={kurz:0.025,lang:0}, COPEX=new Set(["heiz","auto","flug","strom","oev","oeff","oeffbesch"]);
// Klima-Ereignisse werden haeufiger, je naeher 2050 (Klimaszenarien 2025): von 12 % in Runde 2 bis 50 % in der letzten Runde.
function klimaP(){return LAST?0.12+0.38*Math.max(0,S.r-1)/Math.max(1,LAST-1):0;}
function evHow(e){
 if(e=="E1")return "Trifft dich, weil du ein E-Auto fährst. Nimmst du es in dieser Runde zurück, fällt sie weg.";
 if((e=="E2"||e=="E2m")&&k3())return "Du musst nichts tun.";
 if(e=="E2")return avertTxt("W2",`Abwenden: Wähle in dieser Runde «${T.W2.title}». Die Karte liegt in deiner Auswahl.`);
 if(e=="E2m")return avertTxt("W2b",`Abwenden: Wähle in dieser Runde «${T.W2b.title}». Dann hast du vorher überzeugt. Die Karte liegt in deiner Auswahl.`);
 if(e=="E3")return "Fällt weg, wenn du schon vegetarisch oder vegan isst.";
 if(e=="E4")return avertTxt("C4",`Abwenden: Wähle in dieser Runde «${T.C4.title}». Die Karte liegt in deiner Auswahl.`);
 if(e=="E7"){const can=(S.hand||[]).some(id=>(id=="W2"||id=="W2b")&&S.chosen[id]===undefined&&(!blocked(id)||costG(id)<=S.money&&costH(id)<=freeH()));return "Abwenden kannst du das Niedrigwasser nicht."+(oilHeat()&&can?" Die Geldkosten fallen weg, wenn du in dieser Runde die Heizung ersetzt.":"");}
 if(KLIMA.includes(e))return "Klima-Ereignisse kannst du nicht abwenden. Sie werden häufiger, je wärmer es wird.";
 if(e=="E9")return "Du musst nichts tun. Das passiert in jeder kurzen Partie, ob du etwas änderst oder nicht.";
 return "";}
// Zeigt, ob die Karte zum Abwenden gerade bezahlbar ist (UX-Test 21.11.)
function avertGap(id){if(S.chosen[id]!==undefined||!M.CARDS[id])return "";const g=Math.max(0,costG(id))-moneyFree(),h=costH(id)-freeH(),L=[];
 if(g>0)L.push(`${g} Geld`);if(h>0)L.push(`${h} ${h==1?"Herz":"Herzen"}`);if(!L.length)return "";
 const lk=moneyLock()&&g>0?` (${moneyLock()} Geld sind gesperrt)`:"",nie=g>0&&Math.max(0,costG(id))>S.money+0;
 return `, aber dir fehlen dafür ${L.join(" und ")}${lk}.`+(nie?" Diese Runde kannst du die Krise nicht abwenden.":h>0?" Gib dafür Herzen von anderen Karten oder Vorlagen frei.":"");}
function avertTxt(id,txt){const g=avertGap(id);return g?`Abwenden ginge mit «${T[id].title}»${g}`:txt;}
function evStatus(e){if(S.happened.includes(e))return "schon passiert";if(e===S.nextEvent)return "droht jetzt";if(eventCands().includes(e))return "kann noch kommen";return "betrifft dich nicht";}
function evGame(e){if(e=="E9")return `Ab dem nächsten Jahr wird alles, was im Ausland für dich hergestellt wird, jedes Jahr zusätzlich ${fmt((COPRM[S.mode]||0)*100,1).replace(/\.0$/,"")} % sauberer. Heizen, Autofahren, Fliegen und Strom in der Schweiz betrifft das nicht.`;if((e=="E2"||e=="E2m")&&k3())return "Weil K3 angenommen ist, kommt sicher eine Wärmepumpe. Dank dem Verbot heizt du jetzt erneuerbar.";return T[e].game||"";}
function crisisBody(ne){const t=T[ne],g=evGame(ne);return `<p class="tx">${esc(t.front||t.back)}</p>${g?`<p class="tx"><i>Folge:</i> ${esc(g)}</p>`:""}<p class="how">${esc(evHow(ne))}</p>`;}
function crisisAll(){return `<details><summary>Alle Ereignisse im Spiel</summary><table>${[fig()&&fig().ban.includes("W2")?"E2m":"E2","E4","E1","E3",...KLIMA,...(copOn()?["E9"]:[])].map(e=>`<tr><td>${esc(T[e].title)}</td><td class="hint">${EVKIND[e]}</td><td class="n">${evStatus(e)}</td></tr>`).join("")}</table><p class="hint">Klima-Ereignisse werden häufiger: In dieser Runde kommt mit ${Math.round(klimaP()*100)} % Wahrscheinlichkeit eines.</p></details>`;}
function crisisBigOpen(){return S.screen==="round"&&!S.results&&!S.waiting&&S.nextEvent&&S.nextEvent!=="ruhig"&&S.crisisSeen!==S.r;}
function crisisBigHTML(){if(!crisisBigOpen())return"";const ne=S.nextEvent;
 return `<div class="ovl" onclick="if(event.target===this)crisisAway()"><div class="crisis big" id="crisisBig"><div class="lbl">${ne==="E9"?"Historisch! Nach dieser Runde":EVKIND[ne]+" nach dieser Runde"}</div><h3>${esc(T[ne].title)}</h3>${crisisBody(ne)}<div class="row" style="margin-top:12px"><button class="primary" onclick="crisisAway()">Verstanden</button><span class="hint">${typeof innerWidth!=="undefined"&&innerWidth<1000?"Du findest sie oben in der Runde wieder.":"Du findest sie rechts wieder."}</span></div></div></div>`;}
function crisisAway(){const ov=document.querySelector&&document.querySelector(".ovl");
 const fin=()=>{S.crisisSeen=S.r;fx("bang");render();const slot=document.getElementById&&document.getElementById("crisisSlot");if(slot&&slot.classList)slot.classList.add("landed");};
 if(!ov||!ov.classList||RM()){fin();return;}if(ov.classList.contains("out"))return;ov.classList.add("out");setTimeout(fin,240);}
function crisisHTML(){const ne=S.nextEvent;
 if(!ne||ne==="ruhig")return `<details class="crisis sm" id="crisisSlot"><summary><span class="ic">–</span>Nach dieser Runde: ruhig</summary><p class="tx">Diesmal ist nichts in Sicht.</p>${crisisAll()}</details>`;
 return `<details class="crisis sm" id="crisisSlot"><summary><span class="ic">!</span>${EVKIND[ne]}: <b>${esc(T[ne].title)}</b></summary>${crisisBody(ne)}${crisisAll()}</details>`;}


