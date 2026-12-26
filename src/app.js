const $=id=>document.getElementById(id),$$=q=>[...document.querySelectorAll(q)],NS='http://www.w3.org/2000/svg';
const C={ink:'#151821',ink2:'#454C5E',ink3:'#5F667A',line:'#DADEE8',red:'#D7263D',redText:'#C81F35',navy:'#213D87',pale:'#C9D3EC',gesso:'#F3E6BF',gum:'#EDC4BE'};
const K=6.942,I0=[756,500],PL=META.plane*Model.RAD;             // px per mm, incisivo sullo schermo, inclinazione del piano occlusale nell'immagine
const SK=Model.ART.R*K/Math.hypot(META.cond[0]-META.pc[0],META.cond[1]-META.pc[1])/100;
const DEF={step:FIRST,ap:20,aa:26,R:100,mode:'senza',h:5,d:8,gp:30,ig:0,rec:false,over:true};
const PROTRUSIVA=false;   // false nasconde la scheda, i suoi link aprono il rialzo
const LIM={step:[1,LAST,1],ap:[13,28,1],aa:[13,28,1],R:[88,112,1],h:[0,10,.5],d:[0,8,.5],gp:[20,50,1],ig:[0,20,1]};
const NAMES={senza:'Senza arco',arco:'Con arco facciale'},SHORT={senza:'senza arco',arco:'con arco'};
const OWN={pro:['d','gp','ig','rec'],dvo:['ap','aa','R','mode','h','over']};   // cosa ripristina Azzera in ciascuna scheda
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,phone=()=>matchMedia('(max-width:760px)').matches;

/* ---------- stato e indirizzo ---------- */
let S=load(),lastStep=isArc(S.step)?1:Math.min(S.step,3),lastArc=isArc(S.step)?S.step:FIRST,play=null,shift=null,frame=0,timer=0;
function load(){
  const s={...DEF};if(location.hash.replace(/^#(lang=en)?$/,''))s.step=1;   // la pagina si apre sull'arco facciale, un link senza passaggio porta al paziente
  for(const [k,v] of new URLSearchParams(location.hash.slice(1))){
    if(Object.hasOwn(LIM,k)){const n=parseFloat(v),[a,b,q]=LIM[k];if(Number.isFinite(n))s[k]=Math.min(b,Math.max(a,Math.round(n/q)*q))}
    else if(k==='mode')s.mode=['arco','arb','cin'].includes(v)?'arco':'senza';else if(k==='rec'||k==='over')s[k]=v==='1';
  }
  if(s.step===4&&!PROTRUSIVA)s.step=3;
  return s;
}
function url(en=EN){const s={...S,...play?.goal},q=new URLSearchParams();
  for(const k in DEF)if(k==='step'||s[k]!==DEF[k]||(k==='d'&&s.step===4))q.set(k,typeof s[k]==='boolean'?+s[k]:s[k]);if(en)q.set('lang','en');return '#'+q}
function flush(){clearTimeout(timer);timer=0;try{history.replaceState(null,'',url())}catch(e){}}
function save(){clearTimeout(timer);timer=setTimeout(flush,250)}
function set(o,entry){
  if(Object.keys(o).every(k=>S[k]===o[k]))return;
  closeTip();
  if(play&&('step' in o||play.key in o)){const g=play.goal;halt();if('step' in o||entry)Object.assign(S,g)}
  if(entry)flush();
  const from=o.mode&&S.step>1&&!isArc(S.step)&&!('step' in o)&&!calm()?Model.mount(view()):null;
  move=isArc(o.step)&&isArc(S.step)&&Math.abs(o.step-S.step)===1&&!calm()?{from:arcP(),t:performance.now()}:'step' in o?null:move;
  Object.assign(S,o);shift=from&&{A:from.A,tilt:from.tilt,t:performance.now()};
  if(shift||move)loop();
  if('step' in o)sheet(false);
  render();
  // sul telefono il nuovo passaggio parte dal suo titolo, o dal disegno quando in orizzontale non resta fermo in alto
  if('step' in o&&phone()){const s=$('stage'),r=s.getBoundingClientRect();if(innerHeight<=520){if(r.top<0)s.scrollIntoView({block:'start'})}else if($('view').getBoundingClientRect().top<r.bottom)$('view').scrollIntoView({block:'start'})}
  if(entry&&url()!==location.hash)try{history.pushState(null,'',url())}catch(e){}else save();
}

/* ---------- movimento ---------- */
function loop(){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)}
function tick(t){
  frame=0;
  if(play){const u=Math.min(1,Math.max(0,(t-play.t)/2000)),end=play.goal[play.key];
    S[play.key]=u<1?end*(u<.5?2*u*u:1-2*(1-u)*(1-u)):end;if(u===1){play=null;save()}}
  if(shift&&t-shift.t>=300)shift=null;
  if(move&&t-move.t>=MOVE)move=null;
  render();if((play||shift||move)&&!frame)loop();
}
function halt(){play=null}
function toggle(){
  const k=S.step===3?'h':'d';
  if(play){S[k]=Math.round(S[k]*2)/2;halt();render();save();return}
  const end=S[k]||DEF[k];closeTip();
  if(calm()){S[k]=end;render();save();return}
  play={key:k,goal:{[k]:end},t:performance.now()};S[k]=0;render();loop();
}

/* ---------- strumenti di disegno ---------- */
const fmt=(v,n=1)=>{const t=Math.abs(v).toFixed(n);return (v<0&&+t!==0?'−':'')+(EN?t:t.replace('.',','))};
const mm=(v,n=1)=>fmt(v,n)+' mm',deg=v=>fmt(v,0)+'°';
const el=(p,t,a={},s)=>{const e=document.createElementNS(NS,t);for(const k in a)if(a[k]!=null)e.setAttribute(k,a[k]);if(s!=null)e.textContent=s;p?.appendChild(e);return e};
const pts=a=>a.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ');
const text=(p,x,y,s,a={})=>el(p,'text',{x,y,'font-weight':800,stroke:'#fff','stroke-width':7,'paint-order':'stroke','stroke-linejoin':'round',...a},tr(s));
const line=(p,a,b,at)=>el(p,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],'stroke-linecap':'round',...at});
const polar=(c,r,t)=>[c[0]+r*Math.cos(t*Model.RAD),c[1]+r*Math.sin(t*Model.RAD)];
const mark=(g,p,c)=>{el(g,'circle',{cx:p[0],cy:p[1],r:16,fill:'#fff','fill-opacity':.85,stroke:c,'stroke-width':5});el(g,'circle',{cx:p[0],cy:p[1],r:5,fill:c})};
// denti: larghezza in mm e numero di cuspidi, dall'incisivo al secondo molare
const TEETH=[[4,1],[5.5,1],[7.5,1],[7,1],[7,1],[10.5,2],[10,2]].reduce((o,[w,c],i)=>{
  const x1=o.x,x0=x1-w,e=[],f=i<2;
  for(let j=0;j<c;j++){const a=x0+w*j/c;e.push([a,f?0:-.58],[a+w/c/2,f?0:.72])}
  e.push([x1,f?0:-.58]);o.t.push({x0,x1,e,h:i<3?9.2-i*.43:7.2});o.x=x0;return o},{x:2,t:[]}).t;
