import test from 'node:test'
import assert from 'node:assert/strict'
import {testDatabase} from './testing.mjs'
import {service} from './service.mjs'
import Game from '../engine.js'
import {plan} from '../balance.js'

const base='https://test.invalid'
const day=new Date().toISOString().slice(0,10)
function sandbox(){
  const DB=testDatabase()
  const handle=service(Game,{})
  const send=async(owner,path,body,origin=base,cookie='')=>{
    const headers={'content-type':'application/json','x-soy-leyenda':'1',origin}
    if(cookie)headers.cookie=cookie
    if(owner)headers['oai-authenticated-user-id']=owner
    const response=await handle(new Request(base+'/api/'+path,{method:body?'POST':'GET',headers,body:JSON.stringify(body)}),{DB})
    const result={status:response.status,...await response.json()}
    const session=response.headers.get('set-cookie')
    if(session)result.cookie=session
    return result
  }
  send.DB=DB
  return send
}
const pilot=(alias='Rayo')=>({alias,progress:{career:Game.create(40),challenge:null}})
test('El visitante solo ve la clasificación pública y no puede consultar ni modificar partidas',async()=>{
  const send=sandbox()
  await send('owner','register',pilot())
  await send('owner','score',{alias:'Rayo',day,actions:'000000000000'})
  for(const path of ['board','board?scope=all']){
    const data=await send(null,path)
    assert.equal(data.status,200)
    assert.equal(data.rows.length,1)
    assert.deepEqual(Object.keys(data.rows[0]).sort(),['alias','balance','days','mine','place','players','points','wins'])
    assert.equal(data.rows[0].mine,0)
  }
  for(const path of ['me','register','save','score']){
    const result=await send(null,path,path==='me'?undefined:{...pilot(),version:1,day,actions:'010010010010'})
    assert.deepEqual(result,{status:401,error:'signin'})
  }
  assert.equal((await send('owner','me')).version,1)
})
test('Se exige identidad, origen válido y alias único sin distinguir mayúsculas',async()=>{
  const send=sandbox()
  assert.equal((await send(null,'me')).status,401)
  assert.equal((await send(null,'register',pilot())).status,401)
  assert.equal((await send('a','register',pilot(),'https://another.invalid')).status,403)
  assert.equal((await send('a','register',pilot('invalid name'))).status,400)
  assert.equal((await send('a','register',pilot())).status,201)
  assert.equal((await send('b','register',pilot('rAYo'))).status,409)
  assert.equal((await send('a','register',pilot('Other'))).status,409)
  assert.equal((await send('b','me')).registered,false)
})
test('Las partidas de dos jugadores se aíslan y la revisión evita escrituras simultáneas',async()=>{
  const send=sandbox()
  const a=pilot(),b=pilot('Rebufo')
  await send('alpha','register',a)
  await send('beta','register',b)
  for(const i of [1,0,1])Game.advance(a.progress.career,i)
  a.progress.career.live={choice:0,at:1.75,speed:2,paused:true,selected:4,real:true}
  a.progress.challenge=Game.challenge(day)
  Game.advance(a.progress.challenge,0)
  assert.equal((await send('beta','save',{...a,version:1})).status,403)
  const writes=await Promise.all([0,1].map(()=>send('alpha','save',{...a,version:1})))
  assert.deepEqual(writes.map(r=>r.status).sort(),[200,409])
  assert.deepEqual((await send('alpha','me')).progress,a.progress)
  assert.deepEqual((await send('beta','me')).progress,b.progress)
  a.progress.career.country='<b>invalido</b>'
  assert.equal((await send('alpha','save',{...a,version:2})).status,400)
})
test('El servidor reproduce el reto, aplica el día UTC y limita a una marca por piloto',async()=>{
  const send=sandbox(),results=[]
  for(const [alias,actions] of [['Nube','000000000000'],['Veloz','010010010010']]){
    const id='private-'+alias
    const post=payload=>send(id,'score',{alias,day,actions,points:9999,...payload})
    assert.equal((await post({})).status,403)
    await send(id,'register',pilot(alias))
    assert.equal((await post({day:'2001-02-01'})).status,400)
    assert.equal((await post({actions:'222222222222'})).status,400)
    const actual=Game.replay(day,actions)
    results.push(actual.points)
    const result=await post({})
    assert.equal(result.posted,true)
    assert.equal(result.rows.find(r=>r.mine).points,actual.points)
    assert.equal((await post({actions:'000000000000'})).posted,false)
  }
  for(const path of ['board','board?scope=all']){
    const data=await send(null,path)
    assert.equal(data.players,2)
    assert.deepEqual(data.rows.map(r=>r.points),results.sort((a,b)=>b-a))
    assert(!/private|progress|owner|actions/.test(JSON.stringify(data)))
  }
})
test('La carrera completa se guarda y puede restaurarse en cada fase',async()=>{
  const send=sandbox(),a=pilot(),c=a.progress.career
  await send('player','register',a)
  let version=1
  while(c.phase!=='end'){
    Game.advance(c,plan(c,4))
    const result=await send('player','save',{...a,version})
    assert.equal(result.status,200,c.phase+': '+result.error)
    version=result.version
  }
  assert.equal((await send('player','me')).progress.career.history.length,52)
})

