/* Scheda Arco facciale: dieci passaggi, uno per gesto. Arco sul paziente, forchetta e supporto, poi solo il supporto sull'articolatore.
   Coordinate in mm con origine sull'asse, x in avanti, y in basso. Geometria schematica, non riproduce un modello in commercio. */
const EAR=10;                                                    // distanza media oliva-asse
const EXAMPLE={ap:20,R:100,mode:'arco'};                         // paziente d'esempio di questa scheda
const BITE=2;                                                    // spessore della registrazione di centrica agli incisivi
const NAS=[87.4,-29.5],ARM=-17,FRONT=130,POST=122;               // nasion, altezza della branca superiore, parte anteriore dell'arco, colonna della base di trasferimento
const PAIRS={
  ear:['Meato acustico','Oliva',"10 mm dietro la sfera"],
  axis:['Condilo','10 mm più avanti','Sfera condilare'],
  nas:['Nasion','Appoggio nasale','Branca superiore'],
  max:['Arcata superiore','Forchetta','Modello superiore']
};
const ARCO={
  5:{name:'Olive',title:'Olive nelle orecchie',pair:'ear',say:"Il paziente aiuta a inserire le olive nei meati acustici, ben ferme ma senza dolore. I condili stanno circa 10 mm più avanti."},
  6:{name:'Nasion',title:'Appoggio sul nasion',pair:'nas',say:"L'appoggio si spinge contro la radice del naso e si stringe la vite. Ora l'arco sta su da solo. Guardando il paziente di fronte, l'asta trasversale davanti agli occhi, che di profilo non si vede, deve essere parallela alla linea bipupillare."},
  7:{name:'Forchetta',title:'Forchetta sui denti superiori',pair:'max',say:"Si copre la forchetta di silicone o cera e la si preme sui denti superiori. Il paziente può stringere i denti per tenerla ferma finché il materiale indurisce."},
  8:{name:'Supporto',title:'Supporto snodato',pair:null,say:"Il supporto si aggancia sotto l'arco in un punto fisso, a distanza A dall'asse. Si stringe l'arco nelle orecchie, si collega il supporto alla forchetta e si bloccano gli snodi. Poi si ricontrolla la linea bipupillare."},
  9:{name:'Rimozione',title:'Via dal paziente',pair:null,say:"Si allontana l'appoggio dal naso, si allarga l'arco e si sfilano le olive. Il paziente apre la bocca ed esce tutto insieme. Gli snodi non si toccano."},
  10:{name:'Distacco',title:"Si stacca l'arco",pair:null,say:"Si tengono solo il supporto e la forchetta, bloccati tra loro. Basta riportare l'attacco a distanza A dall'asse, con la stessa inclinazione, e la forchetta torna al suo posto anche senza arco."},
  11:{name:'Base',title:'Base di trasferimento',pair:null,say:"Si toglie l'asta incisale e al suo posto si fissa la base. In cima ha un attacco come quello dell'arco, alla stessa distanza A dall'asse e con la stessa inclinazione. L'arco quindi non si monta."},
  12:{name:'Aggancio',title:'Si aggancia il supporto',pair:null,say:"Il supporto entra nella guida della base in un solo modo, fino all'arresto. Distanza e inclinazione sono quelle che aveva sull'arco. Gli snodi sono ancora bloccati, quindi la forchetta torna dove erano i denti superiori."},
  13:{name:'Superiore',title:'Modello superiore',pair:'max',say:"Un sostegno regge la forchetta dal basso. I denti del modello entrano nelle impronte e il gesso unisce il modello alla branca superiore."},
  14:{name:'Inferiore',title:'Modello inferiore',pair:null,say:"A gesso indurito si tolgono forchetta, supporto e base e si rimette l'asta incisale. Il modello inferiore si monta con una cera presa in relazione centrica, in rosa tra i denti. L'asta è alzata per compensarne lo spessore. Tolta la cera torna a zero."}
};
const ARCO_INFO={
  s5:['Olive',"Da fuori l'asse di rotazione non si vede. L'arco parte dal meato, facile da trovare, e stima l'asse a una distanza media.\n10 mm è il valore di questo tipo di arco, altri usano 12 mm. Nel singolo paziente lo scarto è di solito entro circa 6 mm."],
  s6:['Appoggio sul nasion',"Le olive fermano l'arco solo dietro. Davanti può ancora alzarsi e abbassarsi, e l'appoggio sul nasion ne fissa l'inclinazione. Il piano dell'arco diventa così circa parallelo al piano di Francoforte.\nSe il paziente inclina la testa, arco e denti si inclinano insieme, quindi l'arco può anche non essere parallelo al pavimento."],
  s7:['Forchetta',"Bastano impronte poco profonde delle cuspidi. Nell'edentulo la forchetta si fissa al vallo superiore.\nI denti inferiori servono solo a tenerla ferma, perché l'arco non registra la mandibola. Nel disegno la bocca resta chiusa per semplicità."],
  s8:['Supporto snodato',"Gli snodi si adattano alla posizione della forchetta e poi si bloccano. Da quel momento la forchetta è ferma rispetto all'arco. Mentre si stringono, una seconda persona tiene fermo l'arco."],
  s9:['Rimozione',"Si allentano solo la vite dell'appoggio nasale e quella che apre l'arco. Se si muove uno snodo del supporto, la registrazione è persa e va rifatta."],
  s10:['Distacco',"L'attacco del supporto ha una posizione nota sull'arco, quindi anche rispetto alle olive e all'asse. Per questo dell'arco si può fare a meno.\nAl laboratorio si mandano solo supporto e forchetta."],
  s11:['Base di trasferimento',"Arco e base sono costruiti per lavorare insieme. L'attacco ha la stessa distanza dall'asse, la stessa altezza e la stessa inclinazione, senza nulla da regolare.\nLa branca superiore si appoggia sulla base, parallela al piano dell'arco. Rappresenta quindi circa il piano di Francoforte. È orizzontale sul banco, ma nel paziente quel piano può non essere parallelo al pavimento.\nIl tratteggio mostra dove starebbe l'arco, solo per confronto."],
  s12:['Aggancio del supporto',"La posizione della forchetta dipende dall'attacco e dagli snodi. L'attacco ha distanza A e inclinazione uguali sull'arco e sulla base, e gli snodi sono rimasti bloccati.\nNel disegno il paziente è in trasparenza, con la forchetta di nuovo sotto i suoi denti superiori."],
  s13:['Modello superiore',"Il sostegno tocca la forchetta senza spingerla verso l'alto. Serve a evitare che il peso del modello e del gesso la abbassi.\nSi chiude una prima volta senza gesso per controllare lo spazio. Il supporto si toglie quando il gesso è indurito.\nNell'edentulo il modello si mette nella base con il vallo, ancora fissata alla forchetta."],
  s14:['Modello inferiore',"L'arco riguarda solo il mascellare. Relazione centrica e dimensione verticale vengono dalla registrazione tra le arcate, la guida condilare da registrazioni eccentriche o da valori medi.\nSe la registrazione è presa alla dimensione verticale definitiva, l'asta incisale resta a zero."],
  ear:['Meato e oliva',"L'oliva sta nel meato acustico. Sull'articolatore non c'è, e il suo posto sarebbe circa 10 mm dietro la sfera condilare."],
  axis:['Condilo e sfera condilare',"L'asse si stima dalla distanza media dall'oliva, senza che l'arco tocchi il condilo. Sull'articolatore quell'asse è la linea che unisce le due sfere."],
  nas:['Nasion e branca superiore',"Il nasion è l'incavo alla radice del naso. L'appoggio decide l'inclinazione dell'arco.\nSull'articolatore il nasion non ha un punto corrispondente. Al piano dell'arco, circa Francoforte, corrisponde la branca superiore."],
  max:['Arcata superiore e modello',"L'arco trasferisce la posizione dei denti superiori rispetto all'asse e al piano di riferimento."]
};
const FIRST=5,LAST=14,isArc=n=>n>4;
let pick='ear',move=null;                                        // move: {from: posa di partenza, t} mentre i pezzi vanno da un passaggio all'altro
const arcSay=()=>ARCO[S.step].say;
// il numero non si stacca dall'unità a fine riga
const tie=(...a)=>{for(const o of a.flatMap(Object.values))for(const k in o)if(typeof o[k]==='string')o[k]=o[k].replace(/(\d) mm/g,'$1\u00a0mm')};
tie(ARCO,ARCO_INFO,PAIRS);

