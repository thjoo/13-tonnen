/* Geführte erste Runde. Schritte mit Aufgabe (dritter Eintrag) gehen von selbst weiter, sobald sie erledigt ist (Spieltest 26.11.2026: machen statt lesen).
   Was im Loch liegt, ist anklickbar; der Rest ist gesperrt (#cb0 bis #cb3). */
const COACH=[["stats|.barbox","Oben steht dein Fussabdruck pro Jahr, daneben Herzen, Geld und dein Wunsch. {HOVER} Der Balken zeigt die fünf Bereiche, der rote Strich das Ziel 0.6 t."],
 ["cards","Das sind deine Karten für diese Runde. Jede gilt ab jetzt jedes Jahr bis 2050. <b>Wähle jetzt eine Karte.</b>","karte"],
 ["panel","{RECHTS} stehen ein Projekt im Quartier und zwei Vorlagen. Mit Herzen erhöhst du die Chance, dass etwas zustande kommt. <b>Setz ein Herz mit +: beim Projekt oder bei einer Vorlage, wo es dir mehr bringt.</b>","herz"],
 ["finish","{REST} Wenn du fertig bist, stimmst du hier unten ab. Danach siehst du das Ereignis und die Bilanz der Runde."]];
const COACHOK={karte:()=>S.thisRound.length>0,herz:()=>(S.palloc||0)>0||Object.values(S.alloc||{}).some(x=>x>0)};
const COACHGEHT={karte:()=>S.hand.some(id=>!blocked(id)),herz:()=>freeH()>0};
const COACHNICHT={karte:"Für diese Runde reichen Herzen und Geld für keine Karte.",herz:"Du hast keine Herzen mehr übrig. Wenn du dich engagieren willst, nimm eine Karte zurück."};
function coachCheck(){if(S.coach==null||S.screen!=="round")return;const k=COACH[S.coach]&&COACH[S.coach][2];if(k&&COACHOK[k]()){S.coach++;if(S.coach>=COACH.length)coachDone();}}
function coachHTML(){if(crisisBigOpen())return"";if(S.coach==null||S.coach>=COACH.length||S.screen!=="round")return"";const[t,txt0,auf]=COACH[S.coach];const touch=typeof matchMedia!=="undefined"&&matchMedia("(hover:none)").matches,nar=typeof innerWidth!=="undefined"&&innerWidth<1000;
 const geht=!auf||COACHGEHT[auf](),f=freeH();
 const rest=f>0?`Du hast noch ${HZ(f)} übrig. Du kannst ${f>1?"sie":"es"} noch verteilen oder 1 Herz in die nächste Runde mitnehmen.`:"Deine Herzen sind verteilt.";
 let txt=txt0.replace("{HOVER}",touch?"Tippe darauf, dann erscheint eine Erklärung.":"Fahre mit der Maus darüber, dann erscheint eine Erklärung.").replace("{RECHTS}",nar?"Weiter unten":"Rechts").replace("{REST}",rest);
 if(!geht)txt=txt.replace(/<b>.*<\/b>/,COACHNICHT[auf]);
 const weiter=auf&&geht?"":`<button class="primary small" onclick="coachNext()">${S.coach<COACH.length-1?"Weiter":"Los geht's"}</button>`;
 return `<div class="coachov"><div class="cblk" id="cb0"></div><div class="cblk" id="cb1"></div><div class="cblk" id="cb2"></div><div class="cblk" id="cb3"></div><div class="coachhole" id="coachhole"></div><div class="coach" id="coachbox" role="dialog" aria-modal="${auf&&geht?"false":"true"}"><div class="lbl">Erste Runde · ${S.coach+1} von ${COACH.length}</div><p style="margin:4px 0 10px">${txt}</p><div class="row">${weiter}<button class="small" onclick="coachEnd()">Überspringen</button></div></div></div>`;}
