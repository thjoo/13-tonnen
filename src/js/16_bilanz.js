/* Bilanz nach jeder Runde */
function toSummary(){S.screen="summary";render();window.scrollTo(0,0);}
/* Kurs zum Ziel: Wo landest du 2050, wenn alles so bleibt? Kleine Erfolge pro Runde sichtbar machen */
function kursHTML(){const pr=val(2050,ACT),no=val(2050,NO),zt=zielT(),ok=pr<zt;
 const prog=wegP(pr);
 return `<div class="ibox kurs ${ok?"ok":""}"><div class="lbl">Dein Kurs bis 2050</div>
  <p style="margin:2px 0 6px">Wenn alles so bleibt, liegst du 2050 bei <b>${fmt(pr)} t</b>. Das sind <b>${prog} %</b> des Wegs zu 0.6 t. ${ok?`Die erste Etappe unter ${fmt(zt)} t hast du damit geschafft.`:`Bis zur ersten Etappe unter ${fmt(zt)} t fehlen noch ${fmt(pr-zt)} t.`}</p>
  <div class="chrow"><span class="lbl">Weg zu 0.6 t</span><div class="cbar"><i style="width:${prog}%"></i></div><span class="chance">${prog} %</span></div>
  <p class="hint" style="margin:4px 0 0">Ohne deine Karten und ohne Vorlagen wären es 2050 ${fmt(no)} t. Du sparst also schon ${fmt(Math.max(0,no-pr))} t pro Jahr.</p></div>`;}
function viewSummary(){
 const p=PER[S.r],a0=p.a,nx=S.r<LAST?PER[S.r+1].a:2050;
 const before=S.snap[S.r]?S.snap[S.r].act:val(a0,ACT);
 const now=val(nx,ACT),dt=val(nx,NO)-val(a0,NO),dv=(val(nx,VO)-val(nx,NO))-(val(a0,VO)-val(a0,NO)),d=now-before;
 const dvA=(now-val(nx,OWNV))-(val(a0,ACT)-val(a0,OWNV)),ov=Math.max(0,dvA-dv),ovOn=ov>=0.05,dme=d-dt-dvA,vn=vorlNeuHTML();
 const parts=[["der Wandel um dich herum, also Firmen und Politik im In- und Ausland","Wandel",dt],["die Vorlagen","Vorlagen",dvA],["dein Alltag",S.event&&S.event!=="ruhig"&&S.event!=="abgewendet"?"Du und Ereignis":"Du",dme]];
 const big=parts.filter(x=>x[0]).sort((a,b)=>d<=0?a[2]-b[2]:b[2]-a[2])[0];
 // Erst vorhersagen, dann die Bilanz sehen (Review Didaktik 26.11.2026): einmal pro Runde, ein Klick
 const bk=big[1]==="Du und Ereignis"?"Du":big[1],gs=(S.guess||{})[S.r],frag=Math.abs(d)>=0.05&&gs==null;
 const title=Math.abs(d)<0.05?`${S.fig} stösst gleich viel aus wie zu Beginn der Runde.`:frag?`${S.fig} stösst jetzt ${fmt(Math.abs(d))} t ${d<0?"weniger":"mehr"} aus.`:`${S.fig} stösst jetzt ${fmt(Math.abs(d))} t ${d<0?"weniger":"mehr"} aus. ${d<0?"Am meisten gebracht "+(big[1]==="Vorlagen"?"haben":"hat"):"Am meisten dazu beigetragen "+(big[1]==="Vorlagen"?"haben":"hat")} ${big[0]}.${big[1]==="Wandel"&&Math.abs(dme)>=0.05?` Dein Alltag: ${sgn(dme)} t.`:""}`;
 const used=sum(2026,nx-1,ACT),pf=pfadBis(nx-1),over=used>pf+0.5;
 const B=`<span>${S.r<LAST?"Nächste Runde: "+PER[S.r+1].l:"Das war die letzte Runde."}</span><button class="primary" onclick="nextRound()">${S.r<LAST?"Weiter zur nächsten Runde":"Zur Auswertung"}</button>`;
 return header()+`<div class="wrap">
 <div class="layout half"><div>
  <div class="lbl">Bilanz ${p.l}</div><h2 class="btitle">${title}</h2>
  ${kursHTML()}
  <div class="ibox"><div class="lbl">Wo sich etwas verändert hat</div>${catHTML(S.snap[S.r]&&S.snap[S.r].c?S.snap[S.r].c:bycat(subs(a0,ACT)),bycat(subs(nx,ACT)),a0,nx)}</div>
 </div><div>
  <div class="ibox evbox" style="padding:14px 18px">${eventBox()}</div>
  <div class="ibox" style="margin-top:18px"><div class="lbl">Woher die Veränderung kommt, pro Jahr, ${a0} bis ${nx}</div>${frag?`<p style="margin:6px 0 10px"><b>Was schätzt du: Was hat diese Runde am meisten verändert?</b></p><div class="row guess">${[["Wandel","Wandel (Firmen, andere Länder)"],["Vorlagen","Vorlagen"],["Du","Dein Alltag"]].map(([k,l])=>`<button onclick="guess('${k}')">${l}</button>`).join("")}</div>`:`${gs!=null&&Math.abs(d)>=0.05?`<p class="hint" style="margin:4px 0 6px">${gs===bk?"Richtig geschätzt.":`Du hast «${{Wandel:"Wandel",Vorlagen:"Vorlagen",Du:"Dein Alltag"}[gs]}» geschätzt. Am meisten bewirkt hat ${big[0]}.`}</p>`:""}${waterfallSVG(parts.map(x=>[x[1],x[2]]),d)}${vn}`}${ovOn&&!(vn.includes("bringt dir nichts")&&!frag)?`<p class="hint">Ohne deine Karten brächten die Vorlagen diese Runde ${fmt(-dv)} t, bei dir sind es ${fmt(-dvA)} t: ${fmt(ov)} t hattest du schon mit eigenen Karten umgesetzt. Das zählt nur einmal.</p>`:""}</div>
  ${G?`<div style="margin-top:18px">${groupPanel()}</div>`:""}
 </div></div></div><div class="actbar"><div class="in">${B}</div></div>`;}
