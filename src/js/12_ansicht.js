/* ---------- Ansicht ---------- */
const AREAN={I:"Mobilität",W:"Wohnen",N:"Ernährung",C:"Konsum"};
const AREAC={I:"Mobilität",W:"Wohnen",N:"Ernährung",C:"Konsum und Freizeit"};
const CATIC=(c,s=16)=>SPR.cat&&SPR.cat[c]?`<img class="px cic" src="${SPR.cat[c]}" width="${s}" height="${s}" alt="">`:"";
function vorlCat(k){const v=M.VORL[k];const m=v&&(v.mult||v.add);const key=m&&Object.keys(m)[0];return key&&KEYCAT[key]||null;}
const GSH=["var(--g1)","var(--g2)","var(--g3)","var(--g4)","var(--g5)"];
const CATSHORT={"Mobilität":"Mobilität","Wohnen":"Wohnen","Ernährung":"Ernährung","Konsum und Freizeit":"Konsum","Öffentliche Leistungen":"Öffentlich"};
function barHTML(v){
 const c=bycat(v),W=13.5;
 const segs=CATS.map((x,i)=>`<div class="seg" tabindex="0" style="width:${c[x]/W*100}%;background:${GSH[i]}">${c[x]/W>0.035?`<span class="sic">${CATIC(x,16)}</span>`:""}<span class="sl">${CATIC(x)} ${CATSHORT[x]} ${fmt(c[x])} t</span></div>`).join("");
 return `<div class="bar">${segs}<div class="mark" style="left:${ZIEL/W*100}%" title="Ziel 0.6 t"></div></div>`;
}
function header(){
 const atEnd=S.screen==='summary'||S.screen==='dorf',p=PER[S.r],y=atEnd?(S.r<LAST?PER[S.r+1].a:2050):p.a,v=subs(y,ACT),a=tot(v),n=val(y,NO),used=y>2026,so=used?sum(2026,y-1,ACT):0;
 const tf=`Fussabdruck ${y}: ${fmt(a)} t pro Jahr. Ohne deine Karten und ohne neue Vorlagen wären es ${fmt(n)} t. Das schafft der Wandel um dich herum: Fabriken, Bauernhöfe und Kraftwerke im In- und Ausland stellen sauberer her, weil es dort Gesetze, Preise und Vorschriften gibt. Wie viel du heizt, fährst, fliegst, isst und kaufst, ändert sich nicht von selbst. Dein Ziel: so nah wie möglich an 0.6 t. Eine erste Etappe ist 2050 unter ${fmt(zielT())} t, so viel wie ein Mensch heute im weltweiten Durchschnitt. ${ZIELVGL}`;
 const hn=S.screen==="round"&&!S.results&&S.heartNote?S.heartNote:"";
 const th=`${hn?hn+" ":""}Herzen: dein Einsatz in dieser Runde. Du brauchst sie für Karten, fürs Projekt und für Vorlagen. 1 übriges Herz nimmst du in die nächste Runde mit.`;
 const tg=`Geld: brauchst du für manche Karten und für Kampagnen (2 Geld). Übriges Geld nimmst du mit.${moneyLock()?` ${moneyLock()} Geld sind gesperrt: «${T[S.nextEvent].title}» nach dieser Runde kostet dich so viel.${S.nextEvent=="E4"?" Ausser du wählst noch «"+T.C4.title+"».":""}`:""}${S.moneyNext?` ${S.moneyNext} Geld bekommst du in der nächsten Runde zurück.`:""}`;
 // Kopfzeile kompakt (23.11.2026): eine Zeile plus Balken; unter 1000 px klappt der Pfeil Wunsch, Geld-Zusaetze und den Balken mit Icons auf (siehe hdApply)
 const bnk=G&&S.screen==="round"?G.players().filter(p=>p.fig):[],nrd=bnk.filter(p=>p.uid===NET.uid?(S.results||S.waiting):(S.results||(p.ready&&p.ready[S.r]))).length;
 return `<div class="top" id="top"><div class="hdbox"><div class="top-in">
 <div class="who">${figAnim(S.fig,4)}<div class="wn"><div class="wnl"><h1>${S.fig}</h1>${wishIcon()}</div><div class="kick">Runde ${S.r+1} von ${PER.length}${G?`<span class="kcode"> · <span title="Raumcode">${G.code}</span></span>`:""}${bnk.length?`<span class="kready"><span class="ksep"> · </span>${nrd}/${bnk.length} fertig</span>`:""}</div></div></div>
 ${bnk.length?`<div class="bankrow${bnk.length>4?" multi":""}">${benchRound()}</div>`:""}<div class="chips" id="stats">
  <div class="chip big tip" tabindex="0" data-tip="${tf}" style="position:relative"><span class="cl">${y}</span><span class="cv" id="footv" data-v="${a.toFixed(3)}">${fmt(a)} t</span><span id="fdelta" class="fdelta"></span></div>
  <div class="chip tip" tabindex="0" data-tip="${th}"${hn&&S.hnSeen!==S.r?` onmouseenter="hnSeen()" onfocus="hnSeen()"`:""}><span class="cv">${freeH()}</span>${IC("herz",18)}${hn&&S.hnSeen!==S.r?`<span class="cbadge" aria-hidden="true">!</span>`:""}</div>
  <div class="chip tip" tabindex="0" data-tip="${tg}"><span class="cv">${moneyFree()}</span>${IC("geld",18)}${moneyLock()?`<span class="csub">+${moneyLock()} gesperrt</span>`:""}${S.moneyNext?`<span class="csub">+${S.moneyNext} nächste Runde</span>`:""}</div>
  <div class="chip tip warm" tabindex="0" data-tip="${y<=2026?`Heute ist es in der Schweiz schon rund 3 °C wärmer als vor 150 Jahren, weltweit rund 1.3 °C. Die Schweiz erwärmt sich etwa doppelt so schnell, weil sich Land stärker aufheizt als das Meer (MeteoSchweiz, Klima CH2025). Bis 2050 kommen rund ${f1(warmToday(2050))} °C dazu, wenn die Welt ihre heutige und geplante Klimapolitik umsetzt.`:`${y} ist es in der Schweiz rund ${f1(warmCH(y))} °C wärmer als vor 150 Jahren, also ${f1(warmToday(y))} °C mehr als heute, wenn die Welt ihre heutige und geplante Klimapolitik umsetzt. Heute ist es in der Schweiz schon rund 3 °C wärmer als vor 150 Jahren, weltweit rund 1.3 °C. Die Schweiz erwärmt sich etwa doppelt so schnell, weil sich Land stärker aufheizt als das Meer (MeteoSchweiz, Klima CH2025).`}"><span class="cv">+${f1(warmCH(y))} °C</span><span class="csub">seit 1875</span></div>
  ${wishChip()}
 </div><button class="hdtog" type="button" onclick="hdToggle()" aria-expanded="false" aria-label="Mehr anzeigen: Wunsch, Geld und Bereiche"><i aria-hidden="true"></i></button></div><div class="barbox">${barHTML(v)}</div></div></div>`;
}
/* Aufklappen unter 1000 px: Die Kopfzeile behaelt ihre Hoehe (.top), der aufgeklappte Teil (.hdbox) legt sich ueber die Seite. So verschiebt sich beim Auf- und Zuklappen nichts. */
const HDNARROW=()=>typeof innerWidth!=="undefined"&&innerWidth<1000;
function hdApply(){if(typeof document==="undefined"||!document.getElementById)return;const t=document.getElementById("top");if(!t||!t.classList)return;
 const o=!!S.hdOpen&&HDNARROW();t.classList.remove("open");t.style.height="";
 if(o){t.style.height=t.getBoundingClientRect().height/UQ()+"px";t.classList.add("open");}
 const b=t.querySelector(".hdtog");if(b){b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"Weniger anzeigen":"Mehr anzeigen: Wunsch, Geld und Bereiche");}
 const hb=t.querySelector(".hdbox");if(hb&&document.documentElement)document.documentElement.style.setProperty("--hdh",hb.offsetHeight+"px");}
