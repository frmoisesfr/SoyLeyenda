// Trazados ficticios compartidos por el calendario y el directo.
const Timing=(()=>{
  const game=typeof module==='undefined'?Game:require('./engine.js')
  const paths=[
    'M49 103L154 103Q166 103 172 95L196 65Q201 55 189 52L162 48Q154 46 153 38L151 25Q150 14 140 18L110 34Q104 38 107 45L117 60Q122 68 111 71L88 75Q78 77 76 69L72 52Q70 42 61 48L19 76Q10 83 21 86L38 89Q46 90 43 96Q40 102 49 103Z',
    'M31 95L170 95Q182 95 183 85L195 53Q200 40 185 40L150 40L135 21Q129 14 123 26L114 45L84 41Q75 40 71 50L59 73L25 79Q10 89 31 95Z',
    'M28 103L80 96Q94 94 88 84L75 66Q70 60 80 57L104 50L138 77Q153 85 168 65L192 36Q200 22 185 20L114 21Q101 21 96 28L79 42L47 38Q21 39 15 75Q10 105 28 103Z',
    'M29 91L180 91Q205 90 195 76L166 47Q156 38 149 51L141 64L117 44L119 22Q117 14 108 19L67 45L45 42Q37 43 39 55L47 72L25 78Q12 86 29 91Z',
    'M23 100H165Q199 100 194 83L180 33Q177 19 161 19L137 20Q123 20 130 34L149 65Q155 76 139 76L109 66Q101 63 98 50L93 24Q91 13 79 21L50 40Q41 46 54 54L75 66Q86 73 66 77L23 84Q6 91 23 100Z',
    'M24 99H89Q101 99 111 92L136 75L157 82Q172 86 177 72L194 34Q198 18 178 20L131 26L114 48Q104 58 99 44L92 23Q87 12 75 22L57 43L35 40Q18 37 19 50L56 73L23 84Q8 91 24 99Z',
    'M31 101H147Q160 101 157 91L148 72Q141 59 159 56L188 50Q200 47 191 35L174 20Q164 12 155 23L131 48Q122 56 116 44L110 30Q106 21 94 23L48 31Q31 34 39 44L72 61Q86 70 68 75L25 84Q9 95 31 101Z',
    'M26 98H111Q123 98 118 84L111 68Q106 56 120 56H150Q160 56 160 68L158 89Q157 102 171 99L186 94Q194 92 194 78L188 32Q187 22 174 22H93Q80 22 80 37L82 57Q83 68 70 67L51 64Q41 62 43 51L47 33Q48 21 33 23Q19 25 19 38L16 84Q14 98 26 98Z'
  ]
  const line=[[97,103],[79,95],[76,96],[77,91],[71,100],[72,99],[79,101],[74,98]]
  paths.push(...(typeof module==='undefined'?Pistas:require('./pistas')).paths)
  while(line.length<paths.length)line.push([74,103])
  // Cada punto de control guarda la diferencia respecto al líder en ms.
  // Los tramos ya disputados en 0.3 solo conservaban la del jugador.
  function checkpoint(entry,grid){
    const order=entry?.order||grid.map(r=>r.id)
    const gaps=[]
    order.forEach((id,i)=>{
      const p=entry?.pos-1
      const fallback=p>0&&i<=p?entry.gap*i/p:(entry?.gap||0)+(i-(p||0))*260
      gaps[id]=entry?.gaps?.[i]??fallback
    })
    return {order,gaps}
  }
  function sector(a,b,t){
    const gaps=a.gaps.map((ms,id)=>ms+(b.gaps[id]-ms)*t)
    const order=t===0?a.order:t===1?b.order:
      [...a.order].sort((i,j)=>gaps[i]-gaps[j])
    const offset=gaps[order[0]]
    return {order,gaps:gaps.map(n=>n-offset)}
  }
  // Detectar los cruces de las trayectorias por sector hace que no se
  // pierdan adelantamientos al acelerar el reloj o saltar fotogramas.
  function crossings(a,b){
    const passes=[]
    for(let i=0;i<12;i++){
      const loser=a.order[i]
      for(const winner of a.order.slice(i+1)){
        if(b.order.indexOf(winner)>b.order.indexOf(loser))continue
        const before=a.gaps[winner]-a.gaps[loser],after=b.gaps[loser]-b.gaps[winner]
        const t=before+after?before/(before+after):.5
        const pos=sector(a,b,Math.min(1,t+.000001)).order.indexOf(winner)+1
        passes.push({t,winner,loser,pos})
      }
    }
    return passes.sort((x,y)=>x.t-y.t)
  }
  function build(s,entry){
    const w=s.week,part=w.log.length,total=game.laps(s)
    const cuts=[0,Math.ceil(total/2)-1,total-1,total]
    const start=cuts[part],end=entry.crash?start+(entry.v22?entry.frames.length:2)/3:cuts[part+1]
    const first=checkpoint(w.log.at(-1),w.grid)
    if(entry.v22&&!part)first.order.forEach((v,i)=>first.gaps[v]=!v&&w.pit?4300:i*90)
    const last=checkpoint(entry,w.grid)
    if(entry.crash){
      // Hasta la caída el piloto sigue rodando en el grupo.
      last.order=[...last.order]
      last.order.splice(entry.from-1,0,0)
      last.gaps[0]=entry.from===1?0:last.gaps[last.order[entry.from-2]]+.01
    }
    const count=Math.round(3*(end-start))
    const nodes=[first],events=[]
    const wet=game.track(s)[3]==='Lluvia'
    const lapMs=w.grid[0].ms+1200
    for(let k=1;k<=count;k++){
      const t=k/count
      let node=entry.frames?.[k-1]||last
      if(!entry.frames&&k<count){
        const blend=part===0?Math.sqrt(t):t
        const noise=(wet?390:290)*Math.sin(Math.PI*t)
        const times=first.gaps.map((ms,id)=>{
          const attack=game.roll(s,500+(start*3+k)*12+id)-.5
          return ms+(last.gaps[id]-ms)*blend+noise*attack
        })
        const min=Math.min(...times)
        node={order:first.order.slice().sort((i,j)=>times[i]-times[j]),gaps:times.map(n=>n-min)}
      }
      const prev=nodes.at(-1)
      nodes.push(node)
      const crosses=node.apex?
        crossings(prev,node.apex).map(p=>({...p,t:p.t/2})).concat(crossings(node.apex,node).map(p=>({...p,t:.5+p.t/2}))):
        crossings(prev,node)
      for(const pass of crosses){
        if(entry.fall&&k===count&&(!pass.winner||!pass.loser))continue
        events.push({...pass,at:start+(k-1+pass.t)/3,sector:(k-1)%3+1,lap:start+Math.ceil(k/3)})
      }
    }
    function sample(at){
      const raw=Math.max(0,Math.min(count,(at-start)*3))
      const elapsed=Math.abs(raw-Math.round(raw))<1e-8?Math.round(raw):raw
      const i=Math.min(count-1,Math.floor(elapsed))
      const apex=nodes[i+1].apex,u=elapsed-i
      const frame=apex?(u<.5?sector(nodes[i],apex,u*2):sector(apex,nodes[i+1],u*2-1)):sector(nodes[i],nodes[i+1],u)
      const done=at>=end
      const lap=Math.min(Math.floor(at)+1,Math.ceil(end))
      if(done&&entry.crash)frame.order=entry.order
      const pos=frame.order.indexOf(0)+1
      const initial=entry.set!=null&&w.log.length&&entry.set!==w.log.at(-1).set?100:w.grip
      const info=nodes[i+1]
      const grip=entry.v22?Math.round((nodes[i].grip??initial)+(info.grip-(nodes[i].grip??initial))*(elapsed-i)):Math.round(initial+(entry.grip-initial)*elapsed/count)
      return {...frame,wet:info.wet??wet,lap,pos,done,at,grip,...(entry.v22?{rain:info.rain,light:info.light,zone:info.zone,metric:entry.trace[i],part:elapsed-i}:{})}
    }
    return {events,sample,start,end,total,lapMs,entry,wet}
  }
  const seconds=ms=>(ms/1000).toFixed(3).replace('.',',')+' s'
  function commentary(s,run,names){
    const {events,sample,start,end,total,entry,wet}=run
    const feed=[]
    const rival=game.rivalId(s)
    const who=id=>id?names[id]:'Tú'
    const add=(at,lap,text,kind='Vuelta')=>feed.push({at,lap,text,kind})
    for(let i=start;i<end;i++){
      const lap=i+1
      const {pos,gaps,order,grip,wet:currentWet}=sample(i)
      const front=order[pos-2],back=order[pos]
      const leader=who(order[0])
      const closest=order.slice(1).map((id,j)=>({id,front:order[j],p:j+2,time:gaps[id]-gaps[order[j]]})).sort((a,b)=>a.time-b.time)[0]
      const reach=front!==undefined?gaps[0]-gaps[front]:gaps[back]
      const target=front??back
      const diff=seconds(reach)
      const prev=sample(Math.max(start,i-1))
      const gain=Math.round(prev.gaps[0]-gaps[0])
      const net=prev.pos-pos
      const topics=[
        pos===1?'Mandas en pista. '+who(back)+' te sigue a '+diff+'.':who(front)+' está a '+diff+'. '+(reach<350?'Estás a rueda. Busca el rebufo.':'Toca recortar en las frenadas.'),
        who(order[1])+' persigue '+(order[0]?'a '+leader:'tu moto')+' a '+seconds(gaps[order[1]])+'. '+(gaps[order[1]]<300?'¡Hay pelea por la victoria!':'El grupo se estira.'),
        (order.indexOf(rival)<pos-1?'Tu rival, '+who(rival)+', te saca ':'Llevas a '+who(rival)+' por detrás, a ')+seconds(Math.abs(gaps[0]-gaps[rival]))+'.',
        currentWet?'La pista sigue mojada. Queda un '+grip+' % de goma para buscar una línea con agarre.':'El muro te marca P'+pos+'. Con un '+grip+' % de neumático, '+(grip<40?'toca cuidar la salida de curva.':'todavía puedes apretar.'),
        pos>1&&Math.abs(gain)>20?(gain>0?'Le recortas ':'Cedes ')+seconds(Math.abs(gain))+' '+(gain>0?'al líder.':'respecto a la cabeza.')+' Sigues en la lucha en P'+pos+'.':
          pos===1?'Marcas el ritmo. '+who(target)+' busca tu aspiración a '+diff+'.':'La referencia es '+who(target)+'. Solo os separan '+diff+'.',
        'La pelea más ajustada está en P'+(closest.p-1)+'. '+who(closest.front)+' y '+who(closest.id)+' pasan separados por '+seconds(closest.time)+'.',
        back===undefined?'Cierras el grupo. '+who(front)+' sigue a tiro si recortas '+diff+'.':who(back)+' te sigue a '+seconds(gaps[back]-gaps[0])+'. '+(gaps[back]-gaps[0]<330?'Cuidado con el interior.':'Puedes concentrarte en tu trazada.'),
        pos<=3?'Estás en el podio provisional. La diferencia entre tercero y cuarto es de '+seconds(gaps[order[3]]-gaps[order[2]])+'.':
          'El podio lo cierra '+who(order[2])+'. Te separan '+seconds(gaps[0]-gaps[order[2]])+' de la tercera plaza.',
        'Quedan '+(total-i)+' vueltas. '+(pos===1?'El muro te pide que administres la ventaja de '+diff+'.':'Sigues a '+seconds(gaps[0])+' de la cabeza. El box señala el neumático, queda un '+grip+' %.')
      ]
      const opening=i===0?'¡Se apaga el semáforo! Sales desde P'+pos+'. '+(wet?'La primera frenada llega bajo la lluvia.':'El grupo se cierra camino de la primera curva.'):
        lap===total?'¡Última vuelta! '+(pos===1?'Defiendes el liderato ante '+who(back)+'.':'Tienes a '+who(front)+' a '+diff+'.')+' Tu apuesta es «'+entry.name+'».':
        'Desde el muro confirman tu maniobra. «'+entry.name+'». '+topics[0]
      const recap=net?'En la vuelta anterior '+(net>0?'ganaste ':'perdiste ')+Math.abs(net)+(Math.abs(net)===1?' puesto.':' puestos.')+' Ahora ruedas en P'+pos+'.':null
      add(i,lap,i===start?opening:recap||topics[(i+s.round+s.season)%topics.length])
      const moves=events.filter(e=>e.lap===lap)
      for(const pass of moves){
        const {winner,loser,sector,pos:p}=pass
        const zone=entry.v22?'en '+game.A.zone(game.trackId(s),pass.sector-1).name:['al frenar en el primer sector','en la zona enlazada','en el último sector'][sector-1]
        const text=winner===0?'¡Pasas a '+who(loser)+' '+zone+'! '+(p===1?'Te pones en cabeza.':'Subes a P'+p+'.'):
          loser===0?who(winner)+' te supera '+zone+'. Caes a P'+(p+1)+'.':
          who(winner)+' adelanta a '+who(loser)+' '+zone+' y '+(p===1?'toma el mando.':'se coloca en P'+p+'.')
        add(pass.at,lap,text,winner===0?'Adelantas':loser===0?'Te superan':p===1?'Nuevo líder':'Adelantamiento')
      }
    }
    if(entry.v22&&entry.flash){
      const f=entry.flash,z=game.A.zone(game.trackId(s),f.index)
      const step=entry.frames[f.index],p=step.order.indexOf(0)+1
      const msg=game.C.incidents[f.id][f.pick+1]+' en '+z.name+'. '+(step&&f.target?
        (step.gaps[0]>step.gaps[f.target]?who(f.target)+' sigue por delante.':'Tienes a '+who(f.target)+' detrás.'):'El muro te marca P'+p+'.')
      if(f.at+1/3<end-1e-6)add(f.at+1/3,Math.floor(f.at)+1,msg,'Tu maniobra')
    }
    const finish=sample(end)
    const text=entry.fall?'¡Caída en '+game.A.zone(game.trackId(s),entry.fall.sector-1).name+'! '+entry.fall.cause+'.':entry.crash?'¡Caída en el segundo sector! Quedas fuera de carrera.':
      end===total?(finish.pos===1?'¡Victoria! Cruzas la meta con '+seconds(finish.gaps[finish.order[1]])+' de ventaja.':
      'Bandera a cuadros. Gana '+who(finish.order[0])+'. Terminas en P'+finish.pos+' a '+seconds(finish.gaps[0])+'.'):
      'El muro te marca P'+finish.pos+'. '+(end===total-1?'Queda una vuelta. Decide cómo afrontar el final.':'Llega el momento de ajustar la estrategia.')
    add(end,Math.ceil(end),text,entry.crash?'Caída':end===total?'Meta':'Decisión')
    for(const [k,text] of entry.flags||[])add(k/3,1+Math.floor(k/3),text,"Dirección de carrera")
    return feed.sort((a,b)=>a.at-b.at)
  }
  return {paths,line,build,commentary,seconds}
})()
if(typeof module!=='undefined')module.exports=Timing