/* Vorlagen, die in dieser Runde angenommen wurden, wirken erst ab der naechsten Runde und teils schrittweise.
   Ohne Erklaerung sieht ±0.0 in der Grafik wie ein Fehler aus (Rueckmeldung Thierry 2.12.2026). */
const VGRUND={K1:"die Autos nach und nach ersetzt werden",K2:"die Lastwagen nach und nach ersetzt werden",K3:"die Heizungen nach und nach ersetzt werden",K11:"Gebäude und Beschaffungen nach und nach umgestellt werden",K5:"die Anlagen nach und nach umgebaut werden",K12:"die Böden nach und nach vernässt werden",K16:"Firmen und Kundschaft sich erst anpassen",K17:"Verwaltung und Armee nach und nach umstellen"};
function vorlNeuHTML(){const fr=vorlFrom(S.r),ids=Object.keys(S.adopted).filter(id=>S.adopted[id]===fr&&M.VORL[id]);
 if(!ids.length)return "";
 return ids.map(id=>{const ti=`«${esc(T[id]?T[id].title:id)}»`,me=val(2050,{own:true,vorl:true,without:id})-val(2050,ACT),
   alle=val(2050,{own:false,vorl:true,without:id})-val(2050,VO),schon=sameOwn(id,2050,ACT)||(me<0.05&&alle>=0.05);
  if(schon)return `<p class="hint" style="margin:8px 0 0">${ti} bringt dir nichts mehr, weil deine eigenen Karten diesen Teil schon abdecken. Für alle anderen wirkt die Vorlage trotzdem.</p>`;
  const wie=RAMP[id]?` und schrittweise über ${RAMP[id]} Jahre${VGRUND[id]?", weil "+VGRUND[id]:""}`:"";
  return `<p class="hint" style="margin:8px 0 0">${ti} wirkt ab ${fr}${wie}. ${me>=0.05?`2050 spart sie dir rund <b>${fmt(me)} t</b> pro Jahr.`:"Bei dir ist die Wirkung sehr klein."}</p>`;}).join("");}
