/* ---------- Persönlicher Wunsch (B, Variante 3) ---------- */
const WISH={
 Daniel:{t:"Das Familienauto behalten",d:"Mit zwei Kindern ist das Auto für Daniel ein Stück Freiheit: Ausflüge, Grosseltern, Sporttraining.",breaks:["I2"]},
 Lia:{t:"Weit weg reisen",d:"Lia will die Welt sehen, solange sie jung ist. Fliegen gehört für sie dazu.",breaks:["I1b"]},
 Noah:{t:"Grillabende mit den Kollegen",d:"Am Wochenende wird mit der Clique grilliert. Mit Fleisch.",breaks:["N2","N3"]},
 Ruth:{t:"Im eigenen Haus bleiben",d:"Ruth hat hier ihre Kinder grossgezogen. Garten, Nachbarschaft, Erinnerungen.",breaks:["W4"]},
 Elif:{t:"Austauschjahr in Kanada",d:"Elif spart seit Jahren dafür. Hin und zurück geht es mit dem Flugzeug.",breaks:["I1b"]}};
function wish(){return WISH[S.fig]}
function wishBroken(){const w=wish();return !!w&&w.breaks.some(id=>S.chosen[id]!==undefined);}
function wishBonusRound(r){return r%2==1}


