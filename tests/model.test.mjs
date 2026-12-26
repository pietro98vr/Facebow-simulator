// node --test
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {page} from '../build.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const Model=new Function(html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1]+';return Model')();
const base={ap:20,R:100,mode:'senza',h:5,d:5,gp:30,ig:0,rec:false};
const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,`${a} != ${b}`);

test('con arco: nessuno scarto per ogni paziente e rialzo',()=>{
  for(let ap=13;ap<=28;ap++)for(const R of [88,100,112])for(const h of [0,2,10])near(Model.rise({...base,mode:'arco',ap,R},h).worst,0);
});
test('senza arco: scarto nullo solo se il paziente ha i valori medi',()=>{
  near(Model.rise({...base,ap:26}).worst,0);
  assert.ok(Model.rise({...base,ap:20}).worst>.3);
});
test('alla DVO registrata i montaggi coincidono',()=>{
  for(const mode of ['senza','arco'])near(Model.rise({...base,mode},0).worst,0);
});
test('il rialzo richiesto si ritrova agli incisivi in entrambi i sistemi',()=>{
  const g=Model.rise({...base,ap:15});near(g.IA[1],5);near(g.IP[1],5);
});
test("scarto agli incisivi vicino all'approssimazione h(tan P - tan A)",()=>{
  const t=d=>Math.tan(d*Math.PI/180);
  near(Model.rise({...base,ap:20},1).inc,t(20)-t(26),.01);
});
test('lo scarto cresce con il rialzo e la soglia è coerente',()=>{
  let p=0;for(let h=.5;h<=10;h+=.5){const w=Model.rise(base,h).worst;assert.ok(w>p);p=w}
  const t=Model.threshold(base);assert.notEqual(Model.grade(Model.rise(base,t).worst),'ok');assert.equal(Model.grade(Model.rise(base,t-.1).worst),'ok');
});
test('asse spostato di 5 e 8 mm: errore al secondo molare con 3 e 6 mm di rialzo',()=>{
  let md=0,v=[0,0];
  for(const h of [3,6])for(const e of [5,8])for(const [x,y] of [[e,0],[-e,0],[0,e],[0,-e]]){
    const m=Model.mount({...base,mode:'arco'});
    const g=Model.rise({...base,A:[m.P[0]+x,m.P[1]-y],tilt:m.tilt},h);md=Math.max(md,Math.abs(g.molX));v=[Math.min(v[0],g.molY),Math.max(v[1],g.molY)]}
  near(md,.52,.02);near(v[0],-.29,.01);near(v[1],.24,.01);
});
test('protrusiva: moto rigido, incisivo e condilo sulle rispettive guide',()=>{
  const C=Model.axis(20,100),r=Model.protrude(C,25,10,6),I=r.move([0,0]);
  near(I[0],6*Math.cos(10*Model.RAD),1e-9);near(I[1],6*Math.sin(10*Model.RAD),1e-9);
  near(Math.atan2(r.C1[1]-C[1],r.C1[0]-C[0])/Model.RAD,25,1e-9);
  near(Math.hypot(I[0]-r.C1[0],I[1]-r.C1[1]),100,1e-9);
  near(Model.protrude(C,25,10,0).gap,0);
});
test('fenomeno di Christensen: la separazione cresce con la guida condilare',()=>{
  let p=-1;for(const g of [10,20,30,40]){const v=Model.protrude(Model.axis(20,100),g,0,5).gap;assert.ok(v>p);p=v}
});
test('con arco: nessun errore in protrusiva, qualunque sia il paziente',()=>{
  for(let ap=13;ap<=28;ap+=3)for(const R of [88,100,112])for(let gp=20;gp<=50;gp+=5)for(const ig of [0,20])for(const d of [0,4,8])for(const rec of [false,true])
    near(Model.pro({...base,mode:'arco',ap,R,gp,ig,d,rec}).diff,0,1e-9);
});
test('la registrazione di protrusiva riproduce il paziente alla sua distanza',()=>{
  for(const mode of ['senza','arco'])for(const ap of [13,20,28])for(const gp of [20,35,50]){
    const s={...base,mode,ap,gp,rec:true};near(Model.pro(s,Model.REC).diff,0,1e-6);
    const g=Model.pro(s).ga;assert.ok(g>=0&&g<=60,`guida ${g}`)}
});
test("angolo dell'articolatore: cambia solo il montaggio senza arco, mai il paziente",()=>{
  near(Model.rise({...base,ap:20,aa:20}).worst,0);near(Model.rise({...base,ap:20}).worst,Model.rise({...base,ap:20,aa:26}).worst);
  for(const mode of ['arco'])near(Model.rise({...base,mode,aa:17}).worst,Model.rise({...base,mode}).worst);
  for(const mode of ['senza','arco'])near(Model.pro({...base,mode,aa:17}).P.gap,Model.pro({...base,mode}).P.gap);
});
test('l\'asta incisale, verticale, finisce sempre sul piattino ruotato',()=>{
  for(const ap of [13,20,28])for(const h of [0,5,10]){
    const g=Model.rise({...base,ap},h),y=Model.TABLE+g.pin;
    near(Model.rot([Model.PIN,y],[0,0],-g.a)[1],Model.TABLE)}        // riportato nel membro inferiore sta alla quota del piattino
  near(Model.rise(base).pin,7.38,.005);
});
test('numero mostrato e classe concordano alle soglie',()=>{
  assert.equal(Model.grade(.304),'ok');assert.equal(Model.grade(.306),'warn');assert.equal(Model.grade(.504),'warn');assert.equal(Model.grade(.506),'bad');
});
test('un montaggio intermedio agli estremi coincide con i montaggi reali',()=>{
  for(const mode of ['senza','arco']){const s={...base,mode},m=Model.mount(s);
    near(Model.rise({...s,mode:'arco',A:m.A,tilt:m.tilt}).worst,Model.rise(s).worst)}
});
test('index.html corrisponde ai sorgenti: dopo una modifica eseguire node build.mjs',()=>{
  assert.ok(html.replace(/\r\n/g,'\n')===page());
});
test('gli script della pagina non hanno errori di sintassi',()=>{
  for(const m of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(m[1]));
});

