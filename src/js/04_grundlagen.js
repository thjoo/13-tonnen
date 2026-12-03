const MODES={kurz:[[2026,2029],[2030,2034],[2035,2039],[2040,2044],[2045,2050]],lang:[[2026,2028],[2029,2031],[2032,2034],[2035,2037],[2038,2040],[2041,2043],[2044,2046],[2047,2050]]};
let PER=[],LAST=3;
function setMode(m){PER=MODES[m].map(([a,b])=>({a,b,l:a+" bis "+b}));LAST=PER.length-1;}
setMode("kurz");
// Wandel um dich herum: Fabriken, Landwirtschaft, Strom und Staat werden sauberer, auch dank Klimapolitik anderer Laender.
// Rund 1 % pro Jahr (BAFU/EBP 2025: Ausland-Anteil 2000-2023 -15 %, Inland -37 %). Was du selbst entscheidest
// (Heizung, Auto, Fluege), sinkt nicht von selbst: das geht nur ueber Karten, Ereignisse und Vorlagen.
// Fleisch und Milch nur 0.5 %: die Emissionen pro Kilo sinken in der Landwirtschaft langsam (FAO), zuletzt kaum (PNAS 2024).
const TREND=0.010, TRENDF=0.005, FOODSLOW=new Set(["fleisch","milch"]), OWNFIX=new Set(["heiz","auto","flug"]), START=12.8, ZIEL=0.6, MAXC=95;
const CATS=Object.keys(M.CAT);
const KEYCAT={};CATS.forEach(c=>M.CAT[c].forEach(k=>KEYCAT[k]=c));
const REASON={
 I6:"Über das Auto entscheiden deine Eltern.",I2:"Über das Auto entscheiden deine Eltern.",I3:"Über das Auto entscheiden deine Eltern. Probier es mit «Eltern vom E-Auto überzeugen».",I7:"Das Auto gehört dir, du entscheidest direkt.",I4:"Über das Auto entscheiden deine Eltern.",
 W2:"Du besitzt das Haus nicht. Probier es mit «Eltern oder Vermieterin überzeugen».",W3:"Du besitzt das Haus nicht.",
 W4:"Du wohnst bei deinen Eltern und kannst nicht einfach umziehen.",N3:"Vegan kommt für Noah nicht in Frage.",
 W2b:"Das Haus gehört dir, du entscheidest direkt (W2)."};
const fmt=(x,d=1)=>(Math.abs(x)<0.05&&d==1?0:x).toFixed(d);
const sgn=(x,d=1)=>{const v=+x.toFixed(d);return (v>0?"+":v<0?"−":"±")+Math.abs(v).toFixed(d)};
const strat=id=>{const h=T[id].head;return ["Suffizienz","Effizienz","Konsistenz"].find(s=>h.includes(s))||""};
// Strategie-Etikett mit Erklaerung beim Darueberfahren oder Antippen
const STRATTIP={Suffizienz:"Suffizienz: weniger brauchen. Du verzichtest auf etwas oder brauchst weniger davon, zum Beispiel weniger fliegen oder kleiner wohnen.",
 Effizienz:"Effizienz: gleich viel mit weniger Energie. Du brauchst gleich viel, aber es braucht weniger Energie dafür, zum Beispiel sparsame Geräte oder ein gedämmtes Haus.",
 Konsistenz:"Konsistenz: anders herstellen. Du brauchst gleich viel, aber aus sauberen Quellen, zum Beispiel Strom aus Sonne und Wind statt Heizöl und Benzin."};
const stratTag=id=>{const s=strat(id);return s?`<span class="stag tip" tabindex="0" data-tip="${STRATTIP[s]}">${s}</span>`:""};
const NAMES=s=>String(s).replace(/«?\b(I1a|I1b|W2b|[IWNCKE]\d+)\b»?/g,(m,id)=>T[id]?"«"+T[id].title+"»":m);
const esc0=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const esc=s=>esc0(NAMES(s));
/* Alles, was aus der Datenbank kommt, wird bereinigt: keine Zeichen, mit denen sich HTML oder Code einschleusen liesse. */
const CL=v=>typeof v==="string"?v.replace(/[<>"'`&\\]/g,""):Array.isArray(v)?v.map(CL):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).filter(([k])=>!/[<>"'`&\\\s]/.test(k)).map(([k,x])=>[k,CL(x)])):v;

/* Ganze Seite an den Bildschirm anpassen (ab 700 px Breite). UZF: wie stark Mauskoordinaten mitskaliert sind. */
function uiZoom(){if(typeof document==="undefined"||!document.documentElement||typeof innerWidth==="undefined")return;
 // UX-Test 21.11.: nie verkleinern (iPad hoch war 0.70, Text effektiv 9 px), nur auf grossen Bildschirmen vergroessern; dazwischen bricht das Layout per CSS um.
 const z=innerWidth<=700?1:Math.max(1,Math.min(1.25,Math.min(innerWidth/1440,innerHeight/860)));
 const zr=Math.round(z*100)/100;if(window.UIZ===zr)return;window.UIZ=zr;document.documentElement.style.zoom=zr===1?"":String(zr);document.documentElement.style.setProperty("--uiz",String(zr));
 try{const t=document.createElement("div");t.style.cssText="position:fixed;left:100px;top:0;width:1px;height:1px";document.body.appendChild(t);window.UZF=t.getBoundingClientRect().left/100||1;t.remove();}catch(e){window.UZF=1;}}
const UQ=()=>(typeof window!=="undefined"&&window.UZF)||1;
if(typeof addEventListener!=="undefined"){addEventListener("resize",()=>{const o=window.UIZ;uiZoom();if(o!==window.UIZ&&typeof render==="function")try{render()}catch(e){}});}
let S, G=null;
/* Spielnummer: Alles, was das Spiel auslost (Karten, Ereignisse, Abstimmungen, Projekte), haengt nur von ihr ab.
   Mit ?spiel=4A im Link spielt die ganze Klasse mit denselben Losen; ohne gibt es eine neue Nummer pro Partie.
   Wackeln, Laufen und anderes Aussehen bleibt bei Math.random. */
const SEED0=(()=>{try{return (new URLSearchParams(location.search).get("spiel")||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8)}catch(e){return ""}})();
function newSeed(){return SEED0||Math.random().toString(36).slice(2,7).toUpperCase();}
// Eigener Zufallsstrom pro Zweck und Runde: Was jemand waehlt, verschiebt die Lose der anderen Zwecke nicht.
function rng(tag){return rngS(hashS(S.seed+"|"+S.r+"|"+tag));}
function fresh(){const md=(S&&S.mode)||"kurz";setMode(md);S={mode:md,screen:"start",seed:newSeed(),fig:null,r:0,chosen:{},thisRound:[],adopted:{},voted:[],hearts:3,money:0,
 flags:{},pdone:{},plog:{},palloc:0,carry:0,events:[],happened:[],ballot:[],alloc:{},results:null,event:null,log:[],snap:[]};}
fresh();
try{uiZoom()}catch(e){}
/* Intro beim Oeffnen, ausser man war in den letzten 20 Minuten schon im Spiel */
const INTRO_PAUSE=20*60*1000;
if(Date.now()-(+lsGet("13t_aktiv")||0)>INTRO_PAUSE){S.screen="intro";window.NEUSTART=1;}

