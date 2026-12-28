// 0.22. El perfil del piloto y las referencias del box pertenecen a la partida.
// Las zonas son curvas ficticias, en el mismo orden que los tres parciales del mapa.
const Asfalto=(()=>{
 const E=typeof module==='undefined'?Era:require('./era')
 const P=typeof module==='undefined'?Pistas:require('./pistas')
 const {now,age,clamp,draw}=E
 const zones=`La Acequia|Los Naranjos|El Balcón
El Muro|La Bajada|El Molino
La Parra|El Pinar|La Herradura
El Estadio|La Rambla|El Mirador
La Colina|Dos Cipreses|La Cava
Los Canales|La Catedral|La Última S
El Tobogán|La Cantera|El Faro
El Puente|Los Cedros|La Grúa
La Salina|Las Dunas|El Estero
La Cabaña|El Abeto|El Deshielo
La Ribera|La Campana|El Viñedo
El Acantilado|El Viento|El Muelle
La Torre|La Media Luna|Los Focos
La Haya|La Presa|El Prado
La Pasarela|La Cuerda|El Pueblo
El Cañón|El Tirabuzón|Las Banderas
El Hangar|Los Aviones|La Granja
El Manglar|La Laguna|La Playa
La Llanura|El Templo|Los Pórticos
La Isla|Los Termos|El Espigón
El Monzón|Las Palmeras|La Horquilla
La Ladera|Los Robles|La Mina`.split('\n').map(x=>x.split('|'))
 const modes=['Narrativa','Inmersiva','Simulación']
 const focus=['Frenada','Paso por curva','Tracción']
 const styles=['Agresivo','Técnico','Calculador','Espectacular','Especialista en lluvia']
 const types=['Agua','Frenada tardía','Bajo presión','Aceleración','Gestión de goma','Ataque exterior']
 const workouts=['Antebrazos','Cuello y tronco','Recuperar tras el viaje','Movilidad suave','Visualizar la curva']
 const diagnoses=['La moto se abre al soltar el freno','Cuesta mantener la línea','Patina al abrir gas','Me quedo sin marcha en la recta']
 const settings=['Apoyo delantero','Agilidad','Tracción','Desarrollo largo']
 const presets=[[0,0,0,0],[2,0,-1,0],[0,2,0,-1],[-1,0,2,0],[0,-1,0,2]]
 const parts=['De serie','Horquilla de ensayo','Basculante de ensayo','Cambio de ensayo']
 const int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
 const vector=(v,n,a=0,b=100)=>Array.isArray(v)&&v.length===n&&v.every(x=>int(x,a,b))
 const active=s=>!!s.road&&!!s.visor&&now(s)>=s.road.from&&E.active(s)
 function init(s,fresh=false,mode=1){
   if(s.road||!s.tour||!s.visor)return
   // El encuentro abierto y su retransmisión conservan exactamente las reglas previas.
   const from=fresh?1:now(s)+1
   s.road={from,mode:int(mode,0,2)?mode:1,body:[6,5,12],strength:[22,22],skill:[0,0,0,0,0],
     fear:{},scouts:{},chapters:[],quiet:[],letters:[],trust:50}
   if(fresh)start(s)
 }
 function mode(s,i){
   if(!s.road||!int(i,0,2))return false
   s.road.mode=i
   if(!s.live&&s.week?.lab&&['qualifying','race','chase','finale'].includes(s.phase))s.week.experience=i
   return true
 }
 function start(s){
   if(!active(s)||s.road.week?.n===now(s))return
   const x=s.road
   if(x.week){
     const winter=!s.round,rest=winter?59:s.health<65?28:16
     x.body=x.body.map((v,i)=>clamp(v-rest-(i<2?x.strength[i]*.05:0)))
     for(const k in x.fear)x.fear[k]=clamp(x.fear[k]-(winter?6:1))
     if(winter)x.skill=x.skill.map(v=>Math.round(v*.8))
   }
   x.week={n:now(s),runs:[],selected:0}
 }
 function zone(id,k){
   const h=k%3,idx=id*3+h,p=P.info(id)
   const kind=[0,1,2,0,2,1,1,0,2,2,1,0][(id%4)*3+h]
   return {id:idx,name:zones[id][h],kind,turn:Math.round((h+.62)*p.turns/3),
     left:((id*7+h*3)%5)<2,brake:57+(idx*13)%28+(kind===0?13:0),tilt:37+(idx*7)%13+(kind===1?8:0),
     drive:57+(idx*17)%30+(kind===2?11:0),room:115+(idx*71)%130+p.pass*56,
     water:.68+((idx*29)%65)/100,bump:((id*13+h*17)%30)/30,
     altitude:Math.round(Math.sin(idx*3+1)*p.hill),wear:p.wear}
 }
 function climate(s,track,k,laps,f){
   const z=zone(track,k),mid=(Math.ceil(laps/2)-1)*3
   const since=k-mid-[0,1,3][(track+z.id)%3]
   const shower=f.change&&since>=0,raining=shower?!f.wet:!!f.wet
   const drain=(k%3+1)*4
   const rain=Math.round((50+(f.f||0)*2+11*Math.cos((k+track)/4))*z.water)
   const water=clamp(raining?(shower?Math.min(rain,26+since*8):rain):shower?rain-(since+1)*4-drain:0)
   const lane=clamp(water-(raining?11:22)-Math.min(18,Math.floor(k/3)*2))
   const puddle=water>22&&z.water>1
   const wet=water>=20
   const light=[12,18,20].includes(track)?2:[3,7,10,15,19].includes(track)?1:[0,6,9,16].includes(track)?3:0
   return {wet,rain:raining,water,lane,puddle,light,temp:Math.round(f.heat+9-8*Number(raining)-water*.1-[0,4,7,5][light])}
 }
 function driver(s,id){
   const g=E.guest(s,id-1),index=s.world.grid[id-1],d=g||s.world.drivers[index]
   // Las invitaciones y los relevos no heredan lo aprendido por el piloto al que sustituyen.
   const key=g?'g'+g.id+'_'+g.name.split('').reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7):'p'+index
   return {key,name:d.name,type:g?(g.style+g.id)%6:d.spec,friend:g?50:d.relation,team:d.team%5}
 }
 function reading(s,key,z){
   const a=s.road.scouts[key]?.[z.id]
   return a&&now(s)-a[2]<=E.rounds(s)*3?a:[0,0,0]
 }
 function style(s){
   const scores=s.road.skill,m=Math.max(...scores)
   return m<5?-1:scores.indexOf(m)
 }
 const strain=s=>active(s)?(s.road.body[0]*.37+s.road.body[1]*.32+s.road.body[2]*.31):0
 // A igual categoría, la moto limita cuánto ritmo extra se aprovecha de la preparación.
 // El rendimiento sigue siendo creciente y es independiente de la posición y los rivales.
 function category(total,level){
   const knee=[51,61,74,88,107,109][level]
   return total<=knee?total:knee+3*Math.log1p((total-knee)/3)
 }
 function exertion(s,part,pct){
   const [arm,neck,sleep]=s.road.body
   const load=s.week.log.slice(0,part).reduce((a,e)=>a+e.choice,0)
   const mass=(.68+s.level*.11)*(1-s.road.strength[0]*.005)
   return Math.min(100,Math.max(arm,neck*.9,sleep*.74)+mass*(pct*31+load*4)+Math.max(0,48-s.energy)*.58)
 }
 const fit=s=>active(s)?Math.min(1.3,(s.road.strength[0]+s.road.strength[1]-44)/85)-Math.max(0,strain(s)-32)/19:0
 const canWork=s=>active(s)&&s.phase==='practice'&&!s.beat&&!s.world.now&&s.health>=65&&!E.grounded(s)&&!E.reserve(s)
 const bestZone=(s,id)=>[0,1,2].map(j=>zone(id,j)).sort((a,b)=>(s.road.fear[b.id]||0)-(s.road.fear[a.id]||0))[0]
 function work(s,id,i){
   if(!active(s)||s.phase!=='practice'||s.beat||s.world.now||!int(i,0,4))return false
   const x=s.road,w=x.week
   if(w.work!=null||w.runs.length||i<2&&(!canWork(s)||s.energy<9||x.body[i]>76))return false
   if(i<2){
     x.strength[i]=clamp(x.strength[i]+(age(s)<25?3:2))
     x.body[i]=clamp(x.body[i]+15);s.energy-=8
   }else if(i===2){
     x.body=x.body.map((v,j)=>clamp(v-(j===2?40:10)));s.energy=clamp(s.energy+8)
   }else if(i===3){
     x.body=x.body.map((v,j)=>clamp(v-(j===2?5:21)));E.shift(s,[1,-1,0,2])
   }else{
     const z=bestZone(s,id)
     x.fear[z.id]=clamp((x.fear[z.id]||0)-24)
     E.shift(s,[3,-6,0,5])
   }
   w.work=i
   return true
 }
 function tuneValue(z,conf,part){
   const [f,c,t,g]=conf
   const bonus=[f*27-c*9-t*6-g*3,c*28-f*10-t*6-g*3,t*26+g*6-f*10-c*5][z.kind]+
      g*(z.drive>80?13:-7)+[0,z.kind===0?34:-12,z.kind===2?32:-10,z.drive>80?36:-10][part]
   const stress=conf.reduce((v,n)=>v+n*n,0)
   return Math.round(bonus-Math.max(0,stress-5)*7)
 }
 function needs(s,id){
   const b=s.tour.bikes[s.team]
   return [0,1,2].map(j=>{
     const z=zone(id,j),st=[s.control,s.corner,s.speed][z.kind]
     return Math.round((z.brake+z.tilt+z.drive)*.45-st*.4-b[[2,1,0][z.kind]]*.35+z.bump*29+(s.road.fear[z.id]||0)*.9+draw(s,29000+j,24))
   })
 }
 const hint=(s,id)=>{
   const lost=needs(s,id),z=zone(id,lost.indexOf(Math.max(...lost)))
   return z.kind===2&&z.drive>86?3:z.kind
 }
 function stint(s,id,conf,part=0,automatic=false){
   const x=s.road,w=x?.week
   if(!canWork(s)||!w||w.lock||!vector(conf,4,-2,2)||!int(part,0,3)||w.runs.length>=4)return false
   const first=!w.runs.length,shown=hint(s,id),loss=needs(s,id)
   if(first&&(part||conf.some(Boolean))||!first&&!automatic&&s.energy<3&&!(w.shared&&w.runs.length===1))return false
   if(part&&s.level<2)return false
   const base=Math.round((s.level?92000:52000)/3)+(s.round%4)*913
   const data=[0,1,2].map(j=>{
     const z=zone(id,j),value=tuneValue(z,conf,part)
     const delta=draw(s,29590,2)===0?1:2
     const t=base+loss[j]+(j-1)*465-5*(s.control-50)-value+(s.road.week.duo===1&&z.kind===2?-46:0)
     // La vuelta lanzada y el tráfico son iguales en las tandas que se comparan.
     return [t+102+draw(s,29600+j,49),t+Number(delta===2)*32+draw(s,29630+j,25),t+Number(delta===1)*28+draw(s,29660+j,26)]
   })
   const laps=data[0].map((_,k)=>data.reduce((v,col)=>v+col[k],0))
   const run={conf:conf.slice(),part,data,laps,ms:Math.min(...laps),symptom:shown}
   w.runs.push(run)
   if(first||run.ms<w.runs[w.selected].ms)w.selected=w.runs.length-1
   if(!automatic&&!first&&!(w.shared&&w.runs.length===2)){
     s.energy=clamp(s.energy-2);x.body[0]=clamp(x.body[0]+2)
   }
   return true
 }
 function report(s,id,i){
   const w=s.road?.week
   if(!canWork(s)||!w?.runs.length||w.lock||w.diagnosis!=null||!int(i,0,3))return false
   w.diagnosis=i
   w.correct=i===hint(s,id)
   if(w.correct){s.rapport=clamp(s.rapport+2);s.setup++}
   return true
 }
 function select(s,i){
   const w=s.road?.week
   if(!canWork(s)||w.lock||!w.runs[i]||!Number.isInteger(i))return false
   w.selected=i
   return true
 }
 function care(s,id){
   const x=s.road
   if(!canWork(s)||x.week.work!=null)return
   if(x.fear[bestZone(s,id).id]>30)work(s,id,4)
   else if(s.energy<43||x.body[2]>49)work(s,id,2)
   else if(x.body[0]>35||x.body[1]>35)work(s,id,3)
 }
 function ready(s,id,automatic=false){
   const w=s.road?.week
   if(!canWork(s)||w.lock)return false
   if(!w.runs.length)stint(s,id,presets[0],0,true)
   if(automatic){
     if(w.runs.length<2)stint(s,id,presets[hint(s,id)+1],0,true)
     w.selected=w.runs.reduce((best,a,i)=>a.ms<w.runs[best].ms?i:best,0)
     w.delegated=true
   }
   w.lock=true
   return true
 }
 function configure(s,id,week){
   if(!active(s))return
   const w=s.road.week
   if(!w.lock)ready(s,id,true)
   const r=w.runs[w.selected]
   if(!r)return
   week.experience=s.road.mode
   week.lab={conf:r.conf.slice(),part:r.part,delta:w.runs[0].ms-r.ms}
   week.fpTime-=week.lab.delta
 }
 // Guardar unos pocos fotogramas de lectura, incluso después de compactar las carreras largas.
 // Los nombres se fijan en la fecha del duelo. El mercado no puede cambiar la película.
 function highlights(s,r,id){
   const all=[]
   for(const e of r.week.log){
     for(const m of e.moments||[]){
       const [kind,k,zone,from,to,target,a,b,wet,pick]=m,j=k-(e.lap-1)*3
       const score=kind===2?1000:(kind===0?180:kind===1?80:0)+(to===1?130:0)+(pick>=0?120:0)+k-Math.min(60,Math.abs(b)/6)
       all.push({score,m,name:target?driver(s,target).name:'',metric:e.trace[j],light:e.frames[j].light,
         ...(pick>=0&&e.flash?{move:e.flash.id}:{}),rain:e.frames[j].rain})
     }
   }
   const e=r.week.log.at(-1),v=e.frames.at(-1)
   if(!e.crash){
     const n=v.order.indexOf(0),j=e.frames.length-1
     const other=v.order[n?n-1:1],k=(e.lap-1)*3+j
     const old=e.frames[j-1]||v
     all.push({score:105,m:[4,k,v.zone,n+1,n+1,other,old.gaps[0]-old.gaps[other],v.gaps[0]-v.gaps[other],Number(v.wet),-1,v.apex.gaps[0]-v.apex.gaps[other]],
       name:driver(s,other).name,metric:e.trace[j],rain:v.rain,light:v.light})
   }
   const seen=new Set(),top=all.sort((a,b)=>b.score-a.score)
   const keep=top.filter(({m})=>{if(seen.has(m[0]))return false;seen.add(m[0]);return true})
   r.reels=keep.concat(top.filter(t=>!keep.includes(t))).slice(0,4)
     .sort((a,b)=>a.m[1]-b.m[1]).map(({score,...m})=>m)
   r.number=s.number;r.circuit=id
 }
 function log(s,r,id){
   if(!active(s))return
   const x=s.road,w=x.week
   if(!r.week?.log?.length){x.body=x.body.map(n=>clamp(n-15));return}
   const jobs=r.week.log
   highlights(s,r,id)
   const prev=s.history.findLast(d=>d!==r&&d.week?.log?.[0]?.trace)
   if(prev)for(const e of prev.week.log){delete e.trace;delete e.refTrace}
   let load=0,wet=0,passes=0
   for(const e of jobs){
     if(!e.v22)continue
     const f=e.flash
     load+=1+e.choice
     const index=[2,1,0][e.choice];x.skill[index]+=2
     if(e.frames.some(a=>a.wet))wet++
     if(f){
       if(f.target&&[0,1].includes(f.id)){
         const who=driver(s,f.target),z=zone(id,f.index)
         const a=reading(s,who.key,z).slice()
         if(f.id===0&&f.pick<2){
           a[f.pick]=Math.min(5,a[f.pick]+1);a[2]=now(s)
           ;(x.scouts[who.key]??={})[z.id]=a
         }
       }
       if(f.pick===0)x.skill[0]++
       if(f.pick===1)x.skill[1]++
       if(f.pick===3)x.skill[2]++
     }
     for(const m of e.moments||[])if(m[0]===0)passes++
     for(const j of [0,1,2]){
       const z=zone(id,j)
       if(x.fear[z.id]&&e.frames.length>j&&!e.crash)x.fear[z.id]=clamp(x.fear[z.id]-(e.choice===0?9:4))
     }
   }
   x.skill[3]+=Math.min(9,passes*2)+(r.pos===1?2:0)
   x.skill[4]+=wet*(r.pos&&r.pos<=6?4:2)
   const end=jobs.at(-1),scar=end.fall
   if(scar){
     x.fear[scar.zone]=clamp(56+(x.fear[scar.zone]||0)*.6);r.fall={...scar}
   }
   const disruption=E.draw(s,28072,14)+(s.tour.born&&age(s)-s.tour.born<3?4:0)+([7,11,12,15,17,18,19,20].includes(id)?6:0)+(x.move===1?2:0)
   x.body=x.body.map((v,j)=>clamp(v+(j===2?disruption+5:load*(j?2.59:3.15)*(1+s.level*.047)*(1-x.strength[j]*.005))+(r.crash?18:0)))
   const memo={style:style(s),fatigue:Math.round(strain(s)),practice:w.selected,work:w.work??null}
   r.pulse=memo
   if(w.duo===1&&s.world.grid.includes(2)){
     for(let j=0;j<3;j++){
       const z=zone(id,j),a=reading(s,'p2',z).slice()
       a[0]=Math.max(1,a[0]);a[2]=now(s)
       ;(x.scouts.p2??={})[z.id]=a
     }
   }
 }
 return {zones,zone,active,init,mode,modes,focus,styles,types,climate,driver,reading,start,style,work,workouts,fit,strain,category,exertion,bestZone,
   canWork,presets,parts,settings,diagnoses,needs,hint,stint,report,select,care,ready,configure,tuneValue,log,int,vector}
})()
if(typeof module!=='undefined')module.exports=Asfalto
