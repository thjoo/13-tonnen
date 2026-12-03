/* ---------- Ton und Musik (26.11.2026): Kenney-Pakete (CC0), Musik seit 2.12.2026 von tcarisland (CC BY 4.0), siehe src/ton/QUELLEN.md.
   Zu Beginn an (Browser spielen erst nach der ersten Beruehrung). Der Schalter wechselt «Musik und Ton», «Nur Ton», «Ton aus» und bleibt gespeichert.
   Toene: kurze Puffer in der Datei, mehrere Varianten pro Ton (name_1, name_2 ...), leicht verstimmt, je Ton hoechstens alle 50 ms, hoechstens 8 gleichzeitig.
   Musik: liegt neben index.html in musik/ und wird erst geladen, wenn sie gebraucht wird; fehlt sie (Datei offline geoeffnet), bleibt es still.
   Jedes Stueck laeuft als genaue Schleife, Wechsel blenden ueber; bei Abstimmung und grossen Momenten wird sie leiser. Im Hintergrund ist alles pausiert. */
const TON=__TON__,MUSIK=__MUSIK__;
let TONCTX=null,TONAKTIV=0,TONZEIT=0,TONMIX=null,MUSMIX=null,MUSJETZT=null,MUSQ=null,MUSG=null,MUSWUNSCH=null,MUSTIEF=0;
const TONBUF={},TONOFF={},TONLAST={},TONVAR={},MUSPUF={},MUSLAED={},MUSVOL=0.42;
for(const k in TON){const b=k.replace(/_\d+$/,"");(TONVAR[b]=TONVAR[b]||[]).push(k);}
const TONWACKEL={klick:1,waehlen:1,zurueck:1,herz:1,herzweg:1,kanton:1,schritt:1,bauen:1,geld:1,seite:1,figur:1};
const TONGROSS={ja:1.6,nein_abst:1.2,schluss:2.2,krise:1,chance:0.9,glocke:1.4};
function tonAn(){return lsGet("13t_ton")!=="0";}
function musikAn(){return tonAn()&&lsGet("13t_musik")!=="0";}
function tonStart(){if(TONCTX||typeof window==="undefined")return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 try{TONCTX=new C();}catch(e){return;}
 TONMIX=TONCTX.createGain();TONMIX.connect(TONCTX.destination);MUSMIX=TONCTX.createGain();MUSMIX.gain.value=MUSVOL;MUSMIX.connect(TONCTX.destination);
 for(const k in TON)fetch(TON[k]).then(r=>r.arrayBuffer()).then(b=>TONCTX.decodeAudioData(b,d=>{TONBUF[k]=d;TONOFF[k]=tonEinsatz(d)},()=>{})).catch(()=>{});}
/* Manche Toene werden erst nach 100 bis 300 ms laut (Karte waehlen, zuruecknehmen, Muenzen). Das klang verzoegert
   (Rueckmeldung Thierry 2.12.2026). Darum startet jeder Ton dort, wo er 15 % seiner Spitze erreicht, 8 ms davor. */
function tonEinsatz(d){const c=d.getChannelData(0);let pk=0;for(let i=0;i<c.length;i++){const a=Math.abs(c[i]);if(a>pk)pk=a;}
 const g=pk*0.15;for(let i=0;i<c.length;i++)if(Math.abs(c[i])>=g)return Math.max(0,i/d.sampleRate-0.008);return 0;}
function ton(k,delay=0,rate=0){if(!tonAn()||typeof performance==="undefined")return;tonStart();if(!TONCTX)return;TONZEIT=performance.now();
 const go=()=>{const now=performance.now();if(TONLAST[k]&&now-TONLAST[k]<50)return;const vs=TONVAR[k]||[k],key=vs[Math.floor(Math.random()*vs.length)],b=TONBUF[key];
  if(!b||!tonAn()||TONAKTIV>=8)return;TONLAST[k]=now;if(TONCTX.state==="suspended")TONCTX.resume();
  const q=TONCTX.createBufferSource();q.buffer=b;q.playbackRate.value=rate||(TONWACKEL[k]?0.95+Math.random()*0.1:1);q.connect(TONMIX);TONAKTIV++;q.onended=()=>{TONAKTIV--};q.start(0,TONOFF[key]||0);
  if(TONGROSS[k])musikTief(TONGROSS[k]);};
 delay?setTimeout(go,delay):go();}
// Musik
/* Seit 2.12.2026 zwei Stuecke (tcarisland, «Town Themes», CC BY 4.0): Startseite und Runden das ruhige «Town Theme», das laeuft ueber die Runden durch;
   Abstimmungsabend, Dorf nach der Runde und Schluss die Synth-Fassung. */
