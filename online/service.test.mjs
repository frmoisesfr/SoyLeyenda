import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import {service} from './service.mjs'
import Game from '../engine.js'
import {plan} from '../balance.js'

const base='https://test.invalid'
const day=new Date().toISOString().slice(0,10)
function sandbox(){
  const db=new DatabaseSync(':memory:')
  for(const name of readdirSync(new URL('./drizzle/',import.meta.url)).sort())
    db.exec(readFileSync(new URL('./drizzle/'+name,import.meta.url),'utf8'))
  const DB={prepare(sql){
    const stmt=db.prepare(sql)
    return {bind(...values){return {first:()=>stmt.get(...values),all:()=>({results:stmt.all(...values)})}}}
  }}
  const handle=service(Game,{})
  return async(owner,path,body,origin=base)=>{
    const headers={'content-type':'application/json','x-soy-leyenda':'1',origin}
    if(owner)headers['oai-authenticated-user-id']=owner
    const response=await handle(new Request(base+'/api/'+path,{method:body?'POST':'GET',headers,body:JSON.stringify(body)}),{DB})
    return {status:response.status,...await response.json()}
  }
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
