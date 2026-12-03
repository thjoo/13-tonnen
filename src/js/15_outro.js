/* ---------- Outro: Popup mit Dorf, Figur springt, Sprechblase (wie Intro) ---------- */
const OST=[{x:1550},{x:1730},{x:1905}];
const STUFEN=[["Besser als nichts tun","Dein Fussabdruck 2050 ist tiefer als bei jemandem, der selbst nichts ändert."],["Ziel",""],["Unter 4 t","Das geht nur, wenn auch viele Vorlagen angenommen werden."],["Ziel: 0.6 t","Verträglich. Weltweit sollten es 2050 rund 1 t pro Person sein. Das schafft im Spiel fast niemand allein."]];
function stufenL(){return STUFEN.map(([t,d],i)=>i==1?[`Unter ${fmt(zielT())} t`,`So viel stösst ein Mensch heute im weltweiten Durchschnitt aus (BAFU). Schwierig: Dafür musst du selbst viel ändern und Vorlagen durchbringen.`]:[t,d]);}
function stufenOk(){const a=val(2050,ACT),vo=val(2050,VO);return [a<vo-0.05,a<zielT(),a<4,a<=0.6];}
function stufenTop(){return stufenOk().filter(Boolean).length;}
function warmCH(y){return 3.0+0.6*Math.max(0,Math.min(1,(y-2025)/25));}
// Header: Erwaermung der Schweiz gegenueber heute (2026: 0.0, 2050: 0.6 °C)
function warmToday(y){return warmCH(y)-warmCH(2025);}
function outroTexts(){const a=val(2050,ACT),own=val(2050,VO)-a,pol=val(2050,NO)-val(2050,VO),top=stufenTop();
 const RT=["Ehrlich: Das ist nicht besser, als wenn ich gar nichts geändert hätte.",`Immerhin besser als nichts tun. Bis 0.6 t ist es aber noch weit.`,`Unter 6 t, so wenig wie ein Mensch heute im weltweiten Durchschnitt. Die erste Etappe ist geschafft!`,"Stark: unter 4 t! Das geht nur, wenn auch die Politik mitzieht.","Unglaublich: verträglich!"];
 return [`2050! Ich stosse noch ${fmt(a)} t pro Jahr aus, ${fmt(START-a)} t weniger als 2026. ${RT[top]}`,
  `Warum nicht 0.6 t? Gut zwei Drittel entstehen im Ausland, in allem, was für mich hergestellt wird. Schulen, Spitäler und Strassen ändert niemand allein. Meine Karten brachten ${fmt(Math.max(0,own))} t, die Vorlagen ${fmt(Math.max(0,pol))} t.`,
  `Und die Schweiz ist 2050 rund ${f1(warmCH(2050))} °C wärmer als vor 150 Jahren. Wie es weitergeht, entscheidet die ganze Welt. Schau dir jetzt die Auswertung an!`];}
function startOutro(){if(typeof document==="undefined"||!document.body||S.outro)return;const f=val(2050,ACT);
 S.outro={i:0,ph:"walk",typ:0,T:outroTexts(),amp:3+stufenTop()*2};
 window.DORF_FOLLOW=S.fig;window.DORF_WALK0=OST[0].x-140;window.DORF_WALK=OST[0].x;window.DORF_P=farbeP(dorfFoot(f));window.DORF_ON={};dorfAll().forEach(([k])=>window.DORF_ON[k]=0);window.DORF_SMOKEOFF=smokeOff(2050);window.DORF_FOCUS=[];window.DORF_JUMP=null;
 const o=document.createElement("div");o.className="ovl outro";o.innerHTML=`<div class="szene intro oszene"><div class="iframe"><div class="dorfkopf"><div class="dorf" id="dorf" onclick="outroNext()"></div><div class="pbub" id="pbub" onclick="outroNext()"><div class="pname">${S.fig}</div><p id="dtxt"></p><span class="dnext" id="dnext">▼</span></div></div>
 <div class="introbar"><div class="idots">${S.outro.T.map((_,j)=>`<i class="${j==0?"on":""}"></i>`).join("")}</div><div class="row"><button onclick="outroEnd()">Überspringen</button><button class="primary" id="igo" onclick="outroNext()">Weiter</button></div></div></div></div>`;
 document.body.appendChild(o);if(RM()&&window.dorfSkipWalk)setTimeout(()=>window.dorfSkipWalk(),50);
 if(!window.__okey&&typeof addEventListener!=="undefined"){window.__okey=1;addEventListener("keydown",e=>{if(S.outro&&(e.key===" "||e.key==="Enter")){e.preventDefault();outroNext();}});}
 requestAnimationFrame(outroTick);}
function outroNext(){const O=S.outro;if(!O)return;
 if(O.ph==="walk"){if(window.dorfSkipWalk)window.dorfSkipWalk();return;}
 if(O.ph==="type"){O.typ=1e9;return;}
 if(O.i>=O.T.length-1)return outroEnd();
 O.i++;ton("seite");O.ph="walk";window.DORF_WALK=OST[O.i].x;const t=document.getElementById("dtxt");if(t)t.textContent="";const b=document.getElementById("pbub");if(b)b.classList.remove("on");
 document.querySelectorAll(".outro .idots i").forEach((d,j)=>d.classList.toggle("on",j<=O.i));}
function outroEnd(){const o=document.querySelector&&document.querySelector(".ovl.outro");if(o)o.remove();
 window.DORF_FOLLOW=null;window.DORF_WALK=null;window.DORF_WALK0=null;window.DORF_JUMP=null;S.outro=null;S.outroSeen=true;fx("end");render();window.scrollTo(0,0);}
function outroTick(){const O=S.outro;if(!O)return;const now=performance.now();
 const bb=document.getElementById("pbub"),t=document.getElementById("dtxt"),nx=document.getElementById("dnext"),go=document.getElementById("igo");
 if(O.ph==="walk"&&window.dorfArrived&&window.dorfArrived()){O.ph="type";O.typ=0;O.t0=now+250;window.DORF_JUMP=now;window.DORF_JAMP=O.amp;}
 if(O.ph==="type"){const full=O.T[O.i];O.typ=RM()?1e9:Math.max(O.typ,Math.floor((now-O.t0)/28));const n=Math.max(0,Math.min(full.length,O.typ));if(t&&t.textContent.length!==n)t.textContent=full.slice(0,n);if(n>=full.length)O.ph="done";}
 schritte(O);if(bb)bb.classList.toggle("on",O.ph!=="walk");
 if(nx)nx.style.visibility=O.ph==="done"?"visible":"hidden";
 if(go)go.textContent=O.ph==="done"&&O.i>=O.T.length-1?"Zur Auswertung":"Weiter";
 const p=window.dorfEnt&&window.dorfEnt();
 if(bb&&p&&bb.parentElement){const W=bb.parentElement.clientWidth,bw=bb.offsetWidth,bh=bb.offsetHeight;let x=Math.max(8,Math.min(W-bw-8,p.x-bw/2)),y=Math.max(8,p.y-bh-16);
  bb.style.left=Math.round(x)+"px";bb.style.top=Math.round(y)+"px";bb.style.setProperty("--ax",Math.round(Math.max(18,Math.min(bw-18,p.x-x)))+"px");}
 requestAnimationFrame(outroTick);}