test('arco facciale: ogni passaggio ha testo, spiegazione e corrispondenza',()=>{
  const src=readFileSync(new URL('../src/arco.js',import.meta.url),'utf8');
  const {ARCO,ARCO_INFO,PAIRS,EAR}=new Function(src+';return {ARCO,ARCO_INFO,PAIRS,EAR}')();
  assert.deepEqual(Object.keys(ARCO),['5','6','7','8','9','10','11','12','13','14']);
  for(const [k,v] of Object.entries(ARCO)){assert.ok(v.name&&v.title&&v.say.length);assert.ok(v.pair===null||PAIRS[v.pair]);assert.ok(ARCO_INFO['s'+k])}
  for(const [k,v] of Object.entries(PAIRS)){assert.equal(v.length,3);assert.ok(ARCO_INFO[k])}
  assert.equal(EAR,10);
});

test('versione inglese: ogni passaggio e ogni spiegazione ha la sua traduzione, con gli stessi numeri',()=>{
  const read=n=>readFileSync(new URL('../src/'+n,import.meta.url),'utf8'),app=read('app.js');
  const en=new Function(read('en.js')+';return {EN_ARCO,EN_ARCO_INFO,EN_PAIRS,EN_INFO,EN_TEXT}')();
  const it=new Function(read('arco.js')+';return {ARCO,ARCO_INFO,PAIRS}')();
  const INFO=new Function(app.slice(app.indexOf('const INFO={'),app.indexOf('Object.assign(INFO,ARCO_INFO)'))+';return INFO')();
  const nums=a=>[...a.join(' ').replace(/(\d),(\d)/g,'$1.$2').matchAll(/\d+(\.\d+)?/g)].map(m=>m[0]);
  const same=(a,b)=>{assert.deepEqual(Object.keys(a),Object.keys(b));for(const k in a){assert.equal(a[k].length,b[k].length);assert.ok(b[k].every(Boolean));assert.deepEqual(nums(a[k]),nums(b[k]),k)}};
  same(Object.fromEntries(Object.entries(it.ARCO).map(([k,v])=>[k,[v.name,v.title,v.say]])),en.EN_ARCO);
  same(it.ARCO_INFO,en.EN_ARCO_INFO);same(it.PAIRS,en.EN_PAIRS);same(INFO,en.EN_INFO);
});