const sample={email:'rider@example.invalid',password:'Carretera de pruebas 61'}
const session=result=>result.cookie.split(';')[0]
test('Registro por correo, sesión personal, guardado, clasificación y cierre',async()=>{
  const send=sandbox()
  const data={...pilot(),...sample}
  const registered=await send(null,'signup',data)
  assert.equal(registered.status,201)
  assert.match(registered.cookie,/Secure; HttpOnly; SameSite=Lax/)
  const cookie=session(registered)
  const me=await send(null,'me',undefined,base,cookie)
  assert.equal(me.alias,data.alias)
  assert.equal(me.via,'email')
  assert.deepEqual(me.progress,data.progress)
  assert(!JSON.stringify(me).includes(sample.email))
  const storage=JSON.stringify(['player_sessions','credentials'].map(t=>send.DB.prepare('SELECT * FROM '+t).bind().all()))
  for(const value of [sample.email,sample.password,cookie.split('=')[1],registered.recovery.replaceAll('-','')])
    assert(!storage.includes(value))
  Game.advance(data.progress.career,1)
  assert.equal((await send(null,'save',{...pilot(),progress:data.progress,version:1},base,cookie)).status,200)
  assert.equal((await send(null,'score',{alias:me.alias,day,actions:'010010010010'},base,cookie)).posted,true)
  const board=await send(null,'board')
  assert.equal(board.rows[0].alias,me.alias)
  assert(!JSON.stringify(board).includes(sample.email))
  assert.equal((await send(null,'logout',{},base,cookie)).status,200)
  assert.equal((await send(null,'me',undefined,base,cookie)).status,401)
  const login=await send(null,'login',{...sample,email:sample.email.toUpperCase()})
  assert.equal(login.status,200)
  assert.deepEqual((await send(null,'me',undefined,base,session(login))).progress,data.progress)
  send.DB.prepare('UPDATE player_sessions SET expires=0').bind().run()
  assert.equal((await send(null,'me',undefined,base,session(login))).status,401)
})
test('Alta atómica, alias y correo únicos, origen y límites de intentos',async()=>{
  const send=sandbox()
  const data={...pilot(),...sample}
  assert.equal((await send(null,'signup',data,'https://different.invalid')).status,403)
  assert.equal((await send(null,'signup',{...data,email:'abc'})).error,'email')
  assert.equal((await send(null,'signup',{...data,password:'corta'})).error,'password')
  assert.equal((await send(null,'signup',data)).status,201)
  assert.equal((await send(null,'signup',{...data,email:sample.email.toUpperCase(),alias:'Libre'})).status,409)
  const other={...data,email:'otra@example.invalid'}
  assert.equal((await send(null,'signup',other)).status,409)
  assert.equal((await send(null,'signup',{...other,alias:'Libre'})).status,201)
  const wrong=await send(null,'login',{...sample,password:'Contraseña equivocada'})
  assert.deepEqual(wrong,{status:401,error:'invalid'})
  assert.deepEqual(await send(null,'login',{...sample,email:'missing@example.invalid'}),wrong)
  for(let n=0;n<12;n++)await send(null,'login',{...sample,password:'corta'})
  assert.equal((await send(null,'login',sample)).status,429)
})
test('El código de recuperación es de un solo uso y anula las sesiones antiguas',async()=>{
  const send=sandbox()
  const signup=await send(null,'signup',{...sample,...pilot()})
  const reset={...sample,password:'Nueva clave de prueba 98',code:signup.recovery}
  assert.equal((await send(null,'recover',{...reset,code:'incorrecto'})).status,400)
  const result=await send(null,'recover',reset)
  assert.equal(result.status,200)
  assert.notEqual(result.recovery,signup.recovery)
  assert.equal((await send(null,'recover',reset)).status,400)
  assert.equal((await send(null,'me',undefined,base,session(signup))).status,401)
  assert.equal((await send(null,'me',undefined,base,session(result))).alias,'Rayo')
  assert.equal((await send(null,'login',sample)).status,401)
  assert.equal((await send(null,'login',reset)).status,200)
})
test('Vincular correo requiere el perfil de Sites y conserva alias y partida',async()=>{
  const send=sandbox()
  const original=pilot('Veterana')
  Game.advance(original.progress.career,1)
  await send('hosted','register',original)
  const link={...sample,alias:original.alias}
  assert.equal((await send(null,'link',link)).status,401)
  assert.equal((await send('another','link',link)).status,403)
  assert.equal((await send('hosted','link',link)).status,200)
  assert.equal((await send('hosted','link',{...link,email:'other@example.invalid'})).status,409)
  const old=await send('hosted','me')
  const login=await send(null,'login',sample)
  const me=await send(null,'me',undefined,base,session(login))
  assert.equal(me.alias,old.alias)
  assert.deepEqual(me.progress,old.progress)
  assert.equal(old.emailEnabled,1)
})