/* Hilfe: Loch im Schleier ueber dem erklaerten Teil, Kasten daneben (Laptop) bzw. unten (Handy). Koordinaten in CSS-px (UQ: Zoom). */
function coachTgs(){if(S.coach==null||!COACH[S.coach]||typeof document==="undefined"||!document.querySelector)return[];return COACH[S.coach][0].split("|").map(k=>k[0]==="."?document.querySelector(k):document.getElementById(k)).filter(t=>t&&t.getBoundingClientRect);}
function placeCoach(){if(typeof document==="undefined"||!document.getElementById)return;const c=document.getElementById("coachbox"),h=document.getElementById("coachhole");
 if(!c||!h||S.coach==null)return;const tgs=coachTgs();if(!tgs.length)return;const tg=tgs[0];
 const q=UQ(),RR=tgs.map(t=>t.getBoundingClientRect()),R0={left:Math.min(...RR.map(x=>x.left)),top:Math.min(...RR.map(x=>x.top)),right:Math.max(...RR.map(x=>x.right)),bottom:Math.max(...RR.map(x=>x.bottom))},vw=innerWidth/q,vh=innerHeight/q,pad=12;
 const r={l:R0.left/q-pad,t:R0.top/q-pad,r:R0.right/q+pad,b:R0.bottom/q+pad};r.t=Math.max(r.t,-4);r.b=Math.min(r.b,vh+4);
 h.style.left=r.l+"px";h.style.top=r.t+"px";h.style.width=(r.r-r.l)+"px";h.style.height=Math.max(0,r.b-r.t)+"px";
 const bl=(i,x,y,w,hh)=>{const e=document.getElementById("cb"+i);if(e){e.style.left=x+"px";e.style.top=y+"px";e.style.width=Math.max(0,w)+"px";e.style.height=Math.max(0,hh)+"px";}};
 bl(0,0,0,vw,r.t);bl(1,0,r.b,vw,vh-r.b);bl(2,0,r.t,r.l,r.b-r.t);bl(3,r.r,r.t,vw-r.r,r.b-r.t);
 const cw=c.offsetWidth,ch=c.offsetHeight,gap=14,inBar=tg.closest&&tg.closest(".actbar");let x,y;
 if(vw<700){x=(vw-cw)/2;y=inBar?r.t-ch-gap:vh-ch-10;if(!inBar&&r.b>y-gap)y=Math.max(r.b+gap,vh-ch-10);}
 else if(inBar){x=Math.min(vw-cw-16,Math.max(16,r.r-cw));y=r.t-ch-gap;}
 else if(r.b<vh*0.4){x=Math.min(vw-cw-16,Math.max(16,r.r-cw));y=r.b+gap;}
 else if(vw-r.r>=cw+gap+8){x=r.r+gap;y=Math.max(r.t,8);}
 else if(r.l>=cw+gap+8){x=r.l-cw-gap;y=Math.max(r.t,8);}
 else{x=Math.min(vw-cw-16,Math.max(16,r.l));y=r.b+gap<vh-ch?r.b+gap:Math.max(8,r.t-ch-gap);}
 y=Math.max(8,Math.min(vh-ch-8,y));c.style.left=Math.round(x)+"px";c.style.top=Math.round(y)+"px";c.classList.add("placed");}
function coachFollow(){if(typeof requestAnimationFrame==="undefined"||typeof performance==="undefined")return;const t0=performance.now(),k=S.coach,f=n=>{if(S.coach!==k)return;try{placeCoach()}catch(e){}if(n-t0<900)requestAnimationFrame(f);};requestAnimationFrame(f);}
if(typeof addEventListener!=="undefined")addEventListener("scroll",()=>{if(S&&S.coach!=null)try{placeCoach()}catch(e){}},{passive:true});
if(typeof addEventListener!=="undefined")addEventListener("resize",()=>{try{placeCoach()}catch(e){}});
function coachNext(){S.coach++;if(S.coach>=COACH.length)coachEnd();else render();}
/* Escape schliesst, was sich schliessen laesst (Review 26.11.2026): Fehlerkarte, Zeitsprung, Hinweis zum Ereignis, Anleitung */
if(typeof addEventListener!=="undefined")addEventListener("keydown",e=>{if(e.key!=="Escape"||!document.querySelector)return;
 const c=document.getElementById("crash");if(c){c.remove();return;}
 const w=document.querySelector(".walkov");if(w){w.remove();return;}
 if(crisisBigOpen()&&document.getElementById("crisisBig")){crisisAway();return;}
 if(S.coach!=null&&S.screen==="round")coachEnd();});
function coachDone(){S.coach=null;window.NEUSTART=0;lsSet("13t_tut","1");}
function coachEnd(){coachDone();render();window.scrollTo(0,0);}