function musikFuer(){const s=S&&S.screen;if(s==="summary"||s==="dorf"||s==="end")return "abend";return "dorf";}
function musikPegel(s=0.6){if(!MUSMIX)return;const t=TONCTX.currentTime,f=performance.now()<MUSTIEF?0.3:(typeof document!=="undefined"&&document.querySelector&&document.querySelector(".vov")?0.45:1);
 MUSMIX.gain.cancelScheduledValues(t);MUSMIX.gain.setValueAtTime(MUSMIX.gain.value,t);MUSMIX.gain.linearRampToValueAtTime(musikAn()?MUSVOL*f:0,t+s);}
function musikTief(sek){MUSTIEF=Math.max(MUSTIEF,performance.now()+sek*1000);musikPegel(0.12);setTimeout(()=>musikPegel(0.8),sek*1000+20);}
function musik(k){MUSWUNSCH=k;if(!TONCTX)return;if(!musikAn()){musikStopp();return;}if(MUSJETZT===k)return;
 if(MUSPUF[k])return musikSpielen(k);if(MUSLAED[k]||!MUSIK[k])return;MUSLAED[k]=1;
 fetch("musik/"+k+".mp3").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>TONCTX.decodeAudioData(b,d=>{MUSPUF[k]=d;if(MUSWUNSCH===k)musikSpielen(k);},()=>{})).catch(()=>{});}
function musikSpielen(k){if(!musikAn()||MUSJETZT===k)return;musikStopp();const b=MUSPUF[k],i=MUSIK[k],ch=b.getChannelData(0);
 // Schleife genau setzen: erstes hoerbares Sample im Puffer gegen das im Original (MP3-Vorlauf je nach Browser)
 let j=0;while(j<ch.length&&Math.abs(ch[j])<=0.003)j++;const st=Math.max(0,j/b.sampleRate-i.lead/44100),en=Math.min(b.duration,st+i.n/44100);
 const q=TONCTX.createBufferSource(),g=TONCTX.createGain(),t=TONCTX.currentTime;q.buffer=b;q.loop=true;q.loopStart=st;q.loopEnd=en;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.5);q.connect(g);g.connect(MUSMIX);q.start(t,st);MUSQ=q;MUSG=g;MUSJETZT=k;musikPegel();}
function musikStopp(){if(MUSQ&&TONCTX){const q=MUSQ,g=MUSG,t=TONCTX.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>{try{q.stop()}catch(e){}},1300);}MUSQ=MUSG=null;MUSJETZT=null;}
// Schalter: Musik und Ton -> Nur Ton -> Ton aus -> Musik und Ton
function tonStufe(){return !tonAn()?0:musikAn()?2:1;}
function tonSchalten(){const s=tonStufe();if(s===2){lsSet("13t_musik","0");musikStopp();}else if(s===1){lsSet("13t_ton","0");musikStopp();}else{lsSet("13t_ton","1");lsSet("13t_musik","1");tonStart();musik(musikFuer());setTimeout(()=>ton("klick"),120);}render();}
function tonBtn(){const s=tonStufe(),txt=["Ton aus","Nur Ton","Musik und Ton"][s],nx=["Musik und Ton einschalten","Ton ausschalten","Musik ausschalten"][s];
 return `<button class="tonbtn small" aria-pressed="${s>0}" title="${nx}" aria-label="${txt}. Klicken: ${nx}" onclick="tonSchalten()"><span aria-hidden="true">${s===2?"♫":"♪"}</span> ${txt}</button>`;}
if(typeof addEventListener!=="undefined"){
 // Browser lassen Ton erst nach einer Beruehrung oder Taste zu
 const weck=()=>{if(!tonAn())return;tonStart();if(TONCTX&&TONCTX.state==="suspended")TONCTX.resume();musik(musikFuer());};
 addEventListener("pointerdown",weck,true);addEventListener("keydown",weck,true);
 // Knoepfe ohne eigenen Ton bekommen den Klick, «Mehr dazu» eine Buchseite (eigene Toene laufen im onclick davor und setzen TONZEIT)
 addEventListener("click",e=>{const t=e.target&&e.target.closest&&e.target;if(!t)return;const sm=t.closest("summary");if(sm){ton("seite");return;}
  const b=t.closest("button,.pick,.fig");if(!b||b.classList.contains("tonbtn")||b.disabled)return;if(performance.now()-TONZEIT>40)ton("klick");});
 if(typeof document!=="undefined")document.addEventListener("visibilitychange",()=>{if(!TONCTX)return;if(document.hidden)TONCTX.suspend();else if(tonAn())TONCTX.resume();});}
