// Cada estrategia recorre las mismas semillas. Ninguna consulta futuras tiradas.
const G=require('./engine.js')
function plan(s,tactic){
  const managed=tactic>=3, adaptive=tactic===4
  if(s.phase==='life')return 0
  if(s.phase==='event'){
    if(managed){
      const buy=s.health<72||s.energy<48?1:0
      if(s.cash>=G.upgrades[buy].cost*G.factor(s))G.manage(s,'upgrade',buy)
      if(s.level>=3)G.manage(s,'stance',adaptive&&s.tension<60?2:1)
    }
    if(!adaptive)return (s.seed+s.history.length)%3
    if(s.health<65)return 0
    const values=G.story(s).slice(2).map(([,delta])=>{
      const d=G.changes(s,delta)
      const weights={health:.2,mood:.12,rapport:.07,energy:.11,setup:1.4,family:s.family<80?.55:.12,
        speed:.65,corner:.65,control:.65,[G.track(s)[2]]:1}
      return Object.entries(d).reduce((a,[k,n])=>a+n*(weights[k]||0),0)
    })
    return values.indexOf(Math.max(...values))
  }
  if(managed&&G.brandWindow(s))G.manage(s,'sponsor',0)
  if(s.phase==='practice')return s.health<65?0:adaptive&&s.energy<50?0:managed?1:2
  if(s.phase==='qualifying')return managed?1:0
  if(G.segments.includes(s.phase)){
    if(!managed)return tactic
    const attack=G.moves(s)[2]
    return adaptive&&s.level>=3&&attack.danger<=8&&s.energy>38&&attack.shortfall<7?2:1
  }
  if(s.phase==='contract'&&managed){
    const id=(G.nextLevel(s)<3?[2,1,0]:[3,1,4,2,0]).find(i=>!G.teamLock(s,i))
    if(adaptive&&id===3)G.bargain(s,id,2)
    return id
  }
  return 0
}
function simulate(tactic,count=1000){
  const summary={tactic:['Conservar','Constante','Al límite','Gestión','Adaptativa'][tactic],careers:count,
    levels:[0,0,0,0,0,0],gp:0,titles:0,legends:0,crashes:0,absences:0}
  for(let seed=1;seed<=count;seed++){
    const s=G.create(seed),E=G.script.E
    G.lives.init(s);E.init(s)
    while(s.phase!=='end'){
      if(G.lives.pending(s)){G.lives.act(s,seed%2);G.lives.act(s,0);G.lives.finish(s);continue}
      const call=G.bonds.pending(s)
      if(call)G.respond(s,call.n,seed%2)
      if(s.phase==='practice'&&tactic===4)E.tuning(s,6)
      const move=plan(s,tactic)
      G.advance(s,E.grounded(s)&&s.phase==='practice'?0:move)
    }
    const l=G.legacy(s)
    summary.levels[s.level]++
    summary.gp+=Number(s.level===5)
    summary.titles+=Number(l.gp>0)
    summary.legends+=Number(l.verdict==='Leyenda')
    summary.crashes+=s.history.filter(r=>r.crash).length
    summary.absences+=s.history.filter(r=>r.skip).length
  }
  return summary
}
if(require.main===module)for(let i=0;i<5;i++)console.log(simulate(i))
module.exports={plan,simulate}
