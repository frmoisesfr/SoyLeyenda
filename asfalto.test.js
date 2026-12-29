const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const G=require('./engine'),E=G.script.E,{A,C,H}=G
const {pilot,to,step}=require('./tools/auditar22.cjs')
const T=require('./timing'),J=require('./pistas'),P=require('./local'),Film=require('./cine22')
const Story=require('./tramas'),R=require('./replicas'),Cast=require('./voices'),D=require('./director')
const clone=s=>P.decode(P.encode(s))
const plain=s=>JSON.parse(JSON.stringify(s))
const range=n=>Array.from({length:n},(_,i)=>i)

test('Una 0.21 en pista conserva el tramo y cambia de reglas al empezar otra ronda',()=>{
 const s=pilot()
 delete s.road
 to(s,'race')
 const base=G.segment(s,1).entry
 assert(!base.v22)
 s.live={choice:1,at:1,speed:2,cam:2,left:88,selected:0,paused:true}
 A.init(s)
 const b=clone(s)
 assert.equal(A.active(b),false)
 assert.deepEqual(b.live,s.live)
 assert.deepEqual(G.segment(b,1).entry,base)
 to(b,'result');step(b);to(b,'race')
 assert(A.active(b));assert.equal(b.road.from,2)
 assert(G.segment(b,1).entry.v22)
 assert(!b.history[0].reels)
})

test('66 zonas con trazada, cuatro luces, acumulación de agua y secado por sector',()=>{
 const s=pilot(),names=new Set(),lights=new Set()
 let puddles=0
 for(const i of range(22)){
   assert.equal(new Set(range(3).map(k=>A.zone(i,k).kind)).size,3)
   for(const j of range(3)){
     const z=A.zone(i,j)
     names.add(z.name);assert.equal(z.id,3*i+j);assert(z.turn<=J.info(i).turns)
     const f={heat:25,f:1,wet:true,change:true}
     const rain=A.climate(s,i,j,24,f),dry=A.climate(s,i,69+j,24,f)
     assert(rain.rain&&rain.lane<rain.water)
     if(rain.puddle)puddles++
     assert(!dry.rain&&!dry.wet)
     lights.add(dry.light)
   }
 }
 assert.equal(names.size,66);assert.equal(lights.size,4)
 assert(puddles>0&&puddles<66)
})

test('El modo se guarda por piloto y no altera los instantes ya emitidos',()=>{
 for(const mode of [0,1,2]){
   const s=to(pilot(8,9,mode),'race')
   assert.equal(s.week.experience,mode)
   assert.equal(s.tour.rounds,9)
   s.live={choice:1,at:1,speed:2,cam:2,left:88,selected:0,paused:true}
   const r=G.segment(s,1).entry
   assert.equal(A.mode(s,4),false)
   assert(A.mode(s,(mode+1)%3))
   const b=clone(s)
   assert.equal(b.road.mode,(mode+1)%3);assert.equal(b.week.experience,mode)
   assert.deepEqual(plain(G.segment(b,1).entry),plain(r))
   step(b)
   if(b.phase==='chase')assert.equal(b.week.experience,(mode+1)%3)
 }
})

test('Cuatro tandas de tres vueltas, síntoma, elección y cierre irreversible del reglaje',()=>{
 const s=to(pilot(),'practice'),id=G.trackId(s)
 const original=s.energy
 assert(!A.stint(s,id,A.presets[2]))
 assert(A.stint(s,id,A.presets[0]))
 assert(!A.stint(s,id,A.presets[2],2))
 const before=s.setup
 assert(A.report(s,id,A.hint(s,id)));assert.equal(s.setup,before+1)
 assert(!A.report(s,id,0))
 for(const i of [1,2,3])assert(A.stint(s,id,A.presets[i]))
 assert(!A.stint(s,id,A.presets[4]))
 assert.equal(s.energy,original-6)
 for(const r of s.road.week.runs){
   assert.equal(r.laps.length,3)
   assert.equal(r.ms,Math.min(...r.laps))
   assert.deepEqual(r.laps,range(3).map(j=>r.data.reduce((v,col)=>v+col[j],0)))
 }
 assert(A.select(s,2));assert(A.ready(s,id))
 assert(!A.select(s,0));assert(!A.ready(s,id,true))
 const b=clone(s);step(b);assert.deepEqual(b.week.lab.conf,A.presets[2])
 assert(!A.stint(b,id,A.presets[1]))
})