function hdToggle(f){S.hdOpen=f!=null?!!f:!S.hdOpen;S.hdY=typeof scrollY!=="undefined"?scrollY:0;hdApply();}
if(typeof addEventListener!=="undefined"){addEventListener("scroll",()=>{try{if(S&&S.hdOpen&&S.coach==null&&scrollY-(S.hdY||0)>40)hdToggle(false);}catch(e){}},{passive:true});
 addEventListener("resize",()=>{try{hdApply()}catch(e){}});}
function hnSeen(){S.hnSeen=S.r;try{document.querySelectorAll(".top .cbadge").forEach(e=>e.remove())}catch(e){}}
function wishChip(){const w=wish();if(!w)return"";const b=wishBroken();
 return `<div class="chip wish tip ${b?"gone":""}" tabindex="0" data-tip="${wishTip()}">${IC("herz",16,b)}<span class="cw">${esc0(w.t)}</span></div>`;}
function wishTip(){const w=wish();if(!w)return"";const b=wishBroken();
 const nx=b?"Aufgegeben, kein Extraherz mehr.":S.r<LAST?"Solange du ihn lebst, bekommst du jede 2. Runde 1 Herz extra.":"Bis 2050 gelebt.";
 return esc0(`Dein Wunsch: ${w.t}. ${nx}${b?"":" Aufgeben würdest du ihn mit "+w.breaks.map(id=>"«"+T[id].title+"»").join(" oder ")+"."}`).replace(/"/g,"&quot;");}
// Wunsch-Herz neben dem Namen: steht unter 1000 px in der zugeklappten Zeile und erinnert an den Wunsch (Text im Tooltip)
function wishIcon(){const w=wish();if(!w)return"";const b=wishBroken();
 return `<span class="wishi tip${b?" gone":""}" tabindex="0" role="img" aria-label="Dein Wunsch: ${esc0(w.t).replace(/"/g,"&quot;")}${b?", aufgegeben":""}" data-tip="${wishTip()}">${IC("herz",14,b)}</span>`;}
const IC=(k,s=14,dim)=>`<img class="px icn${dim?" dim":""}" src="${(dim?SPR.ico:SPR.icoc)[k]}" width="${s}" height="${s}" alt="${k=="herz"?"Herz":"Geld"}">`;
const HZ=n=>`<span class="amt">${n}${IC("herz")}</span>`;
const GD=n=>`<span class="amt">${n}${IC("geld")}</span>`;
function details(t){return `<details><summary>Mehr dazu</summary><p>${esc(t.back)}</p>${t.why?`<p>${esc(t.why)}</p>`:""}${t.game?`<p><i>Im Spiel:</i> ${esc(t.game)}</p>`:""}</details>`}
function cardHTML(id){
 const t=T[id],b=blocked(id),on=S.chosen[id]!==undefined,mine=S.thisRound.includes(id);
 const e=effOwn(id),h=costH(id),g=costG(id);
 const gtxt=g<0?GD("+"+(-g))+`<span class="cnx"> nächste Runde</span><span class="cns" title="nächste Runde" aria-label="nächste Runde"> n. R.</span>`:GD(g);
 const btn=on?(mine?`<button class="small" onclick="choose('${id}')">Zurücknehmen</button>`:`<span class="lbl">seit ${S.chosen[id]}</span>`)
  :`<button class="small ${b?"":"primary"}" ${b?"disabled":""} onclick="choose('${id}')">Wählen</button>`;
 return `<div class="card ${on?"on":""} ${b&&!on?"off":""}">
 <div class="hd"><span class="lbl">${CATIC(AREAC[id[0]])}${AREAN[id[0]]} · ${stratTag(id)}</span><span class="pts">${sgn(-e,Math.abs(e)<0.095?2:1)} t</span></div>
 <div class="ti">${esc(t.title)}</div><div class="tx">${esc(t.front)}</div>
 ${b&&!on?`<div class="why">${esc(b)}</div>`:""}
 ${!on&&wish()&&!wishBroken()&&wish().breaks.includes(id)?`<div class="cwhy">Damit gibst du deinen Wunsch «${esc0(wish().t)}» auf: kein Extraherz mehr.</div>`:""}
 ${costWhy(id).length?`<div class="cwhy">${costWhy(id).map(esc).join("<br>")}</div>`:""}
 <div class="fz">${details(t)}<div class="ft"><span class="cost"><span>${HZ(h)}</span><span class="csep"> · </span><span>${gtxt}</span></span>${btn}</div></div></div>`;
}
function chCH(k){if(M.VORL[k]&&M.VORL[k].ch!=null)return M.VORL[k].ch;const yn=S.r<LAST?PER[S.r+1].a:2050;
 if(S.adopted[k]!==undefined){const yy=RAMP[k]?2050:Math.max(yn,S.adopted[k]);return (val(yy,{...VO,without:k})-val(yy,VO))*9;}
 const y=RAMP[k]?2050:vorlFrom(S.r);return (val(y,VO)-val(y,{...VO,extraVorl:k}))*9;}
function sameTxt(k){const y=S.r<LAST?PER[S.r+1].a:2050;return SAME[k]&&SAME[k].some(c=>ownActive(c,y))?"Für dich ändert sich nichts mehr, du hast das schon selbst umgesetzt.":"";}
// Wirkung fuer die Schweiz anschaulich: so viel, wie N Menschen heute ausstossen (12.8 t pro Person)
function persN(mio){const n=mio*1e6/START,r=n>=100000?10000:n>=10000?1000:100;return Math.max(r,Math.round(n/r)*r);}
function persTxt(mio){return persN(mio).toLocaleString("de-CH").replace(/[’']/g,"\u00a0");}
function vEff(k){const y=RAMP[k]?2050:vorlFrom(S.r);return val(y,ACT)-val(y,{...ACT,extraVorl:k});}
function ballotHTML(){
 const rg=(G?`Ihr seid ${G.n()}: Ein Herz bringt +${fmt(30/G.n(),0)} Prozentpunkte, eine Kampagne (2 Geld) +${fmt(SPENDEP/G.n(),0)}. Es zählt die ganze Gruppe.`:`Ein Herz +30 %, eine Kampagne (2 Geld) +15 %.`)+" Ein Herz steht für dich und deine Leute: Unterschriften sammeln, Flyer verteilen, mit Nachbar:innen reden.";
 // Regel nur in Runde 1 als Satz, danach im Tooltip des Titels
 let h=`<div class="lbl">Abstimmungssonntag</div><h3 style="margin:2px 0 6px"${S.r>0?` class="tip vrule" tabindex="0" data-tip="${rg}"`:""}>Zwei Vorlagen, wirken ab ${vorlFrom(S.r)}</h3>
 ${S.r===0?`<p class="hint">${rg}</p>`:""}`;
 for(const k of S.ballot){const t=T[k],r=S.results&&S.results.find(x=>x.k==k),c=chance(k);
  const ve=vEff(k),nopers=Math.abs(ve)<0.0005,chv=chCH(k);
  h+=`<div class="vote"><div class="hd" style="display:flex;justify-content:space-between;gap:8px"><span class="lbl">${vorlCat(k)?CATIC(vorlCat(k)):""}${stratTag(k)} · ${nopers?"wirkt auf die Schweiz":(RAMP[k]?"bis 2050 ":"")+sgn(-ve,Math.abs(ve)<0.01?3:2)+" t pro Jahr für dich"}</span></div>
  <div class="ti">${esc(t.title)}</div>${S.r>0?`<div class="hint">${typTxt(k)}</div>`:""}<div class="tx" style="font-size:14px">${esc(t.front)}</div>
  <div class="chrow"><span class="lbl">Chance</span><div class="cbar"><i style="width:${c}%"></i>${S.results?`<b class="roll ${S.revealed===S.r?"":"anim"}" style="left:${r.roll}%"></b>`:""}</div><span class="chance">${c} %</span></div>
  ${bonus(k)?`<div class="hint">Kommt wieder, besser vorbereitet: +${bonus(k)} Prozentpunkte.</div>`:""}
  ${nopers?`<div class="meta2"><span>${sameTxt(k)||"Wirkt kaum auf deinen Fussabdruck."}</span></div>`:""}
  ${chv>=0.005?`<div class="vpers">${r&&r.ok?"Spart":r?"Hätte gespart":"Spart"} in der Schweiz ${RAMP[k]?"bis 2050 ":""}jedes Jahr <b>${fmt(chv,chv<0.1?2:1)} Mio. t</b>${S.r>0?`: so viel, wie rund <b>${persTxt(chv)} Menschen</b> heute ausstossen`:""}.</div>`:""}
  ${G?`<div class="hint">Gruppe: ${HZ(G.totals(k).h)} · ${G.totals(k).d} Kampagnen</div>`:""}
  ${S.results?`<div class="res ${S.revealed===S.r?"":"late"}" style="font-size:18px;margin-top:4px">${r.ok?"Angenommen":"Abgelehnt"} <span class="hint" style="font-weight:400">Wurf ${r.roll}, angenommen unter ${r.c}</span></div>${S.r===0?`<p class="hint" style="margin:2px 0 0">Bei ${r.c} % Chance kommt eine Vorlage ${r.c>=95?"fast immer":r.c<5?"fast nie":`in etwa ${Math.round(r.c/10)} von 10 Fällen`} durch.${k===S.ballot[S.ballot.length-1]?" Auch echte Abstimmungen sind oft knapp: Das CO₂-Gesetz scheiterte 2021 mit 48.4 % Ja.":""}</p>`:""}`:
  `<div class="ctl"><button class="small" onclick="alloc('${k}',-1)">−</button><span class="mono">${HZ(S.alloc[k])}</span><button class="small" onclick="alloc('${k}',1)">+</button>
   <label class="hint" style="margin-left:auto"><input type="checkbox" ${S.don[k]?"checked":""} ${!S.don[k]&&moneyFree()<SPENDE?"disabled":""} onchange="donate('${k}')"> Kampagne, 2 Geld</label></div>`}
  <details><summary>Mehr dazu</summary>${nopers?"":`<p>Angenommen bringt die Vorlage bis 2050 <b>${sgn(-totalVorl(k),0)} t</b> für dich und <b>${fmt(chv,chv<0.1?2:1)} Mio. t</b> pro Jahr für die Schweiz.</p>`}${CONTRA[k]?`<p><b>Dagegen spricht:</b> ${CONTRA[k]}</p>`:""}<p>${esc(t.back)}</p>${t.why?`<p>${esc(t.why)}</p>`:""}${t.game?`<p><i>Im Spiel:</i> ${esc(t.game)}</p>`:""}</details></div>`;}
 return h;
}
function viewRound(){
 let L="",P="";
 if(S.roundNote&&S.roundNote.length)L+=S.roundNote.map(x=>`<div class="callout"><span class="ic">!</span><span>${x}</span></div>`).join("");
 /* Resultat der Runde (Gruppenspiel, Rueckmeldung Thierry 2.12.2026): Nach dem Abstimmungssonntag sah die Ansicht aus wie eine neue Runde.
    Darum oben ein dunkles Band «Resultat», die Handkarten fallen weg, es bleiben nur die gewaehlten. */
 if(S.results){const yr=vorlFrom(S.r);
  L+=`<div class="resband"><div class="lbl">Resultat · Runde ${S.r+1} von ${LAST+1} · ${PER[S.r].l}</div><h2>So ist die Runde ausgegangen</h2><ul>${S.results.map(x=>`<li><b>${x.ok?"✓ Angenommen":"✗ Abgelehnt"}</b> «${esc(T[x.k].title)}»${x.ok?`, wirkt ab ${yr}`:""}</li>`).join("")}</ul><p>Deine Entscheide stehen fest. Die nächste Runde beginnt nach dem Dorf.</p></div>`;}
 const TOP=L;L="";
 const MO=S.mopen||(S.mopen={1:true,2:true});if(S.coach===2){MO[2]=true;}else if(S.coach===1){MO[1]=true;}
 const m1=!!MO[1],m2=!!MO[2];
 if(S.results){const mine=S.thisRound;
  L+=`<div class="colhd grp"><span class="t"><b class="stepn">1</b>Dein Alltag</span><span class="s">fertig</span><span class="mst">${mine.length} gewählt</span></div>${mine.length?`<table><tr><th>Diese Runde gewählt</th><th class="n">Wirkung pro Jahr</th></tr>${mine.map(k=>`<tr><td>${esc(T[k].title)}</td><td class="n">${sgn(-effOwn(k))} t</td></tr>`).join("")}</table>`:`<p class="hint">Diese Runde hast du keine Karte gewählt.</p>`}`;}
 else L+=`<div class="colhd grp mstp${S.r>0?" tip":""}" onclick="mStep(1)"${S.r>0?` tabindex="0" data-tip="Jede gewählte Karte gilt bis 2050."`:""}><span class="t"><b class="stepn">1</b>Dein Alltag</span><span class="s">${S.hand.length} Karten für dich</span><span class="mst">${S.thisRound.length} gewählt <i>${m1?"▾":"▸"}</i></span></div>${S.r===0?`<div class="sec" style="margin-top:0"><p class="sub"><b>Dein Ziel:</b> so nah wie möglich an 0.6 t. Eine erste Etappe ist 2050 unter ${fmt(zielT())} t, so viel wie ein Mensch heute im weltweiten Durchschnitt. Jede gewählte Karte gilt bis 2050.</p></div>`:""}
 ${CHAL[S.chal||"keine"].ban==="alle"?`<div class="callout"><span class="ic">!</span><span>Herausforderung «Nur Politik»: Du wählst keine eigenen Karten. Setze alle Herzen fürs Engagement ein.</span></div>`:`<div class="cards" id="cards">${S.hand.map(cardHTML).join("")}</div>`}`;
 const old=Object.keys(S.chosen).filter(k=>!S.thisRound.includes(k));
 if(old.length)L+=`<div class="sec"><h2>Deine Vorsätze bisher</h2></div><table><tr><th>Vorsatz</th><th>seit</th><th class="n">Wirkung pro Jahr</th></tr>${old.map(k=>`<tr><td>${esc(T[k].title)}</td><td class="mono">${S.chosen[k]}</td><td class="n">${sgn(-effOwn(k))} t${coveredBy(k)>=0.05?`<br><span class="hint">${fmt(coveredBy(k))} t schon durch Vorlage abgedeckt</span>`:""}</td></tr>`).join("")}</table>`;
 P=(G?groupPanel():"")+projHTML()+ballotHTML();
 const stc=G&&ROOM&&ROOM.stage&&ROOM.stage[S.r]&&ROOM.stage[S.r].contrib;
 let B="";
 if(S.results){P+=`<hr>${stc?`<div class="lbl">Engagement der Gruppe</div><table style="margin:4px 0 10px">${Object.values(stc).map(c=>`<tr><td>${c.fig}</td><td class="n">${HZ(c.h)}${c.d?", "+c.d+" Kampagnen":""}${c.p?", "+c.p+" fürs Projekt":""}</td></tr>`).join("")}</table>`:""}<p>${S.results.filter(x=>x.ok).length} von ${S.results.length} Vorlagen angenommen. Deine Entscheide stehen fest.</p>${projResultHTML()}${S.results.filter(x=>x.ok&&cheaperBy(x.k).length).map(x=>`<div class="callout"><span class="ic">↓</span><span>Dank «${esc(T[x.k].title)}» wird billiger: ${cheaperBy(x.k).map(c=>"«"+esc(T[c].title)+"»").join(", ")}</span></div>`).join("")}`;
  B=`<span class="mhide">${S.results.filter(x=>x.ok).length} von ${S.results.length} Vorlagen angenommen.</span><button class="primary" onclick="toEvent()">Weiter ins Dorf</button>`;}
 else if(S.waiting)B=`<span>Du bist fertig. Warten auf: ${G.missing().join(", ")||"…"}</span><button onclick="G.unready()">Doch noch ändern</button>`;
 else if(S.askVote===S.r&&lostH()>0)B=`<span><b>Noch ${HZ(freeH())} übrig.</b> ${lostH()} ${lostH()==1?"verfällt":"verfallen"}<span class="mhide">, nur 1 Herz kannst du mitnehmen</span>.</span><span class="row" style="gap:8px"><button onclick="S.askVote=null;render()">Zurück</button><button id="finish2" class="primary" onclick="vote(true)">Trotzdem abstimmen</button></span>`;
 else B=`<span class="hint"><span class="mhide">Übrig: ${HZ(freeH())} und ${GD(moneyFree())}${moneyLock()?` (${moneyLock()} gesperrt)`:""}. </span>${freeH()>0?"1 Herz kannst du mitnehmen.":""}</span><button id="finish" class="primary" onclick="vote()">${G?"Fertig, abstimmen":"Abstimmen<span class=\"mhide\"> und Runde abschliessen</span>"}</button>`;
 const gh=`<div class="colhd grp mstp" onclick="mStep(2)"><span class="t"><b class="stepn">2</b>${G?"Euer Engagement":"Dein Engagement"}</span><span class="s">${G?"Mit allen":"Quartier und Schweiz"}</span><span class="mst">${freeH()} ${IC("herz",12)} übrig <i>${m2?"▾":"▸"}</i></span></div>`;
 
 return header()+`<div class="wrap${S.results?" resmode":""}"><div class="layout half toprow"><div class="topstack">${TOP}</div><div>${S.r>0?crisisHTML():""}</div></div><div class="layout half mstep ${m1?"o1":"c1"} ${m2?"o2":"c2"}"><div>${L}</div><aside class="side">${gh}<div class="panel" id="panel">${P}</div></aside></div></div><div class="actbar"><div class="in">${B}</div></div>`;
}
function eventBox(){
 let h="";
 if(S.event=="abgewendet"){const t=T[S.averted];h=`<div class="lbl">Ereignis abgewendet</div><h2>${esc(t.title)}</h2><p class="sub" style="color:var(--text);font-size:16px">${AVERT[S.averted]||"Du hast vorgesorgt."}</p><div class="callout"><span class="ic">✓</span><span>Vorsorgen hat sich gelohnt.</span></div>`;}
 else if(S.event=="ruhig")h=`<div class="lbl">Ereignis</div><h2>Ein ruhiges Jahr</h2><p class="sub">Nichts Besonderes passiert. Deine Vorsätze halten.</p>`;
 else{const t=T[S.event];h=`<div class="lbl">${S.event==="E9"?"Historisch!":"Ereignis · "+esc(t.head.replace(/^ · /,""))}</div><h2>${esc(t.title)}</h2><p class="sub" style="color:var(--text);font-size:16px">${esc(t.front||"")}</p>${evGame(S.event)&&!(S.event=="E2"&&S.e2Res=="wp")&&!(S.event=="E2m"&&k3())?`<div class="callout"><span class="ic">!</span><span>${esc(evGame(S.event))}</span></div>`:""}<details><summary>Mehr dazu</summary><p>${esc(t.back)}</p></details>`;
  if(S.event=="E2"&&S.e2Res=="wp")h+=`<div class="callout"><span class="ic">✓</span><span>Statt Öl kommt eine Wärmepumpe. Dank dem Verbot heizt du jetzt erneuerbar: Ab ${vorlFrom(S.r)} heizt du 90 % klimafreundlicher.</span></div>`;
  if(S.event=="E1")h+=`<div class="callout"><span class="ic">!</span><span>Dein Fussabdruck steigt ab ${vorlFrom(S.r)} um 0.1 t pro Jahr.</span></div>`;
  if(S.event=="E2m"){const wer=S.fig=="Noah"?"Deine Eltern haben":"Die Vermieterin hat";h+=S.e2mRes=="wp"?`<div class="callout"><span class="ic">✓</span><span>${wer} eine Wärmepumpe einbauen lassen${k3()?". Dank dem Verbot heizt du jetzt erneuerbar":""}. Ab ${vorlFrom(S.r)} heizt du 90 % klimafreundlicher, ohne dass du etwas zahlst.</span></div>`:`<div class="callout"><span class="ic">!</span><span>${wer} wieder eine Ölheizung einbauen lassen. Sie läuft bis weit nach 2040. «${esc0(T.W2b.title)}» ist bis 2050 gesperrt.</span></div>`;}}
 return h;
}
function rulesHTML(){
 return `<div class="boxes">
 <div class="ibox"><div class="lbl">Start</div><div class="v">12.8 t</div><div class="hint">Treibhausgase in CO₂-Äquivalenten pro Person und Jahr, Schweizer Durchschnitt</div></div>
 <div class="ibox"><div class="lbl">Ziel</div><div class="v">0.6 t</div><div class="hint">im Jahr 2050, und unterwegs möglichst wenig verbrauchen: Zielpfad ${PFAD} t bis 2050</div></div>
 <div class="ibox"><div class="lbl">Pro Runde</div><div class="v">3 Herzen</div><div class="hint">für Aufwand und Verzicht; 1 übriges Herz nimmst du in die nächste Runde mit, der Rest verfällt</div></div>
 <div class="ibox"><div class="lbl">Geld</div><div class="v">wenig</div><div class="hint">für Anschaffungen und Kampagnen, bleibt dir</div></div></div>
 <div class="callout"><span class="ic">1</span><span><b>Entscheide und Abstimmung.</b> Du bekommst 4 Karten, je eine aus Mobilität, Wohnen, Ernährung und Konsum. Jede gewählte Karte gilt ab jetzt jedes Jahr bis 2050. Daneben stehen zwei Vorlagen mit kleiner Grundchance. Jedes Herz fürs Engagement bringt +30 Prozentpunkte, eine Kampagne mit 2 Geld +15. Angenommene Vorlagen wirken ab der nächsten Runde für alle.</span></div>
 <div class="callout"><span class="ic">2</span><span><b>Ereignis und Bilanz.</b> Etwas passiert, das du nicht ganz planen konntest. Danach siehst du, was die Runde gebracht hat.</span></div>
 <div class="callout ebenen"><span class="ic">!</span><span><b>Woher deine 12.8 t kommen.</b> Gut zwei Drittel entstehen im Ausland, in allem, was für dich hergestellt wird, vom Brot bis zum Handy (BAFU 2025). Bei jeder Tonne gibt es zwei Fragen: Wie viel brauchst du davon? Und wie sauber wird es hergestellt? Das Erste entscheidest du, das Zweite ändert sich auch ohne dich.
 <table class="ebt"><tr><th></th><th class="n">t</th><th>Was du tun kannst</th><th>Was von selbst passiert</th></tr>
 <tr><td><b>Direkt verbrannt</b><br><span class="hint">Heizöl, Gas, Benzin, Kerosin</span></td><td class="n">${fmt(M.BASE.heiz+M.BASE.auto+M.BASE.flug,1)}</td><td>alles</td><td>bei dir nichts: Deine Heizung und dein Auto werden nicht von selbst sauberer. Im ganzen Land sinkt es trotzdem, weil viele ersetzen (siehe unten).</td></tr>
 <tr><td><b>Konsum</b><br><span class="hint">Essen, Wohnung, Strom, Kleider, Geräte, Freizeit</span></td><td class="n">${fmt(START-M.BASE.heiz-M.BASE.auto-M.BASE.flug-M.BASE.oeff-M.BASE.oeffbesch,1)}</td><td>wie viel und was</td><td>wird pro Stück sauberer hergestellt, rund 1 % pro Jahr, bei Fleisch und Milch 0.5 %</td></tr>
 <tr><td><b>Gemeinsam</b><br><span class="hint">Schulen, Spitäler, Strassen, Verwaltung</span></td><td class="n">${fmt(M.BASE.oeff+M.BASE.oeffbesch,1)}</td><td>abstimmen</td><td>rund 1 % pro Jahr</td></tr></table>
 Wie viel du isst, kaufst, wohnst und fliegst, bleibt im Spiel gleich, solange du nichts änderst. Auch in Wirklichkeit sinkt das nicht von selbst: Der Fleischkonsum liegt seit Jahren bei rund 50 kg pro Person, die Wohnfläche pro Person ist bis 2021 gestiegen, die Flugkilometer haben sich von 2005 bis 2015 mehr als verdoppelt. Die Linie «weiter wie bisher» zeigt, wo du ohne eigene Karten und ohne neue Vorlagen landest: 2050 bei rund ${fmt(val(2050,NO))} t.
 <div class="callout"><span class="ic">i</span><span><b>Was schon beschlossen ist.</b> 2025 heizten noch 58 % der Haushalte mit Öl oder Gas, 2024 waren es 60 % (BFS). Die Gebäude stossen 47 % weniger Treibhausgase aus als 1990, unter anderem dank Wärmepumpen, besserer Dämmung und milderen Wintern (BAFU 2026). Das Klimagesetz, 2023 an der Urne angenommen, setzt für Gebäude den Richtwert −82 % bis 2040. Im Kanton Zürich darf eine alte Öl- oder Gasheizung seit 2022 in der Regel nur noch durch eine erneuerbare ersetzt werden. Im Spiel geht deine Heizung vor 2050 sicher einmal kaputt. Dann entscheidest du oder wer das Haus besitzt. Die Vorlage «${esc0(T.K3.title)}» macht die Zürcher Regel schweizweit.</span></div>
 <details><summary>Woher die 1 % pro Jahr?</summary><p>Schweiz: Der Fussabdruck pro Person sank von 2000 bis 2023 um 23 %, gut 1 % pro Jahr. Der Teil im Inland sank um 37 %, der Teil im Ausland nur um 15 % (BAFU/EBP 2025). Welt: Das CO₂ pro Wirtschaftsleistung sinkt seit 2015 um rund 2 % pro Jahr, beim Strom 2024 um 3 % (IEA). Landwirtschaft: Pro Kilo Nahrung sinken die Emissionen langsamer, zuletzt kaum noch (FAO, PNAS 2024). Das Spiel wählt deshalb vorsichtig 1 % und bei Fleisch und Milch 0.5 %.</p></details></span></div>`;
}
function figCard(f,onclick,on){const c=M.INC[f],inc=c.length==1?`+${c[0]} ${IC("geld",14)} pro Runde`:`+1 ${IC("geld",14)} jede 2. Runde`;
 return `<div class="fig ${on?"on":""}" onclick="${onclick}" tabindex="0" onkeydown="if(event.key==='Enter')this.click()"><div class="im stage">${wanderFig(f,4)}</div><h3>${f}</h3><p class="life">${esc(M.FIG[f].life)}</p>
 <div class="fmeta"><span>Geld:</span><span>${M.START[f]} ${IC("geld",14)} zu Beginn</span><span></span><span>${inc}</span></div>${WISH[f]?`<div class="fwish">${IC("herz",14)} <span><b>Wunsch:</b> ${esc0(WISH[f].t)}</span></div>`:""}<div class="fgo">Mit ${f} spielen ›</div></div>`}
function viewStart(){window.DORF_P=0;window.DORF_SMOKEOFF=0;window.DORF_ON={};window.DORF_FOCUS=[];
 const sm=S.startMode;
 const back=`<a href="#" class="back" onclick="S.startMode=null;render();window.scrollTo(0,0);return false">‹ zurück zur Auswahl</a>`;
 let body;
 if(!sm)body=`${soloSave()?`<div class="callout"><span class="ic">↻</span><span>Du hast eine Partie mit <b>${esc0(soloSave().fig)}</b> angefangen, Runde ${soloSave().r+1} von ${MODES[soloSave().mode].length}. <button class="primary small" onclick="resumeSolo()">Weiterspielen</button></span></div>`:""}${!G&&lsGet("13t_lastroom")?`<div class="callout"><span class="ic">↻</span><span>Du warst im Gruppenspiel <b>${esc0(lsGet("13t_lastroom"))}</b>. <button class="primary small" onclick="Group.join(lsGet('13t_lastroom'))">Zurück ins Spiel</button></span></div>`:""}<div class="sec tonsec"><h2>Wie spielt ihr?</h2>${tonBtn()}</div>
  <div class="choose2">
   <div class="pick" tabindex="0" onclick="S.startMode='solo';S.chal='keine';setMode('kurz');S.mode='kurz';render();window.scrollTo(0,0)" onkeydown="if(event.key==='Enter')this.click()"><div class="pfigs stage">${wanderFig("Lia",4)}</div><h3>Allein</h3><p>Du spielst eine Figur und entscheidest allein bis 2050. Kurz mit fünf Runden, etwa 20 Minuten, oder lang mit acht Runden, etwa 30 Minuten.</p><div class="fgo">Allein spielen ›</div></div>
   <div class="pick" tabindex="0" onclick="S.startMode='group';render();window.scrollTo(0,0)" onkeydown="if(event.key==='Enter')this.click()"><div class="pfigs stage">${["Noah","Ruth","Elif"].map(f=>wanderFig(f,4)).join("")}</div><h3>In der Gruppe</h3><p>Jede Person spielt auf ihrem Gerät eine eigene Figur. Bei Projekten und Abstimmungen zählen die Herzen aller, und ihr habt ein gemeinsames Ziel.</p><div class="fgo">In der Gruppe spielen ›</div></div>
  </div>`;
 else if(sm==="solo")body=`${back}<div class="sec" style="margin-top:6px"><h2>Version</h2></div><div class="tabs" style="margin:6px 0 4px">${[["kurz",5,"Kurz, etwa 20 Minuten"],["lang",8,"Lang, etwa 30 Minuten"]].map(([k,n,t])=>`<button class="tab ${S.mode===k?"on":""}" onclick="setMode('${k}');S.mode='${k}';render()"><span class="n">${n}</span>${t}</button>`).join("")}</div><p class="hint">${S.mode==="lang"?"Acht Runden zu je drei Jahren. Mehr Abstimmungen und Ereignisse, mehr Zeit zum Ausprobieren.":"Fünf Runden bis 2050."}</p>
  <div class="sec" style="margin-top:6px"><h2>Wähle deine Figur</h2><p class="sub">Nicht jeder Figur fällt jeder Schritt gleich leicht. Wähle eine Figur, dann beginnt das Spiel.</p></div>
  <div class="figs five">${Object.keys(M.FIG).map(f=>figCard(f,`S.chal='keine';startFig('${f}')`,false)).join("")}</div>`;
 else body=`${back}<div class="sec"><h2>In der Gruppe spielen</h2><p class="sub">Eine Person eröffnet den Raum und wählt dort die Version. Alle anderen treten mit dem Code bei. Niemand gibt einen Namen ein.</p></div>
  ${!G&&lsGet("13t_lastroom")?`<div class="callout"><span class="ic">↻</span><span>Du warst im Gruppenspiel <b>${esc0(lsGet("13t_lastroom"))}</b>. <button class="primary small" onclick="Group.join(lsGet('13t_lastroom'))">Zurück ins Spiel</button></span></div>`:""}<div class="groupbox"><div><div class="lbl">Raum eröffnen</div><div class="row"><input id="klasse" class="codein" style="width:7em" maxlength="6" placeholder="KLASSE" aria-label="Klasse, optional" title="optional, zum Beispiel 4a"><button class="primary" onclick="Group.create()">Raum eröffnen</button></div><p class="hint">Klasse ist freiwillig, zum Beispiel 4a.</p></div>
   <div><div class="lbl">Raum beitreten</div><div class="row"><input id="code" class="codein" maxlength="5" placeholder="CODE"><button onclick="Group.join(document.getElementById('code').value)">Beitreten</button></div><p class="hint">Den Code zeigt die Person, die den Raum eröffnet hat.</p></div></div>`;
 return `<header class="dorfkopf"><div class="dorf" id="dorf"><div class="dbase"></div><div class="anim"></div></div><h1 class="dtitel"><span class="o">13 Tonnen</span><span class="f">13 Tonnen</span></h1></header><div class="wrap"${sm?' style="padding-top:12px"':""}>
 ${body}
 ${sm?"":`<div class="hero" style="margin-top:28px"><div>
  <p class="sub">Eine Person in der Schweiz verursacht im Schnitt rund 13 Tonnen Treibhausgase pro Jahr, verträglich wären 0.6. Übernimm eine Figur und senke ihren Fussabdruck bis 2050: mit eigenen Entscheiden und mit Engagement für Vorlagen. Die erste Runde erklärt sich beim Spielen.</p>
  <details class="rules"><summary>Regeln im Überblick</summary>${rulesHTML()}</details><button class="linkish" onclick="startIntro()">Intro nochmals ansehen</button></div>
  <div class="herobox"><div class="ibox"><div class="lbl">Heute</div><div class="v">13 t</div><div class="hint">pro Person und Jahr</div></div><div class="arrow">›</div><div class="ibox hi"><div class="lbl">Verträglich</div><div class="v">0.6 t</div><div class="hint">pro Person und Jahr</div></div></div></div>`}
 ${S.netErr?`<div class="callout"><span class="ic">!</span><span>${esc0(S.netErr)}</span></div>`:""}
 <p class="hint credits">Figuren: «Cute Fantasy RPG» von Kenmi (kenmi-art.itch.io), verändert. Bereichs-Icons: «1-bit Pixel Icons» von Nikoichu (CC0). Autos: «TopDown Vehicles» von MinZiin (CC BY 4.0). Musik: «Town Themes» von tcarisland (CC BY 4.0). Töne von Kenney (CC0). · <a href="#lehrperson" onclick="openTeacher();return false" style="color:inherit">Ansicht für Lehrpersonen</a></p></div>`;
}
/* Ende umdeuten (Ojala: umdeuten, anderen vertrauen, selbst wirken): Was hast du geschafft, wer macht den Rest? */
function restHTML(a,parts,own){const get=n=>(parts.find(x=>x[0]==n)||[0,0])[1];
 const du=Math.max(0,-get("Du")),vo=Math.max(0,-get("Vorlagen")),wa=Math.max(0,-get("Wandel")),aus=a*0.69,ch=a-aus;
 const nx=own.length&&own[0].d>0.05?`Erzähl deinen Kolleg:innen, welche Karte bei dir am meisten gebracht hat («${esc(T[own[0].id].title)}»), und frag, was bei ihnen am meisten bringen würde.`:`Schau, worüber in der Schweiz als Nächstes abgestimmt wird, und rede mit deinen Kolleg:innen darüber.`;
 return `<div class="ibox rest"><div class="lbl">Wer macht den Rest?</div>
  <div class="rrow"><span class="rk">Geschafft</span><span><b>−${fmt(du+vo+wa)} t</b> seit 2026: ${fmt(du)} t mit deinen Karten, ${fmt(vo)} t mit Vorlagen, ${fmt(wa)} t durch den Wandel um dich herum, also durch Firmen und die Klimapolitik anderer Länder.</span></div>
  <div class="rrow"><span class="rk">Schweizer Politik</span><span>Von deinen ${fmt(a)} t entstehen rund <b>${fmt(ch)} t</b> in der Schweiz: Gebäude, Verkehr, Strom, Landwirtschaft, Schulen und Spitäler. Hier helfen weitere Vorlagen.</span></div>
  <div class="rrow"><span class="rk">Firmen und andere Länder</span><span>Rund <b>${fmt(aus)} t</b> entstehen im Ausland, bei der Herstellung von dem, was du kaufst (BAFU/EBP 2025). Wie gross dieser Teil ist, hängt auch von dir ab: Wer weniger, länger und gebraucht kauft, senkt ihn selbst. Wie sauber dort hergestellt wird, entscheiden Firmen und Regierungen. Auch darauf hast du Einfluss: Was du kaufst und was nicht mehr, merken Firmen. Und mit Kampagnen, Petitionen und Abstimmungen setzt du sie und die Politik unter Druck.</span></div>
  <div class="rrow nx"><span class="rk">Dein nächster Schritt</span><span>${nx}</span></div></div>`;}
function viewEnd(){
 if(G)G.finish();
 const Y=2050,a=val(Y,ACT),vo=val(Y,VO),no=val(Y,NO);
 const own=Object.keys(S.chosen).map(id=>({id,d:val(Y,{...ACT,without:id})-a})).sort((x,y)=>y.d-x.d);
 const mineK=new Set(Object.values(S.myHR||{}).flatMap(o=>Object.keys(o).filter(k=>o[k]>0)));
 const pol=Object.keys(S.adopted).filter(id=>mineK.has(id)).map(id=>({id,d:val(Y,{...ACT,without:id})-a,ch:(val(Y,{...VO,without:id})-vo)*9})).sort((x,y)=>y.d-x.d);
 const ch=(no-vo)*9,o=scoreNow(),sc=o?scoreOf(o):null;
 const SL=stufenL(),st=stufenOk().map((ok,i)=>[SL[i][0],ok]),top=st.filter(x=>x[1]).length,zOk=a<zielT();
 const pts=scoreHTML();
 const ovE=Math.max(0,(a-val(Y,OWNV))-(vo-no));
 const parts=[["Wandel",no-START],["Vorlagen",vo-no+ovE],["Du",a-vo-ovE]];
 const more=(t,h)=>`<details class="endmore"><summary>${t}</summary><div class="endin">${h}</div></details>`;
 return `<div class="wrap"><div class="who">${figAnim(S.fig,4)}<div><div class="lbl">Auswertung</div><h1>${S.fig} im Jahr 2050</h1>${S.chal&&S.chal!="keine"?`<div class="lbl">Herausforderung: ${CHAL[S.chal].t}</div>`:""}</div></div>
 <div class="ibox hi endsum">
  <div class="endnums">
   <div class="en1"><div class="lbl">Fussabdruck 2050</div><div class="v">${fmt(a)} t</div></div>
   <div><div class="lbl">Punkte</div><div class="v">${sc?sc.tot:"–"}</div></div>
   <div><div class="lbl">Schweiz dank Vorlagen</div><div class="v">${ch<0.05?"0":"−"+fmt(ch)} Mio. t</div><div class="hint">${ch<0.05?"pro Jahr weniger, für alle 9 Mio.":`pro Jahr weniger: so viel, wie rund ${persTxt(ch)} Menschen heute ausstossen`}</div></div>
  </div>
  <div class="stufenx"><div class="lbl">Etappen auf dem Weg zu 0.6 t</div>${SL.map(([t,d],i)=>`<div class="sx ${st[i][1]?"ok":""}${i==3?" zg":""}"><span class="n">${st[i][1]?"✓":i+1}</span><span><b>${t}.</b> ${d}</span></div>`).join("")}<p class="hint" style="margin:6px 0 0">Gemessen wird dein Fussabdruck im Jahr 2050. ${ZIELVGL}</p></div>
 </div>
 ${parisHTML(a)}
 ${wish()?`<div class="callout"><span class="ic">${wishBroken()?"✗":"✓"}</span><span>Wunsch «${esc0(wish().t)}» ${wishBroken()?"aufgegeben.":"bis 2050 gelebt."}</span></div>`:""}
 ${restHTML(a,parts,own)}
 <div class="layout half" style="margin-top:22px"><div>
  <div class="ibox"><div class="lbl">Von ${fmt(START)} t auf ${fmt(a)} t</div>${waterfallSVG(parts,a-START)}</div>
 </div><div>
  <div class="lbl">Deine grössten Hebel · für Auftrag 4.3</div>
  <div class="hebel">
   <div class="ibox"><div class="lbl">Eigener Hebel</div><div class="v">${own.length?sgn(-own[0].d)+" t":"–"}</div><div>${own.length?esc(T[own[0].id].title):"keine eigene Karte gewählt"}</div></div>
   <div class="ibox"><div class="lbl">Politischer Hebel</div><div class="v">${pol.length?sgn(-pol[0].d)+" t":"–"}</div><div>${pol.length?esc(T[pol[0].id].title):Object.keys(S.adopted).length?"keine angenommene Vorlage mit deinen Herzen":"keine Vorlage angenommen"}</div>${pol.length&&pol[0].ch>=0.05?`<div class="hint">So viel für dich. Für die ganze Schweiz: −${fmt(pol[0].ch)} Mio. t pro Jahr. In Wirklichkeit braucht es dafür Tausende, die so handeln wie du.</div>`:""}</div>
  </div>
 </div></div>
 <div class="sec"><h2>Nachdenken</h2></div><div class="refl">${reflectHTML()}</div>
  <div class="endmores">
 ${pts?more("Wie die Punkte zustande kommen",pts):""}
 ${more("Verlauf bis 2050",`<div class="ibox">${chartSVG(2050,{vo:true})}</div>`)}
 ${more("Warum niemand auf 0.6 t kommt",`<p>Rund 69 % des Schweizer Fussabdrucks entstehen im Ausland, vor allem bei der Herstellung von Importen (BAFU/EBP 2025). Von deinen ${fmt(a)} t wären das rund <b>${fmt(a*0.69)} t</b>. Darauf haben Schweizer Entscheide nur indirekten Einfluss. Im Unterricht geht es weiter mit Industrie, Importen und negativen Emissionen.</p><div class="ibox" style="margin-top:10px"><div class="lbl">Wer sagt was zu 0.6 t?</div><ul class="vlist"><li><b>BAFU:</b> Aus der planetaren Belastbarkeitsgrenze folgt ein Schwellenwert unter 0.6 t CO₂-Äquivalenten pro Person und Jahr. Jedes Jahr darüber senkt diesen Wert weiter.</li><li><b>ZHAW (2021):</b> So viel, rund 0.6 t pro Person, kann die Natur in der Schweiz jährlich aufnehmen.</li><li><b>BAFU/EBP (2026):</b> Das Budget der Schweiz für 1.5 °C dürfte schon 2024 aufgebraucht gewesen sein. Streng gerechnet müsste die Schweiz also sogar CO₂ aus der Luft holen.</li><li><b>Andere Rechnungen</b> (zum Beispiel BOKU Wien) nennen für Industrieländer rund 1 t pro Person bis 2050.</li><li><b>Klimagesetz:</b> Die Schweiz soll bis 2050 netto null erreichen. Was noch ausgestossen wird, muss der Luft wieder entzogen werden.</li></ul><p class="hint" style="margin:6px 0 0">0.6 t ist also kein exakter Grenzwert, sondern eine Grössenordnung: Je nach Rechnung liegt das Ziel zwischen unter null und rund 1 t.</p></div>`)}
 ${more("Was das Spiel vereinfacht",`<ul class="vlist">${VEREINFACHT.map(x=>`<li>${x}</li>`).join("")}</ul>`)}
 ${more("Rundenverlauf",`<table class="verlauf"><tr><th>Runde</th><th>Karten</th><th>Engagement</th><th>Abstimmungen</th><th>Ereignis</th></tr>
 ${S.log.map(l=>`<tr><td class="mono" data-l="Runde">${PER[l.r].l}</td><td data-l="Karten">${l.cards.map(c=>esc(T[c].title)).join(", ")||"–"}</td><td class="mono" data-l="Engagement">${HZ(l.hearts)}${l.don?", "+GD(l.don):""}</td><td data-l="Abstimmungen">${l.votes.map(v=>esc(T[v.k].title)+(v.ok?" ✓":" ✗")).join("<br>")}</td><td data-l="Ereignis">${l.event=="ruhig"?"ruhig":l.event=="abgewendet"?"abgewendet":esc(T[l.event].title)}</td></tr>`).join("")}</table>`)}
 ${G?more("Eure Gruppe",G.endTable()):""}
 </div>
 <div class="row" style="margin-top:22px"><button class="primary" onclick="if(G)G.leave();else lsDel('13t_solo');fresh();render()">Neues Spiel</button></div>${G?"":`<p class="hint" style="margin-top:10px">Spielnummer <b>${esc0(S.seed)}</b>. Wer am Ende der Adresse <b>?spiel=${esc0(S.seed)}</b> anhängt, bekommt dieselben Abstimmungen, Würfe und Ereignisse. Die Karten sind nur bei gleicher Figur und gleichen Entscheiden gleich.</p>`}</div>`;
}
