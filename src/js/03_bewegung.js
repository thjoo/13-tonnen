/* ---------- Bewegung: Sprechblasen, Hüpfer, Gang durch die Zeit ---------- */
let FX=[];
function fx(...k){FX.push(...k);}
const RM=()=>typeof window!=="undefined"&&window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function bubble(html,ms=1300,delay=0){if(RM()||!document.body||!document.querySelector)return;setTimeout(()=>{const f=document.querySelector(".who .fa,.who img.px");if(!f||!f.getBoundingClientRect)return;const b=document.createElement("div"),eng=innerWidth<=700;b.className="bub"+(eng?" below":"");b.innerHTML=html;document.body.appendChild(b);
 const pos=()=>{const g=document.querySelector(".who .fa,.who img.px")||f,q=UQ(),r=g.getBoundingClientRect();if(eng){b.style.left=(r.left/q)+"px";b.style.top=(r.bottom/q+8)+"px";}else{b.style.left=(r.right/q+6)+"px";b.style.top=(r.top/q+2)+"px";}};
 pos();const t0=performance.now(),loop=()=>{if(!b.isConnected)return;pos();if(performance.now()-t0<ms)requestAnimationFrame(loop);};requestAnimationFrame(loop);setTimeout(()=>b.remove(),ms);},delay);}
function figClass(c,ms=600,delay=0){if(RM()||!document.querySelector)return;setTimeout(()=>{const f=document.querySelector(".who .fa");if(!f)return;f.classList.remove(c);void f.offsetWidth;f.classList.add(c);setTimeout(()=>f.classList.remove(c),ms);},delay);}
const FXS={check:[18,14],spark:[14,14],bang:[4,14],dots:[16,4]};const FXI=k=>`<img class="px fxi" src="${SPR.fx[k]}" width="${FXS[k][0]}" height="${FXS[k][1]}" alt="">`;
function sparks(delay=0){if(RM()||!document.querySelector)return;setTimeout(()=>{const f=document.querySelector(".who .fa");if(!f||!f.getBoundingClientRect)return;const r=f.getBoundingClientRect();
 for(let i=0;i<5;i++){const s=document.createElement("div");s.className="spark";s.innerHTML=FXI("spark");s.style.left=((r.left+r.width/2)/UQ())+"px";s.style.top=((r.top+r.height*0.3)/UQ())+"px";
  const a=-Math.PI/2+(i-2)*0.55;s.style.setProperty("--dx",Math.round(Math.cos(a)*48)+"px");s.style.setProperty("--dy",Math.round(Math.sin(a)*48)+"px");document.body.appendChild(s);setTimeout(()=>s.remove(),700);}},delay);}
function applyFx(){const k=FX;FX=[];if(typeof document==="undefined"||!document.querySelector)return;
 for(const e of k){
  if(e==="hop"){figClass("hop",400);bubble(FXI("check"),900);}
  else if(e==="hopbig"){figClass("jump",800);sparks(150);bubble(FXI("check")+FXI("check"),1200);}
  else if(e==="hopsmall"){bubble(FXI("check"),700);}
  else if(e==="heart"){bubble(IC("herz",16),800);}
  else if(e==="yay"){figClass("hop",400,1300);sparks(1350);bubble(FXI("bang")+FXI("bang"),1400,1300);}
  else if(e==="sad"){figClass("sad",1200,1300);bubble(FXI("dots"),1500,1300);}
  else if(e==="bang"){const gut=EVGUT.has(EVKIND[S.event||S.nextEvent]);ton(gut?"chance":"krise",350);if(gut&&(S.event||S.nextEvent)==="E9"){figClass("jump",800,350);sparks(450);}else figClass("shake",500,350);bubble(FXI("bang"),1400,350);}
  else if(e==="wishgone"){bubble(`<span class="wb">${IC("herz",12,true)}</span>`+FXI("dots"),1500);}
  else if(e==="walk")walkOverlay();
  else if(e==="end"){if(RM())ton("schluss");endAnim();const ok=val(2050,ACT)<6&&sum(2026,2050,ACT)<200,mid=val(2050,ACT)<val(2050,NO);const d=RM()?0:2500;
   if(ok){figClass("hop",400,d);sparks(d+50);bubble(FXI("bang")+FXI("bang"),1400,d);}else if(mid){figClass("hop",400,d);bubble(FXI("check"),1200,d);}else{figClass("sad",1200,d);bubble(FXI("dots"),1500,d);}}}}
/* Schluss: Fussabdruck zaehlt von 12.8 t herunter, Punkte zaehlen hoch, der Weg zu 0.6 t fuellt sich, dann werden die Etappen einzeln abgehakt (Review 26.11.2026).
   Ohne Animation (Bewegung reduzieren) steht sofort alles da. */