function guess(k){S.guess=S.guess||{};S.guess[S.r]=k;render();}
function chWrap(svg,attrs){return `<div class="chwrap" ${attrs||""} onpointermove="chHover(event,this)" onpointerdown="chHover(event,this)" onpointerleave="this.classList.remove('on')">${svg}<i class="xh"></i><div class="chtip"></div></div>`}
/* Bilanz: Fussabdruck nach Bereichen, vorher und nachher */
function catHTML(c0,c1,y0,y1){const mx=Math.max(...CATS.map(x=>Math.max(c0[x],c1[x])))*1.04,pc=v=>(v/mx*100).toFixed(2);
 return `<div class="cats">${CATS.map((x,i)=>{const a=c0[x],b=c1[x],d=b-a,lo=Math.min(a,b);
  return `<div class="crow tip" tabindex="0" data-tip="${x}: ${fmt(a)} t im Jahr ${y0}, ${fmt(b)} t im Jahr ${y1}."><span class="cnm">${CATIC(x)}${CATSHORT[x]}</span>
  <span class="ctr"><i class="cnow" style="width:${pc(lo)}%;background:${GSH[i]}"></i>${Math.abs(d)>=0.05?`<i class="${d<0?"csav":"cup"}" style="left:${pc(lo)}%;width:${pc(Math.abs(d))}%"></i>`:""}</span>
  <span class="cval"><b>${fmt(b)} t</b><em class="${d<-0.05?"dn":d>0.05?"up":""}">${Math.abs(d)<0.05?"±0":sgn(d)}</em></span></div>`;}).join("")}</div>
 <div class="ckey"><span><i class="k1"></i>${y1}</span><span><i class="k2"></i>eingespart seit ${y0}</span></div>`;}
/* Hover fuer Diagramme: Jahr mit Fadenkreuz oder Erklaerung an Balken */
function chHover(e,w){const tip=w.querySelector(".chtip"),xh=w.querySelector(".xh"),r=w.getBoundingClientRect(),q=UQ(),px=(e.clientX-r.left)/q,py=(e.clientY-r.top)/q;
 const t=e.target.closest("[data-ht]");let html="";xh.style.display="none";
 if(t)html=t.getAttribute("data-ht");
 else if(w.dataset.v){const sv=w.querySelector("svg"),vb=sv.viewBox.baseVal,sc=sv.getBoundingClientRect().width/q/vb.width,L=+w.dataset.l,R=+w.dataset.r,y0=2026,y1=2050;
  const fx=(px/sc-L)/(vb.width-L-R);if(fx<-0.03||fx>1.03){w.classList.remove("on");return}
  const y=Math.max(y0,Math.min(y1,Math.floor(y0+fx*(y1-y0)))),d=JSON.parse(w.dataset.v)[y-y0];
  const xc=(L+(y-y0+0.5)/(y1-y0)*(vb.width-L-R))*sc;xh.style.display="block";xh.style.left=Math.round(xc-1)+"px";xh.style.height=(vb.height*sc-26*sc)+"px";
  html=`<b>${y}</b><br>`+(d[1]!=null?`${S.fig}: <b>${fmt(d[1])} t</b><br>`:"")+`weiter wie bisher: ${fmt(d[2])} t<br>Zielpfad: ${fmt(d[3])} t`+(d[1]!=null?`<br><span style="opacity:.75">${d[1]<=d[3]?"auf dem Zielpfad":fmt(d[1]-d[3])+" t über dem Zielpfad"}</span>`:"");}
 if(!html){w.classList.remove("on");return}
 tip.innerHTML=html;w.classList.add("on");
 const tw=tip.offsetWidth,th=tip.offsetHeight;let x=px+14,yy=py-th-10;if(x+tw>r.width/q)x=px-tw-14;if(yy<0)yy=py+16;tip.style.left=Math.max(0,x)+"px";tip.style.top=yy+"px";}