test('La pieza cambia los parciales, el box escoge el mínimo y respeta las bajas',()=>{
 const s=to(pilot(),'practice'),id=G.trackId(s)
 s.level=3;s.road.week.shared=true
 const energy=s.energy
 assert(A.stint(s,id,A.presets[0]))
 assert(A.stint(s,id,A.presets[0],1))
 const [a,b]=s.road.week.runs
 assert.equal(s.energy,energy)
 assert.notDeepEqual(a.data,b.data)
 assert(A.ready(s,id,true));assert(s.road.week.delegated)
 assert.equal(s.road.week.runs[s.road.week.selected].ms,Math.min(a.ms,b.ms))
 const ill=to(pilot(),'practice')
 ill.health=64
 assert(!A.stint(ill,id,A.presets[0]))
 assert(!A.work(ill,id,1));assert(A.work(ill,id,2));assert(!A.work(ill,id,2))
})

test('Preparación física, sueño, miedo localizado y cinco estilos de pilotaje',()=>{
 const s=to(pilot(),'practice'),id=G.trackId(s),b=clone(s),c=clone(s)
 const load=s.road.body[0],before=A.fit(s)
 assert(A.work(s,id,0));assert(s.road.body[0]>load&&A.fit(s)>before)
 b.road.body=[20,46,87];assert(A.work(b,id,2));assert.equal(b.road.body[2],47)
 const z=A.zone(id,2).id
 c.road.fear[z]=71;c.road.fear[z+1]=60
 assert(A.work(c,id,4));assert.equal(c.road.fear[z],47);assert.equal(c.road.fear[z+1],60)
 assert.equal(A.style(s),-1)
 for(const k of range(5)){s.road.skill[k]=6+k;assert.equal(A.style(s),k)}
 for(const i of range(6)){
   assert(A.category(132,i)>A.category(125,i))
   assert(A.category(132,i)-A.category(125,i)<7)
 }
})

test('Gomas separadas, temperatura, flancos y vértice medido en el directo',()=>{
 const s=to(pilot(),'race'),entry=G.segment(s,1).entry,run=T.build(s,entry)
 const [front,rear,tf,tr,l,r]=entry.stock[0]
 assert.notEqual(front,rear);assert.notEqual(tf,tr);assert.notEqual(l,r)
 for(const [k,q] of entry.frames.entries()){
   const snap=run.sample(run.start+(k+.5)/3)
   assert.deepEqual(snap.order,q.apex.order)
   for(const id of snap.order)assert(Math.abs(q.apex.gaps[id]-snap.gaps[id])<.001)
   assert.deepEqual(snap.metric,entry.trace[k])
 }
 assert.equal(run.sample(run.end).pos,entry.pos)
 assert.equal(run.sample(run.end).grip,entry.grip)
})

test('Las decisiones usan el hueco, la defensa y el desgaste. No reescriben el pasado',()=>{
 let count=0
 for(let seed=1;seed<30;seed++){
   const s=to(pilot(seed,22,2),'race'),entry=G.segment(s,1).entry,e=entry.signal
   if(!e||e.id!==0)continue
   const frame=T.build(s,entry).sample(e.at)
   assert(frame.pos>1);assert.equal(e.target,frame.order[frame.pos-2])
   assert(e.gap<=A.zone(G.trackId(s),e.index).room+1)
   const cover=C.effect(s,{...e,covers:true},0),free=C.effect(s,{...e,covers:false},0)
   assert(cover.ms>free.ms&&cover.risk>free.risk)
   for(const i of range(4)){
     const b=clone(s)
     assert(C.resolve(b,e,i));assert(!C.resolve(b,e,i))
     const changed=G.segment(clone(b),1).entry
     assert.deepEqual(changed.frames.slice(0,e.index),entry.frames.slice(0,e.index))
     assert.equal(changed.flash.pick,i)
     assert(!J.flash(b,T.build(b,changed),E))
   }
   count++
 }
 assert(count>1)
})

