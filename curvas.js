// Simulación local por zonas. Se proyecta el tramo sin modificar la partida.
// Al elegir, solo se vuelve a calcular lo que aún no ha sucedido.
const Curvas=(()=>{
 const A=typeof module==='undefined'?Asfalto:require('./asfalto')
 const E=typeof module==='undefined'?Era:require('./era')
 const {clamp,rng,draw}=E
 const incidents=[
  ['A tiro de la rueda','Apurar por dentro','Cruzar la trazada','Mantener la presión','Reservar goma'],
  ['Una moto a tu espalda','Cerrar el interior','Preparar la salida','Sostener tu línea','Ceder y buscar su rueda'],
  ['El asfalto cambia','Pisar el interior','Seguir el carril limpio','Evitar los charcos','Levantar y observar'],
  ['La goma pierde apoyo','Mantener la inclinación','Enderezar antes','Dosificar el gas','Enfriar el neumático'],
  ['La moto da tirones','Mantener el régimen','Subir una marcha','Reducir el empuje','Cerrar el gas y escuchar'],
  ['Te pesan los brazos','Aguantar la frenada','Cambiar los apoyos','Soltar tensión','Recuperar el aliento'],
  ['Reconoces la curva','Atacar la referencia','Buscar otra línea','Repetir lo entrenado','Darte margen']
 ]
 function rubber(set,hot=false){
   const t=(set===3?54:76)+(hot?6:0)
   return [100,100,t,t+2,100,100,100,100]
 }
 const grip=g=>E.clamp((g[0]+g[1])/2)
 const cost=(set,c)=>set===3?(!c.wet?Math.max(120,630-c.water*22):25-c.water*.8):
    c.wet?Math.max(135,c.lane*24+98):c.water*6
 function feel(t,set,z,c){
   const side=z.left?4:5,ideal=set===3?66:92
   const weak=Math.min(t[side],t[side+2],t[0],t[1])
   const temp=Math.max(0,Math.abs(t[2]-ideal)-12)+Math.max(0,Math.abs(t[3]-ideal)-12)
   const slide=cost(set,c)
   return {weak,temp,slide,loss:Math.round(temp*2.7+Math.max(0,35-weak)*6+slide+
     (set===0?(weak>46?-55:135):set===2?(weak>64?44:-45):0))}
 }
 function rollTyre(t,set,z,c,base,extra,pace,control){
   const side=z.left?4:5,scalar=[1.11,1,.9,c.wet?.97:1.55][set],v=Math.max(.06,base*scalar)
   const front=Math.max(0,v*(.66+z.brake/238+.12*Number(z.kind===0))+extra[0])
   const back=Math.max(0,v*(.64+z.drive/218+.13*Number(z.kind===2))+extra[1])
   t[0]=Math.max(0,t[0]-front);t[1]=Math.max(0,t[1]-back)
   for(let j=4;j<8;j++){
     const n=j===side||j===side+2
     t[j]=Math.max(0,t[j]-(n?1.38:.48)*(j<6?front:back))
   }
   for(let j=2;j<=3;j++){
     const heat=(set===3?63:85)+c.temp*.35-c.water*.28+pace*3+(j===2?z.brake:z.drive)/11-control
     t[j]=Math.max(30,Math.min(135,t[j]+(heat-t[j])*.19+extra[j-2]*.94))
   }
 }
 const roundTyre=t=>t.map(x=>Math.round(x*100)/100)
 function context(s,entry,z,c,part,j,lo,before,gaps,riders,t,malfunction,effort){
   const p=before.indexOf(0),ahead=before[p-1],behind=before[p+1],n=E.now(s)
   const front=ahead?gaps[0]-gaps[ahead]:1e6,back=behind?gaps[behind]-gaps[0]:1e6
   const caution=(s.road.fear[z.id]||0),strain=A.strain(s),tyre=feel(t,s.week.tyre,z,c)
   const possible=front<=z.room&&front>=0,defend=back<=z.room*.85&&back>=0
   let id=-1
   if(malfunction)id=4
   else if(caution>20&&s.road.week.work!==4)id=6
   else if(effort>45&&draw(s,18010+lo*3+j,6)===0)id=5
   else if(possible&&(!defend||front<=back*1.35||part===2))id=0
   else if(defend)id=1
   else if((strain>38||s.energy<31||effort>34)&&draw(s,18010+lo*3+j,4)===0)id=5
   else if(c.puddle||c.water>12&&c.lane<12)id=2
   else if(tyre.weak<30||tyre.temp>12)id=3
   else if(strain>54||s.energy<26||effort>61)id=5
   if(id<0)return
   const mode=s.week.experience??s.road.mode
   const previous=s.week.log.at(-1)?.flash
   const repeat=previous?.id===id||s.history.at(-1)?.week?.log?.[part]?.flash?.id===id
   if(id!==6&&id!==4){
     // No detener cada vuelta por el mismo desgaste o la misma mancha de lluvia.
     const limit=mode===0?(id<2?(part===2?85:35):part===2?18:0):mode===1?(id<2?82:55):96
     if(draw(s,78800+part*20+id,100)>=limit-(repeat?24:0))return
     if(id>1&&previous?.id===id)return
   }
   const target=(id===0?ahead:id===1?behind:0),r=target?riders[target]:null
   const read=r?A.reading(s,r.key,z):[0,0]
   const pair=r?.key==='p2'&&(s.road.week.duo===1||s.road.duo&&s.road.week.duo!==2)
   const covers=!!(r&&(pair||read[0]>read[1]||r.type===1&&read[0]===read[1]))
   const gap=target?Math.round(id===0?front:back):0
   const detail=[
     covers?pair?'Reconoce la referencia que le enseñaste en los libres. Cierra el interior.':read[0]?'Recuerda tus ataques por dentro. Protege el vértice.':'Frena muy tarde y protege el interior.':
       read[1]?'Se ha aprendido tu cruce de trazada y prepara la salida.':'Ha dejado espacio junto al piano.',
     r?.type===5?'Se está colocando por fuera.':'Se asoma justo al cortar gas.',
     c.puddle?'Hay un charco por dentro. El grupo ha limpiado una franja.':'Se abre una franja de asfalto con más agarre.',
     t[0]<t[1]?'Pierdes precisión al soltar el freno.':'La rueda trasera patina cuando abres gas.',
     'El motor ha fallado al acelerar. El cuentavueltas oscila.',
     'La tensión te impide cambiar de dirección con soltura.',
     'Aquí te fuiste al suelo aquella vez. Tu mirada se queda en la marca.'
   ][id]
   return {v22:1,n,id,part,turn:entry.choice,at:lo+j/3,index:j,zone:z.id,target,gap,detail,
     covers,pair,ahead:ahead||0,behind:behind||0,front:ahead?front:0,back:behind?back:0,water:c.water,lane:c.lane,puddle:c.puddle,weak:Math.round(tyre.weak),bias:Math.round(t[1]-t[0])||0,
     reads:read[1],tactic:r?.type??0}
 }
 function effect(s,e,i){
   const z=A.zone(Math.floor(e.zone/3),e.zone%3),lab=s.week.lab||{conf:A.presets[0],part:0}
   const [f,c,t,g]=lab.conf,brake=(z.brake-70)*2+f*21-c*3,drive=(z.drive-70)*2+t*19+g*6
   const threat=Math.round(e.gap*.23),water=e.water,weak=Math.max(0,42-e.weak)
   const onLine=water-e.lane,wet=e.puddle?130+water:water*1.1
   const hall=e.covers?166:0,boon=e.pair?44:0,side=e.tactic===5
   const times=[
     [-189-brake+hall+wet+weak*4+threat,-96-drive-hall*.71-boon+e.reads*48+threat+weak*1.5-onLine,-35-c*8-e.gap*.12,72+z.drive],
     [side?92:-114-brake+weak*3+wet,-89-drive-(side?77:0)+weak*2+threat,-34-c*9-onLine,95+e.gap*.8],
     [wet*1.4-brake-36,-34-drive-onLine*2+weak*3,-11-z.room*.15-onLine,90+water*.73],
     [-98-c*12+weak*6+wet,-61-drive-Math.max(0,-e.bias)*3+weak,-38+weak*.6+e.bias,109+z.tilt],
     [rng(s,77200+e.zone)<.52?425:40,52-g*16,73-z.drive*.41,136+z.brake],
     [-102-brake+A.strain(s)*2,26-c*10-A.strain(s)*.7,11-z.tilt*.8,118+z.drive*.64],
     [-177-brake+wet+weak*3,-61-c*16+z.bump*36,-39-(s.road.week.work===4?72:0),99+z.brake*.48]
   ]
   const risk=[1.95,.93,.58,.23][i]*(i===0?1+wet/165+Number(e.covers)*.65+weak/35:1)
   const deltas=[[2.3,.9],[.25,1.3],[0,-.55],[-2,-2.5]][i]
   const ms=Math.round(times[e.id][i]+(draw(s,90600+e.zone*4+i,33)-16))
   return {ms,risk,wear:Math.round(deltas[0]+deltas[1]),deltas}
 }
 function resolve(s,e,pick){
   const w=s.week
   if(!w||!A.active(s)||!e?.v22||!A.int(pick,0,3)||e.n!==E.now(s)||w.log.length!==e.part||
      w.flashes?.[e.part]||!A.int(e.id,0,incidents.length-1)||!A.int(e.zone,0,65))return
   w.flashes??={}
   return w.flashes[e.part]={...e,pick,...effect(s,e,pick)}
 }
 function opponent(r,z,c,lap,down,press,attack,learned){
   const type=r.type
   const gain=[c.wet?84:-4,z.kind===0?59:-10,press?-64:lap>.8?38:14,
     z.kind===2?53:-9,lap>.68?49:-10,attack&&z.room>=230?72:-3][type]
   return Math.round(gain+(attack&&down<175?14:0)+(press?Math.min(38,(learned[0]+learned[1])*10):0))
 }
 function instruments(s,z,c,t,amount,tow,pace,choice,conf){
   const [f,a,r,g]=conf,wet=c.water/100
   const braking=clamp(z.brake+pace*1.4+f*3-wet*12+(choice===0?7:0))
   const throttle=clamp(z.drive+pace*1.4+r*3-wet*16+(choice===1?6:0))
   const lean=Math.round((z.left?-1:1)*Math.min(64,(z.tilt+a*1.5-wet*10)*(1+pace*.01)))
   const speed=Math.max(35,Math.round((104+s.level*39+g*3+tow*6)*(1-wet*.14)*(1-amount*.00015)*(1+(throttle-braking)*.0024)))
   return [speed,braking,throttle,lean,Math.min(6,1+Math.floor(speed/(23+s.level*6))),Math.round(t[2]),Math.round(t[3]),Math.round(t[0]),Math.round(t[1]),c.water,c.lane]
 }
 function run(s,entry,report,field,laps,id){
   const w=s.week,road=s.road,part=w.log.length,prev=w.log.at(-1),f=w.forecast
   const lo=[0,Math.ceil(laps/2)-1,laps-1][part],hi=[Math.ceil(laps/2)-1,laps-1,laps][part]
   const flash=w.flashes?.[part],count=(hi-lo)*3
   const ids=w.grid.map(x=>x.id),team=id=>s.tour.bikes[id?riders[id].team:s.team]
   const riders=[null,...field.map(o=>A.driver(s,o.id))]
   const mate=field.find(o=>riders[o.id].team===s.team)?.id||1
   const base=[w.base.total+report.day+report.practice+entry.pace,...field.map(o=>o.score)]
   let order=prev?.order||ids
   const gap=[]
   ids.forEach((v,j)=>gap[v]=prev?prev.gaps[prev.order.indexOf(v)]:(v===0&&w.pit?4300:j*90))
   const swap=part>0&&prev.set!==w.tyre,compound=ids.map((_,i)=>i===0?w.tyre:((f.change&&part>0&&s.level===5&&i%4!==0?!f.wet:f.wet)?3:i%3))
   const rubbers=compound.map((set,i)=>prev?.stock?.[i]&&prev.compound[i]===set?prev.stock[i].slice():rubber(set,!!part))
   const flags=[],frames=[],moments=[],splits=[],comparison=[],trace=[],refTrace=[]
   const incident=rng(s,9995),alert=3+draw(s,715,Math.max(1,laps*3-5))
   const lab=w.lab||{conf:A.presets[0],part:0},style=A.style(s),fatigue=A.strain(s)
   const ref=w.grid.find(x=>!x.id).ms/3,initial=grip(rubbers[0])
   const stepWear=Math.max(.1,entry.wear/(count||1)),pilot=s.road.week
   let signal=null,fall=null
   for(let j=0;j<count;j++){
     const k=lo*3+j,z=A.zone(id,k),c=A.climate(s,id,k,laps,f),pct=k/(laps*3)
     const flag=k===alert&&incident<.22?(incident<.035?'Roja':'Amarilla'):''
     const change=part===1&&!j&&f.change&&s.level===5
     if(flag)flags.push([k,flag==='Roja'?'Bandera roja · Reagrupamiento y nueva salida':'Bandera amarilla · Prohibido adelantar'])
     const prior=frames.at(-1)||prev?.frames.at(-1)
     if(prior&&prior.wet!==c.wet)flags.push([k,z.name+(c.wet?' · Hay agua sobre la trazada':' · La línea se está secando')])
     const effort=A.exertion(s,part,pct)
     const problem=rng(s,85000+k)<(100-team(0)[6])/7500
     if(!signal&&j>0&&!flag&&!change&&(problem||j>=1+draw(s,88220+part,Math.max(1,Math.floor(count*.32)))))
       signal=context(s,entry,z,c,part,j,lo,order,gap,riders,rubbers[0],problem,effort)
     const move=flash&&signal&&flash.index===j&&flash.id===signal.id&&flash.turn===entry.choice&&flash.target===signal.target&&flash.zone===z.id?flash:null
     if(move)entry.flash=move
     const times=[],apex=[],p=order.indexOf(0)
     for(const [pos,i] of order.entries()){
       const player=i===0,rider=riders[i],set=compound[i],tyre=rubbers[i],b=team(i),front=order[pos-1],rear=order[pos+1]
       const away=pos?gap[i]-gap[front]:Infinity,behind=pos<11?gap[rear]-gap[i]:Infinity
       const tow=away<380,defend=behind<190,attack=away<z.room
       const rnd=x=>rng(s,10000+k*120+i*10+x)
       const gripNow=feel(tyre,set,z,c)
       const equipment=(b[[2,1,0][z.kind]]-50)*1.5+(c.wet?b[3]-50:0)+(b[4]-50)*f.wind/80+(b[5]-50)*.5
       const fear=player?road.fear[z.id]||0:0
       const learned=player?null:A.reading(s,rider.key,z)
       const natural=player?A.tuneValue(z,lab.conf,lab.part)+[z.kind===0?28:-6,18,4,attack?32:0,c.wet?49:-4,0][style<0?5:style]
         :opponent(rider,z,c,pct,away,defend,attack,learned)
       const tired=(player?Math.max(0,55-s.energy)+fatigue*.37+Math.max(0,effort-38)*.7:draw(s,611+i,25)+11)*pct
       const aimed=player&&move
       const error=rnd(1)<(.004+c.water*.00012+Math.max(0,26-gripNow.weak)*.0004+(player?(100-s.tour.mind[3])/16000:rider.type===2&&defend?.019:0))
       let loss=error?430+rnd(2)*870:0
       if(player&&problem||!player&&rnd(3)<(100-b[6])/90000){
         loss+=player?380:1900
         flags.push([k,player?'Fallo de encendido · Pierdes potencia':'Un rival pierde potencia'])
       }
       if(player&&error&&entry.choice===2&&rnd(4)<.42&&!flag){
         loss+=3000;flags.push([k,'Límites de pista · Vuelta larga +3 s'])
       }
       if(!j&&((player&&swap)||(!player&&change&&i%4!==0)))loss+=14500
       const speed=player?entry.pace:(rider.type===4&&pct<.65?-1:1)
       const towMs=tow?(z.kind===2?-86:17):0
       const insight=player&&(pilot.duo===1||road.duo&&pilot.duo!==2)&&front&&riders[front].key==='p2'&&attack?26:0
       const pace=(base[0]-base[i])*10+(rnd(0)-.5)*(c.wet?368:278)+gripNow.loss+loss+towMs+tired-equipment-natural+
           fear*.92-(defend?23:0)+(aimed?move.ms:0)-insight+z.altitude*.32
       times[i]=flag==='Roja'?pos*105:Math.round(gap[i]+pace)
       if(flag==='Amarilla'&&pos)times[i]=Math.max(times[i],times[front]+21)
       const actual=flag==='Roja'?320:times[i]-gap[i]
       // El paso por el vértice conserva la referencia de frenada y el cruce al acelerar.
       const entryLine=aimed?[-62,63,7,19][move.pick]:player?(lab.conf[2]-lab.conf[0])*13:
          [0,-19,7,18,0,9][rider.type]
       apex[i]=Math.round((gap[i]+times[i])*.5+(flag?0:entryLine+Math.round((rnd(5)-.5)*20)))
       if(i===mate){
         comparison.push(Math.round(ref+actual))
         const cfg=[[0,1,1,0],[2,0,-1,0],[1,1,0,0],[0,-1,2,1],[-1,1,1,0],[0,2,0,-1]][rider.type]
         refTrace.push(instruments(s,z,c,tyre,gripNow.loss+actual*.34,Number(tow),speed,attack?0:defend?1:null,cfg))
       }
       if(player){
         const metric=instruments(s,z,c,tyre,gripNow.loss,Number(tow),speed,move?.pick,lab.conf)
         trace.push(metric)
         splits.push(Math.round(ref+actual))
         const riskScale=(.73+z.bump*.3+fear*.004+c.water*.0027+Math.max(0,30-gripNow.weak)*.017+
             Math.max(0,Math.max(fatigue,effort)-45)*.004+gripNow.slide*.00038-(style===1?.06:style===4&&c.wet?.17:0))*(aimed?move.risk:1)
         const risk=1-Math.pow(1-Math.min(.94,entry.danger/100*riskScale),1/count)
         if(!flag&&rnd(9)<risk){
           const cause=aimed&&move.pick===0&&move.covers?'No quedaba hueco en la frenada':c.puddle?'La rueda pisa un charco':
             gripNow.weak<27?'La goma deja de sujetar la moto':Math.max(fatigue,effort)>60?'El cansancio retrasa la corrección':z.kind===2?'Pierdes la rueda trasera al abrir gas':'Pierdes el apoyo delantero'
           fall={zone:z.id,lap:lo+1+Math.floor(j/3),cause,sector:k%3+1}
         }
       }
       rollTyre(tyre,set,z,c,player?stepWear:(rider.type===4?67:82)/(laps*3),aimed?move.deltas:[0,0],speed,player?lab.conf[2]:0)
     }
     const next=ids.slice().sort((a,b)=>times[a]-times[b]||order.indexOf(a)-order.indexOf(b))
     const p2=next.indexOf(0)
     const midOrder=order.slice().sort((a,b)=>apex[a]-apex[b])
     const middle={order:midOrder,gaps:apex.map(t=>t-apex[midOrder[0]])}
     if(p!==p2&&!flag&&!fall){
       const victim=p2<p?order.slice(0,p).reverse().find(i=>next.indexOf(i)>p2):order.slice(p+1).find(i=>next.indexOf(i)<p2)
       if(victim)moments.push([p2<p?0:1,k,z.id,p+1,p2+1,victim,gap[0]-gap[victim],times[0]-times[victim],Number(c.wet),move?.pick??-1,apex[0]-apex[victim]])
     }
     if(fall)moments.push([2,k,z.id,p+1,0,0,0,0,Number(c.wet),move?.pick??-1,0])
     else if(move&&p===p2)moments.push([3,k,z.id,p+1,p2+1,move.target,move.target?gap[0]-gap[move.target]:0,move.target?times[0]-times[move.target]:0,Number(c.wet),move.pick,move.target?apex[0]-apex[move.target]:0])
     order=next
     for(const i of ids)gap[i]=times[i]-times[order[0]]
     frames.push({order,gaps:gap.slice(),apex:middle,wet:c.wet,rain:c.rain,light:c.light,grip:grip(rubbers[0]),zone:z.id})
     if(fall)break
   }
   const final=fall?order.filter(Boolean):order
   const finalGrip=grip(rubbers[0])
   Object.assign(entry,{v22:true,signal:signal||null,crash:!!fall,fall,frames,flags,set:w.tyre,splits,order:final,pos:final.indexOf(0)+1,
     gaps:final.map(i=>gap[i]),gap:fall?0:gap[0],grip:finalGrip,wear:initial-finalGrip,mate,comparison,trace,refTrace,moments,
     stock:rubbers.map(roundTyre),compound,reference:riders[mate].team===s.team?'Compañero':'Rival de referencia'})
   const baseScore=base[0],margin=gap[0]/(Math.max(1,frames.length)*10)
   return {entry,report:{...report,v22:true,score:baseScore,leader:baseScore+margin,margin,sectorCount:frames.length}}
 }
 function compact(r){
   if(!r?.week?.log?.[0]?.v22)return
   for(const e of r.week.log){
     delete e.stock;delete e.compound;delete e.signal;delete e.moments
   }
   delete r.week.flashes
 }
 const distance=(m,q)=>q<.5?m[6]+(m[10]-m[6])*q*2:m[10]+(m[7]-m[10])*(q*2-1)
 return {rubber,grip,incidents,resolve,run,compact,effect,distance}
})()
if(typeof module!=='undefined')module.exports=Curvas