// in protrusiva i denti sono piatti: il modello misura la separazione sul piano occlusale, senza cuspidi
const FLAT=TEETH.map(t=>({...t,e:t.e.map(p=>[p[0],0])})),profile=t=>[...t].reverse().flatMap(q=>q.e),CUSP=[-44.5,-.58],BACK=TEETH.at(-1).x0;
// arcata con gesso; dir -1 superiore, +1 inferiore; map porta i mm sullo schermo
function arch(g,dir,teeth,map){
  const f=a=>pts(a.map(p=>map([p[0],p[1]*dir]))),L=BACK;
  el(g,'polygon',{points:f([[L-1.7,9.5],[L-1.7,17],[L+2,19.9],[-3.7,19.9],[2,16.1],[2.9,9.5]]),fill:C.gesso,'fill-opacity':.9,stroke:C.ink,'stroke-width':2.5,'stroke-linejoin':'round'});
  el(g,'polygon',{points:f([[L-1.4,5.2],[L-1.7,9.8],[2.9,9.8],[2.6,6.9],[-5.8,6]]),fill:C.gum,stroke:C.ink,'stroke-width':2,'stroke-linejoin':'round'});
  for(const t of teeth)el(g,'polygon',{points:pts([...t.e,...[[t.x1-.4,t.h*.8],[t.x1-1.3,t.h],[t.x0+1.3,t.h],[t.x0+.4,t.h*.8]].map(p=>[p[0],p[1]*dir])].map(map)),fill:'#fff',stroke:C.ink,'stroke-width':2,'stroke-linejoin':'round'});
}

