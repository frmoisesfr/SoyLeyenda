// Auditoría reproducible de La memoria del asfalto. No abre ninguna partida real.
const assert=require('node:assert/strict')
const G=require('../engine'),E=G.script.E,D=require('../director'),T=require('../timing')
const A=G.A,C=G.C,H=G.H,J=require('../pistas'),P=require('../local'),film=require('../cine22')
const plan=require('../balance').plan

function pilot(seed=8,rounds=22,mode=1){
 const s=G.create(seed)
 s.introduced=true
 G.lives.init(s,0)
 E.init(s,rounds===4?0:rounds<12?1:2,rounds)
 D.init(s,true);A.init(s,true,mode)
 return s
}
function step(s){
 if(s.beat)return G.resume(s)
 if(G.lives.pending(s)){G.lives.act(s,0);G.lives.act(s,0);return G.lives.finish(s)}
 const call=G.bonds.pending(s)
 if(call)return G.respond(s,call.n,1)
 if(s.phase==='practice'&&D.free(s))D.task(s,6)
 return G.choose(s,G.segments.includes(s.phase)?1:0)
}
function to(s,phase){
 let guard=E.total(s)*30
 while((s.phase!==phase||s.beat||G.lives.pending(s)||G.bonds.pending(s))&&guard-->0){
   if(s.phase==='end')throw Error('No se puede llegar a '+phase)
   step(s)
 }
 if(guard<=0)throw Error('Sin progreso desde '+s.phase)
 return s
}
function paired(count=4){
 const eventCounts=Array(C.incidents.length).fill(0),deltas=new Set(),places=Array(6).fill(0),levels=new Set()
 let flips=0,falls=0,quiet=0,checks=0,active=0
 for(let seed=1;seed<=count;seed++){
  const s=pilot(seed)
  while(s.phase!=='end'){
   if(G.segments.includes(s.phase)){
    levels.add(s.level)
    const b=G.segment(s,1).entry,run=T.build(s,b),event=J.flash(s,run,E)
    const script=T.commentary(s,run,['Tú',...s.world.grid.map((_,j)=>A.driver(s,j+1).name)])
    assert.ok(script.every(v=>Number.isFinite(v.at)&&!/undefined|NaN/.test(v.text)))
    assert.equal(run.sample(run.end).pos,b.pos)
    if(event){
      active++
      const f=run.sample(event.at),{pos,order,gaps}=f,who=event.target
      eventCounts[event.id]++
      if(event.id===0){assert.ok(pos>1);assert.equal(who,order[pos-2])}
      if(event.id===1){assert.ok(pos<12);assert.equal(who,order[pos])}
      if(who){
        assert.ok(Math.abs(gaps[who]-gaps[0])<=A.zone(G.trackId(s),event.index).room+1)
        assert.equal(Math.round(Math.abs(gaps[who]-gaps[0])),event.gap)
      }
      assert.ok(!b.flags.some(([k,v])=>k===Math.round(event.at*3)&&/^Bandera (roja|amarilla)/.test(v)))
      const alts=[]
      for(let opt=0;opt<=3;opt++){
       const q={...s,week:{...s.week,flashes:{...s.week.flashes}}}
       J.resolve(q,event,opt,E)
       const a=G.segment(q,1).entry
       if(opt===1)deltas.add(a.splits[event.index]-b.splits[event.index])
       assert.deepEqual(a.frames.slice(0,event.index),b.frames.slice(0,event.index))
       assert.equal(a.flash.pick,opt)
       alts.push(a.crash);checks++
      }
      if(new Set(alts).size>1)flips++
      J.resolve(s,event,1,E)
    }else quiet++
   }
   step(s)
  }
  P.decode(P.encode(s));places[s.level]++;falls+=s.history.filter(x=>x.crash).length
 }
 return {eventCounts,deltas:deltas.size,places,falls,flips,quiet,active,checks,levels:[...levels]}
}
// La política preparada utiliza solo información visible antes de cada decisión.
// No consulta tiempos futuros, incidentes sin mostrar ni dados de la simulación.
function expert(s) {
 if(s.phase==='event'){
   for(const i of [2,9,5])if(s.cash>=E.prices[i]+1600)E.buy(s,i)
   if(G.brandWindow(s))G.manage(s,'sponsor',0)
   if(s.health<65)return 0
   const buy=s.energy<65||s.health<83?1:G.track(s)[3]==='Lluvia'||s.tour.mind[1]>40?2:0
   if(s.cash>=G.upgrades[buy].cost*G.factor(s))G.manage(s,'upgrade',buy)
   G.manage(s,'stance',1)
   const values=G.story(s).slice(2).map(([,d])=>{
     const weights={health:.28,mood:.16,rapport:.09,energy:s.energy<75?.37:.11,setup:1.55,
       family:s.family<80?.55:.12,speed:.65,corner:.65,control:.77,[G.track(s)[2]]:1}
     return Object.entries(G.changes(s,d)).reduce((a,[k,n])=>a+n*(weights[k]||0),0)
   })
   return values.indexOf(Math.max(...values))
 }
 if(s.phase==='contract'){
   const team=(G.nextLevel(s)<3?[2,1,0]:[3,4,1,2,0]).find(i=>!G.teamLock(s,i))
   G.bargain(s,team,2)
   return team
 }
 if(s.phase==='practice')return 1
 if(s.phase==='qualifying')return s.energy>=81?1:0
 if(G.segments.includes(s.phase)){
   const f=s.week.forecast
   if(s.phase==='race')s.week.tyre=f.wet?3:J.info(G.trackId(s)).wear<1.04?1:2
   if(s.phase==='chase'&&s.level===5&&f.change)s.week.tyre=f.wet?1:3
   const [safe,push,attack]=G.moves(s)
   if(push.danger>=5&&s.week.pos<4||push.shortfall>=4)return 0
   return s.week.pos>1&&s.energy>60&&attack.danger<=5&&attack.shortfall===0?2:1
 }
 return 0
}
function practice(s,id){
 const d=D.day(s)
 if(s.energy<80)D.task(s,9)
 for(const i of [2,1,0,6,7])D.task(s,i)
 d.done=true
 if(!A.canWork(s))return 0
 const b=s.tour.bikes[s.team],j=[6,0,2,1,7,3,4,5].sort((a,c)=>b[a]-b[c])[0]
 if(s.level>=2&&s.energy>60)E.tuning(s,j)
 const x=s.road
 A.care(s,id)
 if(s.energy>86&&Math.min(...x.strength)<95)A.work(s,id,Number(x.strength[0]>x.strength[1]))
 if(s.energy<86||x.body[2]>20)A.work(s,id,2)
 A.stint(s,id,A.presets[0]);A.report(s,id,A.hint(s,id))
 const opts=[[1,1,1,0],[1,1,1,1],[0,1,1,1]]
 for(const [k,conf] of opts.entries()){
   if(s.energy<57)break
   A.stint(s,id,conf,s.level>=2?[0,3,2][k]:0)
 }
 A.ready(s,id,false)
 return 1
}
function campaigns(rounds,count,policy,mode=1,observe){
 const summary={rounds,count,policy,mode,finish:Array(6).fill(0),titles:0,champion:0,legends:0,races:0,best:0,fall:0,events:Array(7).fill(0),off:0,arcs:new Set(),peakBytes:0}
 for(let seed=1;seed<=count;seed++){
  const s=pilot(seed,rounds,mode)
  let guard=E.total(s)*30
  while(s.phase!=='end'){
   if(--guard<0)throw Error('No se pudo terminar la carrera')
   if(s.beat||G.lives.pending(s)||G.bonds.pending(s)){step(s);continue}
   const id=G.trackId(s),h=H.next(s,id),manage=policy==='box',skilled=policy==='expert'
   if(h)H.act(s,id,h.id,h.k,h.k>1?0:(seed+h.k+h.id)%2)
   if(observe)observe(s)
   let pick=skilled?expert(s):manage?plan(s,4):G.segments.includes(s.phase)?policy==='push'?2:1:0
   if(s.phase==='practice'&&skilled)pick=practice(s,id)
   else if(s.phase==='practice'){
     const d=D.day(s)
     for(const i of [s.energy<68?9:2,s.partner?7:6,0,1,9,6])D.task(s,i)
     d.done=true
     if(!A.canWork(s))pick=0
     else{
       if(manage){
         if(s.level>=2)E.tuning(s,6)
         A.care(s,id)
         if(d.left<2&&s.energy>=81)A.work(s,id,seed%2)
         A.stint(s,id,A.presets[0]);A.report(s,id,A.hint(s,id))
         A.stint(s,id,A.presets[A.hint(s,id)+1],s.level>=2?1+A.hint(s,id)%3:0)
       }else if(!mode)A.care(s,id)
       A.ready(s,id,true)
     }
   }
   if(G.segments.includes(s.phase)){
     const event=G.segment(s,pick).entry.signal
     if(event){
       const answer=skilled?event.id===0&&event.covers||event.id===1&&event.tactic===5?1:event.id===2||event.id===5||event.weak<30?2:1:manage?event.puddle?2:event.covers?1:event.id===0&&event.weak>40?0:1:policy==='push'?0:1
       C.resolve(s,event,answer);summary.events[event.id]++
     }
   }
   G.choose(s,pick)
  }
  const k=G.legacy(s)
  summary.titles+=k.gp
  summary.finish[s.level]++
  summary.champion+=Number(k.gp>0)
  summary.legends+=Number(k.verdict==='Leyenda')
  summary.races+=s.history.length
  summary.fall+=s.history.filter(r=>r.crash).length
  summary.off+=s.history.filter(r=>r.skip).length
  summary.best+=k.wins
  for(const c of s.road.chapters)if(c.closed)summary.arcs.add(c.id)
  const raw=P.encode(s)
  summary.peakBytes=Math.max(summary.peakBytes,Buffer.byteLength(raw))
  const restored=P.decode(raw)
  assert.deepEqual(JSON.parse(JSON.stringify(film.sequence(s))),JSON.parse(JSON.stringify(film.sequence(restored))))
 }
 return {...summary,arcs:summary.arcs.size}
}
module.exports={pilot,to,step,paired,campaigns}
if(require.main===module){
 const count=Number(process.argv[2]||4)
 console.log(JSON.stringify(paired(count)))
 for(const rounds of [4,9,22])for(const policy of ['base','box','expert','push'])
  console.log(JSON.stringify(campaigns(rounds,count,policy)))
}
