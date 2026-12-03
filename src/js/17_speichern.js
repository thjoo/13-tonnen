/* Stufen */
function pfadBis(y){let s=0;for(let q=2026;q<=y;q++)s+=START+(ZIEL-START)*(q-2026)/24;return s;}

/* Nachbereitung */
const FRAGEN=["Welche Entscheidung hat bei dir am meisten gebracht, und warum gerade diese?","Was war schwierig? Lag es an Herzen, Geld, Zufall oder an deiner Figur?","Was könntest du in deinem Leben selbst entscheiden, was nur mit deiner Familie oder anderen, und was nur über Abstimmungen oder andere Länder? Nenne je ein Beispiel."];
function lsGet(k){try{return localStorage.getItem(k)||""}catch(e){return""}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k)}catch(e){}}
// Gruppenspiel: eigener Spielstand pro Raum, damit Neuladen oder ein gesperrtes Handy nicht alles zuruecksetzt
// Spielstand pro Geraet, allein und in der Gruppe, damit Neuladen oder ein gesperrtes Tablet nicht alles zuruecksetzt.
// SAVEV erhoehen, wenn sich der Aufbau von S aendert: alte Staende werden dann nicht mehr geladen.
const SAVEV=1;
function saveGame(){if(!S||!S.fig||!["round","summary","dorf","end"].includes(S.screen))return;
 try{localStorage.setItem(G?"13t_g_"+G.code:"13t_solo",JSON.stringify({v:SAVEV,S}));if(G)localStorage.setItem("13t_lastroom",G.code)}catch(e){}}
function loadSave(key){try{const o=JSON.parse(localStorage.getItem(key)||"null"),s=o&&o.v===SAVEV&&o.S;
 return s&&M.FIG[s.fig]&&MODES[s.mode]&&Number.isInteger(s.r)&&s.r>=0&&s.r<MODES[s.mode].length?s:null}catch(e){return null}}
function soloSave(){const s=!G&&loadSave("13t_solo");return s&&s.screen!=="end"?s:null}
function resumeSolo(){const s=soloSave();if(!s)return;S=s;setMode(S.mode);S.lastScr=null;
 if(S.dorfFinal){S.dorfFinal=false;S.outroSeen=true;S.screen="end";}else if(S.screen==="dorf")S.screen="summary";
 render();window.scrollTo(0,0);}
function reflectHTML(){return FRAGEN.map((q,i)=>`<div class="ibox"><div class="lbl">Frage ${i+1}</div><p style="margin:4px 0 8px">${q}</p><textarea class="ta" rows="3" aria-label="Antwort auf Frage ${i+1}" oninput="lsSet('13t_q${i}',this.value)">${esc0(lsGet('13t_q'+i))}</textarea></div>`).join("")+`<p class="hint">Deine Antworten bleiben nur in diesem Browser. Für Auftrag 4.3 schreibst du sie ab.</p>`;}
const VEREINFACHT=["Alle Figuren starten beim Schweizer Durchschnitt. Echte Menschen liegen oft weit darüber oder darunter.","Der Wandel um dich herum (1 % pro Jahr, bei Fleisch und Milch 0.5 %) schreibt die Jahre 2000 bis 2023 grob fort. Er kommt von Firmen und von der Klimapolitik anderer Länder, nicht von selbst. In Wirklichkeit geht es nicht in allen Bereichen gleich schnell.","Wie viel eine Vorlage bis 2050 bringt, ist eine Modellannahme. Ob sie angenommen wird, entscheidet ein Würfel.","Folgen der Erwärmung gibt es nur als vier Klima-Ereignisse mit geschätzter Wirkung. Rückkopplungen im Klimasystem fehlen.","Wirkungen werden einfach verrechnet. Den Rebound-Effekt gibt es nur als Ereignis."];

