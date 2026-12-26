/* Modello geometrico sul piano sagittale. Unità: mm e gradi.
   Riferimento solidale al mascellare: origine sull'incisivo, x in avanti, y in basso, y = 0 sul piano occlusale. */
const Model=(()=>{
  const RAD=Math.PI/180;
  const ART={angle:26,R:100};            // articolatore a valori medi: angolo di Balkwill e distanza asse-incisivi
  const REF=26;                          // angolo tra la retta asse-incisivi e il braccio superiore quando si monta con l'arco
  const MOLAR=[-46.5,0];                 // secondo molare
  const PIN=127.7;                       // distanza orizzontale asse-perno incisale
  const TABLE=0.8*PIN;                   // altezza dell'asse sul piattino incisale
  const REC=5;                           // protrusione a cui si prende la registrazione
  const TOL=0.3,LIMIT=0.5;               // soglie di errore, mm
  const round2=v=>Math.round(v*100)/100;
  const axis=(deg,R)=>[-R*Math.cos(deg*RAD),-R*Math.sin(deg*RAD)];
  const rot=(p,c,t)=>{const x=p[0]-c[0],y=p[1]-c[1],k=Math.cos(t),s=Math.sin(t);return[c[0]+x*k-y*s,c[1]+x*s+y*k]};
  // rotazione attorno all'asse A che abbassa l'incisivo di h rispetto al piano occlusale
  const opening=(A,h)=>{const R=Math.hypot(A[0],A[1]);return Math.asin(-A[1]/R+h/R)-Math.asin(-A[1]/R)};
  // assi di paziente (P) e articolatore (A); tilt = inclinazione del piano occlusale in articolatore.
  // Con l'arco facciale l'asse dell'articolatore coincide con quello del paziente.
  // s.aa = angolo a cui è regolato l'articolatore a valori medi: conta solo senza arco.
  // s.A e s.tilt, se presenti, impongono un montaggio intermedio (transizione tra due montaggi)
  function mount(s){
    const P=axis(s.ap,s.R),plane=REF-s.ap;
    const A=s.A||(s.mode==='senza'?axis(s.aa??ART.angle,ART.R):P),tilt=s.tilt??(s.mode==='senza'?0:plane);
    return {P,A,plane,tilt,dist:Math.hypot(A[0]-P[0],A[1]-P[1])};
  }
  // scarti = posizione in articolatore meno posizione nel paziente, a pari rialzo agli incisivi
  function rise(s,h=s.h){
    const m=mount(s),a=opening(m.A,h),b=opening(m.P,h);
    const IA=rot([0,0],m.A,a),IP=rot([0,0],m.P,b),MA=rot(MOLAR,m.A,a),MP=rot(MOLAR,m.P,b);
    const inc=IA[0]-IP[0],molX=MA[0]-MP[0],molY=MA[1]-MP[1];
    return {...m,a,b,IA,IP,MA,MP,inc,molX,molY,worst:Math.max(Math.abs(inc),Math.abs(molX),Math.abs(molY)),molOpen:MA[1],pin:pinRise(a)};
  }
  // allungamento del perno, verticale e solidale al braccio superiore, fino al piattino piano ruotato di a
  const pinRise=a=>(TABLE+PIN*Math.sin(a))/Math.cos(a)-TABLE;
  // rialzo a cui lo scarto supera la soglia; null se non accade entro 10 mm
  function threshold(s,tol=TOL){for(let h=0.1;h<=10.001;h+=0.1)if(round2(rise(s,h).worst)>tol)return h;return null}
  // protrusione: l'incisivo scorre di d sulla guida incisale, il condilo sulla guida condilare.
  // guide = angoli rispetto al piano occlusale
  function protrude(C,guide,inc,d){
    const u=[Math.cos(guide*RAD),Math.sin(guide*RAD)],I=[d*Math.cos(inc*RAD),d*Math.sin(inc*RAD)];
    const w=[C[0]-I[0],C[1]-I[1]],R2=C[0]*C[0]+C[1]*C[1],k=w[0]*u[0]+w[1]*u[1];
    const p=-k-Math.sqrt(k*k-(w[0]*w[0]+w[1]*w[1]-R2)),C1=[C[0]+p*u[0],C[1]+p*u[1]];
    const phi=Math.atan2(I[1]-C1[1],I[0]-C1[0])-Math.atan2(-C[1],-C[0]);
    const move=q=>{const r=rot([q[0]-C[0]+C1[0],q[1]-C[1]+C1[1]],C1,phi);return r};
    const M=move(MOLAR);
    return {C1,phi,p,move,M,gap:M[1],slope:d?Math.atan2(M[1],M[0]-MOLAR[0])/RAD:0};
  }
  // guida che si legge in articolatore quando la registrazione di protrusiva riposiziona i modelli
  function calibrated(s){
    const m=mount(s),A1=protrude(m.P,s.gp-m.plane,s.ig,REC).move(m.A);
    return Math.atan2(A1[1]-m.A[1],A1[0]-m.A[0])/RAD+m.tilt;
  }
  // ga = guida dell'articolatore: uguale al tragitto del paziente, oppure quella letta con la registrazione
  function pro(s,d=s.d){
    const m=mount(s),ga=s.rec?calibrated(s):s.gp,relP=s.gp-m.plane,relA=ga-m.tilt;
    const P=protrude(m.P,relP,s.ig,d),A=protrude(m.A,relA,s.ig,d);
    return {m,ga,relP,relA,P,A,diff:P.gap-A.gap};
  }
  // la classe si legge sul valore mostrato, a due decimali
  const grade=v=>round2(v)<=TOL?'ok':round2(v)<=LIMIT?'warn':'bad';
  return {ART,MOLAR,PIN,TABLE,REC,TOL,LIMIT,RAD,axis,rot,opening,mount,rise,threshold,protrude,calibrated,pro,grade};
})();