/* Kurve ohne Legende, direkt beschriftet */
/* Wasserfall der Veraenderung: von 0 ueber die Teile zur Summe */
function waterfallSVG(parts,d){
 const nar=typeof innerWidth!=='undefined'&&innerWidth<700,W=nar?340:520,H=180,T=34,Bm=22,n=parts.length+1,bw=nar?56:64,gap=(W-n*bw)/(n+1);
 const EXP={Wandel:"<b>Wandel um dich herum</b><br>Fabriken, Bauernhöfe und Kraftwerke im In- und Ausland stellen sauberer her, rund 1 % pro Jahr, bei Fleisch und Milch 0.5 %. Das passiert nicht von selbst: Firmen und andere Länder senken ihre Emissionen, weil es dort Gesetze, Preise und Vorschriften gibt. Wie viel du verbrauchst, ändert sich dadurch nicht, und deine Heizung, dein Auto und deine Flüge auch nicht.",Vorlagen:"<b>Vorlagen</b><br>Angenommene Vorlagen wirken für alle, ab der Runde nach der Abstimmung.",Du:"<b>Dein Alltag</b><br>Was deine gewählten Karten in dieser Zeit verändern.","Du und Ereignis":"<b>Dein Alltag und das Ereignis</b><br>Was deine Karten und das Ereignis dieser Runde verändern.",Abgedeckt:"<b>Schon durch Vorlage abgedeckt</b><br>So viel bringen die Vorlagen bei dir nicht, weil du das schon mit eigenen Karten umgesetzt hast. Es wird nur einmal gezählt."},ht=(k,v)=>` data-ht="${(EXP[k]||k).replace(/"/g,"&quot;")}<br><b>${sgn(v)} t</b> pro Jahr"`;
 let run=0;const lo=Math.min(0,...parts.map((_,i)=>parts.slice(0,i+1).reduce((s,x)=>s+x[1],0)),d),hi=Math.max(0,...parts.map((_,i)=>parts.slice(0,i+1).reduce((s,x)=>s+x[1],0)),d);
 const span=Math.max(0.5,hi-lo),Y=v=>Math.round((T+(hi-v)/span*(H-T-Bm))/2)*2;
 let g=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--g3)" stroke-width="1"/>`;
 parts.forEach(([lab,v],i)=>{const x=Math.round(gap+i*(bw+gap)),a=run,b=run+v;run=b;
  const y1=Math.min(Y(a),Y(b)),h=Math.max(Math.abs(Y(a)-Y(b)),Math.abs(v)<0.05?0:2);
  g+=`<rect x="${x}" y="0" width="${bw}" height="${H}" fill="transparent"${ht(lab,v)}/>`;
  if(Math.abs(v)>=0.05)g+=`<rect x="${x}" y="${y1}" width="${bw}" height="${h}" fill="${v<0?"var(--g2)":"url(#wfh)"}" stroke="${v<0?"none":"var(--ink)"}" stroke-width="2" pointer-events="none"/>`;
  else g+=`<line x1="${x}" x2="${x+bw}" y1="${Y(a)}" y2="${Y(a)}" stroke="var(--g2)" stroke-width="2"/>`;
  if(i<parts.length)g+=`<line x1="${x+bw}" x2="${Math.round(x+bw+gap)}" y1="${Y(b)}" y2="${Y(b)}" stroke="var(--g3)" stroke-width="1"/>`;
  g+=`<text x="${x+bw/2}" y="${(v<0?Math.max(Y(a),Y(b))+16:Math.min(Y(a),Y(b))-6)}" text-anchor="middle" class="cl2">${sgn(v)} t</text>`;
  g+=`<text x="${x+bw/2}" y="14" text-anchor="middle" class="cn">${lab}</text>`;});
 const x=Math.round(gap+parts.length*(bw+gap));
 g+=`<rect x="${x}" y="0" width="${bw}" height="${H}" fill="transparent" data-ht="<b>Zusammen</b><br>So viel stösst du jetzt pro Jahr mehr oder weniger aus als zu Beginn der Runde: <b>${sgn(d)} t</b>"/><rect x="${x}" y="${Math.min(Y(0),Y(d))}" width="${bw}" height="${Math.max(2,Math.abs(Y(0)-Y(d)))}" fill="var(--ink)" pointer-events="none"/>`;
 g+=`<text x="${x+bw/2}" y="${(d<0?Y(d)+16:Y(d)-6)}" text-anchor="middle" class="cl2 b">${sgn(d)} t</text><text x="${x+bw/2}" y="14" text-anchor="middle" class="cn b">Zusammen</text>`;
 return chWrap(`<svg viewBox="0 0 ${W} ${H}" class="chart" shape-rendering="crispEdges" role="img" aria-label="Veränderung pro Jahr: ${parts.map(p=>p[0]+" "+sgn(p[1])+" t").join(", ")}, zusammen ${sgn(d)} t"><defs><pattern id="wfh" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#fff"/><rect width="2" height="2" fill="var(--ink)"/><rect x="2" y="2" width="2" height="2" fill="var(--ink)"/></pattern></defs>${g}</svg>`)+`<p class="hint" style="margin:6px 0 0">${typeof matchMedia!=='undefined'&&matchMedia('(hover:none)').matches?'Tippe auf':'Fahre über'} einen Balken für die Erklärung.</p>`;}
