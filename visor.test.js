const test=require('node:test'),assert=require('node:assert/strict')
const G=require('./engine'),E=require('./era'),D=require('./director'),L=require('./libreto'),T=require('./timing'),P=require('./local'),A=require('./pistas')
function pilot(rounds=22){
 const s=G.create(8)
 s.introduced=true;G.lives.init(s,0);E.init(s,rounds===4?0:2,rounds);D.init(s,true)
 return s
}
function step(s){
 if(s.beat)return G.resume(s)
 if(G.lives.pending(s)){G.lives.act(s,0);G.lives.act(s,0);return G.lives.finish(s)}
 const call=G.bonds.pending(s)
 if(call)return G.respond(s,call.n,1)
 if(s.phase==='practice'){
   const p=D.available(s)[0]
   if(p)D.choose(s,p.id,0)
   D.task(s,6)
 }
 return G.choose(s,G.segments.includes(s.phase)?1:0)
}
test('22 sedes, mapas únicos y ronda anterior intacta',()=>{
 const s=pilot()
 assert.equal(new Set(T.paths).size,22)
 assert.equal(new Set(Array.from({length:22},(_,round)=>G.track({...s,round})[0])).size,22)
 s.round=10;delete s.visor
 const before=G.trackId(s)
 D.init(s);assert.equal(G.trackId(s),before)
 s.round++;assert.equal(G.trackId(s),11)
})
test('El director distingue 350 escenas, 100 encuentros especiales y 15 finales',()=>{
 assert.equal(L.scripts.length,60)
 assert.equal(new Set(L.scripts.flatMap(x=>x.lines).concat(D.rare)).size,350)
 assert.equal(new Set(require('./hilos').flat()).size,120)
 assert.equal(D.ends.length,15)
 const s=pilot();s.partner='Vega'
 let count=0
 for(const p of L.scripts)for(let j=0;j<5;j++){
  s.visor.threads=[{id:p.id,picks:Array(j).fill(0)}]
  const c=D.scene(s,p.id)
  if(c.special)count++
  assert.equal(new Set(c.people).size,c.people.length)
 }
 assert.equal(count,100)
})
test('Tiempo limitado, conversación única, reencuentro y promesa',()=>{
 const s=pilot();s.world.now=null;s.phase='practice';s.round=1
 const p=D.available(s)[0]
 assert(p)
 D.choose(s,p.id,2);D.choose(s,p.id,0)
 assert.equal(s.visor.mem.length,1)
 D.task(s,2);D.task(s,2);D.task(s,4);D.task(s,5)
 assert.equal(D.day(s).left,0);assert.equal(D.day(s).used.length,2)
 s.round=15
 assert(D.scene(s,p.id).promise)
 D.choose(s,p.id,0)
 assert.equal(s.visor.mem.length,2)
 assert.equal(s.visor.mem.at(-1).promise,true)
})
test('La decisión en directo mantiene los parciales previos y cambia los posteriores',()=>{
 const s=pilot()
 while(s.phase!=='race')step(s)
 const entry=G.segment(s,0).entry,run=T.build(s,entry),e=A.flash(s,run,E)
 assert(e)
 A.resolve(s,e,1,E);A.resolve(s,e,0,E)
 const after=G.segment(P.decode(P.encode(s)),0).entry
 assert.equal(after.flash.pick,1)
 assert.deepEqual(entry.frames.slice(0,e.index),after.frames.slice(0,e.index))
 assert.equal(after.splits[e.index]-entry.splits[e.index],-185)
 assert.equal(after.comparison.length,after.splits.length)
 assert.deepEqual(after,G.segment(s,0).entry)
})
test('El libro y las conversaciones sobreviven 550 salidas y un epílogo',()=>{
 const s=pilot()
 while(s.phase!=='end')step(s)
 assert.equal(s.history.length,550)
 assert(s.visor.mem.length>100)
 const ending=G.endings(s).find(x=>x.id.startsWith('visor'))
 assert(ending);G.seal(s,ending.id)
 const p=P.decode(P.pack(P.encode(s)))
 assert.equal(p.ending,s.ending);assert.deepEqual(p.visor,s.visor)
 assert.equal(new Set(p.visor.secrets).size,p.visor.secrets.length)
})
test('El modo suave omite historias médicas y pérdidas de la nueva colección',()=>{
 const s=pilot();s.world.now=null;s.phase='practice'
 for(let i=1;i<110;i++){
   s.season=1+Math.floor(i/22);s.round=i%22
   assert(D.available(s,true).every(p=>![3,8,35,58].includes(p.id)))
 }
})
test('El doblaje alternativo y los programas de radio están disponibles sin red',()=>{
 const C=require('./voices'),fs=require('fs')
 L.catalogue((who,text,age)=>{
   assert(fs.existsSync(C.key(who,text,age).file))
   if(L.scripts.some(p=>p.lines.includes(text)||p.question===text))assert(fs.existsSync(C.key(who,text,age,true).file))
 })
})
