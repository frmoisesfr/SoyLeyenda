const test=require('node:test'),assert=require('node:assert/strict')
const G=require('./engine'),L=G.lives,P=require('./local'),Ch=require('./chapters'),Reel=require('./cinematics')
const {plan}=require('./balance')
const start=(seed=1,o=0,seen=[])=>{const s=G.create(seed);s.introduced=true;L.init(s,o,seen);return s}
function act(s,first,second){
 L.act(s,first);L.act(s,second)
 const k=Reel.forEvent(L.pending(s))
 if(!s.world.films.includes(k))s.world.films.push(k)
 L.finish(s)
}
function run(seed,o,tactic,first,second,seen){
 const s=start(seed,o,seen)
 for(let tick=0;s.phase!=='end'&&tick<650;tick++){
   if(s.beat)G.resume(s)
   else if(L.pending(s)){
     assert(!G.bonds.pending(s))
     act(s,first,second)
   }else if(G.bonds.pending(s))G.respond(s,G.script.number(s),first)
   else G.choose(s,plan(s,tactic))
 }
 assert.equal(s.phase,'end')
 assert.equal(s.history.length,52)
 return s
}
test('Los ocho orígenes cambian la primera conversación, el presupuesto y el perfil',()=>{
 const starts=L.origins.map((_,o)=>start(100,o))
 assert.equal(new Set(starts.map(s=>L.details(s).line)).size,8)
 assert.equal(starts[1].cash,250)
 assert.equal(starts[7].health,72)
 assert.equal(starts[4].cash,2900)
 assert.equal(start(111,-1).world.o,start(111,-1).world.o)
})
test('Una escena admite pausa, silencio y recuperación sin cobrar dos veces',()=>{
 for(const first of [0,1,2]){
   let s=start(34,1)
   assert.throws(()=>G.advance(s,0))
   L.act(s,first)
   s=P.decode(P.encode(s))
   assert.equal(L.pending(s).first,first)
   L.act(s,0)
   s=P.decode(P.encode(s))
   assert.equal(s.cash,[450,370,250][first])
   assert.throws(()=>L.act(s,1))
   L.finish(s)
   assert.throws(()=>L.finish(s))
   G.choose(s,1)
   assert.equal(s.beat,'reply')
   assert.equal(L.pending(s),null)
 }
})
test('La memoria cambia el reparto de escenas por semilla y por campañas anteriores',()=>{
 const a=run(44,0,3,0,1),b=run(44,0,3,0,1),ids=s=>s.world.log.map(x=>x.id)
 assert.deepEqual(ids(a),ids(b))
 assert.notDeepEqual(ids(a),ids(run(44,0,3,0,1,ids(a))))
 assert.notDeepEqual(ids(a),ids(run(45,0,3,0,1)))
 assert.equal(new Set(ids(a)).size,ids(a).length)
 assert.equal(a.world.drivers.length,24)
 assert(a.world.drivers.some(d=>d.retired))
 assert(a.world.drivers.some(d=>d.out))
 assert(a.history.every(r=>new Set(r.field).size===11))
 assert(a.world.events.every(x=>!x.echo||a.world.log.some(y=>y.n<x.n&&x.id===y.id)))
 assert.equal(Reel.biography(a).length,9)
})
test('El móvil guarda una llamada por ronda y las invitaciones caducan',()=>{
 let s=start(57)
 assert(!L.contact(s,'Papá'));act(s,0,0)
 assert(L.contact(s,'Papá'));assert(!L.contact(s,'Inés'))
 s=P.decode(P.encode(s))
 assert.equal(s.world.out.length,1)
 while(G.script.number(s)<3)G.advance(s,0)
 const w=s.world
 if(L.pending(s))act(s,1,0)
 assert(L.invitation(s,0));assert(!L.invitation(s,0))
 assert.equal(w.news.find(x=>x.invite).answer,0)
 assert.equal(P.decode(P.encode(s)).world.out[0].who,'Papá')
 G.advance(s,0);G.advance(s,0);G.advance(s,0)
 assert(!L.contact(s,'Papá'))
})
test('La migración conserva la parrilla y la carrera pendiente hasta el cambio de temporada',()=>{
 const s=G.create(10)
 while(s.phase!=='race')G.advance(s,0)
 s.live={choice:0,at:.35,selected:1,paused:true,real:false,speed:1}
 const race=G.segment(s,0),table=G.standings(s)
 L.init(s,0,[],true)
 const loaded=P.decode(P.encode(s))
 assert.deepEqual(G.standings(loaded),table)
 assert.deepEqual(G.segment(loaded,0),race)
 assert.equal(loaded.live.at,.35)
 assert(!L.pending(loaded))
})
test('Una copia con actores, parrilla o escenas inválidas se rechaza',()=>{
 for(const patch of [{grid:Array(11).fill(0)},{now:{n:1,id:500,echo:false}},{people:{}},{films:[88]},{traits:[1,2]}]){
   const s=start(1);Object.assign(s.world,patch)
   assert.throws(()=>P.decode(P.encode(s)))
 }
})
test('El catálogo incluye 100 situaciones, 100 retornos y más de 1.500 frases nuevas',()=>{
 assert.equal(Ch.deck.length,100)
 assert.equal(new Set(Ch.deck.map(c=>c.title)).size,100)
 assert.equal(Ch.deck.filter(c=>c.id>=85).length,15)
 const all=Ch.deck.flatMap(c=>[c.line,...c.answers,...c.echo,...c.branch]).concat(Ch.extras(24).map(x=>x[1]))
 assert(new Set(all).size>=1500)
 assert(all.every(x=>x&&!x.includes('undefined')&&!x.includes('@')))
 assert.equal(Reel.films.length,20)
})
test('Cobertura de situaciones, carreras y epílogos sin modificar el palmarés',()=>{
 const scenes=new Set(),ends=new Set(),films=new Set()
 for(let i=0;i<320;i++){
   const s=run(i,i%8,i%5,i%3,i%2)
   s.world.log.forEach(l=>scenes.add(l.id))
   s.world.films.forEach(k=>films.add(k))
   for(const e of G.endings(s)){
     if(ends.has(e.id))continue
     const copy=structuredClone(s)
     G.seal(copy,e.id)
     assert.equal(P.decode(P.encode(copy)).ending,e.id)
     assert.deepEqual(G.legacy(copy),G.legacy(s))
     ends.add(e.id)
   }
   if(scenes.size===100&&ends.size===20&&films.size===20)break
 }
 console.log('Cobertura',scenes.size,ends.size,films.size,'faltan',Ch.deck.filter(c=>!scenes.has(c.id)).map(c=>c.id),Ch.endings.filter(x=>!ends.has(x.id)).map(x=>x.id),Reel.films.map((_,i)=>i).filter(i=>!films.has(i)))
 assert.equal(scenes.size,100)
 assert.equal(ends.size,20)
 assert.equal(films.size,20)
})
