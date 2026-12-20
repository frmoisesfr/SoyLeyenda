const test=require('node:test'),assert=require('node:assert/strict')
const E=require('./era'),G=require('./engine'),P=require('./local'),T=require('./timing'),L=G.lives
function fresh(mode=0,r=4,seed=8){
 const s=G.create(seed);s.introduced=true;L.init(s,0);E.init(s,mode,r);return s
}
function step(s){
 if(s.beat)return G.resume(s)
 if(L.pending(s)){L.act(s,0);L.act(s,0);return L.finish(s)}
 const call=G.bonds.pending(s)
 if(call)return G.respond(s,call.n,1)
 G.choose(s,G.segments.includes(s.phase)?1:0)
}
function grid(seed=8,level=5){
 const s=fresh(0,4,seed);s.level=level
 while(s.phase!=='race')step(s)
 return s
}
test('El calendario mantiene la cronología de 52 capítulos y evita conversaciones entre contratos',()=>{
 for(const [mode,min,max] of [[0,4,4],[1,8,12],[2,12,22]])for(let r=min;r<=max;r++){
   const s=fresh(mode,r)
   for(let i=1;i<=52;i++)assert.equal(E.core(s,E.key(s,i)),i)
   for(const c of G.script.calendar(s)){assert(c.from<c.to);assert(c.from%r)}
   assert.equal(E.key(s,52),E.total(s))
 }
})
test('Las tres duraciones llegan a la retirada y sobreviven a la compresión y a JSON',()=>{
 for(const [m,r] of [[0,4],[1,8],[2,22]]){
   const s=fresh(m,r)
   while(s.phase!=='end'){
     step(s)
     if(s.phase==='contract')assert.equal(P.decode(P.encode(s)).history.length,r*s.season)
   }
   assert.equal(s.history.length,E.total(s))
   assert.equal(s.tour.medals.length,E.seasons(s)*6)
   G.seal(s,'road')
   const raw=P.encode(s),z=P.pack(raw)
   assert(z.length<500000)
   assert.equal(P.unpack(z)===raw,true)
   assert.equal(P.decode(z).ending,'road')
 }
})
test('0.19 conserva los resultados y el tramo ya arrancado hasta la siguiente ronda',()=>{
 const s=G.create(673);s.introduced=true;L.init(s)
 while(s.phase!=='race')step(s)
 s.live={at:.54,choice:1,paused:true,selected:1,speed:2,real:false}
 const next=G.segment(s,1)
 const p=P.decode(P.encode(s))
 E.init(p,0,4,null,true)
 assert.deepEqual(G.segment(p,1),next)
 assert.deepEqual(p.live,s.live)
 for(const x of [s,p])while(x.phase!=='result')step(x)
 assert.deepEqual(s.history,p.history)
 while(p.round===0)step(p)
 assert(E.active(p))
})
test('Las rutas de voz, episodios, eventos, secretos y los epílogos son identificables',()=>{
 const {arcs,lines,last}=E.M
 assert.equal(arcs.length,40);assert.equal(new Set(arcs.map(a=>a[1])).size,40)
 assert(arcs.every((a,i)=>a.length===7&&lines[i].length===5))
 assert.equal(new Set(arcs.flatMap(a=>a.slice(2))).size,200)
 assert.equal(E.special.length,30);assert.equal(last.length,15)
})
test('Los sectores reproducen tiempos guardados aun tras pausar y los mapas coinciden en la meta',()=>{
 for(let i=1;i<=18;i++){
   const s=grid(i)
   const {entry}=G.segment(s,1),run=T.build(s,entry)
   const restored=P.decode(P.encode(s))
   assert.deepEqual(G.segment(restored,1).entry,entry)
   assert.deepEqual(run.sample(run.end).order,entry.order)
   for(const [j,point] of entry.frames.entries()){
     assert.deepEqual(point.order,point.order.slice().sort((a,b)=>point.gaps[a]-point.gaps[b]))
     assert.equal(point.gaps[point.order[0]],0)
     assert.equal(new Set(point.order).size,12)
     assert(entry.splits[j]>0)
   }
   G.advance(s,1)
   assert.deepEqual(s.week.log[0].order,entry.order)
 }
})
test('Q1, Q2, Sprint de MotoGP y puntos independientes del domingo',()=>{
 const s=grid()
 assert(s.week.q1>=1&&s.week.q1<=12)
 assert.equal(new Set(s.week.sprint).size,12)
 assert.equal(grid(2,1).week.sprint,undefined)
 while(s.phase!=='result')step(s)
 const r=s.history[0]
 assert.equal(G.standings(s).find(x=>!x.id).points,r.points+r.sprint)
 assert.equal(G.standings(s).reduce((a,p)=>a+p.points,0),[25,20,16,13,11,10,9,8,7,6,5,4].slice(0,r.order.length).reduce((a,b)=>a+b)+49)
})
test('Cambiar la goma modifica la pérdida de tiempo y el desgaste',()=>{
 const s=grid()
 s.week.tyre=1
 const dry=G.segment(s,1).entry
 s.week.tyre=3
 const wet=G.segment(s,1).entry
 assert.notEqual(dry.splits[0],wet.splits[0])
 assert.notEqual(dry.grip,wet.grip)
})
test('El alta obligatoria prevalece sobre la fisioterapia y el reserva no puntúa',()=>{
 const s=fresh();s.tour.until=2
 while(s.phase!=='practice'||s.beat)step(s)
 assert(E.grounded(s))
 s.health=100;step(s)
 assert(s.history[0].skip);assert.equal(s.history[0].points,0)
})
test('Inversión única y dos generaciones con fábrica compartida, sin alias de objetos',()=>{
 const s=fresh();s.cash=3000;s.season=3
 E.buy(s,2);E.buy(s,2);assert.equal(s.cash,1200)
 const p=G.create(2);E.init(p,1,10,{mode:2,name:'Luz',factories:s.tour.bikes})
 assert.equal(p.fans,425)
 p.tour.bikes[0][0]++;assert.notEqual(s.tour.bikes[0][0],p.tour.bikes[0][0])
})
test('El lector rechaza modificaciones inválidas en el calendario y la fábrica',()=>{
 for(const update of [t=>t.rounds=0,t=>t.bikes.pop(),t=>t.pool[0].team=8,t=>t.mind.push(10)]){
   const s=fresh();update(s.tour);assert.throws(()=>P.decode(P.encode(s)))
 }
})
