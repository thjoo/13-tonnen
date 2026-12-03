/* Kosten begründen und Wirkung über die Zeit */
const MODWHY={
 Lia:{I1a:"Lia reist für ihr Leben gern",I2:"Lia hat den ÖV vor der Tür",I4:"Lia hat den ÖV vor der Tür"},
 Noah:{I2:"Noah wohnt auf dem Land, der Bus fährt stündlich",I3:"Noah wohnt auf dem Land",I4:"Noah wohnt auf dem Land",I6:"Noah wohnt auf dem Land",N1:"Noah isst gern Fleisch",N2:"Noah isst gern Fleisch"},
 Ruth:{W4:"Ruth zieht ungern um",I1b:"Ruth fliegt ohnehin selten"},
 Elif:{C1:"Elif hat wenig eigenes Geld",C2:"Elif hat wenig eigenes Geld",C3:"Elif hat wenig eigenes Geld",C4:"Elif hat wenig eigenes Geld",C5:"Elif hat wenig eigenes Geld",C6:"Elif hat wenig eigenes Geld"}};
function costWhy(id){const out=[];const f=fig(),mod=f.mod[id]||0;
 if(mod)out.push(`${mod>0?"Kostet "+Math.abs(mod)+" Herz mehr":Math.abs(mod)+" Herz günstiger"}: ${(MODWHY[S.fig]||{})[id]||"Lebenslage"}`);
 for(const k in S.adopted){const s=M.SYN[k];if(!s)continue;
  if(s.h&&s.h.includes(id))out.push(`1 Herz günstiger dank «${T[k].title}»`);
  if(s.g&&s.g.includes(id))out.push(`1 Geld günstiger dank «${T[k].title}»`);}
 if(id=="N2"&&S.flags.e3==S.r)out.push("1 Herz günstiger: neue Rezepte ausprobiert");
 if(id=="W2"&&S.flags.e2==S.r)out.push("1 Geld günstiger: Ersatz ist ohnehin fällig");
 return out;}
function totalVorl(k){const a=vorlFrom(S.r);let s=0;for(let y=a;y<=2050;y++)s+=val(y,ACT)-val(y,{...ACT,extraVorl:k});return s;}
function cheaperBy(k){const s=M.SYN[k];if(!s)return[];return [...new Set([...(s.h||[]),...(s.g||[])])].filter(id=>!fig().ban.includes(id)&&S.chosen[id]===undefined);}

function render(){if(S&&S.screen!=="intro")lsSet("13t_aktiv",String(Date.now()));coachCheck();window.DORF_FIT=S.screen==="dorf"&&typeof innerWidth!=="undefined"&&innerWidth>=1000;
 const openD=[...document.querySelectorAll?document.querySelectorAll("details"):[]].map((d,i)=>d.open?i:-1).filter(i=>i>=0);
 const v={lobby:()=>Group.viewLobby(),start:viewStart,round:viewRound,event:viewSummary,summary:viewSummary,dorf:viewDorf,intro:viewIntro,end:viewEnd,teacher:viewTeacher}[S.screen];
 if(S.screen!=="round"&&document.querySelector){const ov=document.querySelector(".vov");if(ov)ov.remove();}
 const newScr=S.lastScr!==S.screen+"|"+S.r;S.lastScr=S.screen+"|"+S.r;
 // Tastatur: Fokus nach dem Neuzeichnen wieder auf das gleiche Element setzen (UX-Test 21.11.)
 let fk=null;try{const ae=document.activeElement;if(ae&&ae!==document.body&&ae.getAttribute){const oc=ae.getAttribute("onclick")||"";const m=oc.match(/'([A-Za-z0-9]+)'/);fk={oc,id:m?m[1]:null,tag:ae.tagName};}}catch(e){}
 document.getElementById("app").innerHTML=v()+crisisBigHTML()+coachHTML();
 // Kopfzeile: neue Runde oder neuer Bildschirm klappt zu; die Anleitung klappt sie fuer Schritt 1 auf
 if(newScr)S.hdOpen=false;
 if(S.coach===0&&S.screen==="round"&&HDNARROW()){if(!S.hdOpen)S.hdCoach=1;S.hdOpen=true;}else if(S.hdCoach){S.hdCoach=0;S.hdOpen=false;}
 hdApply();
 if(document.querySelector){const ab=document.querySelector(".actbar .in");if(ab&&!ab.querySelector(".tonbtn"))ab.insertAdjacentHTML("afterbegin",tonBtn());}
 if(fk&&!newScr)try{const all=[...document.querySelectorAll("#app [onclick]")];const t=all.find(e=>e.getAttribute("onclick")===fk.oc)||(fk.id&&all.find(e=>e.tagName===fk.tag&&(e.getAttribute("onclick")||"").includes("'"+fk.id+"'")));if(t&&t.focus)t.focus({preventScroll:true});}catch(e){}
 if(newScr&&S.coach==null&&typeof window!=="undefined"&&window.scrollTo)window.scrollTo(0,0);
 if(S.coach!=null&&S.screen==="round"&&document.getElementById){coachTgs().forEach(t=>t.classList&&t.classList.add("coachme"));const tg=coachTgs()[0];if(tg&&tg.classList){if(tg.scrollIntoView&&S.coachScrolled!==S.coach){S.coachScrolled=S.coach;if(!(tg.closest&&tg.closest(".actbar,.top")))tg.scrollIntoView({block:"start",behavior:"smooth"});}}coachFollow();}
 placeCoach();
 if(S.results&&S.screen==="round"&&S.revealed!==S.r){const rr=S.r;setTimeout(()=>{if(S.r===rr)S.revealed=rr},1300);}
 juice();
 saveGame();
 applyFx();
 if(S.screen==="dorf")dorfTween();
 musik(musikFuer());musikPegel();
 if(!WT&&typeof requestAnimationFrame!=="undefined"&&typeof document!=="undefined"&&document.querySelectorAll){WT=1;requestAnimationFrame(wanderTick);}
 if(document.querySelectorAll){const ds=document.querySelectorAll("details");openD.forEach(i=>{if(ds[i])ds[i].open=true});}
}
