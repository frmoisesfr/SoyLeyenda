// Cálculo determinista en milisegundos. La reproducción no vuelve a tirar los dados.
const Sectores=(()=>{
 const E=typeof module==='undefined'?Era:require('./era')
 const tyres=['Blando','Medio','Duro','Lluvia']
 const sprint=[12,9,7,6,5,4,3,2,1]
 function forecast(s,wet){
   const f=E.draw(s,9400,10)
   return {change:f<3,wet,heat:E.draw(s,9401,26)+17,wind:E.draw(s,9402,48),f}
 }
 function saturday(s,w,field,wet){
   const q1=w.grid.map(x=>({...x})),q2=q1.slice(0,8).map(x=>({...x,ms:x.ms-350+E.draw(s,4500+x.id,950)-(x.id===0&&w.qualifying===2?300:0)})).sort((a,b)=>a.ms-b.ms)
   w.grid=q2.concat(q1.slice(8));w.q1=q1.findIndex(x=>!x.id)+1
   w.pit=E.rng(s,4010)<.015
   if(w.pit)w.grid.push(w.grid.splice(w.grid.findIndex(x=>!x.id),1)[0])
   w.start=w.pos=w.grid.findIndex(x=>!x.id)+1
   w.forecast=forecast(s,wet);w.tyre=wet?3:1
   if(s.level===5){
     const time=w.grid.map(x=>x.ms)
     for(let k=0;k<36;k++)for(let i=0;i<12;i++){
       const id=w.grid[i].id
       time[i]+=Math.round(w.grid[i].ms/3+E.draw(s,4900+k*12+i,600)+(id?0:(1-(s.tour.day?.sprint??1))*85))
     }
     w.sprint=w.grid.map((x,i)=>({id:x.id,ms:time[i]})).sort((a,b)=>a.ms-b.ms).map(x=>x.id)
     s.energy=E.clamp(s.energy-[2,4,7][s.tour.day?.sprint??1])
   }
 }
 function bikeTeam(s,id){return E.guest(s,id-1)?.team??s.world.drivers[s.world.grid[id-1]].team%5}
 function run(s,entry,report,field,laps,circuit){
   const w=s.week,t=s.tour,part=w.log.length,prev=w.log.at(-1),f=w.forecast
   const lo=[0,Math.ceil(laps/2)-1,laps-1][part],hi=[Math.ceil(laps/2)-1,laps-1,laps][part]
   const flash=w.flashes?.[part]
   if(flash)entry.flash=flash
   const mate=field.find(o=>bikeTeam(s,o.id)===s.team)?.id||1
   const comparison=[]
   const count=entry.crash?2:(hi-lo)*3
   const ids=w.grid.map(x=>x.id),gap=[],power=[w.base.total+report.day+report.practice+entry.pace,...field.map(o=>o.score)]
   ids.forEach((id,j)=>gap[id]=prev?prev.gaps[prev.order.indexOf(id)]:(id===0&&w.pit?4300:j*90))
   const bike=id=>t.bikes[id?(E.guest(s,id-1)?.team??s.world.drivers[s.world.grid[id-1]].team%5):s.team]
   const frames=[],flags=[],splits=[],wetAt=k=>f.change&&k>=(Math.ceil(laps/2)-1)*3?!f.wet:f.wet
   const set=w.tyre,swap=part>0&&prev.set!==set
   const grip=swap?100:w.grip
   let order=prev?.order||ids
   const incident=E.rng(s,9995),alert=3+E.draw(s,715,Math.max(1,laps*3-5))
   for(let j=0;j<count;j++){
     const k=lo*3+j,wet=wetAt(k),flag=k===alert&&incident<.22?(incident<.035?'Roja':'Amarilla'):''
     if(flag)flags.push([k,flag==='Roja'?'Bandera roja · Reagrupamiento y nueva salida':'Bandera amarilla · Prohibido adelantar'])
     if(k&&wet!==wetAt(k-1))flags.push([k,wet?'Empieza a llover en el segundo sector':'La pista comienza a secarse'])
     const times=[]
     for(let pos=0;pos<12;pos++){
       const id=order[pos],b=bike(id),random=x=>E.rng(s,10000+k*120+id*10+x)
       const tow=pos&&gap[id]-gap[order[pos-1]]<380
       const defend=pos<11&&gap[order[pos+1]]-gap[id]<190
       const change=f.change&&s.level===5&&id%4!==0&&part>0
       const rubber=id?((change?!f.wet:f.wet)?3:id%3):set
       const left=id?100-80*k/(laps*3):grip-entry.wear*j/count
       const rubberCost=(wet!==(rubber===3)?(wet?1280:680):rubber===0?left<45?150:-53:rubber===2?left>65?58:-28:0)+Math.max(0,30-left)*5
       const fatigue=(id?E.draw(s,611+id,25):Math.max(0,55-s.energy))*k/(laps*3)
       const aero=(b[[0,1,2][k%3]]-50)*1.5+(wet?b[3]-50:0)+(b[4]-50)*f.wind/80+(b[5]-50)*.5
       const error=random(1)<(wet?.012:.006)+(id?0:(100-t.mind[3])/16000)
       let loss=error?430+random(2)*870:0
       if(random(3)<(100-b[6])/90000){
         loss+=2900;flags.push([k,id?'Problema de motor en el grupo':'Fallo de encendido · Pierdes potencia'])
       }
       if(!id&&error&&entry.choice===2&&random(4)<.42){
         loss+=3000;flags.push([k,'Investigación por límites de pista · Vuelta larga +3 s'])
       }
       if(!j&&((!id&&swap)||(id&&part===1&&s.level===5&&f.change&&id%4!==0)))loss+=14500
       if(!id&&j===flash?.index)loss+=flash.ms
       if(circuit&&tow)loss+=(1-circuit.pass)*26
       const draft=tow?(k%3===0?-97:24):0
       const pace=(power[0]-power[id])*10+(random(0)-.5)*(wet?390:290)+rubberCost+loss+draft+fatigue-aero-(defend?23:0)+(f.heat-25)*(rubber===0?1:0)
       times[id]=flag==='Roja'?pos*105:Math.round(gap[id]+pace)
       if(flag==='Amarilla'&&pos)times[id]=Math.max(times[id],times[order[pos-1]]+21)
       if(circuit&&id===mate)comparison.push(Math.round(w.grid.find(x=>!x.id).ms/3+pace))
       if(!id)splits.push(Math.round(w.grid.find(x=>!x.id).ms/3+pace))
     }
     order=ids.slice().sort((a,b)=>times[a]-times[b]||order.indexOf(a)-order.indexOf(b))
     for(const id of ids)gap[id]=times[id]-times[order[0]]
     frames.push({order,gaps:gap.slice(),wet})
   }
   if(circuit){entry.comparison=comparison;entry.mate=mate;entry.reference=bikeTeam(s,mate)===s.team?'Compañero':'Rival de referencia'}
   if(flash)entry.wear=Math.max(0,entry.wear+flash.wear)
   if(entry.crash)order=order.filter(Boolean)
   Object.assign(entry,{frames,flags,set,splits,order,pos:order.indexOf(0)+1,gaps:order.map(id=>gap[id]),gap:entry.crash?0:gap[0],grip:E.clamp(grip-entry.wear)})
   return {entry,report}
 }
 function compact(r){
   if(!r?.week?.log[0]?.frames)return
   const w=r.week
   r.duels=[]
   for(const e of w.log){
     for(const [j,node] of e.frames.entries()){
       const old=e.frames[j-1]?.order.indexOf(0)+1||e.from
       const pos=node.order.indexOf(0)+1
       if(pos<old&&r.duels.length<6)r.duels.push([e.lap+Math.floor(j/3),j%3+1,pos,node.order[pos]])
     }
     delete e.frames
   }
   w.best=w.grid?.[w.start-1]?.ms;delete w.grid;delete w.base;delete r.report
 }
 return {tyres,sprint,saturday,run,compact}
})()
if(typeof module!=='undefined')module.exports=Sectores