function endAnim(){if(RM()||!document.querySelector||S.screen!=="end")return;
 const nums=[...document.querySelectorAll(".endnums .v")],sx=[...document.querySelectorAll(".stufenx .sx.ok")],bars=[...document.querySelectorAll(".paris .cbar i")];
 const ziel=nums.map(n=>n.textContent),T=1400,t0=performance.now();
 const alle=[...document.querySelectorAll(".stufenx .sx")],nOf=x=>x.querySelector(".n"),alt=sx.map(x=>nOf(x)&&nOf(x).textContent);
 sx.forEach(x=>{x.classList.remove("ok");const n=nOf(x);if(n)n.textContent=String(alle.indexOf(x)+1);});
 const bw=bars.map(b=>b.style.width);bars.forEach(b=>{b.style.transition="none";b.style.width="0%";});
 requestAnimationFrame(()=>requestAnimationFrame(()=>bars.forEach((b,i)=>{b.style.transition=`width ${T}ms steps(12)`;b.style.width=bw[i];})));
 const zahl=(el,txt,k)=>{const m=txt.match(/^([−-]?[\d.]+)(.*)$/);if(!m)return;const neg=m[1][0]==="−",to=parseFloat(m[1].replace("−","-")),dez=(m[1].split(".")[1]||"").length,from=k===0?START:0;
  const zeig=x=>(neg&&x<0?"−"+Math.abs(x).toFixed(dez):x.toFixed(dez))+m[2];el.textContent=zeig(from);
  const f=n=>{const q=Math.min(1,(n-t0)/T),e=1-Math.pow(1-q,3);el.textContent=zeig(from+(to-from)*e);if(q<1&&el.isConnected)requestAnimationFrame(f);else el.textContent=txt;};requestAnimationFrame(f);};
 nums.forEach((el,k)=>zahl(el,ziel[k],k));
 setTimeout(()=>ton("schluss"),T+400+sx.length*450);
 sx.forEach((x,i)=>setTimeout(()=>{if(!x.isConnected)return;ton("etappe",0,1+i*0.08);x.classList.add("ok","pop");const n=nOf(x);if(n)n.textContent=alt[i];},T+250+i*450));}
function walkOverlay(){if(RM()||!document.body||!document.createElement)return;
 const yrs=PER.map(p=>p.a).concat([2050]),to=S.screen==="end"?yrs.length-1:S.r,from=Math.max(0,to-1);
 const W=Math.min(640,(window.innerWidth||800)-60),x=i=>20+i*(W-60)/(yrs.length-1);
 const o=document.createElement("div");o.className="walkov";o.onclick=()=>o.remove();
 o.innerHTML=`<div class="walkbox" style="width:${W}px"><div class="lbl">${S.screen==="end"?"Angekommen":"Die Zeit vergeht"}</div><div class="track">${yrs.map((y,i)=>`<span class="yr ${i<=to?"on":""}" style="left:${x(i)}px">${y}</span>`).join("")}<div class="path"></div>
 <div class="walker" style="left:${x(from)-26}px">${figAnim(S.fig,3,"walk")}</div></div></div>`;
 document.body.appendChild(o);const w=o.querySelector(".walker");
 requestAnimationFrame(()=>requestAnimationFrame(()=>{w.style.left=(x(to)-26)+"px";}));
 setTimeout(()=>{const fa=w.querySelector(".fa");if(fa&&SPR.anim[S.fig]){fa.className="fa idle";fa.style.backgroundImage=`url(${SPR.anim[S.fig].idle})`;fa.style.height=(22*3)+"px";}},1500);
 setTimeout(()=>{o.classList.add("out");setTimeout(()=>o.remove(),300);},2300);}
function wanderFig(f,sc=4){if(!SPR.anim||!SPR.anim[f])return figImg(f,sc);const a=SPR.anim[f];
 return `<span class="wander" data-f="${f}" data-sc="${sc}"><span class="fa idle" style="width:${17*sc}px;height:${22*sc}px;background-image:url(${a.idle})"></span><span class="fa walk" style="width:${17*sc}px;height:${24*sc}px;background-image:url(${a.walk})"></span></span>`;}
let WT=null,WLAST=0;
function wanderTick(ts){if(typeof requestAnimationFrame!=="undefined")requestAnimationFrame(wanderTick);if(!document.querySelectorAll)return;const rm=RM();
 const now=Date.now(),dt=Math.min(0.1,WLAST?(now-WLAST)/1000:0);WLAST=now;
 document.querySelectorAll(".stage").forEach(st=>{const ws=[...st.querySelectorAll(".wander")];const W=st.clientWidth;if(!W)return;
  ws.forEach((w,i)=>{const sc=+w.dataset.sc,fw=17*sc;
   let s=w._s;if(!s){const x=ws.length>1?(W/(ws.length+1))*(i+1)-fw/2:(W-fw)/2;s=w._s={x,tx:x,next:now+800+Math.random()*3000,walking:false};w.style.left=x+"px";w.dataset.init=1;}
   if(rm)return; // Bewegung reduziert: Figuren stehen still, sind aber sichtbar
   const setWalk=on=>{if(on===s.walking)return;s.walking=on;w.classList.toggle("walking",on);};
   if(s.x!==s.tx){const step=40*dt,d=s.tx-s.x;s.x=Math.abs(d)<=step?s.tx:s.x+Math.sign(d)*step;w.style.left=Math.round(s.x)+"px";setWalk(true);if(s.x===s.tx){setWalk(false);s.next=now+2000+Math.random()*3500;}return;}
   if(now<s.next)return;
   const r=Math.random();if(r<0.6){const pv=ws[i-1]&&ws[i-1]._s,nb=ws[i+1]&&ws[i+1]._s,gap=8;
    const lo=pv?Math.max(pv.x,pv.tx)+fw+gap:4,hi=nb?Math.min(nb.x,nb.tx)-fw-gap:W-fw-4;
    if(hi-lo<20){s.next=now+1000;return;}
    const nx=lo+Math.random()*(hi-lo);if(Math.abs(nx-s.x)<20){s.next=now+800;return;}
    w.classList.toggle("left",nx<s.x);s.tx=nx;}
   else if(r<0.75){w.classList.toggle("left");s.next=now+1500+Math.random()*2500;}
   else s.next=now+2000+Math.random()*3000;});});}
function figImg(f,sc=4){return `<img class="px" src="${SPR.fig[f]}" width="${17*sc}" height="${22*sc}" alt="${f}">`}

