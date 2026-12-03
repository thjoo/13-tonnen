/* Fehler fangen: statt eines stehenden Bildschirms eine Karte mit «Neu laden». Der Spielstand ist gespeichert (saveGame). */
function showCrash(msg,stack){if(typeof document==="undefined"||!document.body||document.getElementById("crash"))return;
 const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),info=[msg,(stack||"").split("\n").slice(0,4).join("\n"),
  "Bildschirm: "+(typeof S!=="undefined"&&S?S.screen+", Runde "+(S.r+1)+", Spielnummer "+S.seed:"–"),"Adresse: "+location.href].join("\n");
 const d=document.createElement("div");d.id="crash";d.className="ovl";d.setAttribute("role","alertdialog");d.setAttribute("aria-modal","true");
 d.innerHTML=`<div class="crisis big"><div class="lbl">Fehler</div><h3>Da ist etwas schiefgelaufen</h3><p class="tx">Dein Spielstand ist gespeichert. Lade die Seite neu, dann geht es dort weiter, wo du warst.</p><div class="row" style="margin-top:12px"><button class="primary" onclick="location.reload()">Neu laden</button><button onclick="document.getElementById('crash').remove()">Trotzdem weiterspielen</button></div><details><summary>Angaben für die Lehrperson</summary><pre style="white-space:pre-wrap;font-size:12px">${e(info)}</pre></details></div>`;
 document.body.appendChild(d);const b=d.querySelector("button");if(b&&b.focus)b.focus();}
if(typeof addEventListener!=="undefined"){
 addEventListener("error",ev=>{if(/^(chrome|moz|safari)-extension:/.test(ev.filename||"")||/ResizeObserver/.test(ev.message||""))return;showCrash(ev.message,ev.error&&ev.error.stack);});
 // Nur Programmfehler; Netzfehler im Gruppenspiel (Firebase) zeigen keine Karte
 addEventListener("unhandledrejection",ev=>{const r=ev.reason;if(r instanceof TypeError||r instanceof ReferenceError)showCrash(r.message,r.stack);});}
function figAnim(f,sc=4,kind="idle"){const a=SPR.anim&&SPR.anim[f];if(!a)return figImg(f,sc);const h=kind==="walk"?24:22;
 return `<span class="fa ${kind}" role="img" aria-label="${f}" style="width:${17*sc}px;height:${h*sc}px;background-image:url(${a[kind]})"></span>`;}