/* Budget als eigene Groesse: Summe der Jahre */

/* Gruppe: Ziel und Durchschnitt */
function groupAvg(key){const ps=G.players().filter(p=>p.fig);const v=ps.map(p=>key=="end"?(p.end&&p.end.v):key=="endsum"?(p.end&&p.end.sum):key=="sumnow"?p.sumnow:p.now).filter(x=>typeof x=="number");return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
function groupPanel(){const av=groupAvg("now");
 const sb=groupAvg("sumnow");
 return `<div class="lbl">Gruppe</div><h3 style="margin:2px 0 4px">Ziel 0.6 t, erste Etappe: im Schnitt 2050 unter ${fmt(zielT())} t</h3><p class="hint">Gruppe heute: ${av==null?"–":fmt(av)+" t pro Jahr"}${sb?`, Budget 2026 bis ${S.screen==="round"?PER[S.r].a-1:S.r<LAST?PER[S.r+1].a-1:2050}: ${fmt(sb,0)} t (wächst nach jeder Runde)`:""} im Schnitt. Ihr schafft es nur gemeinsam.</p><hr>`;}
/* Bank oben: alle Mitspielenden sitzen darauf, die Sprechblase zeigt, ob sie fertig sind */
function benchHTML(ps,stateOf){const B=SPR.bench;if(!B||!ps.length)return"";
 // bis 4 Personen pro Bank, sonst gleichmaessig auf mehrere Baenke verteilen
 const nb=Math.ceil(ps.length/4),per=Math.ceil(ps.length/nb),grp=[];for(let i=0;i<ps.length;i+=per)grp.push(ps.slice(i,i+per));
 return grp.map(g=>benchOne(g,stateOf,B)).join("");}
function benchOne(ps,stateOf,B){
 return `<div class="bank" style="--bl:url(${B.l});--bm:url(${B.m});--br:url(${B.r})">${ps.map(p=>{const st=stateOf(p),me=p.uid===NET.uid;
  return `<div class="bsit ${st[0]}" title="${p.fig}${me?", du":""}: ${st[1]}"><span class="bbub${me?" me":""}">${st[0]==="ok"?FXI("check"):st[0]==="wait"?'<i class="bdots"><b></b><b></b><b></b></i>':""}</span>${figAnim(p.fig,2)}</div>`;}).join("")}<i class="bseat"></i></div>`;}
function benchRound(){if(!G||!ROOM)return"";const ps=G.players().filter(p=>p.fig);
 return benchHTML(ps,p=>{const me=p.uid===NET.uid,rd=S.results?true:me?S.waiting:(p.ready&&p.ready[S.r]);return rd?["ok","fertig"]:["wait","wählt noch"];});}