test('Las conversaciones y el final se guardan en privado y la API rechaza opciones imposibles',async()=>{
  const send=sandbox(),a=pilot(),c=a.progress.career
  await send('story','register',a)
  let version=1
  const save=()=>send('story','save',{...a,version})
  while(c.phase!=='talk')Game.advance(c,0)
  const pending=await save()
  assert.equal(pending.status,200)
  version=pending.version
  const copy=(await send('story','me')).progress.career
  assert.equal(copy.phase,'talk')
  Game.advance(c,1)
  c.history[0].reply=7
  assert.equal((await save()).status,400)
  c.history[0].reply=1
  c.ending='club'
  assert.equal((await save()).status,400)
  delete c.ending
  while(c.phase!=='end')Game.advance(c,0)
  c.ending='no-existe'
  assert.equal((await save()).status,400)
  delete c.ending
  Game.seal(c,'road')
  assert.equal((await save()).status,200)
  const restored=(await send('story','me')).progress.career
  assert.equal(restored.history[0].reply,1)
  assert.equal(restored.ending,'road')
  const board=await send(null,'board')
  assert(!JSON.stringify(board).includes('reply'))
})

test('El móvil se sincroniza con el perfil privado y rechaza mensajes o reacciones inválidos',async()=>{
  const {default:Mobile}=await import('../mobile.js')
  const send=sandbox(),a=pilot(),s=a.progress.career
  const created=await send('private','register',a)
  const other=pilot()
  other.alias='Otro_30'
  await send('different','register',other)
  Mobile.send(s,'reply',0,'dad')
  const post=Mobile.send(s,'post',1)
  Mobile.like(s,post.at);Mobile.mark(s,'news')
  const result=await send('private','save',{...a,version:created.version})
  assert.equal(result.status,200)
  const copy=(await send('private','me')).progress.career
  assert.deepEqual(copy.mobile,s.mobile)
  assert.deepEqual(Mobile.timeline(copy),Mobile.timeline(s))
  assert.equal((await send('different','me')).progress.career.mobile,undefined)
  assert(!JSON.stringify(await send(null,'board')).includes(post.text))
  for(const bad of [{id:'missing'},{topic:'bad'},{choice:2},{at:6000},{delta:{bad:8}}]){
    const modified=structuredClone(a)
    Object.assign(modified.progress.career.mobile.rounds[1].reply,bad)
    assert.equal((await send('private','save',{...modified,version:result.version})).status,400)
  }
  assert.deepEqual((await send('private','me')).progress.career.mobile,s.mobile)
})

test('La nube guarda ofertas, respuestas y objetivos privados en 52 rondas y descarta términos inválidos',async()=>{
  const send=sandbox(),a=pilot(),s=a.progress.career
  let {version}=await send('market','register',a)
  const save=async()=>{
    const result=await send('market','save',{...a,version})
    assert.equal(result.status,200)
    version=result.version
  }
  Game.choose(s,0)
  await save()
  assert.equal((await send('market','me')).progress.career.beat,'reply')
  const invalid=structuredClone(a)
  invalid.progress.career.beat='answer'
  assert.equal((await send('market','save',{...invalid,version})).status,400)
  Game.resume(s)
  assert.equal(s.beat,'office')
  await save()
  Game.brandBargain(s,0,2)
  await save()
  for(const bad of [{accepted:!s.brandOffers[0].accepted},{chance:999},{deal:0},{at:30}]){
    const altered=structuredClone(a)
    Object.assign(altered.progress.career.brandOffers[0],bad)
    assert.equal((await send('market','save',{...altered,version})).status,400)
  }
  assert.deepEqual((await send('market','me')).progress.career.brandOffers,s.brandOffers)
  while(s.phase!=='end'){
    if(Game.brandWindow(s)){
      if(!s.brandOffers[0])Game.brandBargain(s,0,1)
      Game.manage(s,'sponsor',0)
      if(s.beat)Game.resume(s)
    }
    if(s.phase==='contract'){
      Game.bargain(s,2,2)
      await save()
      Game.advance(s,2)
    }else Game.advance(s,0)
  }
  await save()
  const restored=(await send('market','me')).progress.career
  assert.equal(restored.history.length,52)
  assert.deepEqual(restored.deals,s.deals)
  assert.deepEqual(restored.history,s.history.map(r=>JSON.parse(JSON.stringify(r))))
  assert(!JSON.stringify(await send(null,'board')).includes('brandOffers'))
})