/* ---------- scena: il paziente è fermo, si muove l'articolatore ---------- */
const W=p=>Model.rot([I0[0]+p[0]*K,I0[1]+p[1]*K],I0,PL);
function view(){ // montaggio mostrato, intermedio durante il passaggio da uno all'altro
  if(!shift)return S;
  const to=Model.mount(S),u=Math.min(1,Math.max(0,(performance.now()-shift.t)/300)),e=1-(1-u)**3,m=(a,b)=>a+(b-a)*e;
  return {...S,A:[m(shift.A[0],to.A[0]),m(shift.A[1],to.A[1])],tilt:m(shift.tilt,to.tilt)};
}
function scene(){
  const n=S.step,arc=isArc(n),V=arc?{...S,...EXAMPLE}:view(),pro=n===4,G=pro?Model.pro(V):Model.rise(V,n===3?S.h:0),m=pro?G.m:G,sv=$('sv'),box=$('stage').getBoundingClientRect(),small=box.width<560||box.height<330;
  // riquadro minimo del passaggio; lo spazio in più va prima dove il cranio continua (sinistra e alto), poi in parti uguali
  const foot=W(n===1?Model.axis(S.aa,Model.ART.R):m.A)[1]+Model.rot([Model.PIN*K+(n===2?130:0),Model.TABLE*K],[0,0],(META.plane-(n===1?0:m.tilt))*Model.RAD)[1];
  const BX=arc?small?[-90,-110,1320,1000]:[-120,-95,1330,1010]:small?[-85,n===1?20:60,1060,n===1?740:780]:n>2?[-345,0,1235,1150]:[box.width<900?-270:-175,0,n===1?1085:1215,Math.max(1010,foot+40)];
  const z=Math.max((BX[2]-BX[0])/(box.width||1),(BX[3]-BX[1])/(box.height||1)),grow=(lo,hi,size,end)=>{const free=size-(hi-lo),first=small?0:Math.min(free,Math.max(0,lo-end));return lo-first-(free-first)/2};
  const VB=[grow(BX[0],BX[2],box.width*z,-560),grow(BX[1],BX[3],box.height*z,-860),box.width*z||1,box.height*z||1];
  sv.setAttribute('viewBox',VB.join(' '));
  const k=Math.min(box.width/VB[2],box.height/VB[3])||.5,F=px=>small?Math.max(11.2,px*.64)/k:Math.max(px/k,px*1.4);
  $('mm').setAttribute('width',10*K);$('mm').setAttribute('height',10*K);$('mm').firstChild.setAttribute('d',`M${10*K} 0H0V${10*K}`);
  const im=$('sk'),src=FR[V.ap-13];if(im.getAttribute('href')!==src)im.setAttribute('href',src);
  im.setAttribute('width',META.w);im.setAttribute('height',META.h);im.setAttribute('opacity',arc?arcP().sk:[1,.5,.3,.3][n-1]);
  im.setAttribute('transform',`translate(${I0}) scale(${SK*V.R}) translate(${-META.pc[0]} ${-META.pc[1]})`);
  const g=$('draw');g.innerHTML='';
  if(arc){const o=W(m.P);drawArc({g,F,small,at:p=>[o[0]+p[0]*K,o[1]+p[1]*K]});return fit(g,box,k,VB)}
  const mean=n===1,show=!mean||S.over,A=mean?Model.axis(S.aa,Model.ART.R):m.A,tA=W(A),tP=W(m.P),turn=META.plane-(mean?0:m.tilt);
  const PX=Model.PIN*K,T=Model.TABLE*K,navy={stroke:C.navy,'stroke-width':14,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
  const inA=p=>{const q=Model.rot(p,[0,0],turn*Model.RAD);return[tA[0]+q[0],tA[1]+q[1]]};     // coordinate dell'articolatore sullo schermo
  const art=el(g,'g',{transform:`translate(${tA}) rotate(${turn})`});
  const mvA=pro?G.A.move:p=>Model.rot(p,m.A,G.a),mvP=pro?G.P.move:p=>Model.rot(p,m.P,G.b);
  if(mean){if(S.over){el(art,'path',{d:`M${PX} 0H0V${T}H${PX}Z`,...navy,'stroke-width':12,opacity:.55});
    if(!small){const p=inA([PX-30,T-44]);text(g,p[0],p[1],'articolatore medio',{fill:C.navy,'text-anchor':'end','font-size':F(18)})}}}
  else{
    let tf=`rotate(${G.a/Model.RAD})`;
    if(pro){const q=Model.rot([(G.A.C1[0]-m.A[0])*K,(G.A.C1[1]-m.A[1])*K],[0,0],m.tilt*Model.RAD);tf=`translate(${q}) rotate(${G.A.phi/Model.RAD})`}
    el(art,'path',{d:`M0 0V${T}H${PX+130}`,transform:tf,...navy});
    if(pro)el(art,'path',{d:`M${polar([0,0],-16,G.ga)}L${polar([0,0],110,G.ga)}`,...navy,stroke:C.pale,'stroke-width':44});
    el(art,'path',{d:`M0 0H${PX}`,...navy});
    if(!pro){const tip=T+G.pin*K;el(art,'path',{d:`M${PX} 0V${T}`,...navy,'stroke-width':9});
      if(S.h&&n===3){el(art,'path',{d:`M${PX} ${T}V${tip-7}`,stroke:'#7F9BE0','stroke-width':14});
        if(!small){const p=inA([PX,T-70]);text(g,p[0]-24,p[1],'+'+mm(G.pin)+duo(" all'asta incisale",' at the incisal pin'),{fill:C.navy,'text-anchor':'end','font-size':F(18)})}}}
    const teeth=pro?FLAT:TEETH;arch(g,-1,teeth,W);if(n>2)arch(g,1,teeth,p=>W(mvA(p)));
    if(pro){el(art,'path',{d:`M0 0L${polar([0,0],110,G.ga)}`,stroke:C.navy,'stroke-width':6});
      line(g,tP,polar(tP,130,G.relP+META.plane),{stroke:C.red,'stroke-width':6,'stroke-dasharray':'12 9'})}
    if(n===2&&S.mode!=='senza'){const d='M'+[A,[30,.62*A[1]],[30,0],[-40,0]].map(W).join('L'),bow={d,fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
      el(g,'path',{...bow,stroke:'#fff','stroke-width':22});el(g,'path',{...bow,stroke:C.ink2,'stroke-width':12});
      const q=W([32,0]);text(g,q[0],q[1]+F(26),'arco facciale',{'font-size':F(18),fill:C.ink2,'text-anchor':'end'})}
    if(n>2){el(g,'polygon',{points:pts(profile(teeth).concat([[2.9,9.2],[BACK-1.4,6.9]]).map(p=>W(mvP(p)))),fill:'none',stroke:C.red,'stroke-width':4,'stroke-dasharray':'10 7'});
      lens(g,mvA,mvP,[BX[0],BX[1],BX[2]-BX[0],BX[3]-BX[1]],F,small,pro)}
  }
  const inc=W([0,0]),same=show&&Math.hypot(A[0]-m.P[0],A[1]-m.P[1])<.05;
  if(!pro){line(g,tP,inc,{stroke:C.red,'stroke-width':4});if(show&&!same)line(g,tA,inc,{stroke:C.navy,'stroke-width':4})}
  if(mean){const o=W([-105,0]);line(g,o,W([14,0]),{stroke:C.ink2,'stroke-width':3,'stroke-dasharray':'12 9'});
    text(g,small?VB[0]+12:o[0],o[1]+F(26),'piano occlusale',{fill:C.ink2,'font-size':F(16)});
    const a=180+META.plane;el(g,'path',{d:`M${polar(I0,360,a)}A360 360 0 0 1 ${polar(I0,360,a+S.ap)}`,fill:'none',stroke:C.red,'stroke-width':6});
    const e=polar(I0,374,a+S.ap/2);text(g,e[0],e[1]+F(9),deg(S.ap),{fill:C.redText,'font-size':F(28),'text-anchor':'end'})}
  if(show)mark(g,tA,C.navy);mark(g,tP,C.red);
  const up=!show||tP[1]<tA[1],lab=(p,top,s,c)=>text(g,p[0]-34,p[1]+(top?-14:F(20)),s,{fill:c,'text-anchor':'end','font-size':F(18),'data-up':top?-1:1});
  if(same&&!pro)lab(tP,true,'stesso asse',C.navy);
  else{lab(tP,up,pro?(small?'tragitto':'tragitto del paziente'):small?'paziente':'asse del paziente',C.redText);
    if(show)lab(tA,!up,pro?duo('guida ','guidance ')+deg(G.ga):small?'articolatore':"asse dell'articolatore",C.navy)}
  fit(g,box,k,VB);
}
function fit(g,box,k,VB){
  // nessuna etichetta esce dal riquadro; quelle degli assi, se spostate, lasciano libero il segno
  const vw=box.width/k,vh=box.height/k,x0=VB[0]+(VB[2]-vw)/2+10,y0=VB[1]+(VB[3]-vh)/2+8,x1=x0+vw-20,y1=y0+vh-16;
  for(const t of g.querySelectorAll(':scope>text')){const b=t.getBBox(),dx=Math.max(0,x0-b.x)-Math.max(0,b.x+b.width-x1),side=dx>0&&t.dataset.up?18*t.dataset.up:0,y=b.y+side;
    const dy=side+Math.max(0,y0-y)-Math.max(0,y+b.height-y1);if(dx||dy)t.setAttribute('transform',`translate(${dx} ${dy})`);t.at=[dx,dy,b.y+dy,b.height]}
  const ax=[...g.querySelectorAll('[data-up]')].sort((a,b)=>a.dataset.up-b.dataset.up);
  if(ax[1]){const [u,d]=ax,gap=u.at[2]+u.at[3]-d.at[2];if(gap>0)d.setAttribute('transform',`translate(${d.at[0]} ${d.at[1]+gap})`)}
}
// lente sul secondo molare, a scala fissa in ciascuna scheda. Rialzo: al centro la posizione in bocca.
// Protrusiva: la linea nera è l'arcata superiore, la distanza verticale è la separazione
function lens(g,mvA,mvP,VB,F,small,pro){
  const r=small?120:165,Z=r/(pro?5.2:4.2),c=small?[VB[0]+r+10,VB[1]+VB[3]-r-10]:[-160,870],bite=profile(pro?FLAT:TEETH),spot=pro?Model.MOLAR:CUSP,M=mvP(spot),w=W(M),t=Math.atan2(w[1]-c[1],w[0]-c[0]);
  el(g,'circle',{cx:w[0],cy:w[1],r:26,fill:'none',stroke:C.ink2,'stroke-width':3});
  line(g,polar(w,-26,t/Model.RAD),polar(c,r,t/Model.RAD),{stroke:C.ink2,'stroke-width':3});
  el(g,'circle',{cx:c[0],cy:c[1],r,fill:'#fff'});
  el(el(g,'clipPath',{id:'lens'}),'circle',{cx:c[0],cy:c[1],r});
  const s=el(g,'g',{'clip-path':'url(#lens)'}),oy=pro?-.5*r:0;
  const X=p=>{const q=Model.rot([(p[0]-M[0])*Z,(p[1]-(pro?0:M[1]))*Z],[0,0],PL);return[c[0]+q[0],c[1]+oy+q[1]]},low=bite.concat([[3,14],[-52,14]]);
  el(s,'polygon',{points:pts(low.map(p=>X(mvA(p)))),fill:C.navy,'fill-opacity':.12,stroke:C.navy,'stroke-width':7,'stroke-linejoin':'round'});
  el(s,'polygon',{points:pts(low.map(p=>X(mvP(p)))),fill:'none',stroke:C.red,'stroke-width':6,'stroke-dasharray':'14 9','stroke-linejoin':'round'});
  if(pro)el(s,'polygon',{points:pts(bite.concat([[3,-14],[-52,-14]]).map(X)),fill:'#fff',stroke:C.ink,'stroke-width':5});
  const u=X(mvP(spot)),v=X(mvA(spot));line(s,u,v,{stroke:C.ink,'stroke-width':5});
  el(s,'circle',{cx:u[0],cy:u[1],r:11,fill:'#fff',stroke:C.red,'stroke-width':6});el(s,'circle',{cx:v[0],cy:v[1],r:9,fill:C.navy,stroke:'#fff','stroke-width':2});
  el(g,'circle',{cx:c[0],cy:c[1],r,fill:'none',stroke:C.ink2,'stroke-width':5});
  text(g,c[0],c[1]-r-14,'secondo molare',{'text-anchor':'middle','font-size':F(17)});
  const [x,y]=small?[c[0]+r+10,c[1]+r-F(20)]:[c[0],c[1]+r+F(21)],at={'text-anchor':small?'start':'middle','font-size':F(16)};
  text(g,x,y,'in bocca',{...at,fill:C.redText});text(g,x,y+F(18),small?'articolatore':'in articolatore',{...at,fill:C.navy});
  // scala: in basso nel rialzo, sopra la linea nera in protrusiva, dove non copre mai i segni
  if(!small){const [a,b]=pro?[c[0]-60,c[1]-116]:[c[0]-Z/2,c[1]+r-46];el(g,'path',{d:`M${a} ${b}v10h${Z}v-10`,fill:'none',stroke:C.ink2,'stroke-width':4});
    text(g,pro?a+Z+8:c[0],pro?b+12:b-8,'1 mm',{'text-anchor':pro?'start':'middle','font-size':F(14),fill:C.ink2})}
}

/* ---------- grafico ---------- */
function chart(o){
  const w=344,H=190,x0=34,x1=w-118,y0=H-34,y1=16,s=el(null,'svg',{viewBox:`0 0 ${w} ${H}`,role:'img','aria-label':tr(o.title)});
  const X=v=>x0+(x1-x0)*v/o.xmax,Y=v=>y0-(y0-y1)*(v-o.ymin)/(o.ymax-o.ymin),T=(x,y,t,a={})=>el(s,'text',{x,y,'font-size':13,fill:C.ink2,...a},t);
  for(const v of o.bands||[])line(s,[x0,Y(v)],[x1,Y(v)],{stroke:C.ink3,'stroke-width':1,'stroke-dasharray':'4 4'});
  line(s,[x0,Y(0)],[x1,Y(0)],{stroke:'#B9BFCE','stroke-width':1});
  for(const v of o.xt)T(X(v),y0+16,fmt(v,0),{'text-anchor':'middle'});
  for(const v of o.yt)T(x0-6,Y(v)+4+(v===.5&&o.bands?-4:0),fmt(v,v%1?1:0),{'text-anchor':'end'});
  T((x0+x1)/2,H-4,tr(o.xl),{'text-anchor':'middle'});
  for(const q of o.series)el(s,'polyline',{points:pts(Array.from({length:41},(_,i)=>{const v=o.xmax*i/40;return[X(v),Y(q.f(v))]})),fill:'none',stroke:q.c,'stroke-width':q.on?3:1.8,'stroke-dasharray':q.dash,'stroke-linejoin':'round'});
  let last=1e9;for(const q of [...o.series].sort((a,b)=>a.f(o.xmax)-b.f(o.xmax))){const y=Math.min(Y(q.f(o.xmax))+4,last-15);last=y;
    T(x1+9,y,tr(q.n),{'font-weight':q.on?800:600,fill:q.t||q.c,stroke:'#fff','stroke-width':4,'paint-order':'stroke'})}
  for(const q of o.series)if(q.on)el(s,'circle',{cx:X(o.at),cy:Y(q.f(o.at)),r:5,fill:'#fff',stroke:q.c,'stroke-width':3});
  let tmp=[];const clear=()=>{tmp.forEach(e=>e.remove());tmp=[]};
  const read=e=>{clear();const b=s.getBoundingClientRect(),v=Math.max(0,Math.min(o.xmax,Math.round(((e.clientX-b.left)/b.width*w-x0)/(x1-x0)*o.xmax*2)/2));
    tmp.push(line(s,[X(v),y1],[X(v),y0],{stroke:C.ink3,'stroke-width':1}),...o.series.map(q=>el(s,'circle',{cx:X(v),cy:Y(q.f(v)),r:3.5,fill:q.c})));
    const L=[mm(v),...o.series.map(q=>tr(q.n)+' '+mm(q.f(v),2))],bw=Math.max(...L.map(t=>t.length))*7.2+14,tx=X(v)+bw+8>w?Math.max(2,X(v)-bw-6):X(v)+6;
    tmp.push(el(s,'rect',{x:tx,y:y1,width:bw,height:L.length*17+8,rx:5,fill:'#fff',stroke:C.line}));
    L.forEach((t,i)=>tmp.push(T(tx+7,y1+17+i*17,t,{'font-weight':i?600:800,fill:C.ink})))};
  s.addEventListener('pointermove',read);s.addEventListener('pointerdown',read);s.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')clear()});
  return s;
}

/* ---------- testi e numeri ---------- */
const worst=mode=>S.step===4?Math.abs(Model.pro({...S,mode}).diff):Model.rise({...S,mode}).worst;
const small3=v=>Model.grade(v)==='ok';
function sentence(G){
  if(S.step===1)return G.far<.05?duo('I due assi coincidono, quindi mandibola e articolatore si aprono allo stesso modo.','The two axes coincide, so mandible and articulator open in the same way.')
    :duo('Mandibola e articolatore si aprono attorno a punti diversi.','Mandible and articulator open around different points.');
  if(S.step===2)return S.mode==='senza'?duo(`La posizione è quella media, uguale per tutti. L'asse dista ${mm(G.dist)} da quello del paziente.`,`The position is the average one, the same for everyone. The axis is ${mm(G.dist)} away from the patient's.`)
    :duo("L'arco riporta sull'articolatore l'asse del paziente, quindi i due assi coincidono.","The facebow transfers the patient's axis to the articulator, so the two axes coincide.");
  if(S.step===3){
    if(!S.h)return duo('Senza rialzo i denti combaciano in articolatore come in bocca, qualunque sia il montaggio.','With no increase the teeth meet on the articulator as in the mouth, whatever the mounting.');
    if(G.dist<.05)return duo("L'asse è lo stesso e i denti si incontrano come in bocca.",'The axis is the same and the teeth meet as in the mouth.');
    if(!small3(G.worst)){const x=Math.abs(G.molX)>Math.abs(G.inc)?G.molX:G.inc;
      return Math.abs(x)>=Math.abs(G.molY)?duo(`In bocca l'arcata inferiore arriva ${mm(Math.abs(x))} più ${x<0?'avanti':'indietro'} e le cuspidi non cadono nelle fosse.`,`In the mouth the lower arch ends up ${mm(Math.abs(x))} further ${x<0?'forward':'back'} and the cusps miss the fossae.`)
        :duo(`In bocca i secondi molari si aprono ${mm(Math.abs(G.molY))} in ${G.molY>0?'meno':'più'} che in articolatore.`,`In the mouth the second molars open ${mm(Math.abs(G.molY))} ${G.molY>0?'less':'more'} than on the articulator.`)}
    return S.mode==='senza'&&small3(Model.rise(S,10).worst)?duo("L'errore è piccolo perché il paziente è vicino ai valori dell'articolatore.","The error is small because the patient is close to the articulator's values.")
      :duo("Con questo rialzo l'errore resta entro 0,3 mm.",'With this increase the error stays within 0.3 mm.')}
  if(!S.d)return duo("In massima intercuspidazione non c'è separazione.",'In maximal intercuspal position there is no separation.');
  if(S.rec)return S.mode==='arco'?duo(`Con l'arco la registrazione conferma la guida a ${deg(G.ga)}.`,`With the facebow the record confirms the guidance at ${deg(G.ga)}.`)
    :duo(`La registrazione porta la guida a ${deg(G.ga)} e compensa il montaggio senza arco.`,`The record sets the guidance to ${deg(G.ga)} and compensates for mounting without a facebow.`);
  if(S.mode==='arco')return duo("L'arco riporta l'inclinazione del piano occlusale. A parità di guida i molari si separano come in bocca.",'The facebow transfers the inclination of the occlusal plane. With the same guidance the molars separate as in the mouth.');
  const off=Math.abs(G.diff),plane=Math.abs(G.m.plane),need=Math.round(Model.calibrated(S));
  return (plane<.5?duo("Il piano occlusale del paziente è inclinato come nell'articolatore medio.","The patient's occlusal plane is inclined as on the average-value articulator."):duo(`Senza arco si perde l'inclinazione del piano occlusale, qui ${deg(plane)}.`,`Without a facebow the inclination of the occlusal plane is lost, here ${deg(plane)}.`))
    +(small3(off)?duo(' La differenza ai molari è piccola.',' The difference at the molars is small.'):duo(` In bocca i molari si separano ${mm(off,2)} in ${G.diff<0?'meno':'più'}.`,` In the mouth the molars separate ${mm(off,2)} ${G.diff<0?'less':'more'}.`)+(need===S.gp?'':duo(` Per compensare, la guida andrebbe a ${deg(need)}.`,` To compensate, the guidance should be set to ${deg(need)}.`)));
}
// tabelle del foglio: la struttura si crea una volta per passaggio, poi cambiano solo i valori
// protrusiva: la stessa guida vista dai denti, in bocca e in articolatore
function fan(G){
  const f=$('fansv'),O=[10,24],ray=(a,r=104)=>polar(O,r,a);f.innerHTML='';
  if(Math.abs(G.relA-G.relP)>.5)el(f,'path',{d:`M${O}L${ray(G.relP)}A104 104 0 0 ${G.relA>G.relP?1:0} ${ray(G.relA)}Z`,fill:C.pale});
  line(f,O,[128,O[1]],{stroke:C.ink2,'stroke-width':2});
  line(f,O,ray(G.relA),{stroke:C.navy,'stroke-width':4});line(f,O,ray(G.relP),{stroke:C.red,'stroke-width':3,'stroke-dasharray':'7 5'});
  $('fana').textContent=deg(G.relA);$('fanp').textContent=deg(G.relP);
}
function tables(G){
  const pa=['','Paziente','Articolatore'];
  if(S.step<3){const A=S.step===1?Model.axis(S.aa,Model.ART.R):G.A,P=G.P;
    return [[pa,['Angolo di Balkwill','ap',deg(S.ap),deg(Math.atan2(-A[1],-A[0])/Model.RAD)],['Asse-incisivi','R',mm(S.R,0),mm(Math.hypot(...A),0)],
      S.step===1?['Asse sopra il piano','alt',mm(-P[1],0),mm(-A[1],0)]:['Inclinazione del piano','tilt',deg(G.plane),deg(G.tilt)]]]}
  if(S.step===3)return [[['Errore','Orizzontale','Verticale'],['Incisivi','xy',mm(G.inc,2),mm(0,2)],['Secondo molare','',mm(G.molX,2),mm(G.molY,2)]],
    [null,["Allungamento dell'asta incisale",'pin',mm(G.pin)],['Apertura al secondo molare','open',mm(G.molOpen)]]];
  return [[pa,['Separazione dei molari','gap',mm(G.P.gap,2),mm(G.A.gap,2)],['Guida sul piano occlusale','rel',deg(G.relP),deg(G.relA)],['Pendenza cuspidale per bilanciare','slope',S.d?deg(G.P.slope):'n.d.',S.d?deg(G.A.slope):'n.d.']]];
}
let numStep=0;
function numbers(G){
  const t=tables(G),n=$('nums');
  if(numStep!==S.step){numStep=S.step;
    n.innerHTML=t.map(([h,...r])=>`<table>${h?`<thead><tr>${h.map(x=>x?`<th scope="col">${tr(x)}</th>`:'<td></td>').join('')}</tr></thead>`:''}<tbody>${r.map(([a,k,...v])=>`<tr><th scope="row">${tr(a)}${k?I(k):''}</th>${v.map(()=>'<td class="v"></td>').join('')}</tr>`).join('')}</tbody></table>`).join('')}
  const v=t.flatMap(([,...r])=>r.flatMap(x=>x.slice(2)));n.querySelectorAll('.v').forEach((e,i)=>e.textContent=tr(v[i]));
}
function figure(){
  const f=$('fig'),pro=S.step===4;let o;
  if(pro){const P=v=>Model.pro(S,v).P.gap,A=v=>Model.pro(S,v).A.gap,hi=Math.max(1,Math.ceil(Math.max(P(8),A(8)))),lo=Math.min(0,Math.floor(Math.min(...[2,4,6,8].map(A))*2)/2);
    o={title:'Separazione dei molari secondo la protrusione (mm)',xl:'Protrusione agli incisivi (mm)',xmax:8,ymin:lo,ymax:hi,xt:[0,2,4,6,8],yt:[...new Set([lo,0,hi/2,hi])],at:S.d,
      series:[{n:'paziente',f:P,c:C.red,t:C.redText,on:true,dash:'7 5'},{n:'articolatore',f:A,c:C.navy,on:true}]}}
  else{const F=q=>v=>Model.rise({...S,mode:q},v).worst,hi=Math.max(1,Math.ceil(Math.max(...Object.keys(NAMES).map(q=>F(q)(10)))));
    o={title:'Errore ai denti secondo il rialzo (mm)',xl:'Rialzo agli incisivi (mm)',xmax:10,ymin:0,ymax:hi,xt:[0,2,4,6,8,10],yt:[0,.3,.5,hi],at:S.h,bands:[.3,.5],
      series:Object.keys(NAMES).map(q=>({n:SHORT[q],f:F(q),c:q===S.mode?C.navy:'#8B92A5',t:q===S.mode?C.navy:C.ink3,on:q===S.mode})).sort((a,b)=>a.on-b.on)}}
  if(!f.firstChild)f.innerHTML='<div class="cap"><span></span></div>';
  f.querySelector('span').textContent=tr(o.title);f.querySelector('svg')?.remove();f.append(chart(o));
}

/* ---------- spiegazioni ---------- */
const INFO={
  dist:['Distanza tra gli assi',"L'asse cerniera è il punto attorno a cui la mandibola ruota in apertura.\nUn asse troppo alto o troppo basso pesa circa il doppio di uno spostato avanti o indietro."],
  ap:['Angolo di Balkwill',"Angolo tra il piano occlusale e la retta che unisce incisivi e condilo.\nQuando aumenta, l'asse sta più in alto rispetto ai denti."],
  aa:["Angolo dell'articolatore","Angolo di Balkwill a cui è regolato l'articolatore a valori medi. Conta solo nel montaggio senza arco.\nNei pazienti la media è circa 20°."],
  R:['Distanza asse-incisivi','Se è lunga, a parità di rialzo la mandibola ruota di meno.'],
  over:['Articolatore medio','In blu un articolatore a valori medi, appoggiato sugli stessi denti del paziente.'],
  mode:['Montaggio',"Decide dove cade l'asse dell'articolatore rispetto ai denti.\nSenza arco la posizione è quella media, uguale per tutti.\nCon l'arco facciale l'asse del paziente viene riportato sull'articolatore. Qui i due assi coincidono per semplicità, nella pratica resta un piccolo errore."],
  worst:['Errore ai denti','Il maggiore tra gli scostamenti orizzontale e verticale dei denti tra articolatore e bocca, a pari rialzo.\n0,3 e 0,5 mm sono soglie indicative e non hanno valore di limite clinico.\nSi riduce con un asse più vicino a quello reale o con una registrazione alla nuova dimensione verticale.'],
  h:['Rialzo agli incisivi',"Aumento della dimensione verticale di occlusione (DVO), misurato agli incisivi.\nL'asta incisale è più lontana dall'asse e si alza di più, i molari sono più vicini e si aprono meno.\nIl cranio resta disegnato nella posizione di partenza."],
  diff:['Errore in protrusiva','Quanto la separazione dei secondi molari cambia tra articolatore e bocca.\nLe soglie di 0,3 e 0,5 mm qui valgono per convenzione.'],
  rec:['Registrazione di protrusiva','Cera morsa con la mandibola in avanti, qui di 5 mm. Rimessa tra i modelli, indica la guida adatta a quel montaggio.'],
  d:['Protrusione agli incisivi','Di quanto la mandibola avanza, misurato agli incisivi inferiori.'],
  gp:['Tragitto condilare',"Pendenza con cui il condilo del paziente scende quando la mandibola avanza. La guida dell'articolatore è impostata allo stesso valore.\nMisurata rispetto al braccio superiore dell'articolatore. Rispetto al piano di Francoforte i valori sono più alti."],
  ig:['Guida incisale','Pendenza lungo cui scorrono gli incisivi in protrusiva, rispetto al piano occlusale.\nUna guida più ripida separa di più i molari.'],
  alt:['Asse sopra il piano',"Altezza dell'asse cerniera sopra il piano occlusale prolungato all'indietro."],
  tilt:['Inclinazione del piano',"Inclinazione del piano occlusale rispetto al braccio superiore dell'articolatore. Senza arco è 0°."],
  xy:['Orizzontale e verticale','Orizzontale: negativo se in articolatore il dente è più indietro che in bocca.\nVerticale: positivo se in bocca i molari si aprono di meno. Agli incisivi è zero perché il rialzo è lo stesso.'],
  pin:["Allungamento dell'asta incisale",'Di quanto si alza l\'asta incisale per ottenere il rialzo scelto. Il valore vale per questo articolatore.'],
  open:['Apertura al secondo molare',"Spazio che si apre tra i secondi molari in articolatore. È minore del rialzo perché i molari sono più vicini all'asse."],
  gap:['Separazione dei molari','Spazio che si apre tra i secondi molari quando la mandibola avanza (fenomeno di Christensen).\nÈ misurato sul piano occlusale, senza contare le cuspidi.'],
  rel:['Guida sul piano occlusale',"Insieme alla guida incisale decide quanto si separano i molari. \nÈ riferita al piano occlusale, perciò può essere diversa dal valore letto sull'articolatore. L'arco trasferisce l'inclinazione di questo piano, senza arco si perde."],
  slope:['Pendenza cuspidale per bilanciare','Inclinazione che cuspidi e curva di compenso devono avere al secondo molare per restare in contatto in protrusiva.']
};
Object.assign(INFO,ARCO_INFO);
const I=k=>`<button type="button" class="i" data-i="${k}" aria-label="${duo('Spiegazione','Explanation')}: ${INFO[k][0]}" aria-expanded="false">i</button>`;
$('pairs').innerHTML='<div class="ph" aria-hidden="true"><span>Paziente</span><span>Arco</span><span>Articolatore</span></div>'+Object.keys(PAIRS).map(k=>`<div class="pair"><button type="button" data-pair="${k}"><span></span><span></span><span></span></button><i data-info="${k}"></i></div>`).join('');
$('arcsteps').firstElementChild.innerHTML=Object.keys(ARCO).map((k,i)=>`<li><button data-s="${k}"><b>${i+1}</b><span></span></button></li>`).join('');
$$('[data-info]').forEach(e=>e.outerHTML=I(e.dataset.info));
$$('.ctl>label').forEach(l=>{const w=document.createElement('span');l.replaceWith(w);w.append(l);w.insertAdjacentHTML('beforeend',I(l.htmlFor))});
let tip=null;                                                   // {b: pulsante, y: posizione all'apertura}
function closeTip(focus){if(!tip)return;const b=tip.b,t=$('tip');focus=focus||t.contains(document.activeElement);tip=null;b.setAttribute('aria-expanded','false');t.hidden=true;if(focus)b.focus({preventScroll:true})}
function openTip(b){closeTip();const t=$('tip');b.setAttribute('aria-expanded','true');[$('tipt').textContent,$('tipp').textContent]=INFO[b.dataset.i];t.hidden=false;
  const r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,rail=$('rail').getBoundingClientRect();tip={b,y:r.top};
  const side=!phone(),x=side?rail.left-w-10:Math.min(innerWidth-w-12,r.left-20),y=side?r.top-14:r.bottom+9+h<innerHeight-8?r.bottom+9:r.top-h-9;
  t.style.left=Math.max(12,x)+'px';t.style.top=Math.max(8,Math.min(innerHeight-h-8,y))+'px';t.focus({preventScroll:true})}
document.addEventListener('click',e=>{const b=e.target.closest('.i');if(b){e.preventDefault();b===tip?.b?closeTip(true):openTip(b)}else if(!e.target.closest('#tip'))closeTip()});
document.addEventListener('scroll',()=>{if(tip&&Math.abs(tip.b.getBoundingClientRect().top-tip.y)>40)closeTip()},true);

/* ---------- interfaccia ---------- */
$('rows').innerHTML=Object.entries(NAMES).map(([k,n])=>`<label class="row"><input type="radio" name="mode" value="${k}"><span>${n}</span><b></b><span class="bar"><i></i><u style="left:10%"></u><u style="left:16.67%"></u></span></label>`).join('');
const RANGES={ap:deg,aa:deg,R:v=>mm(v,0),h:mm,d:mm,gp:deg,ig:deg};
$$('output').forEach(e=>e.setAttribute('aria-live','off'));     // parla solo #live, a movimento finito
let shown=0,said='',liveT=0;
const name=()=>$('open').textContent=!$('sheet').hidden&&phone()?tr('Chiudi parametri'):tr('Parametri avanzati');
matchMedia('(max-width:760px)').addEventListener('change',name);
function sheet(on,focus){
  $('rail').classList.toggle('open',on);$('sheet').hidden=!on;$('open').setAttribute('aria-expanded',on);name();
  if(on)render();if(focus&&!(on&&phone())){$(on?'shut':'open').focus({preventScroll:true});$('rail').scrollTop=0}
}
// lingua: si tengono da parte i testi italiani e a ogni cambio si riscrivono tutti, senza ricaricare la pagina
tie(EN_ARCO_INFO,EN_ARCO,EN_PAIRS);
const META_IT=document.querySelector('meta[name=description]').content,IT={PAIRS:{...PAIRS},INFO:{...INFO},ARCO:Object.fromEntries(Object.entries(ARCO).map(([k,v])=>[k,[v.name,v.title,v.say]]))};
const FIXED=[];{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const t=w.currentNode,all=t.data,s=all.trim();if(EN_TEXT[s]&&!t.parentNode.closest('script'))FIXED.push(v=>t.data=all.replace(s,()=>v),s)}
  for(const e of $$('[aria-label]')){const s=e.getAttribute('aria-label');if(EN_TEXT[s])FIXED.push(v=>e.setAttribute('aria-label',v),s)}}
function language(en){
  EN=en;closeTip();document.documentElement.lang=en?'en':'it';
  document.title=duo('Laboratorio didattico',"Dr. Peter's Teaching Lab");
  document.querySelector('meta[name=description]').content=duo(META_IT,'Teaching simulator: facebow steps, articulator mounting and increase in occlusal vertical dimension for complete dentures.');
  Object.assign(PAIRS,en?EN_PAIRS:IT.PAIRS);Object.assign(INFO,IT.INFO,en?{...EN_INFO,...EN_ARCO_INFO}:null);
  for(const k in ARCO)[ARCO[k].name,ARCO[k].title,ARCO[k].say]=(en?EN_ARCO:IT.ARCO)[k];
  for(let i=0;i<FIXED.length;i+=2)FIXED[i](tr(FIXED[i+1]));
  $$('.i').forEach(b=>b.setAttribute('aria-label',duo('Spiegazione','Explanation')+': '+INFO[b.dataset.i][0]));
  $$('[data-pair]').forEach(b=>{const v=PAIRS[b.dataset.pair];[...b.children].forEach((e,i)=>e.textContent=v[i]);
    b.setAttribute('aria-label',`${v[0]}, ${duo("sull'arco",'on the facebow')}: ${v[1].toLowerCase()}, ${duo("sull'articolatore",'on the articulator')}: ${v[2].toLowerCase()}`)});
  $$('#arcsteps button').forEach((b,i)=>{const s=ARCO[b.dataset.s].name;b.lastChild.textContent=s;b.setAttribute('aria-label',i+1+' '+s)});
  const l=$('lang');l.textContent=duo('EN','IT');l.lang=duo('en','it');l.setAttribute('aria-label',duo('English version','Versione italiana'));
  name();numStep=0;const p=pick;if(shown){shown=0;render();pick=p;render()}
}
$('lang').addEventListener('click',()=>{language(!EN);flush()});
const wantsEn=()=>/[#&]lang=en(&|$)/.test(location.hash);
function render(){
  const n=S.step,pro=n===4,G=pro?Model.pro(S):Model.rise(S,n===3?S.h:0);
  if(n===1){const A=Model.axis(S.aa,Model.ART.R);G.far=Math.hypot(G.P[0]-A[0],G.P[1]-A[1]);$('dist').textContent=mm(G.far)}
  const arc=isArc(n);
  if(shown!==n){shown=n;if(arc){lastArc=n;pick=ARCO[n].pair}else if(!pro)lastStep=n;
    $$('[data-show]').forEach(e=>e.classList.toggle('hide',!e.dataset.show.split(' ').includes(String(n))));
    $('steps').classList.toggle('hide',pro||arc);$('arcsteps').classList.toggle('hide',!arc);$('open').classList.toggle('hide',arc);$('tabarc').setAttribute('aria-pressed',arc);$('tabpro').setAttribute('aria-pressed',pro);$('tabdvo').setAttribute('aria-pressed',!pro&&!arc);
    if(arc){$('arct').textContent=ARCO[n].title;$('arci').dataset.i='s'+n;$('arci').setAttribute('aria-label',duo('Spiegazione','Explanation')+': '+INFO['s'+n][0])}
    $$('.steps button').forEach(b=>+b.dataset.s===n?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
    $(n===1?'slot1':'slot2').append($('apc'));$('rows').classList.toggle('plain',n===2)}
  for(const k in RANGES){const i=$(k),t=RANGES[k](S[k]);i.value=S[k];i.style.setProperty('--p',(i.value-i.min)/(i.max-i.min)*100+'%');$(k+'v').textContent=t;i.setAttribute('aria-valuetext',t)}
  $('tick').style.setProperty('--t',(S.aa-13)/15);$('tickv').textContent=deg(S.aa)+' '+tr('articolatore');
  $('rec').checked=S.rec;$('over').checked=S.over;
  $$('.row').forEach(r=>{const q=r.firstChild.value,w=n>2?worst(q):0;r.firstChild.checked=q===S.mode;r.className='row '+Model.grade(w);
    r.querySelector('b').textContent=n>2?mm(w,2):'';const b=r.querySelector('.bar');b.firstChild.style.width=w/3*100+'%';b.classList.toggle('over',w>3)});
  if(pro)fan(G);
  if(arc)$$('[data-pair]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pair===pick));
  const say=arc?arcSay():sentence(G);$('say').textContent=say;
  const end=n===LAST;if(end&&document.activeElement===$('go'))document.querySelector('#arcsteps [aria-current]').focus({preventScroll:true});
  $('go').hidden=end;$('go').textContent=arc?end?'':ARCO[n+1].title:tr(n===1?'Montaggio':n===2?'Rialzo':play?'Ferma':pro?'Avvia protrusione':'Avvia rialzo');
  scene();
  if(!$('sheet').hidden){numbers(G);if(n>2)figure();
    if(n===2){const t=Model.threshold(S);$('thr').textContent=t?duo(`L'errore ai denti supera 0,3 mm da ${mm(t)} di rialzo.`,`The error at the teeth exceeds 0.3 mm once the increase reaches ${mm(t)}.`):duo("Fino a 10 mm di rialzo l'errore ai denti resta entro 0,3 mm.",'Up to an increase of 10 mm the error at the teeth stays within 0.3 mm.')}}
  const val=arc?ARCO[n].title:n===1?mm(G.far):tr(NAMES[S.mode])+(n===2?'':`, ${duo('errore','error')} ${mm(worst(S.mode),2)}`);
  $('sv').setAttribute('aria-label',arc?`${val}. ${say}`:`${duo('Paziente e articolatore sovrapposti sugli stessi denti','Patient and articulator overlaid on the same teeth')}. ${n===1?duo(`Angolo di Balkwill ${deg(S.ap)}, assi distanti ${val}`,`Balkwill angle ${deg(S.ap)}, axes ${val} apart`):n===2?val:`${tr(NAMES[S.mode])}, ${pro?duo('protrusione ','protrusion ')+mm(S.d):duo('rialzo ','increase ')+mm(S.h)}, ${duo('errore','error')} ${mm(worst(S.mode),2)}`}.`);
  if(!play){const t=val+'. '+say;clearTimeout(liveT);if(!said)said=t;else if(t!==said)liveT=setTimeout(()=>{$('live').textContent=said=t},500)}
}

for(const k in RANGES)$(k).addEventListener('input',e=>set({[k]:+e.target.value}));
$$('[name=mode]').forEach(r=>r.addEventListener('change',()=>set({mode:r.value})));
$$('button[data-s]').forEach(b=>b.addEventListener('click',()=>set({step:+b.dataset.s},true)));
$('over').addEventListener('change',e=>set({over:e.target.checked}));
$('rec').addEventListener('change',e=>set({rec:e.target.checked}));
$('go').addEventListener('click',()=>{const n=S.step;if(n<3||isArc(n))set({step:n+1},true);else toggle()});
$$('[data-pair]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.pair;pick=pick===k?ARCO[S.step].pair:k;render()}));
if(PROTRUSIVA)$('tabpro').classList.remove('hide');
$('tabarc').addEventListener('click',()=>{if(!isArc(S.step))set({step:lastArc},true)});
$('tabdvo').addEventListener('click',()=>{if(S.step>3)set({step:lastStep},true)});$('tabpro').addEventListener('click',()=>set({step:4},true));
$('reset').addEventListener('click',()=>{if(isArc(S.step)){pick=ARCO[FIRST].pair;set({step:FIRST},true);return render()}set(Object.fromEntries(OWN[S.step===4?'pro':'dvo'].map(k=>[k,DEF[k]])),true)});
$('open').addEventListener('click',()=>sheet($('sheet').hidden,true));$('shut').addEventListener('click',()=>sheet(false,true));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')return tip?closeTip(true):$('sheet').hidden||sheet(false,true);
  if(e.target.closest('#tip')&&!e.key.startsWith('Page')){if(e.key==='Tab')closeTip(true);return}
  if(e.ctrlKey||e.altKey||e.metaKey||S.step===4)return;
  // PagSu e PagGiù sono i tasti dei telecomandi da lezione: cambiano passaggio solo se la pagina non scorre
  const page={PageDown:1,PageUp:-1}[e.key],arrow={ArrowRight:1,ArrowLeft:-1}[e.key];
  if(page?document.documentElement.scrollHeight>innerHeight+1||e.target.closest('#sheet'):e.target.closest('input,#sheet'))return;
  const n=S.step+(page||arrow||0),arc=isArc(S.step);if((page||arrow)&&n>=(arc?FIRST:1)&&n<=(arc?LAST:3)){e.preventDefault();set({step:n},true)}});
addEventListener('hashchange',()=>{clearTimeout(timer);halt();shift=move=null;closeTip();const s=load();if(s.step!==S.step)sheet(false);S=s;if(wantsEn()!==EN)language(wantsEn());else render()});
addEventListener('pagehide',()=>{if(timer)flush()});
let size=0;new ResizeObserver(()=>{cancelAnimationFrame(size);size=requestAnimationFrame(()=>{closeTip();scene()})}).observe($('stage'));
addEventListener('beforeprint',scene);
document.body.classList.remove('loading');
language(wantsEn());
render();