// posizione e opacità di ogni pezzo nel passaggio n; tra due passaggi si interpola
function arcPose(n){return{
  sk:n<9?.8:n===9?.32:n===10?.16:n===12?.34:.08,
  bow:+(n<10),bx:n<9?0:28,by:n<10?0:-14,
  nas:+(n>5&&n<10),nx:n===5||n>8?14:0,
  fork:+(n>6&&n<14&&n!==11),sup:+(n>7&&n<14&&n!==11),fx:n<7||n===14||n>8&&n<12?28:0,sy:n<8?14:0,
  art:+(n>10),stand:+(n>10&&n<14),ghost:+(n===11),cast:+(n>12),rest:+(n===13),low:+(n===14),op:+(n===14)}}
function arcP(){const b=arcPose(S.step);if(!move)return b;
  const a=move.from,u=Math.min(1,Math.max(0,(performance.now()-move.t)/MOVE)),e=u<.5?2*u*u:1-2*(1-u)*(1-u);
  for(const k in b)b[k]=a[k]+(b[k]-a[k])*e;return b}
const MOVE=700;

// o: g gruppo, at porta i mm sullo schermo, F corpo dei testi, small schermo piccolo
function drawArc({g,at,F,small}){
  const n=S.step,p=arcP(),N=C.navy,B=C.ink2,T=Model.TABLE,X=Model.PIN,open=p.op?Model.opening(Model.mount(EXAMPLE).A,BITE)*p.op:0;
  const low=q=>Model.rot(q,[0,0],open),occ=q=>{const a=W(q),o=at([0,0]);return[(a[0]-o[0])/K,(a[1]-o[1])/K]};   // dal piano occlusale alle coordinate dell'asse
  const P=a=>pts(a.map(q=>at(q)));
  const path=(h,a,c,w,x)=>el(h,'polyline',{points:P(a),fill:'none',stroke:c,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...x});
  const halo=(h,a,c,w,x)=>{path(h,a,'#fff',w+9,x);path(h,a,c,w,x)};
  const dot=(h,q,r,c,x)=>{const s=at(q);return el(h,'circle',{cx:s[0],cy:s[1],r:r*K,fill:'#fff',stroke:c,'stroke-width':5,...x})};
  const box=(h,q,w,t,c,x)=>{const s=at(q);return el(h,'rect',{x:s[0]-w*K/2,y:s[1]-t*K/2,width:w*K,height:t*K,rx:6,fill:'#fff',stroke:c,'stroke-width':6,...x})};
  const grp=(o,x=0,y=0)=>o<.01?null:el(g,'g',{opacity:o,transform:x||y?`translate(${x*K} ${y*K})`:null});
  const slab=(h,a,b,x)=>el(h,'polygon',{points:P([...a,...b]),fill:'#fff',stroke:B,'stroke-width':3,'stroke-linejoin':'round',...x});
  const stem=occ([0,1.6])[1]+1.5;
  // il foro infraorbitario del cranio qui sembrerebbe un punto di riferimento dell'arco: si copre con il colore dell'osso
  for(const [c,o] of [['#fff',1],['#E9E9E9',p.sk]]){const q=at([76.8,0.4]);el(g,'circle',{cx:q[0],cy:q[1],r:2.3*K,fill:c,'fill-opacity':o})}
  let h;
  if(h=grp(p.art)){
    path(h,[[0,0],[0,T],[X+14,T]].map(low),N,15);
    path(h,[[-7,ARM],[X+6,ARM]],N,15);path(h,[[0,ARM],[0,-6]],N,24);path(h,[[44,ARM+2.5],[88,ARM+2.5]],N,20)}
  if(h=grp(p.low)){path(h,[[X,ARM],[X,T]],N,9);const q=low([X,T]);path(h,[[X,T],[X,q[1]-1]],'#7F9BE0',13)}
  // base di trasferimento al posto dell'asta incisale: il piattino della branca superiore si appoggia sul suo braccio
  if(h=grp(p.stand)){path(h,[[POST-7,T-1],[POST+7,T-1]],N,20);path(h,[[POST,T],[POST,0],[FRONT+3,0]],N,13);path(h,[[FRONT-4,ARM],[FRONT-4,-2]],N,9);path(h,[[FRONT-13,-1.8],[FRONT+4,-1.8]],N,12)}
  if(h=grp(p.ghost)){const x={'stroke-dasharray':'16 13'};path(h,[[-EAR+3.3,0],[POST-3,0]],C.ink3,6,x);dot(h,[-EAR,0],3.3,C.ink3,{fill:'none','stroke-dasharray':'9 8'})}
  if(h=grp(p.cast)){slab(h,[[44,ARM+4],[88,ARM+4]],[occ([-6,-19]),occ([-44,-19])]);
    // cera della registrazione, coperta in parte dai denti
    if(n===14)el(h,'polygon',{points:P([[-46,-1.8],[1.5,-1.8]].map(occ).concat([[1.5,1.8],[-46,1.8]].map(q=>low(occ(q))))),fill:'#E58FA0',stroke:C.redText,'stroke-width':2.5});
    arch(h,-1,TEETH,W)}
  if(h=grp(p.low)){slab(h,[low(occ([-44,19])),low(occ([-6,19]))],[low([88,T-4]),low([44,T-4])]);path(h,[low([44,T-2.5]),low([88,T-2.5])],N,20);arch(h,1,TEETH,q=>at(low(occ(q))))}
  if(h=grp(p.rest)){const y=occ([-24,3.6])[1]+.6;halo(h,[[66,T-2],[66,y]],N,12);path(h,[[60,y],[72,y]],N,8)}
  // forchetta con il materiale d'impronta, poi supporto snodato
  if(h=grp(p.fork,p.fx)){
    el(h,'polygon',{points:P([[-46,-1.6],[1,-1.6],[1,1.2],[-46,1.2]].map(occ)),fill:'#E8B7A0',stroke:B,'stroke-width':2.5,'stroke-linejoin':'round'});
    halo(h,[occ([-46,2.4]),occ([3,2.4]),[FRONT-16,stem],[FRONT-9,stem]],B,9)}
  if(h=grp(p.sup,p.fx,p.sy)){const J=[[FRONT,6],[FRONT+4,17],[FRONT-4,stem+5],[FRONT-13,stem]];
    halo(h,J,C.ink3,13);box(h,J[0],7,8,C.ink3);dot(h,J[1],2.7,C.ink3);dot(h,J[2],2.7,C.ink3);box(h,J[3],5,6,C.ink3)}
  // arco facciale con l'appoggio nasale
  if(h=grp(p.bow,p.bx,p.by)){
    const a=grp(p.nas);if(a){h.appendChild(a);halo(a,[[FRONT-6,0],[FRONT-6,NAS[1]]],B,9);const x=NAS[0]+2.6+p.nx;halo(a,[[FRONT-6,NAS[1]],[x+4,NAS[1]]],B,8);halo(a,[[x+3,NAS[1]-3],[x+1.6,NAS[1]],[x+3,NAS[1]+3]],B,10);box(a,[FRONT-6,NAS[1]],4.5,5,B)}
    halo(h,[[-EAR,0],[FRONT+3,0]],B,12);dot(h,[-EAR,0],3.3,B,{'stroke-width':7})}
  // i punti del paziente restano visibili sopra l'arco: condilo e nasion. Sull'articolatore l'asse è la sfera
  if(h=grp(p.art)){dot(h,[0,0],4.6,N);dot(h,[0,0],1,N,{fill:N})}
  if(h=grp(Math.min(1,p.sk*1.6)*(1-p.art))){mark(h,at([0,0]),C.red);mark(h,at(NAS),C.red)}
  if(move)return;
  // nomi: quelli del passaggio, oppure quelli della riga scelta nella tabella
  const side=n>10?2:0,col=side?N:C.redText,mine=pick===ARCO[n].pair,has=k=>pick===k,E={'text-anchor':'end'},M={'text-anchor':'middle'};
  const lab=(q,s,c=B,x={})=>text(g,...at(q),s,{'font-size':F(17.5),fill:c,...x}),two=(q,a,b,c=N,x=M)=>{const s=at(q);[a,b].forEach((t,i)=>text(g,s[0],s[1]+i*F(20),t,{'font-size':F(17.5),fill:c,...x}))};
  const lead=(a,b,c)=>line(g,at(a),at(b),{stroke:c,'stroke-width':3}),ring=(q,r=6.4)=>dot(g,q,r,N,{fill:N,'fill-opacity':.1,'stroke-width':4,'stroke-dasharray':'10 8'});
  if(has('ear')||has('axis')){
    ring(has('ear')?[-EAR,0]:[0,0]);lead([3.6,3.6],[7.4,6.4],col);lab([8,8.2],PAIRS.axis[side].toLowerCase(),col);
    const y=11.5;path(g,[[-EAR,y-2.5],[-EAR,y+2.5]],C.ink,4);path(g,[[0,y-2.5],[0,y+2.5]],C.ink,4);path(g,[[-EAR,y],[0,y]],C.ink,4);
    const s=at([3,y+3]);text(g,s[0],s[1]-6+(small?F(7):0),small?'10 mm':'circa 10 mm',{'font-size':F(17),fill:C.ink});
    if(has('ear')){lead([-EAR,6.4],[-EAR,24],col);if(side)two([small?-21:-EAR-3,small?31:28],'posto',"dell'oliva",col,small?M:E);else{two([-EAR-3,small?31:28],'meato','acustico',col,small?M:E);if(n<9)lab(small?[-EAR,-11]:[-EAR-8,1.2],'oliva',B,small?M:E)}}}
  if(has('nas')){if(side)lab([62,ARM-6],'branca superiore',col,M);else{ring(NAS);lab([NAS[0]-8,NAS[1]+1],'nasion',col,E);if(n>5&&n<9)lab([FRONT-4,NAS[1]-6],'appoggio nasale',B,small?{'text-anchor':'middle'}:E)}}
  if(has('max')){const q=occ([-22,-10]);if(n===11||n===12)two([q[0],q[1]-12],duo('qui andrà il','the upper cast'),duo('modello superiore','will go here'));else if(side)two([q[0],8],duo('modello','upper'),duo('superiore','cast'));else{lead(q,[q[0],q[1]-16],col);lab([q[0],q[1]-18],'arcata superiore',col,M)}
    if(n>6&&n<9)lab([FRONT-16,stem+11],'forchetta',B,E)}
  if(!mine)return;
  if(n===5)lab([NAS[0]+4,NAS[1]+1],'nasion',C.redText);
  if(n===5)lab([FRONT,small?12:9],'arco facciale',B,E);
  if(n===6)two([FRONT,small?12:9],'arco facciale','circa Francoforte',B,E);
  // stessa quota sull'arco e sulla base: dall'asse all'attacco del supporto
  if(n===8||n===11||n===12){const y=-6;path(g,[[0,y-2.5],[0,y+2.5]],C.ink,4);path(g,[[FRONT,y-2.5],[FRONT,y+2.5]],C.ink,4);path(g,[[0,y],[FRONT,y]],C.ink,4);lab([62,y-1.4],n===8?'distanza A':n===11?small?'stessa distanza A':"distanza A, la stessa dell'arco":'distanza A',C.ink,M)}
  if(n===8){two([FRONT-9,13],'supporto','snodato',B,E);lab([FRONT-16,stem+11],'forchetta',B,E)}
  if(n===9){lead([28-EAR,4.5],[28-EAR,14],B);lab([28-EAR,small?22:19],'olive sfilate',B,M)}
  if(n===10){two([FRONT+19,13],'supporto','snodato',B,E);lab([FRONT+12,stem+11],'forchetta',B,E)}
  // branca superiore e piano dell'arco sono paralleli: stesso segno su tutti e due
  if(n===11){for(const y of [ARM,0])for(const x of [30,33])path(g,[[x-1.2,y+3],[x+1.2,y-3]],y?N:C.ink3,5);lab([62,ARM-4],small?"parallela all'arco":"branca superiore parallela all'arco, circa Francoforte",N,M);ring([FRONT,4],6);lab([FRONT+8,5.5],'attacco',N);lead([3.6,3.6],[7.4,6.4],N);lab([8,8.2],'sfera condilare',N);lab([82,small?16:6.2],small?'arco non montato':"qui sarebbe l'arco",C.ink3,M);two([POST-5,72],'base di','trasferimento',N,E)}
  if(n===12){two([FRONT-13,13],'supporto','snodato',B,E);const q=occ([-22,-10]);lead(q,[q[0],q[1]-(small?4:12)],C.redText);lab([q[0],q[1]-(small?5:14)],small?'denti':'denti del paziente',C.redText,M);lab([FRONT-22,stem+9],'forchetta',B,E)}
  if(n===13)lab([63,82],'sostegno',N,E);
  if(n===14){two([occ([-22,14])[0],occ([-22,14])[1]+17],duo('modello','lower'),duo('inferiore','cast'));two([X-4,62],'asta','incisale',N,E)}
}