test('Un rival recuerda una maniobra solo en esa curva y durante tres temporadas',()=>{
 const s=to(pilot(),'race')
 const driver=A.driver(s,1),z=A.zone(0,0)
 s.road.scouts[driver.key]={[z.id]:[2,1,E.now(s)]}
 assert.deepEqual(A.reading(s,driver.key,z),[2,1,1])
 assert.deepEqual(A.reading(s,driver.key,A.zone(0,1)),[0,0,0])
 assert.deepEqual(A.reading(s,A.driver(s,2).key,z),[0,0,0])
 s.season=5;assert.deepEqual(A.reading(s,driver.key,z),[0,0,0])
})

test('Se rechazan copias con memoria, tandas, cauchos o sucesos incoherentes',()=>{
 const s=to(pilot(),'race')
 for(const damage of [
   p=>p.road.body[1]=-1,p=>p.road.week.runs[0].ms++,p=>p.road.week.selected=8,
   p=>p.road.fear[66]=10,p=>p.road.scouts.bad={},p=>p.week.lab.conf[0]=6,p=>p.week.tyre=7,
   p=>p.road.week.follow={id:9,k:0,phase:'practice',info:''}
 ]){
   const b=clone(s);damage(b);assert.throws(()=>P.decode(P.encode(b)))
 }
 step(s)
 if(s.phase==='chase'){
    const bad=clone(s)
    bad.week.log[0].stock[0][0]=-3
    assert.throws(()=>clone(bad))
 }
 to(s,'result')
 const b=clone(s);b.history.at(-1).reels[0].m[2]+=3
 assert.throws(()=>clone(b))
})

test('Las 1.200 respuestas son propias y tienen voz para cada edad jugable. El silencio no se dobla',()=>{
 const lines=new Set()
 for(const id of range(60))for(const j of range(5)){
   assert.equal(R.answer(id,j,4),'Permanecer en silencio')
   for(const i of range(4)){
     const line=R.answer(id,j,i)
     assert(line);lines.add(line)
     const group=Math.floor(id/6),adult=[4,6,8].includes(group)||id>=56
     for(const age of adult?[26]:[12,26])assert(fs.existsSync(path.join(__dirname,Cast.key('Yo',line,age).file)),line)
   }
 }
 assert.equal(lines.size,1200)
 assert.equal(R.answer(0,2,1,false),require('./libreto').replies[2][1])
 const list=require('./tools/voice-lines.cjs')()
 const recorded=fs.readdirSync(path.join(__dirname,'assets/voces')).filter(x=>x.endsWith('.mp3')).sort()
 assert.deepEqual(recorded,list.map(t=>path.basename(t.file)).sort())
})

function play(seed,rounds,route,meet=false){
 const s=pilot(seed,rounds)
 let guard=E.total(s)*30
 while(s.phase!=='end'&&guard-->0){
   if(!s.beat&&!s.world.now&&!G.bonds.pending(s)&&s.phase==='practice'){
     E.buy(s,7)
     if(!s.road.apology)H.apologize(s)
     else if(meet)H.meet(s)
   }
   const id=G.trackId(s),p=H.next(s,id)
   if(p){
     if(p.id===11&&p.k===2){assert.equal(s.phase,'result');assert.equal(E.now(s),E.total(s))}
     H.act(s,id,p.id,p.k,p.k<=1?(route>>(1-p.k))&1:0)
   }
   if(rounds===22&&G.segments.includes(s.phase)){
     const event=G.segment(s,1).entry.signal
     if(event)C.resolve(s,event,1)
   }
   step(s)
 }
 return s
}

test('Los doce arcos permiten los 48 cierres y conservan la memoria de cada decisión',()=>{
 const endings=new Set()
 for(const route of range(4)){
   const s=clone(play(8,9,route,true)),x=s.road
   assert.equal(x.chapters.length,12)
   for(const c of x.chapters){
     assert(c.closed);assert.equal(H.route(c),route)
     assert.equal(c.dates.length,3);assert(c.dates[1]<c.dates[2])
     const p=H.scene(s,c.id,2)
     assert.equal(p.previous,H.historyLine(c,1))
     assert.equal(p.line,Story.book[c.id].ends[route])
     endings.add(p.line)
     assert(fs.existsSync(path.join(__dirname,Cast.key(p.who,p.line,E.age(s,c.dates[2]),p.alt).file)))
   }
   assert.equal(x.farewell,route)
   assert(x.mentor&&x.audit)
   assert.equal(x.quiet.length,12)
   assert.equal(new Set(x.quiet.map(a=>a[1])).size,12)
   const nico=H.at(s,2)
   assert.equal(H.knows(nico,'Alma'),!!(route%2))
   assert.equal(H.knows(nico,'Público'),!!(route%2))
   assert.equal(H.knows(H.at(s,0),'Mamá'),route>=2)
 }
 assert.equal(endings.size,48)
 assert.equal(new Set(H.impact.flat()).size,48)
})

