const test=require('node:test')
const assert=require('node:assert/strict')
const G=require('./engine.js')
const makeServer=require('./server.js')

function runRound(s,choice=0){
  for(let n=0;n<7&&s.phase!=='result';n++)G.advance(s,G.segments.includes(s.phase)?choice:0)
  assert.equal(s.phase,'result')
}

function afterDebut(s,reply=0){
  assert.equal(s.phase,'result')
  G.advance(s,0)
  assert.equal(s.phase,'talk')
  G.advance(s,reply)
  assert.equal(s.phase,'event')
}

function finish(s,plan){
  while(s.phase!=='end'){
    const a=plan(s)
    G.advance(s,a)
    assert.ok(s.actions.length<=392)
    for(const k of ['energy','mood','family','health','rapport',...G.stats]){
      assert.ok(s[k]>=0&&s[k]<=100)
    }
  }
  return s
}
const {plan}=require('./balance.js')
const standard=s=>plan(s,4)

test('Las 52 rondas ofrecen historias distintas y tres decisiones',()=>{
  const names=new Set()
  for(let season=1;season<=13;season++)for(let round=0;round<4;round++){
    const story=G.story({...G.create(),season,round})
    assert.equal(story.length,5)
    names.add(story[0])
  }
  assert.equal(names.size,52)
})
test('Efectos persistentes, ritmo temporal y continuación tras recargar',()=>{
  const s=G.create(13)
  G.advance(s,0)
  assert.equal(s.family,100)
  assert.equal(s.setup,2)
  const copy=JSON.parse(JSON.stringify(s))
  for(const game of [s,copy]){runRound(game);afterDebut(game)}
  assert.equal(s.setup,0)
  assert.deepEqual(s,copy)
  assert.match(G.story({...s,health:100,season:13,round:1})[1],/Valencia/)
})
test('Una caída puede impedir la salida. El reposo permite volver',()=>{
  let s
  for(let i=1;i<200;i++){
    s=G.create(i)
    runRound(s,2)
    if(s.history[0].crash)break
  }
  assert.equal(s.health,38)
  afterDebut(s);G.advance(s,1)
  assert.equal(s.health,62)
  assert.throws(()=>G.advance(s,2))
  G.advance(s,0)
  assert.equal(s.history[1].points,0)
  assert.ok(s.history[1].skip&&s.health>=65)
})
test('Avanzar exige el puesto y los contratos respetan el acceso',()=>{
  const s=G.create()
  s.phase='contract'
  s.history=[{season:1,order:[1,2,3,4,5,6,0]}]
  assert.equal(G.qualifies(s),false)
  assert.throws(()=>G.advance(s,1))
  s.rapport=85
  G.advance(s,1)
  assert.equal(s.level,0)
  assert.equal(s.team,1)
})
test('Cien carreras completas respetan edades, categorías, clasificación y retirada',()=>{
  let legends=0
  for(let seed=1;seed<=100;seed++){
    const s=finish(G.create(seed),standard)
    assert.equal(G.age(s),36)
    assert.equal(s.history.length,52)
    for(const r of s.history){
      assert.ok(r.level<r.season)
      assert.equal(r.pos,r.order.indexOf(0)+1)
      assert.equal(new Set(r.order).size,r.order.length)
    }
    const p=G.standings(s).find(p=>p.id===0)
    assert.equal(p.points,G.seasonRaces(s).reduce((a,r)=>a+r.points,0))
    if(G.legacy(s).verdict==='Leyenda')legends++
    assert.throws(()=>G.advance(s,0))
  }
  assert.ok(legends>0&&legends<100)
})
test('El reto es reproducible y rechaza secuencias no válidas',()=>{
  const day='2026-12-17'
  const s=finish(G.challenge(day),s=>plan(s,1))
  assert.equal(s.history.length,4)
  assert.equal(G.replay(day,s.actions.join('')).points,s.history.reduce((a,r)=>a+r.points,0))
  assert.throws(()=>G.replay(day,'000'))
  assert.throws(()=>G.replay(day,'222222222222'))
})
test('Servidor local, validación, datos privados y duplicados',async t=>{
  const server=makeServer()
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  t.after(()=>server.close())
  const base='http://127.0.0.1:'+server.address().port
  const post=payload=>fetch(base+'/api/reto',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
  assert.equal((await fetch(base+'/server.js')).status,404)
  assert.equal((await fetch(base+'/')).status,200)
  const day=new Date().toISOString().slice(0,10)
  const body={day,actions:'000000000000',points:9999}
  assert.equal((await post({...body,day:'2001-01-01'})).status,400)
  assert.equal((await post({...body,actions:'000'})).status,400)
  for(let i=0;i<2;i++){
    const reply=await (await post(body)).json()
    assert.equal(reply.rows.length,1)
    assert.equal(reply.rows[0].points,G.replay(day,body.actions).points)
    assert.ok(!('actions' in reply.rows[0]))
  }
})

test('Una partida de la versión 0.1 conserva su piloto y el punto de reanudación',()=>{
  const state=G.create(14)
  G.advance(state,1)
  for(const key of ['upgrade','duels','cash','lifeLog','deals','sponsor','offers','deal','stance','payments'])delete state[key]
  state.phase='race'
  delete state.week
  const s=G.restore(state)
  assert.equal(s.phase,'practice')
  assert.equal(s.cash,1200)
  assert.equal(s.message,state.message)
  runRound(s)
  assert.ok(Number.isInteger(s.cash))
  assert.equal(s.history[0].duel.name,'Nico Weber')
})
test('El reto no permite gestionar ni altera los resultados de 0.1',()=>{
  const s=G.challenge('2026-12-17')
  assert.throws(()=>G.manage(s,'upgrade',1))
  assert.throws(()=>G.manage(s,'sponsor',1))
  assert.equal(G.relationship(s),null)
  assert.deepEqual(G.replay(s.daily,'010010010010'),{points:81,wins:1,balance:300})
})
test('Presupuesto, inversión limitada y patrocinio exclusivo con objetivo',()=>{
  const s=G.create(1)
  G.advance(s,0)
  assert.throws(()=>G.manage(s,'sponsor',2))
  G.manage(s,'sponsor',0)
  assert.throws(()=>G.manage(s,'sponsor',1))
  const pace=G.performance(s).total
  G.manage(s,'upgrade',0)
  assert.equal(s.cash,300)
  assert.ok(G.performance(s).total>pace+2)
  assert.throws(()=>G.manage(s,'upgrade',1))
  while(s.phase!=='contract')G.advance(s,0)
  assert.equal(s.cash,s.payments.reduce((v,p)=>v+p.amount,1200))
  assert.equal(s.cash,s.history.reduce((v,r)=>v+r.net,1200))
  assert.ok(s.history.at(-1).sponsorMet)
  assert.ok(s.payments.some(p=>p.amount===520))
  assert.throws(()=>G.manage(s,'stance',0))
  G.advance(s,0)
  assert.equal(s.sponsor,null)
  s.cash=0
  assert.throws(()=>G.manage(s,'upgrade',0))
  assert.equal(s.cash,0)
})
test('Una temporada sin podios no paga el objetivo de Voltia',()=>{
  const s=G.create(25)
  s.fans=800
  s.speed=s.control=s.corner=1
  G.advance(s,0)
  G.manage(s,'sponsor',2)
  while(s.phase!=='contract')G.advance(s,0)
  assert.equal(s.history.at(-1).sponsorMet,false)
  assert.equal(s.payments.filter(p=>p.label.includes('Objetivo')).length,0)
})
test('La rivalidad conserva el marcador, influye en el ritmo y conlleva riesgo',()=>{
  const s=G.create()
  const base=G.risk(s,1)
  G.manage(s,'stance',2)
  assert.equal(G.risk(s,1),base+4)
  runRound(s)
  assert.equal(s.tension,40)
  const {wins,losses}=G.duelRecord(s)
  assert.equal(wins+losses,1)
  afterDebut(s)
  assert.equal(s.stance,0)
  G.manage(s,'stance',1)
  runRound(s)
  assert.equal(s.tension,25)
  assert.equal(G.duelRecord(s).wins+G.duelRecord(s).losses,2)
})
test('La vida sentimental es opcional, solo en etapa adulta y permite convivencia y ruptura',()=>{
  const s=G.create()
  assert.equal(G.relationship(s),null)
  while(s.phase!=='life')G.advance(s,0)
  assert.equal(G.age(s),18)
  const single=structuredClone(s)
  G.advance(single,2)
  assert.equal(single.partner,null)
  G.advance(s,0)
  assert.ok(s.partner)
  assert.equal(s.love,55)
  s.love=95
  while(s.phase!=='life')G.advance(s,0)
  G.advance(s,0)
  assert.ok(s.cohabit)
  while(s.phase!=='life')G.advance(s,0)
  G.advance(s,3)
  assert.equal(s.cohabit,false)
  assert.equal(s.partner,null)
  assert.equal(s.breakups,1)
})
test('Las fábricas exigen credenciales y solo responden una vez por temporada',()=>{
  let accepted=false,rejected=false
  for(let seed=1;seed<40;seed++){
    const s=G.create(seed)
    s.phase='contract'
    assert.throws(()=>G.bargain(s,3,1))
    s.level=3;s.season=6;s.prestige=75;s.rapport=85
    G.bargain(s,4,2)
    const copy=G.restore(JSON.parse(JSON.stringify(s)))
    assert.throws(()=>G.bargain(copy,4,1))
    if(copy.offers[4].accepted)accepted=true
    else rejected=true
    const expected=copy.offers[4].accepted?2:0
    G.advance(copy,4)
    assert.equal(copy.deal,expected)
    assert.equal(copy.team,4)
    assert.equal(G.terms(4,copy.deal,3).pace,expected?3.5:2)
  }
  assert.ok(accepted&&rejected)
})
test('Ser campeón de Moto2 no garantiza una plaza de MotoGP',()=>{
  const s=G.create()
  s.level=4;s.season=5
  const race=(pos,won)=>({season:5,order:pos===1?[0,1,2]:[2,0,1],pos,points:pos===1?25:20,duel:{won}})
  s.history=[race(1,true),race(1,true),race(2,false),race(2,false)]
  assert.equal(G.rank(s),1)
  assert.equal(G.qualifies(s),false)
  s.history[2].duel.won=true
  assert.ok(G.qualifies(s))
  s.history[3].points=14
  assert.equal(G.qualifies(s),false)
})
test('La progresión se puede recuperar y los planes de carrera no garantizan la élite',()=>{
  let reached=0,comebacks=0
  for(let seed=1;seed<=100;seed++){
    const s=finish(G.create(seed),standard)
    if(s.level===5){
      reached++
      if(s.history.filter(r=>r.level===4).length>4)comebacks++
    }
    assert.equal(s.lifeLog.length,10)
    assert.ok(s.cash>=0)
  }
  assert.ok(reached>10&&reached<90)
  assert.ok(comebacks>0)
})

test('Los libres afectan al crono, la parrilla y la conservación del neumático',()=>{
  const prep=[0,1,2].map(n=>{
    const s=G.create(35)
    G.advance(s,0)
    G.advance(s,n)
    assert.equal(s.phase,'qualifying')
    G.advance(s,0)
    assert.equal(s.phase,'race')
    const {grid,start}=s.week
    assert.equal(grid.length,12)
    assert.equal(new Set(grid.map(o=>o.id)).size,12)
    assert.ok(grid.every((o,i)=>!i||grid[i-1].ms<=o.ms))
    assert.equal(grid[start-1].id,0)
    return s
  })
  const myLap=s=>s.week.grid[s.week.start-1].ms
  assert.ok(myLap(prep[0])<myLap(prep[1]))
  assert.ok(G.moves(prep[1])[1].wear<G.moves(prep[0])[1].wear)
  assert.throws(()=>G.manage(prep[2],'upgrade',0))
})
test('Las decisiones cambian la parrilla y el resultado sin cambiar de semilla',()=>{
  let different=0,gridDiff=0
  for(let seed=1;seed<=100;seed++){
    const s=G.create(seed)
    G.advance(s,0);G.advance(s,1)
    const attack=structuredClone(s)
    G.advance(s,0);G.advance(attack,2)
    if(s.week.start!==attack.week.start)gridDiff++
    G.advance(s,1)
    if(s.phase==='result')continue
    G.advance(s,1)
    if(s.phase==='result')continue
    assert.equal(s.phase,'finale')
    const last=G.restore(JSON.parse(JSON.stringify(s)))
    G.advance(last,2);G.advance(s,0)
    if(last.history[0].pos!==s.history[0].pos)different++
    assert.equal(s.history[0].week.log.length,3)
    assert.equal(s.history[0].week.pos,s.history[0].pos)
  }
  assert.ok(gridDiff>30&&different>10)
})
test('Las tres decisiones sobreviven a la recarga y solo se cobra una vez',()=>{
  const s=G.create(7)
  const before=s.cash
  G.advance(s,0)
  G.manage(s,'sponsor',1)
  for(const n of [1,1,1,1,1]){
    if(s.phase==='result')break
    assert.equal(s.cash,before)
    const copy=G.restore(JSON.parse(JSON.stringify(s)))
    G.advance(s,n);G.advance(copy,n)
    assert.deepEqual(s,copy)
  }
  assert.equal(s.phase,'result')
  assert.equal(s.history.length,1)
  assert.equal(s.payments.filter(p=>p.label==='Sueldo').length,1)
  assert.equal(s.history[0].week.log.length,3)
  afterDebut(s)
  assert.equal(s.week,null)
})
test('Una caída cierra el domingo sin vueltas extra y sin puntos',()=>{
  for(let seed=1;seed<200;seed++){
    const s=G.create(seed)
    runRound(s,2)
    const r=s.history[0]
    if(r.week.log.length===3)continue
    assert.ok(r.crash)
    assert.equal(r.points,0)
    assert.equal(r.week.log.at(-1).pos,0)
    assert.equal(r.order.includes(0),false)
    assert.equal(s.health,38)
    return
  }
  assert.fail('Ninguna caída en las dos primeras fases')
})
test('Quedarse sin goma cambia el riesgo y el ritmo de la última vuelta',()=>{
  const s=G.create(7)
  for(const n of [0,0,0,1,1])G.advance(s,n)
  assert.equal(s.phase,'finale')
  s.week.grip=90
  const fresh=G.moves(s)[2]
  s.week.grip=5
  const worn=G.moves(s)[2]
  assert.ok(worn.pace<fresh.pace&&worn.danger>fresh.danger)
})

const Timing=require('./timing.js')
function gridState(seed=7,level=0,round=0){
  const s=G.create(seed)
  Object.assign(s,{level,round,season:level+1})
  for(const key of G.stats)s[key]+=level*12
  for(const choice of [0,1,1])G.advance(s,choice)
  return s
}
test('El directo enlaza sectores y decisiones hasta la bandera de las seis categorías',()=>{
  const tracks=new Set()
  let complete=0
  for(let level=0;level<6;level++)for(let round=0;round<4;round++){
    const s=gridState(7,level,round)
    tracks.add(Timing.paths[G.trackId(s)])
    let prev=null
    const laps=[]
    while(s.phase!=='result'){
      const initial=structuredClone(s)
      const {entry}=G.segment(s,1)
      const run=Timing.build(s,entry)
      assert.deepEqual(initial,s)
      const first=run.sample(run.start)
      if(!prev)assert.deepEqual(first.order,s.week.grid.map(r=>r.id))
      else{
        assert.deepEqual(first.order,prev.order)
        assert.deepEqual(first.gaps,prev.gaps)
        assert.equal(first.grip,prev.grip)
        assert.equal(first.at,prev.at)
      }
      const names=G.standings(s).sort((a,b)=>a.id-b.id).map(r=>r.name)
      const feed=Timing.commentary(s,run,names)
      assert(!feed.some(e=>/NaN|undefined/.test(e.text)))
      assert(feed.every((e,i)=>!i||feed[i-1].at<=e.at))
      laps.push(...feed.filter(e=>e.kind==='Vuelta').map(e=>e.lap))
      for(let at=run.start;at<run.end;at+=.07){
        const {order,gaps}=run.sample(at)
        assert.equal(new Set(order).size,12)
        assert.equal(gaps[order[0]],0)
        assert(order.every((id,i)=>!i||gaps[id]>=gaps[order[i-1]]))
      }
      prev=run.sample(run.end)
      G.advance(s,1)
      assert.deepEqual(prev.order,s.week.log.at(-1).order)
      assert.equal(prev.pos,s.week.pos)
      if(!entry.crash)assert.equal(prev.gaps[0],entry.gap)
    }
    const result=s.history[0]
    assert.deepEqual(result.order,prev.order)
    assert.deepEqual(laps,Array.from({length:result.crash?prev.lap:G.laps(s)},(_,i)=>i+1))
    if(!result.crash)complete++
  }
  assert.equal(tracks.size,8)
  assert(complete>12)
})
test('Los adelantamientos narrados corresponden a cambios de orden en la pista',()=>{
  const s=gridState()
  const run=Timing.build(s,G.segment(s,1).entry)
  assert(run.events.length>0)
  for(const e of run.events){
    const before=run.sample(e.at-.000001).order
    const after=run.sample(e.at+.000001).order
    assert(before.indexOf(e.winner)>before.indexOf(e.loser))
    assert(after.indexOf(e.winner)<after.indexOf(e.loser))
    assert.equal(after.indexOf(e.winner)+1,e.pos)
  }
})
test('La recarga conserva la decisión en curso, las diferencias y la crónica',()=>{
  const s=gridState()
  G.advance(s,1)
  s.live={choice:2,at:4.19,speed:2,paused:true,selected:1,real:false}
  function replay(state){
    const run=Timing.build(state,G.segment(state,state.live.choice).entry)
    return [run.sample(state.live.at),run.events]
  }
  const restored=G.restore(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(replay(s),replay(restored))
  G.advance(restored,restored.live.choice)
  assert.equal(restored.live,null)
  assert.equal(restored.week.log.length,2)
  delete s.week.log[0].gaps
  const [legacy]=replay(s)
  assert(legacy.gaps.every(Number.isFinite))
})
test('La caída interrumpe el mapa en la vuelta indicada sin adelantar a un piloto retirado',()=>{
  for(let seed=1;seed<500;seed++){
    const s=gridState(seed)
    const {entry}=G.segment(s,2)
    if(!entry.crash)continue
    const run=Timing.build(s,entry)
    assert.equal(run.sample(run.end-.01).order.length,12)
    assert.equal(run.sample(run.end).order.length,11)
    assert.equal(run.sample(run.end).pos,0)
    assert.equal(run.sample(run.end).lap,entry.lap)
    assert.equal(Timing.commentary(s,run,G.standings(s).map(o=>o.name)).at(-1).kind,'Caída')
    return
  }
  assert.fail('Sin caída')
})

test('El prólogo identifica fichas nuevas y conserva carreras, personalizaciones e inversiones',()=>{
  const base=G.create(2026)
  assert(G.needsProfile(base))
  assert(G.needsProfile(G.restore(JSON.parse(JSON.stringify(base)))))
  for(const change of [{name:'Eva'},{number:9},{country:'Japón'},{style:2},{introduced:true}]){
    assert(!G.needsProfile(G.restore({...base,...change})))
  }
  for(const [op,id] of [['sponsor',0],['upgrade',0],['stance',1]]){
    const s=G.create()
    if(op==='sponsor')G.advance(s,0)
    G.manage(s,op,id)
    assert(!G.needsProfile(s))
  }
  G.advance(base,1)
  assert(!G.needsProfile(base))
  assert(!G.needsProfile(G.challenge('2026-12-17')))
})
for(const name of ['intro','amanecer','parrilla','llave','podio','podio1','podio2','podio3','dieciseis','veintidos','treinta','despedida'])for(const file of [name+'.mp4',name+'-vertical.mp4']){
  test('El reproductor puede solicitar '+file+' completo o por intervalos',async t=>{
    const server=makeServer()
    await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
    t.after(()=>server.close())
    const url='http://127.0.0.1:'+server.address().port+'/assets/'+file
    const head=await fetch(url,{method:'HEAD'})
    assert.equal(head.headers.get('content-type'),'video/mp4')
    const size=+head.headers.get('content-length')
    assert(size>0)
    const read=range=>fetch(url,{headers:{range}})
    const clip=await read('bytes=4-7')
    assert.equal(clip.status,206)
    assert.equal(clip.headers.get('content-range'),'bytes 4-7/'+size)
    assert.equal(await clip.text(),'ftyp')
    assert.equal((await (await read('bytes=-10')).arrayBuffer()).byteLength,10)
    assert.equal((await read('bytes='+size+'-')).status,416)
  })
}

test('Cada capítulo ofrece diálogo, réplica y tres reacciones, también en recuperación',()=>{
  const dialogue=require('./dialogues.js')
  const s=G.create()
  for(let i=0;i<52;i++){
    s.season=1+Math.floor(i/4)
    s.round=i%4
    for(const health of [100,42]){
      s.health=health
      const lines=dialogue.scene(s)
      assert.equal(lines.length,7)
      assert(lines.every(line=>typeof line==='string'&&line.trim()))
      assert.equal(new Set(lines.slice(4)).size,3)
    }
  }
})
test('Las seis conversaciones se guardan y las doce cartas cambian las opciones una sola vez',()=>{
  const reached=new Set()
  for(const reply of [0,1]){
    let s=G.create(27)
    while(s.phase!=='end'){
      const n=G.script.number(s)
      if(s.phase==='talk'){
        const t=G.script.fork(s)
        assert.equal(n,t.from)
        const old=structuredClone(s)
        assert.throws(()=>G.advance(s,2))
        assert.deepEqual(s,old)
        const copy=G.restore(JSON.parse(JSON.stringify(s)))
        G.advance(s,reply)
        G.advance(copy,reply)
        assert.deepEqual(copy,s)
        assert.equal(s.history[n-1].reply,reply)
        assert.equal(G.script.journal(s).at(-1).receipt,undefined)
        continue
      }
      const echo=G.script.echo(s)
      if(s.phase==='event'&&echo){
        const {thread,route}=echo
        const r=s.history[thread.from-1]
        assert.ok(r.receipt)
        assert.equal(thread.to,n)
        const snapshot=JSON.stringify(s)
        G.story(s);G.script.journal(s);G.story(s)
        assert.deepEqual(s,JSON.parse(snapshot))
        s=G.restore(JSON.parse(snapshot))
        assert.deepEqual(s,JSON.parse(snapshot))
        assert.deepEqual(G.story({...s,health:25}).slice(2).map(o=>o[1].health),[38,24,28])
        const healthy={...s,health:100}
        const [title,,first]=G.story(healthy)
        assert.equal(title,route.later)
        assert.equal(first[0],route.offer[0])
        G.advance(healthy,0)
        assert.equal(healthy.scene.offer,true)
        assert.equal(G.script.journal(healthy).find(x=>x.thread.from===thread.from).fulfilled,true)
        reached.add(title)
      }
      G.advance(s,0)
    }
    assert.equal(G.script.journal(s).length,6)
  }
  assert.equal(reached.size,12)
})
test('Una carrera de 0.7 no recibe respuestas inventadas y permite seguir desde el siguiente encuentro',()=>{
  const s=G.create(17)
  while(G.script.number(s)!==9)G.advance(s,0)
  for(const r of s.history){
    for(const key of ['reply','replyEffect','scene','receipt'])delete r[key]
  }
  const old=G.restore(s)
  assert.deepEqual(G.script.journal(old),[])
  assert.equal(G.script.echo(old),undefined)
  assert.equal(G.story({...old,health:100})[0],'El patrocinador local')
  while(old.phase!=='talk')G.advance(old,0)
  assert.equal(G.script.number(old),18)
  G.advance(old,1)
  assert.equal(G.script.journal(old).length,1)
})
test('Nueve finales alcanzables jugando, sin reescribir el palmarés ni cambiar un epílogo confirmado',()=>{
  const found=new Set()
  const a=G.create()
  assert.throws(()=>G.seal(a,'road'))
  assert.throws(()=>G.seal(finish(G.challenge('2026-12-17'),()=>0),'road'))
  for(let seed=1;seed<=100&&found.size<9;seed++){
    for(const decide of [standard,()=>0,s=>s.phase==='talk'?1:s.phase==='event'?0:standard(s)]){
      const s=finish(G.create(seed),decide)
      const l=G.legacy(s)
      const options=G.endings(s)
      assert(options.length>=2)
      assert.throws(()=>G.seal(s,'missing'))
      assert.equal(options.some(e=>e.id==='champion'),l.gp>0)
      for(const e of options){
        if(found.has(e.id))continue
        found.add(e.id)
        const copy=structuredClone(s)
        G.seal(copy,e.id)
        const restored=G.restore(JSON.parse(JSON.stringify(copy)))
        assert.equal(restored.ending,e.id)
        assert.deepEqual(G.legacy(restored),l)
        assert.throws(()=>G.seal(restored,e.id==='road'?'club':'road'))
      }
    }
  }
  assert.deepEqual([...found].sort(),['broadcast','champion','club','factory','home','rebuild','road','school','team'])
})

test('Una promesa rota cierra el regreso al taller hasta reconciliarse. La baja médica no penaliza el vínculo',()=>{
  const base=G.create(10)
  while(G.script.number(base)<47)G.advance(base,0)
  base.family=100
  base.health=100
  const injury=structuredClone(base)
  injury.health=30
  const finishUntil=(s,n)=>{while(G.script.number(s)<n)G.advance(s,0)}
  G.advance(base,2)
  assert.equal(base.family,86)
  finishUntil(base,49)
  assert(G.script.missedShow(base))
  assert(!G.endings(base).some(e=>e.id==='home'))
  assert.match(require('./dialogues.js').scene(base)[1],/tele/)
  G.advance(base,0)
  finishUntil(base,50)
  assert(G.endings(base).some(e=>e.id==='home'))
  G.advance(injury,0)
  finishUntil(injury,49)
  assert(!G.script.missedShow(injury))
  assert(G.endings(injury).some(e=>e.id==='home'))
})

const Mobile=require('./mobile.js')
test('Móvil de una partida anterior, sin efectos al abrir, lectura por contacto y sin duplicados',()=>{
  const s=G.restore(G.create(12))
  s.name='Rosa Pérez'
  const original=structuredClone(s)
  const first=Mobile.timeline(s)
  assert.deepEqual(s,original)
  assert.deepEqual(new Set(first.messages.map(x=>x.contact)),new Set(['dad','mates','team0']))
  assert(first.messages.some(x=>x.text.includes('Rosa')))
  assert.equal(Mobile.unread(s).messages,3)
  assert(Mobile.mark(s,'dad'))
  assert(!Mobile.mark(s,'dad'))
  assert.equal(Mobile.unread(s).messages,2)
  G.advance(s,0)
  assert.equal(Mobile.unread(s).count.dad,1)
  assert(Mobile.timeline(s).messages.some(x=>x.text.includes('reglajes')))
  const restored=G.restore(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(Mobile.timeline(restored),Mobile.timeline(s))
  assert.deepEqual(Mobile.unread(restored),Mobile.unread(s))
})
test('Una respuesta y una publicación por ronda, sin modificar tiempos ni obtener recompensas con los me gusta',()=>{
  const s=G.create(3)
  const reply=Mobile.send(s,'reply',1,'dad')
  assert.deepEqual(reply.delta,{energy:2,family:-2})
  assert.equal(s.family,90)
  const post=Mobile.send(s,'post',2)
  assert.equal(s.fans,205)
  assert.equal(s.rapport,62)
  assert.equal(s.energy,83)
  assert.match(Mobile.timeline(s).news[0].title,/reto/)
  assert.equal(Mobile.timeline(s).messages[0].contact,'team0')
  const after=structuredClone(s)
  assert.throws(()=>Mobile.send(s,'reply',0,'mates'))
  assert.throws(()=>Mobile.send(s,'post',1))
  assert.deepEqual(s,after)
  Mobile.like(s,post.at)
  assert.equal(s.mobile.likes[post.at],true)
  Mobile.like(s,post.at)
  assert.deepEqual(s,after)
  G.advance(s,1)
  assert(Mobile.timeline(s).messages.some(x=>x.mine&&x.text.includes('concentrarme')))
  runRound(s)
  assert(Mobile.timeline(s).news.some(x=>x.at===176))
  afterDebut(s)
  assert(Mobile.timeline(s).messages.some(m=>m.text.includes('Te dejé espacio')))
  assert.deepEqual(Mobile.current(s),{})
  assert.equal(Mobile.send(s,'reply',0,'mates').id,'mates')
})
test('Las decisiones de intimidad se quedan en el chat y la exposición pública aparece en redes y prensa',()=>{
  const family=G.create(10)
  runRound(family);afterDebut(family)
  family.health=100
  const press=structuredClone(family)
  G.advance(family,2);G.advance(press,0)
  const privateFeed=Mobile.timeline(family),publicFeed=Mobile.timeline(press)
  assert(privateFeed.messages.some(m=>m.contact==='sis'&&m.text.includes('apagar las cámaras')))
  assert(!privateFeed.social.some(p=>p.author==='@BoxAbierto'))
  assert(!privateFeed.news.some(p=>p.title==='El debut sale de la pista'))
  assert(publicFeed.social.some(p=>p.author==='@BoxAbierto'))
  assert(publicFeed.news.some(p=>p.title==='El debut sale de la pista'))
})
test('El móvil refleja contrato, objetivos, resultados y cambio de equipo sin inventar patrocinios',()=>{
  const s=G.create(22)
  G.advance(s,0)
  assert.throws(()=>Mobile.send(s,'reply',1,'brand1'))
  G.manage(s,'sponsor',0)
  const first=Mobile.timeline(s)
  assert(first.messages.some(m=>m.text.includes('Contrato firmado')))
  assert(first.news.some(m=>m.title.includes('Brújula')))
  while(s.phase!=='contract')G.advance(s,0)
  const log=Mobile.timeline(s)
  const brand=log.messages.find(m=>m.contact==='brand0')
  assert.equal(brand.text.includes('cumplido'),s.history[3].sponsorMet)
  assert.equal(log.news.filter(n=>n.source==='MotoMini 160').length,4)
  G.advance(s,2)
  const now=Mobile.timeline(s)
  assert(now.messages.some(m=>m.contact==='team2'))
  assert(now.news.some(m=>m.source==='Mercado'&&m.text.includes('Norte Academy')))
  assert.throws(()=>Mobile.send(s,'reply',0,'team0'))
})
test('Pista, retirada y reto diario impiden cambiar la carrera por teléfono',()=>{
  const s=G.create(5)
  G.advance(s,0);G.advance(s,0);G.advance(s,1)
  const snapshot=structuredClone(s)
  assert.throws(()=>Mobile.send(s,'post',0))
  assert.throws(()=>Mobile.send(s,'reply',1,'dad'))
  assert.deepEqual(s,snapshot)
  assert(Mobile.timeline(s).news.some(m=>m.source==='Parrilla'))
  finish(s,()=>0);G.seal(s,'road')
  assert.throws(()=>Mobile.send(s,'post',0))
  assert.match(Mobile.timeline(s).news[0].title,/Kilómetro cero/)
  const daily=G.challenge('2026-12-17')
  assert.equal(Mobile.unread(daily).all,0)
  assert.throws(()=>Mobile.send(daily,'post',2))
  assert.throws(()=>Mobile.mark(daily,'social'))
  assert.equal(daily.mobile,undefined)
})
test('52 rondas con móvil completo, historial ordenado y restauración en cada sesión',()=>{
  let s=G.create(42)
  while(s.phase!=='end'){
    if(s.phase==='event'){
      Mobile.send(s,'post',s.round%3)
      Mobile.send(s,'reply',s.season%2,'team'+s.team)
      Mobile.mark(s,'news')
      const posts=Mobile.timeline(s).social
      Mobile.like(s,posts[0].at)
    }
    G.advance(s,0)
    s=G.restore(JSON.parse(JSON.stringify(s)))
    assert(Mobile.valid(s))
  }
  assert.equal(Object.keys(s.mobile.rounds).length,52)
  assert.equal(Mobile.timeline(s).messages.filter(m=>m.mine).length,52)
  for(const rows of Object.values(Mobile.timeline(s))){
    assert(rows.every((m,i)=>!i||m.at<=rows[i-1].at))
    assert(rows.every(m=>!m.text.includes('undefined')))
  }
  assert(JSON.stringify(s).length<700000)
})

test('Negociar con una marca no consume el turno de conversación ni cambia la partida al recargar',()=>{
  const answers=new Set()
  for(let seed=1;seed<=12;seed++){
    const s=G.create(seed)
    G.advance(s,0)
    assert.throws(()=>G.brandBargain(s,2,1))
    G.brandBargain(s,0,2)
    const {accepted}=s.brandOffers[0]
    answers.add(accepted)
    assert.equal(s.mood,accepted?78:76)
    const copy=G.restore(JSON.parse(JSON.stringify(s)))
    assert.throws(()=>G.brandBargain(copy,0,1))
    assert.deepEqual(copy,s)
    Mobile.send(copy,'reply',1,'dad')
    G.manage(copy,'sponsor',0)
    assert.equal(copy.brandDeal,accepted?2:0)
    assert.equal(G.sponsorProgress(copy).need,accepted?4:3)
    assert.throws(()=>G.manage(copy,'sponsor',1))
    assert.throws(()=>G.brandBargain(copy,1,1))
    assert(Mobile.timeline(copy).messages.find(m=>m.contact==='brand0'&&m.mine))
  }
  assert.equal(answers.size,2)
})

test('El fijo y la prima negociados se pagan por salida y al cierre, sin duplicados al leer el móvil',()=>{
  for(const deal of [1,2]){
    const s=G.create(2)
    G.advance(s,0)
    G.brandBargain(s,0,deal)
    assert(s.brandOffers[0].accepted)
    G.manage(s,'sponsor',0)
    while(s.phase!=='contract')G.advance(s,0)
    const fixed=deal===1?364:195,bonus=deal===1?260:910
    assert.deepEqual(s.payments.filter(p=>p.label==='Brújula').map(p=>p.amount),Array(4).fill(fixed))
    assert.deepEqual(s.payments.filter(p=>p.label==='Objetivo · Brújula').map(p=>p.amount),[bonus])
    const cash=s.cash
    G.advance(s,2)
    assert.deepEqual(s.brandOffers,{})
    assert.equal(s.brandDeal,0)
    assert.equal(s.sponsor,null)
    const log=Mobile.timeline(s)
    assert(log.news.some(x=>x.text.includes(deal===1?'terminar tres':'terminar cuatro')))
    assert.equal(cash,s.cash)
    assert.equal(cash,1200+s.history.reduce((total,r)=>total+r.net,0))
  }
})

test('Una marca puede rechazar la oferta y una segunda aceptar la suya sin saltarse las ventanas',()=>{
  const s=G.create(4)
  G.advance(s,0)
  G.brandBargain(s,0,2)
  assert.equal(s.brandOffers[0].accepted,false)
  G.brandBargain(s,1,1)
  assert.equal(Object.keys(s.brandOffers).length,2)
  G.advance(s,0);G.advance(s,0)
  s.fans=9999
  assert.throws(()=>G.brandBargain(s,2,1))
  assert.throws(()=>G.manage(s,'sponsor',1))
  while(s.phase!=='contract')G.advance(s,0)
  assert.throws(()=>G.brandBargain(s,2,1))
  for(const x of [G.challenge('2026-12-17'),{...s,phase:'end'}]){
    assert.throws(()=>G.brandBargain(x,0,1))
    assert.throws(()=>G.bargain(x,0,1))
  }
})

test('Las escuderías exigen un resultado adicional por mejora y liquidan la prima y la confianza una vez',()=>{
  for(const seed of [1,5]){
    const s=G.create(seed)
    s.narrativeFrom=53 // Misma campaña de referencia de 0.10 para aislar las cláusulas.
    assert.equal(G.teamProgress(s),null)
    while(s.phase!=='contract')G.advance(s,0)
    const base=G.proposal(s,0,0),alt=G.proposal(s,0,2)
    assert.equal(alt.need,base.need+1)
    G.bargain(s,0,2)
    assert(s.offers[0].accepted)
    G.advance(s,0)
    assert.equal(G.teamProgress(s).n,0)
    while(s.round<3)G.advance(s,0)
    s.rapport=50
    const control=structuredClone(s)
    delete control.deals.at(-1).objective
    while(control.phase!=='contract')G.advance(control,0)
    while(s.phase!=='contract')G.advance(s,0)
    assert.equal(s.rapport-control.rapport,seed===1?7:-8)
    assert.equal(s.prestige-control.prestige,seed===1?3:-3)
    const goal=G.teamProgress(s),r=s.history.at(-1),ok=seed===1
    assert.equal(goal.complete,ok)
    assert.equal(r.teamMet,ok)
    assert.equal(r.teamCount,goal.n)
    assert.deepEqual(s.payments.filter(p=>p.label==='Objetivo · Horizonte Racing').map(p=>p.amount),ok?[alt.prize]:[])
    assert.equal(s.cash,1200+s.payments.reduce((v,p)=>v+p.amount,0))
    assert(Mobile.timeline(s).messages.some(m=>m.contact==='team0'&&m.text.includes(ok?'Has cumplido':'quedamos cortos')))
  }
})

test('Los cinco objetivos cuentan los resultados reales y respetan un contrato anterior a 0.10',()=>{
  const s=G.create()
  s.history=[1,4,6,0].map((pos,i)=>({season:1,pos,duel:{won:i===1}}))
  s.deals=[{season:1,team:0,deal:0,level:0}]
  delete s.brandOffers
  delete s.brandDeal
  const restored=G.restore(s)
  assert.equal(G.teamProgress(restored),null)
  assert.equal(restored.brandDeal,0)
  restored.deals[0].objective=true
  G.teams.forEach((_,id)=>{
    restored.team=restored.deals[0].team=id
    assert.equal(G.teamProgress(restored).n,[3,2,1,1,3][id])
  })
})

test('Cuatro debuts y trece situaciones sin reposición, con diálogo y tres respuestas coherentes',()=>{
  const E=require('./episodes.js'),D=require('./dialogues.js')
  const starts=new Set(),pool=new Set(),schedules=new Set()
  for(let seed=0;seed<64;seed++){
    const s=G.create(seed),titles=new Set(),slots=[]
    starts.add(G.story(s)[0])
    for(let i=0;i<52;i++){
      s.season=1+Math.floor(i/4);s.round=i%4
      const part=E.pick(s)
      if(!part)continue
      assert.equal(G.story(s)[0],part.event[0])
      assert.deepEqual(D.scene(s),part.lines)
      assert.equal(part.lines.length,7)
      assert.equal(new Set(part.event.slice(2).map(([answer])=>answer)).size,3)
      if(i<2)continue
      assert(!G.script.threads.some(t=>t.from===i+1||t.to===i+1))
      slots.push(i)
      titles.add(part.event[0]);pool.add(part.event[0])
    }
    assert.equal(titles.size,13)
    schedules.add(slots.join(','))
  }
  assert.equal(starts.size,4)
  assert.equal(pool.size,18)
  assert(schedules.size>50)
})

test('La recarga conserva pregunta, respuesta y reacción aunque la recuperación devuelva el alta',()=>{
  const D=require('./dialogues.js'),titles=new Set()
  for(const seed of [0,1,2,3,4,5,6,7]){
    const s=G.create(seed)
    s.health=45
    const question=G.story(s),lines=D.scene(s)
    titles.add(question[0])
    const copy=G.restore(JSON.parse(JSON.stringify(s)))
    assert.deepEqual(G.story(copy),question)
    assert.deepEqual(D.scene(copy),lines)
    G.advance(copy,0)
    assert(copy.health>=65)
    assert.equal(copy.message,question[2][0])
    assert.equal(D.scene(G.restore(copy))[4],lines[4])
  }
  assert.equal(titles.size,3)
})

test('Una campaña de 0.10 conserva la escena pendiente y recibe variantes en las rondas siguientes',()=>{
  const s=G.create(2)
  s.introduced=true
  delete s.narrativeFrom
  const old=G.restore(s)
  assert.equal(old.narrativeFrom,2)
  assert.equal(G.story(old)[0],'El taller de papá')
  assert.equal(G.story(G.create(2))[0],'El cuaderno de tapas rojas')
  assert.equal(G.restore(old).narrativeFrom,2)
  assert.equal(require('./episodes.js').pick(G.challenge('2026-12-17')),null)
})

test('Las variaciones del debut conservan la memoria del padre, el historial y los mensajes privados',()=>{
  for(const seed of [1,2,3]){
    const s=G.create(seed)
    const label=G.story(s)[2][0]
    G.advance(s,0)
    assert.equal(s.message,label)
    assert(Mobile.timeline(s).messages.some(m=>m.text.includes('reglajes')))
    runRound(s)
    assert.equal(s.history[0].decision,label)
    assert.equal(G.script.intent(s.history[0]),'Aprender con papá')
    afterDebut(s)
    const options=Mobile.replySet(s,'mates')
    Mobile.send(s,'reply',0,'mates')
    assert(Mobile.timeline(G.restore(JSON.parse(JSON.stringify(s)))).messages.some(m=>m.mine&&m.text===options[0][0]))
  }
})

test('La banda sonora sirve ambas pistas AAC por intervalos con tipo de audio',async t=>{
  const server=makeServer()
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  t.after(()=>server.close())
  for(const song of ['batman','rush']){
    const url='http://127.0.0.1:'+server.address().port+'/assets/'+song+'.m4a'
    const res=await fetch(url,{headers:{range:'bytes=4-7'}})
    assert.equal(res.headers.get('content-type'),'audio/mp4')
    assert.equal(res.status,206)
    assert.equal(await res.text(),'ftyp')
  }
})

test('Los cuatro debuts cierran la conversación antes del primer mensaje y de la negociación',()=>{
  for(let seed=0;seed<4;seed++)for(let answer=0;answer<3;answer++){
    let s=G.create(seed)
    function locked(){
      assert(!G.brandWindow(s))
      assert(!Mobile.timeline(s).messages.some(m=>m.contact.startsWith('brand')))
      assert.throws(()=>Mobile.send(s,'reply',0,'brand0'))
      assert.throws(()=>G.manage(s,'sponsor',0))
      assert.throws(()=>G.brandBargain(s,0,1))
    }
    locked()
    const lines=require('./dialogues.js').scene(s)
    G.choose(s,answer)
    assert.equal(s.beat,'reply')
    s=G.restore(JSON.parse(JSON.stringify(s)))
    locked()
    assert.equal(require('./dialogues.js').scene(s)[4+answer],lines[4+answer])
    assert.throws(()=>G.choose(s,1))
    G.resume(s)
    assert.equal(s.beat,'office')
    assert(G.brandWindow(s))
    assert.equal(Mobile.timeline(s).messages.find(m=>m.contact==='brand0').at,122)
    if(answer===0)G.manage(s,'sponsor',0)
    G.resume(s)
    assert.deepEqual(s.actions,[answer])
    assert.equal(G.brandWindow(s),answer!==0)
    G.choose(s,0)
    assert.equal(G.brandWindow(s),answer!==0)
    G.choose(s,0)
    assert(!G.brandWindow(s))
    assert.throws(()=>G.resume(s))
  }
})

test('Los cierres se restauran sin consumir turnos ni anticipar otra historia durante 52 rondas',()=>{
  for(const branch of [0,1]){
    let s=G.create(27)
    const reference=G.create(27)
    let letters=0,answers=0,personal=0,offices=0
    while(s.phase!=='end'){
      const echo=G.script.echo(s)
      if(s.phase==='event'&&echo){
        assert.equal(G.story(s)[1],echo.route.letter)
        assert.deepEqual(G.story(s).slice(3).map(o=>o[0]),[echo.alternatives[0],echo.alternatives[2]])
        assert.deepEqual(require('./dialogues.js').scene(s).slice(5),[echo.alternatives[1],echo.alternatives[3]])
        letters++
      }
      const choice=s.phase==='talk'?branch:0
      G.advance(reference,choice)
      G.choose(s,choice)
      while(s.beat){
        assert(G.validBeat(s))
        s=G.restore(JSON.parse(JSON.stringify(s)))
        if(s.beat==='answer'){
          assert(Mobile.timeline(s).messages.every(m=>m.at<G.script.number(s)*100))
          answers++
        }
        if(s.beat==='personal'){
          if(echo)assert(!Mobile.timeline(s).messages.some(m=>m.text===echo.route.letter))
          personal++
        }
        if(s.beat==='office')offices++
        G.resume(s)
      }
      assert.deepEqual(JSON.parse(JSON.stringify(s)),JSON.parse(JSON.stringify(reference)))
    }
    assert.deepEqual([letters,answers,personal,offices],[6,6,10,13])
  }
})

test('La carta con baja médica precede a la revisión y las firmas antiguas se mantienen',()=>{
  const s=G.create(2)
  while(s.phase!=='contract'||s.season!==2)G.advance(s,0)
  s.health=15
  G.choose(s,0)
  assert.equal(s.beat,'letter')
  const receipt=s.history[0].receipt
  G.resume(s)
  assert.equal(G.story(s)[2][1].health,38)
  G.choose(s,0)
  G.resume(s)
  assert(!s.beat)
  assert.deepEqual(s.history[0].receipt,receipt)
  const old=G.restore({...G.create(2),sponsor:0,brandAt:8})
  G.choose(old,0)
  G.resume(old)
  assert.equal(old.sponsor,0)
  assert(!old.beat&&!G.brandWindow(old))
  assert.equal(Mobile.timeline(old).messages.find(m=>m.contact==='brand0').at,108)
})

test('Las edades cambian con las temporadas aunque no haya ascenso',()=>{
  const s=G.create(10),stages=[],clips=[]
  for(let season=1;season<=13;season++){
    s.season=season
    const age=G.age(s)
    for(let i=0;i<4;i++)assert.equal(G.script.ageAt(4*(season-1)+i+1),age)
    stages.push(G.script.stage(age))
    if(G.script.birthdays[age])clips.push(G.script.birthdays[age])
    assert.equal(s.level,0)
  }
  assert.deepEqual(stages,[0,0,1,1,1,2,2,2,2,3,3,3,3])
  assert.deepEqual(clips,['dieciseis','veintidos','treinta'])
})
test('El vídeo del podio se elige por la primera llegada al cajón al releer la carrera',()=>{
  for(const [season,file] of [[1,'podio'],[3,'podio1'],[6,'podio2'],[10,'podio3']]){
    const s=G.restore({...G.create(9),season:13,history:[
      {season:1,pos:0},{season:1,pos:4},{season,pos:3},{season:13,pos:1}]})
    assert.equal(G.script.filmFile(s,'podio'),file)
    assert.equal(G.script.filmFile(s,'llave'),'llave')
  }
})
test('El servidor local entrega los diez atlas de edad en WebP',async t=>{
  const server=makeServer()
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  t.after(()=>server.close())
  for(const file of ['garaje','familia','boxedad','salud','victoria','rival','escuela','prensa','pareja','acuerdo']){
    const response=await fetch('http://127.0.0.1:'+server.address().port+'/assets/'+file+'.webp')
    assert.equal(response.status,200)
    assert.equal(response.headers.get('content-type'),'image/webp')
    assert.equal(Buffer.from(await response.arrayBuffer()).toString('ascii',8,12),'WEBP')
  }
})

test('El catálogo de doblaje cubre 20 personajes, tomas infantiles y ramas completas',()=>{
  const {key}=require('./voices.js')
  const D=require('./dialogues.js')
  const catalogue=require('./tools/voice-lines.cjs')()
  const files=new Set(catalogue.map(x=>x.file))
  const fs=require('node:fs')
  assert.equal(new Set(catalogue.map(x=>x.who)).size,20)
  assert.equal(new Set(catalogue.filter(x=>x.young).map(x=>x.who)).size,6)
  assert.deepEqual(files,new Set(fs.readdirSync(__dirname+'/assets/voces').map(x=>'assets/voces/'+x)))
  for(const file of files)assert(fs.statSync(__dirname+'/'+file).size>1000,file)
  for(let seed=1;seed<=24;seed++){
    const s=G.create(seed)
    function check(actor,text){
      const take=key(actor,text,G.age(s))
      assert(files.has(take.file),JSON.stringify(take))
    }
    while(s.phase!=='end'){
      const phase=s.phase
      if(['event','life','talk'].includes(phase)){
        const t=G.script.fork(s)
        const [actor,a,b,c,...replies]=phase==='talk'?[t.who,...t.lines]:phase==='life'?D.life(s):D.scene(s)
        check(actor,a)
        check('Yo',b)
        check(actor,c)
        for(const reply of replies)check(actor,reply)
        if(phase==='talk')for(const path of t.paths){
          check('Yo',path.say)
          check(actor,path.answer)
        }
        else for(const [choice] of (phase==='event'?G.story(s):G.relationship(s)).slice(2))check('Yo',choice)
      }
      G.advance(s,phase==='talk'?seed%2:['event','life'].includes(phase)?(seed+s.round)%3:0)
    }
    for(const entry of G.script.journal(s)){
      const {thread,route,decision}=entry
      for(const [person,line,n] of [['Yo',route.say,thread.from],[thread.who,route.letter,thread.to],['Yo',decision,thread.to]]){
        if(line)assert(files.has(key(person,line,G.script.ageAt(n)).file),line)
      }
    }
  }
})

test('El timbre sigue al personaje y la fecha, sin enviar nombres personalizados',()=>{
  const {key,delivery}=require('./voices.js')
  assert.equal(key('Ari · Piloto','Hola',19).file,key('Ari · Compañera','Hola',19).file)
  assert.notEqual(key('Ari','Hola',19).file,key('Yo','Hola',19).file)
  assert.notEqual(key('Yo','Hola',12).file,key('Yo','Hola',36).file)
  assert.equal(key('Papá','¿Dónde estás, María?',37).text,'¿Dónde estás?')
  assert.equal(delivery('Lía',24).age,10)
  assert.equal(delivery('Inés',12).age,10)
  for(const who of ['Yo','Papá','Inés','Mamá','Nico Weber','Cruz','Berto','Marta']){
    const ages=[12,14,16,22,30,36,37].map(y=>delivery(who,y))
    for(let i=1;i<ages.length;i++)assert(ages[i].rate<ages[i-1].rate&&ages[i].warmth>=ages[i-1].warmth)
  }
})

test('El servidor entrega MP3 de voz por rangos y restringe las rutas',async t=>{
  const server=makeServer()
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok))
  t.after(()=>server.close())
  const url='http://127.0.0.1:'+server.address().port+'/'
  const clip=await fetch(url+'assets/voces/67129e30.mp3',{headers:{range:'bytes=0-31'}})
  assert.equal(clip.status,206)
  assert.equal(clip.headers.get('content-type'),'audio/mpeg')
  assert.equal((await clip.arrayBuffer()).byteLength,32)
  assert.equal((await fetch(url+'assets/voces')).status,404)
  assert.equal((await fetch(url+'tools/dub.py')).status,404)
})

test('Las decisiones se pronuncian como respuestas sin modificar el historial de campaña',()=>{
  const V=require('./voices.js'),replies=require('./replies.js')
  const s=G.create(4)
  const label=G.story(s)[2][0]
  assert.equal(label,'Aprender con papá')
  G.choose(s,0)
  assert.equal(s.message,label)
  const line=V.spoken('Yo',label)
  assert.equal(line,'Me quedo contigo, papá. ¿Me enseñas?')
  assert.equal(V.key('Yo',label,12).text,line)
  assert.equal(V.spoken('Papá',label),label)
  assert.equal(V.spoken('Yo','¿Y si mañana todos son más rápidos que yo?'),'¿Y si mañana todos son más rápidos que yo?')
  assert.equal(G.restore(JSON.parse(JSON.stringify(s))).message,label)
  const script=new Set(require('./tools/voice-lines.cjs')().filter(t=>t.who==='Yo').map(t=>t.text))
  assert.equal(Object.keys(replies).length,298)
  for(const [option,text] of Object.entries(replies)){
    assert(!script.has(option),option)
    assert(script.has(text),text)
    assert.match(text,/[.!?…]$/)
  }
})

test('La interpretación conserva su velocidad y las pausas respetan la intención',()=>{
  const {delivery,pause}=require('./voices.js')
  for(const actor of ['Yo','Papá','Mamá','Inés','Berto','Cruz']){
    for(let age=12;age<=37;age++){
      const {rate}=delivery(actor,age)
      assert(rate>=.97&&rate<=1.035)
    }
  }
  assert(pause('Papá','¿Vamos?')<pause('Papá','No te preocupes.'))
  assert(pause('Yo','Lo siento, papá.')>pause('Yo','Aprender con papá'))
})

test('El reparto tiene referencias propias para cada personaje y registro',()=>{
  const fs=require('node:fs'),roles=require('./tools/reparto/roles.json')
  const needed=new Set(require('./tools/voice-lines.cjs')().map(t=>t.who+(t.young?'*':'')))
  assert.deepEqual(new Set(Object.keys(roles)),needed)
  assert.equal(new Set(Object.values(roles).map(([v])=>v)).size,needed.size)
  for(const [v,line] of Object.values(roles)){
    assert(line.length>20)
    const audio=fs.readFileSync(__dirname+'/tools/reparto/'+v+'.wav')
    assert.equal(audio.toString('ascii',0,4),'RIFF')
    assert(audio.length>48000)
  }
})

test('Las 18 llamadas respetan las escenas, se conservan al recargar y solo aplican una respuesta',()=>{
  const {bonds:B}=G
  for(const choice of [0,1,2]){
    let s=G.create(4)
    while(s.phase!=='end'){
      const c=B.pending(s)
      if(c){
        const copy=G.restore(structuredClone(s))
        assert.equal(B.pending(copy),c)
        const before=s.actions.length
        G.respond(s,c.n,choice)
        assert.equal(s.actions.length,before)
        assert.throws(()=>G.respond(s,c.n,choice))
        const m=B.profile(s,c.who).log.find(x=>x.n===c.n&&x.call)
        assert.equal(m.line,choice===2?c.note:c.answers[choice][2])
        if(c.previous)assert.equal(m.opening,c.prompts[choice])
        assert.equal(B.pending(G.restore(structuredClone(s))),undefined)
      }
      G.choose(s,0)
      while(s.beat){
        assert.equal(B.pending(s),undefined)
        assert.equal(B.valid(s),true)
        G.resume(s)
      }
    }
    assert.equal(Object.keys(s.calls).length,18)
    for(const who of Object.keys(B.people)){
      const p=B.profile(s,who)
      assert.equal(p.log.filter(x=>x.call).length,3)
      assert(p.values.every(x=>x>=0&&x<=100))
      assert.deepEqual(p,B.profile(G.restore(JSON.parse(JSON.stringify(s))),who))
    }
  }
})
test('El móvil recupera promesas antiguas sin inventar llamadas y conserva la edad de la toma',()=>{
  const s=G.create(91),B=G.bonds
  while(G.script.number(s)<17||s.phase!=='event')G.advance(s,0)
  const old=G.restore(s),c=B.pending(old)
  assert.equal(B.opening(old,c),c.prompts[2])
  assert.equal(B.profile(old,'Papá').log[0].say,G.script.threads[0].paths[0].say)
  assert.equal(B.profile(old,'Papá').log.filter(x=>x.call).length,0)
  assert.notEqual(B.opening({...old,calls:{2:0}},c),B.opening({...old,calls:{2:1}},c))
  assert.equal(B.pending({...old,daily:'2026-12-19'}),undefined)
  const Cast=require('./voices.js')
  const files=new Set(require('./tools/voice-lines.cjs')().map(t=>t.file))
  for(const [n,who,line] of B.lines())assert(files.has(Cast.key(who,line,G.script.ageAt(n)).file))
  assert.equal(B.lines().length,138)
})
test('La personalidad modifica la confianza y el ánimo sin alterar la parrilla del reto',()=>{
  const B=G.bonds,s=G.create(3)
  while(!B.pending(s))G.advance(s,0)
  const a=structuredClone(s),b=structuredClone(s)
  a.mood=b.mood=60
  G.respond(a,2,0);G.respond(b,2,1)
  assert(B.profile(a,'Papá').values[1]>B.profile(b,'Papá').values[1])
  assert(a.mood>b.mood)
  const daily=G.challenge('2026-12-19')
  assert.throws(()=>G.respond(daily,2,0))
  assert.equal(daily.calls,undefined)
  const Cast=require('./voices.js')
  assert.deepEqual(['¡Bien!','Me da miedo','¡Se acabó!','Lo siento','¿Y si pierdo?'].map(Cast.emotion),
    ['alegría','preocupación','enfado','decepción','nervios'])
})
test('Cada interpretación de las llamadas tiene una expresión y los veinte actores tienen retratos',()=>{
  const Cast=require('./voices.js'),B=G.bonds,fs=require('node:fs')
  const face=require('node:vm').runInNewContext(fs.readFileSync(__dirname+'/calls.js','utf8')+'\nCalls.face',{Cast})
  const actors=new Set(require('./tools/voice-lines.cjs')().map(t=>t.who))
  const sheets=new Set()
  for(const who of actors)for(const age of [12,16,24,32,37]){
    const portrait=face(who,age,'alegría')
    assert.match(portrait,/actor-face/,who)
    sheets.add(portrait.match(/assets\/rostros\d\.webp/)[0])
  }
  assert.equal(sheets.size,7)
  for(const sheet of sheets)assert.equal(fs.readFileSync(__dirname+'/'+sheet).toString('ascii',8,12),'WEBP')
  for(const c of B.deck)for(const choice of [0,1,2]){
    const s=G.create(choice)
    s.calls={[c.n]:choice}
    if(c.previous)s.calls[c.previous]=choice
    const m=B.profile(s,c.who).log.at(-1)
    assert(Cast.moods[m.mood])
    if(m.say)assert(Cast.moods[m.response])
  }
})
