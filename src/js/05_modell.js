/* ---------- Modell ---------- */
function vorlFrom(r){return r<LAST?PER[r+1].a:Math.ceil((PER[LAST].a+PER[LAST].b)/2)}
function ownActive(id,y){return S.chosen[id]!==undefined&&S.chosen[id]<=y}
function adds(y,own){
 const a={};
 if(!own)return a;
 if(ownActive("I2",y))a.oev=(a.oev||0)+0.1;
 for(const e of S.events){
  if(e.from>y)continue;
  if(e.id=="E1")a.auto=(a.auto||0)+0.1;
  if(e.id=="E4"&&!(ownActive("C4",y)))a.sonst=(a.sonst||0)+0.1;
  if(e.to!==undefined&&y>e.to)continue;
  if(e.id=="E5"){a.strom=(a.strom||0)+0.05;a.ernrest=(a.ernrest||0)+0.05;}
  if(e.id=="E6")a.bau=(a.bau||0)+0.3;
  if(e.id=="E7")a.lkw=(a.lkw||0)+0.05;
 }
 return a;
}
// Vorlagen zum Flotten- oder Heizungsersatz wirken schrittweise ueber 15 Jahre.
// Wer die gleiche Massnahme schon selbst umgesetzt hat, spart durch Vorlage oder Projekt nichts mehr.
const MOOR=0.033; // halbe Moorboeden: 0.6 Mio. t / 9 Mio. Personen / 2 (Agroscope)
const RAMP={K1:15,K2:15,K3:15,K17:14,K16:10,K11:15,K5:10,K12:15},SAME={K1:["I3","I7"],K3:["W2","W2b"],P1:["W2","W2b"]};
function e2wp(y){return S.events.some(e=>e.id=="E2wp"&&e.from<=y);}
function sameOwn(id,y,opt){return !!(opt.own&&SAME[id]&&(SAME[id].some(c=>c!==opt.without&&(ownActive(c,y)||opt.extraOwn===c))||((id=="K3"||id=="P1")&&e2wp(y))));}
function rampQ(id,from,y){return RAMP[id]?Math.max(0,Math.min(1,(y-from+1)/RAMP[id])):1;}
function vmul(v,id,from,y,opt){if(sameOwn(id,y,opt))return;const m=M.VORL[id].mult,q=rampQ(id,from,y);for(const k in m)v[k]*=1-(1-m[k])*q;}
function subs(y,opt){
 // opt: {own:true/false, vorl:true/false, without:id, extra:{own:id}|{vorl:id,from}}
 const v={};
 for(const k in M.BASE)v[k]=M.BASE[k];
 if(opt.own){
  for(const id in S.chosen){if(id===opt.without)continue;if(!ownActive(id,y))continue;
   const m=M.CARDS[id].mult;for(const k in m)v[k]*=m[k];}
  if(opt.extraOwn){const m=M.CARDS[opt.extraOwn].mult;for(const k in m)v[k]*=m[k];}
  for(const e of S.events)if(e.id=="E8"&&e.from<=y&&y<=e.to)v.heiz*=0.9;
  if(e2wp(y)&&!ownActive("W2b",y)&&opt.extraOwn!=="W2b")v.heiz*=0.1;
 }
 if(opt.vorl){
  for(const id in S.adopted){if(id===opt.without)continue;if(S.adopted[id]>y)continue;vmul(v,id,S.adopted[id],y,opt);}
  if(opt.extraVorl)vmul(v,opt.extraVorl,vorlFrom(S.r),y,opt);
  for(const id in (S.pdone||{})){if(id===opt.without||S.pdone[id]>y||sameOwn(id,y,opt))continue;const m=PROJ[id].mult;for(const k in m)v[k]*=m[k];}
  if(opt.extraProj&&!sameOwn(opt.extraProj,y,opt)){const m=PROJ[opt.extraProj].mult;for(const k in m)v[k]*=m[k];}
 }
 const a=adds(y,opt.own);
 if(opt.own&&opt.extraOwn==="I2")a.oev=(a.oev||0)+0.1;
 for(const k in a)v[k]+=a[k];
 const f=Math.pow(1-TREND,y-2026),ff=Math.pow(1-TRENDF,y-2026);
 for(const k in v)if(!OWNFIX.has(k))v[k]*=FOODSLOW.has(k)?ff:f;
 if(S.cop&&y>=S.cop){const fc=Math.pow(1-(COPRM[S.mode]||0),y-S.cop+1);for(const k in v)if(!COPEX.has(k))v[k]*=fc;}
 // Moorboeden: Torfverlust sinkt nicht mit dem Wandel, darum nach dem Trend abziehen.
 if(opt.vorl&&opt.without!=="K12"){const fr=S.adopted.K12!==undefined?S.adopted.K12:opt.extraVorl==="K12"?vorlFrom(S.r):null;if(fr!==null&&fr<=y)v.oeff-=MOOR*rampQ("K12",fr,y);}
 return v;
}
const tot=v=>Object.values(v).reduce((s,x)=>s+x,0);
const val=(y,opt)=>tot(subs(y,opt));
const ACT={own:true,vorl:true}, VO={own:false,vorl:true}, NO={own:false,vorl:false}, OWNV={own:true,vorl:false};
function sum(a,b,opt){let s=0;for(let y=a;y<=b;y++)s+=val(y,opt);return s}
function bycat(v){const c={};CATS.forEach(x=>c[x]=0);for(const k in v)c[KEYCAT[k]]+=v[k];return c}