test('La nube conserva la variante narrativa y descarta versiones con una ronda inicial imposible',async()=>{
  const send=sandbox(),data=pilot('Curva_11')
  data.progress.career=Game.create(3)
  const {version}=await send('episodes','register',data)
  const restored=(await send('episodes','me')).progress.career
  assert.deepEqual(Game.story(restored),Game.story(data.progress.career))
  data.progress.career.narrativeFrom=54
  assert.equal((await send('episodes','save',{...data,version})).status,400)
})

test('Reiniciar la campaña en la nube conserva el reto y la puntuación y protege frente a una pestaña antigua',async()=>{
  const send=sandbox(),data=pilot('Carbono')
  while(data.progress.career.season<6)Game.advance(data.progress.career,0)
  data.progress.challenge=Game.challenge(day)
  for(const n of '010010010010')Game.advance(data.progress.challenge,Number(n))
  const {version}=await send('owner','register',data)
  const score=await send('owner','score',{alias:data.alias,day,actions:data.progress.challenge.actions.join('')})
  assert(score.posted)
  const progress={career:Game.create(87),challenge:data.progress.challenge}
  assert.equal((await send('owner','save',{version,alias:data.alias,progress})).status,200)
  assert.equal((await send('owner','save',{...data,version})).status,409)
  const restored=await send('owner','me')
  assert.equal(restored.alias,data.alias)
  assert(Game.needsProfile(restored.progress.career))
  assert.equal(restored.progress.career.history.length,0)
  assert.deepEqual(restored.progress.challenge.actions,data.progress.challenge.actions)
  assert.equal((await send(null,'board')).rows[0].points,score.rows[0].points)
})

test('La edición online sirve el reproductor y redirige solo las tomas de voz válidas',async()=>{
  const handle=service(Game,{'voices.js':'test'})
  const read=path=>handle(new Request(base+path),{})
  const path='/assets/voces/67129e30.mp3'
  assert.equal((await read(path)).headers.get('location'),'https://frmoisesfr.github.io/SoyLeyenda'+path)
  assert.equal((await read('/assets/voces/ejemplo.js')).status,404)
  const code=await read('/voices.js')
  assert.equal(code.status,200)
  assert.match(code.headers.get('content-security-policy'),/connect-src 'self' https:\/\/frmoisesfr\.github\.io;/)
})

test('La versión del doblaje evita audios antiguos sin propagar datos de la URL',async()=>{
  const handle=service(Game,{'replies.js':'test'})
  const read=path=>handle(new Request(base+path),{})
  const path='/assets/voces/67129e30.mp3'
  assert.equal((await read(path+'?v=16&other=value')).headers.get('location'),'https://frmoisesfr.github.io/SoyLeyenda'+path+'?v=16')
  assert.equal((await read('/replies.js')).status,200)
})

test('Las llamadas se guardan en privado y la nube rechaza respuestas imposibles',async()=>{
  const send=sandbox(),data=pilot('Curva_17'),c=data.progress.career
  while(!Game.bonds.pending(c))Game.advance(c,0)
  const {version}=await send('calls','register',data)
  Game.respond(c,2,2)
  for(const calls of [null,[],{2:3},{2:'0'},{1:1},{4:0},{'02':0},{2:{text:'otra voz'}}]){
    const invalid=structuredClone(data)
    invalid.progress.career.calls=calls
    assert.equal((await send('calls','save',{...invalid,version})).status,400)
  }
  assert.equal((await send('calls','save',{...data,version})).status,200)
  assert.deepEqual((await send('calls','me')).progress.career.calls,{2:2})
  assert(!JSON.stringify(await send(null,'board')).includes('calls'))
})