test('Pedir disculpas a Nico y faltar a la cita no recupera su confianza',()=>{
 const missed=play(8,9,1),met=play(8,9,1,true)
 assert(missed.road.apology.resolved&&!missed.road.apology.met)
 assert(met.road.apology.met&&met.road.apology.resolved)
 assert(!missed.road.duo&&met.road.duo)
 assert.equal(met.road.trust,missed.road.trust+16)
 const prev=met.road.trust
 assert(!H.meet(met));H.calendar(met);assert.equal(met.road.trust,prev)
})

test('Una escena personal no interrumpe el prólogo ni puede contestarse dos veces',()=>{
 const s=to(pilot(),'practice')
 assert(!H.next(s,G.trackId(s)))
 step(s);to(s,'result');step(s);to(s,'practice')
 const id=G.trackId(s),p=H.next(s,id)
 assert.equal(p.id,0);assert.equal(p.who,'Papá')
 assert(!H.act(s,id,2,0,1))
 assert(H.act(s,id,0,0,0));assert(!H.act(s,id,0,0,1))
 assert(!H.next(s,id))
 const b=clone(s)
 assert.deepEqual(H.at(b,0).known,['Yo','Papá'])
 step(b);to(b,'result');step(b);to(b,'practice')
 assert(b.road.letters.some(a=>a.topic===0&&!a.open&&a.who==='Papá'))
})

test('La modalidad suave no activa el recuerdo de una caída ni los conflictos intensos',()=>{
 const s=pilot(5,9)
 let n=0
 while(s.phase!=='end'){
   const t=G.trackId(s),p=H.next(s,t,true)
   if(p){
     if(p.k<3)assert(![2,3,5].includes(p.id))
     assert(H.act(s,t,p.id,p.k,0,true));n++
   }
   step(s)
 }
 assert(n>10);assert(!H.at(s,3))
})

test('Una temporada y la película de toda la carrera se reconstruyen sin lanzar otra tirada',()=>{
 const s=play(8,22,0),raw=P.encode(s),b=P.decode(P.pack(raw))
 assert.equal(s.history.length,550)
 assert.equal(b.history.filter(r=>r.week?.log[0]?.trace).length,1)
 for(const season of [0,1,6,25]){
   const film=Film.sequence(b,season)
   assert.deepEqual(plain(film),plain(Film.sequence(s,season)))
   assert(film.length>=3)
   assert(film.every((p,i)=>!i||film[i-1].n<=p.n))
   assert(film.every(p=>!season||Math.ceil(p.n/22)===season))
   for(const p of film.filter(p=>p.audio))
     assert(fs.existsSync(path.join(__dirname,Cast.key(...p.audio,E.age(b,p.n)).file)),p.title)
 }
 const moments=new Set()
 for(const r of b.history){
   if(r.skip){assert(!r.reels);continue}
   assert(r.reels.length>=1&&r.reels.length<=4)
   for(const [i,v] of r.reels.entries()){
     const m=v.m,clip=Film.clip(r,i)
     assert.equal(C.distance(m,0),m[6]);assert.equal(C.distance(m,.5),m[10]);assert.equal(C.distance(m,1),m[7])
     assert.equal(clip.title,A.zone(r.circuit,m[1]).name)
     assert(Number.isInteger(clip.art))
     assert(!('reel' in clip || 'r' in clip))
     if(m[0]===2){assert.equal(r.fall.zone,m[2]);assert.equal(r.fall.lap,1+Math.floor(m[1]/3))}
     assert(!/NaN|undefined/.test(clip.text));moments.add(m[0])
   }
 }
 assert.equal(moments.size,5)
 assert.equal(P.encode(s),raw)
})
