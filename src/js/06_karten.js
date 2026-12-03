/* ---------- Karten ---------- */
function fig(){return M.FIG[S.fig]}
function costH(id){
 let h=M.CARDS[id].h;const mod=fig().mod[id]||0;
 if(mod){h=h>0?Math.max(1,h+mod):h+mod;}
 for(const k in S.adopted){const s=M.SYN[k];if(s&&s.h&&s.h.includes(id))h=Math.max(0,h-1);}
 if(id=="N2"&&S.flags.e3==S.r)h=Math.max(0,h-1);
 return h;
}
/* Geld: Rueckzahlungen (Karten mit Geld zurueck) kommen erst naechste Runde (S.moneyNext).
   Ein angekuendigter Abzug (Schnaeppchen E4: 2 Geld) wird gesperrt, bis abgerechnet ist. */
function k3(){return S.adopted.K3!==undefined;}
function hasWP(){return S.events.some(e=>e.id=="E2wp");}
function oilHeat(){return S.chosen.W2===undefined&&S.chosen.W2b===undefined&&!hasWP();}
function evCost(e){return e==="E4"?2:e==="E6"?1:e==="E7"&&oilHeat()?1:0;}
function moneyLock(){const e=S.nextEvent,c=evCost(e);return c&&S.screen==="round"&&!S.results&&eventCands().includes(e)?Math.min(c,S.money):0;}
function moneyFree(){return S.money-moneyLock();}
function costG(id){
 let g=M.CARDS[id].g;if(g<=0)return g;
 for(const k in S.adopted){const s=M.SYN[k];if(s&&s.g&&s.g.includes(id))g-=1;}
 if(id=="W2"&&S.flags.e2==S.r)g-=1;
 return Math.max(0,g);
}
// Grund, warum eine Karte grundsaetzlich nicht in Frage kommt (ohne Kosten); null, wenn sie geht. Gilt fuers Austeilen (avail) und Waehlen (blocked).
function gate(id){
 const f=fig(),c=M.CARDS[id];
 if(f.ban.includes(id))return REASON[id]||"Passt nicht zu deiner Lebenslage.";
 if(chalBan(id))return "Gesperrt durch die Herausforderung.";
 if((id=="W2"||id=="W2b")&&S.flags.w2locked)return "Gesperrt: Es wurde wieder eine Ölheizung eingebaut (Lock-in bis 2050).";
 if((id=="W2"||id=="W2b")&&hasWP())return "Es wurde schon eine Wärmepumpe eingebaut.";
 for(const x of (c.excl||[]))if(S.chosen[x]!==undefined)return "Geht nicht zusammen mit «"+T[x].title+"».";
 if((id=="I1a"||id=="I5")&&S.chosen.I1b!==undefined)return "Schon abgedeckt: Du fliegst gar nicht mehr.";
 if(id=="N1"&&(S.chosen.N2!==undefined||S.chosen.N3!==undefined))return "Schon abgedeckt durch vegetarisch oder vegan.";
 if(id=="N2"&&S.chosen.N3!==undefined)return "Schon abgedeckt: Du isst vegan.";
 return null;
}
function blocked(id){
 if(S.chosen[id]!==undefined)return null;
 const g=gate(id);if(g)return g;
 if(costH(id)>freeH())return "Zu wenig Herzen in dieser Runde.";
 if(costG(id)>moneyFree())return moneyLock()&&costG(id)<=S.money?`Zu wenig Geld: ${moneyLock()} Geld sind für «${T[S.nextEvent].title}» gesperrt.`:"Zu wenig Geld.";
 return null;
}
function effOwn(id){const y=PER[S.r].a;
 if(S.chosen[id]!==undefined)return val(y,{...ACT,without:id})-val(y,ACT);
 return val(y,ACT)-val(y,{...ACT,extraOwn:id});}
function coveredBy(id){const y=PER[S.r].a;const nv=val(y,{...OWNV,without:id})-val(y,OWNV);return Math.max(0,nv-effOwn(id));}
function choose(id){
 if(S.results||S.waiting)return;
 if(S.chosen[id]!==undefined){ // zurücknehmen, nur diese Runde
  if(!S.thisRound.includes(id))return;
  ton("zurueck");S.hearts+=costH(id);const g=costG(id);S.money+= g>0?g:0; if(g<0)S.moneyNext=Math.max(0,(S.moneyNext||0)+g);
  delete S.chosen[id];S.thisRound=S.thisRound.filter(x=>x!==id);
 } else {
  if(blocked(id))return;
  S.hearts-=costH(id);const g=costG(id);if(g>0)S.money-=g;else if(g<0)S.moneyNext=(S.moneyNext||0)-g;
  const wasWish=wish()&&!wishBroken(),e=effOwn(id);
  S.chosen[id]=PER[S.r].a;S.thisRound.push(id);ton("waehlen");
  // Rueckmeldung waechst mit der Wirkung (Review 26.11.2026): grosse Karten springen mit Funken, kleine bekommen nur das Haekchen
  fx(wasWish&&wishBroken()?"wishgone":e>=0.4?"hopbig":e>=0.15?"hop":"hopsmall");
 }
 render();
}


