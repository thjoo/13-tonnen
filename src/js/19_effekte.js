/* Spielgefühl: Zahl zählt, Balken wandert */
let LASTFOOT=null,LASTW=null;
function juice(){
 if(typeof document==="undefined"||!document.getElementById)return;
 const el=document.getElementById("footv");
 if(el&&el.dataset){const to=parseFloat(el.dataset.v);
  if(LASTFOOT!=null&&Math.abs(to-LASTFOOT)>=0.005){const from=LASTFOOT,steps=6;let i=0;
   el.textContent=fmt(from)+" t";
   const iv=setInterval(()=>{i++;el.textContent=fmt(from+(to-from)*i/steps)+" t";if(i>=steps)clearInterval(iv)},55);
   const fd=document.getElementById("fdelta");if(fd){fd.textContent=sgn(to-from)+" t";fd.classList.remove("go");fd.classList.toggle("big",Math.abs(to-from)>=0.4);void fd.offsetWidth;fd.classList.add("go");}}
  LASTFOOT=to;}
 const segs=(document.querySelectorAll&&typeof requestAnimationFrame!=="undefined")?document.querySelectorAll(".top .seg"):[];
 if(segs.length){const nw=[...segs].map(s=>s.style.width);
  if(LASTW&&LASTW.length==segs.length){segs.forEach((s,i)=>{s.style.transition="none";s.style.width=LASTW[i]});
   requestAnimationFrame(()=>requestAnimationFrame(()=>segs.forEach((s,i)=>{s.style.transition="";s.style.width=nw[i]})));}
  LASTW=nw;}
}

