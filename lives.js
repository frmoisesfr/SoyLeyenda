// Motor de Vidas cruzadas. El azar se deriva de la partida, nunca del reloj.
const Lives=(()=>{
 const C=typeof module==='undefined'?Chapters:require('./chapters.js')
 const story=typeof module==='undefined'?Story:require('./story.js')
 const bonds=typeof module==='undefined'?Bonds:require('./bonds.js')
 const origins=[
  ['El hijo del mecánico','Media','Papá fabrica piezas después de cerrar el taller. Tú aprendes a escuchar el motor.',0,{control:3,rapport:4}],
  ['El último sacrificio','Muy alta','Mamá guarda las monedas del viaje en un tarro. Cada neumático cuenta.',-950,{family:6,energy:-8}],
  ['Sangre de campeón','Media','La gente recuerda a tu padre en el podio. Tú quieres que aprendan tu nombre.',0,{prestige:10,fans:80,mood:-12}],
  ['Talento descubierto','Alta','Cruz te vio bajar una cuesta en bici y llamó a tu puerta con un cronómetro.',-550,{corner:4,rapport:-8}],
  ['La familia acomodada','Normal','La moto llegó antes del cumpleaños. La confianza del equipo tendrás que ganártela.',1700,{rapport:-15,prestige:-5}],
  ['Contra todos','Extrema','Papá te acompaña a escondidas de los abuelos. En casa hay miedo cada domingo.',-700,{family:-48,mood:-8}],
  ['El hermano pequeño','Alta','Bruno ha ganado en todos los circuitos del barrio. Heredas su mono y sus rivales.',-350,{tension:25,speed:2}],
  ['Segunda oportunidad','Extrema','Tras una larga recuperación te dan el alta. Todavía recuerdas el golpe.',-450,{health:-28,energy:-12,control:3}]
 ]
 const traits=['Ambición','Valentía','Humildad','Lealtad','Disciplina','Carácter','Sociabilidad','Fortaleza mental']
 const axes=['Confianza','Cariño','Respeto','Resentimiento','Lealtad','Ambición']
 const names=['Luca Moretti','Hugo Vidal','Nico Weber','Enzo Serra','Akira Sato','Mateo Costa','Leo Martín','Noah Keller','Rafa Gil','Sam Taylor','Tomás Ríos','Paula Monreal','Iris Cano','Diego Pons','Alba Puig','Ivo Reis','Rei Mori','Bruno Ferri','Hanna Beck','Inés Alba','Lars Lund','Mei Lin','Dan Fox','Sol Marín']
 const teams=['Vela','Delta','Norte','Marfil','Carbono','Trébol']
 const specialties=['Agua','Frenada','Remontadas','Salida','Constancia','Rebufo']
 const number=story.number,clamp=x=>Math.min(100,Math.max(0,x))
 const rand=(s,k)=>{let x=(s.seed+Math.imul(k+1,2654435761))|0;x=Math.imul(x^x>>>16,0x45d9f3b);x=Math.imul(x^x>>>16,0x45d9f3b);return ((x^x>>>16)>>>0)/4294967296}
 const roll=(s,k,max)=>Math.floor(rand(s,k)*max)
 function alter(s,delta){
  for(const [k,v] of Object.entries(delta))s[k]=k==='fans'?Math.min(1e9,s[k]+v):clamp(s[k]+v)
 }
 function init(s,choice=-1,seen=[],old=false){
  if(s.world)return
  if(!Number.isInteger(choice)||choice< -1||choice>=origins.length)throw Error('Origen no disponible')
  const o=old?0:choice<0?roll(s,49,8):choice
  const people={}
  for(const [i,name] of Object.values(C.cast).entries()){
   const close=i<3
   people[name]=[close?72:46,close?77:28,44,0,close?80:48,26+roll(s,32+i,60)]
  }
  for(const name of Object.keys(bonds.people)){
    const [friend,trust,respect,,hurt]=bonds.profile(s,name).values
    Object.assign(people[name],{0:trust,1:friend,2:respect,3:hurt})
  }
  const drivers=names.map((name,i)=>({name,level:s.level,team:roll(s,i,6),skill:roll(s,i+77,9)-4,
    spec:roll(s,i+117,6),wins:0,losses:0,relation:i===2?60:40,history:[]}))
  const w=s.world={o,old,from:old?number(s)+1:1,traits:Array(8).fill(50),people,drivers,
    grid:names.slice(0,11).map((_,i)=>i),log:[],events:[],out:[],news:[],seen:seen.filter(x=>Number.isInteger(x)&&x>=0&&x<100).slice(-45),films:[],last:0}
  if(!old){
    s.cash+=origins[o][3];alter(s,origins[o][4])
    w.traits[o]+=10
    lineup(s);plan(s)
  }
 }
 function lineup(s){
  const w=s.world,t=s.season,bench=[]
  for(const [i,d] of w.drivers.entries()){
    if(d.retired)continue
    if(t>1){
      let change=''
      if(i>=3&&t>=9&&roll(s,100*t+i,10)===0&&w.drivers.filter(d=>!d.retired).length>15){
        d.retired=t;change='Retirada'
      }else if(i>=3&&roll(s,300*t+i,10)===0&&bench.length<3){
        d.out=t;bench.push(i);change='Lesión · se pierde esta temporada'
      }else{
        const before=d.level
        d.level=i<3?s.level:Math.min(5,d.level+Number(roll(s,600*t+i,10)<5+d.skill/2))
        d.skill=Math.min(5,Math.max(-5,d.skill+roll(s,t*77+i,3)-1))
        if(d.level>before)change='Ascenso'
        if(roll(s,900*t+i,4)===0){d.team=(d.team+1+roll(s,500*t+i,5))%6;change+=' · Ficha por '+teams[d.team]}
      }
      if(change)d.history.push({t,change:change.replace(/^ · /,''),level:d.level})
    }
  }
  const candidates=w.drivers.map((d,i)=>[i,Math.abs(s.level-d.level)*2+rand(s,t*92+i)]).filter(([i])=>i>=3&&!w.drivers[i].retired&&w.drivers[i].out!==t)
  w.grid=[0,1,2,...candidates.sort((a,b)=>a[1]-b[1]).slice(0,8).map(([i])=>i)]
  for(const i of w.grid)w.drivers[i].level=s.level
 }
 function pace(s,i,wet){
  const w=s.world
  if(!w||w.old&&s.season<=Math.ceil((w.from-1)/4))return 0
  const q=story.E.guest(s,i)
  if(q)return (q.form+q.talent-100)/8+(wet&&q.style===0?2:0)+q.temper*.4
  const d=w.drivers[w.grid[i]]
  return d.skill*.45+(d.spec===0&&wet?1.8:0)+(d.relation<25?.45:0)
 }
 function classify(s,r){
  const w=s.world
  if(!w)return
  r.field=w.grid.slice()
  w.grid.forEach((id,j)=>{
    const guest=story.E.guest(s,j)
    if(guest){r.field[j]=24+guest.id;return}
    const d=w.drivers[id],pos=r.order.indexOf(j+1)
    if(pos===0)d.wins++
    if(r.pos&&r.pos<pos+1)d.losses++
    if(r.duel?.name===d.name){
      const before=d.relation
      d.relation=clamp(d.relation+(s.stance===1?6:s.stance===2?-9:r.duel.won?-2:1))
      if(d.relation>=60&&before<60)d.history.push({t:s.season,change:'Reconciliación en el box',level:d.level})
      if(d.relation<25&&before>=25)d.history.push({t:s.season,change:'Se rompe la amistad',level:d.level})
    }else if(r.pos&&Math.abs(pos+1-r.pos)===1)d.relation=clamp(d.relation+(s.stance===2?-5:2))
  })
 }
 function shift(w,key,by){w.traits[key]=clamp(w.traits[key]+by)}
 function learn(s,phase,i){
  const w=s.world
  if(!w)return
  if(phase==='talk'){
    const c=story.calendar(s).find(t=>t.from===s.history.length)
    const p=c&&w.people[c.who.split(' · ')[0]]
    if(p){p[0]=clamp(p[0]+(i===0?4:-2));p[1]=clamp(p[1]+(i===0?3:-1))}
  }
  if(phase==='event'){shift(w,4,i===0?2:-1);shift(w,6,i===1?2:0)}
  if(['race','chase','finale','qualifying'].includes(phase)){shift(w,1,i-1);shift(w,0,i===2?1:0)}
  if(phase==='result'){const r=s.history.at(-1);shift(w,7,r.crash||r.skip?3:r.pos>6?1:0)}
  if(phase==='contract'){shift(w,0,i>1?4:-2);lineup(s);story.E.guests(s)}
 }
 function news(s){
  const w=s.world,n=number(s),t=s.season
  const updates=[
   ['Papá','está restaurando una moto para la escuela','ha aceptado otro turno en el taller'],
   ['Mamá','ha formado un grupo de familias del circuito','ha reservado una semana lejos del ruido'],
   ['Inés','expone sus fotos en la biblioteca','ha empezado a montar su propio corto'],
   ['Cruz','prepara un curso para entrenadoras','ha rechazado una oferta para seguir formando pilotos'],
   ['Berto','ha conseguido un contrato de dos años','estudia abrir su propio taller'],
   ['Nico Weber','entrena con una nueva preparadora','está negociando por su cuenta'],
   ['Ari','organiza una salida en bici','está preparando una mudanza'],
   ['Marta','representa también a una joven promesa','ha empezado un curso de gestión deportiva'],
   ['Mara','prepara un reportaje sobre la cantera','ha estrenado un programa de radio'],
   ['Alma','coordina un equipo de asistencia','organiza una jornada de recuperación']
  ]
  const [who,...options]=updates[(n+roll(s,608,10))%10],p=w.people[who]
  const mode=Number(p[5]+roll(s,n+222,45)>74)
  p[5]=clamp(p[5]+(mode?-7:4));p[4]=clamp(p[4]+(p[0]>=50?2:-2))
  w.news.push({n,who,text:options[mode],private:p[0]>55,invite:n%4===3,deleted:n%2===0&&(p[3]>12||rand(s,6800+n)<.13)})
  const latest=w.news.at(-1)
  if(w.news.slice(0,-1).some(x=>x.who===who&&x.text===latest.text)){
    const ongoing=[
      ['ha empezado a vender piezas restauradas','tiene un aprendiz nuevo en el taller','prepara su último encargo antes de jubilarse'],
      ['se ha apuntado a un curso de primeros auxilios','ha organizado un viaje familiar','ha montado un archivo de recuerdos'],
      ['revela sus propios negativos','ha empezado a trabajar para una revista','prepara una retrospectiva de su obra'],
      ['viaja con el equipo juvenil','ha ascendido a directora técnica','da una conferencia sobre el relevo generacional'],
      ['prueba sensores de otra fábrica','ha formado su propio equipo de trabajo','prepara a su sucesor en el box'],
      ['ha cambiado de entrenador','ha elegido un nuevo representante','colabora con una escuela de pilotos'],
      ['organiza una carrera benéfica','ha encontrado trabajo cerca del circuito','prepara una ruta para reunir al grupo'],
      ['ha contratado a una asistente','estudia abrir una oficina en Italia','piensa delegar los contratos de cantera'],
      ['se estrena como comentarista','escribe un libro sobre el campeonato','prepara su última retransmisión'],
      ['viaja a un congreso de medicina deportiva','dirige un servicio de rehabilitación','publica un estudio sobre caídas']
    ]
    latest.text=ongoing[updates.findIndex(x=>x[0]===who)].find(text=>!w.news.some(x=>x.who===who&&x.text===text))||options[1-mode]
  }
  if(t>1&&!s.round)for(const d of w.drivers){
    const h=d.history.at(-1)
    if(h?.t===t)w.news.push({n,who:d.name,text:h.change,private:false})
  }
 }
 function eligible(s,c){
  const w=s.world,n=number(s),age=story.E.age(s),last=s.history.at(-1)
  if(c.id<8||w.log.some(l=>l.id===c.id))return false
  if(c.kind==='j')return age<=16&&(c.id!==19||!s.round)
  if(c.kind==='h')return last?.crash||last?.skip||s.health<65
  if(c.kind==='f'||c.kind==='r')return c.id!==39||!s.round
  if(age<18)return false
  if(c.kind==='v'&&age<28)return false
  if(c.kind==='m'&&s.fans<450)return false
  if(c.id===91&&s.level!==4)return false
  if(c.id===93&&(w.o===4||s.cash<300))return false
  if(c.id===99&&s.level<3)return false
  if(c.id>=85&&rand(s,n*743+c.id)>.115)return false
  return true
 }
 function plan(s){
  const w=s.world,n=number(s)
  if(!w||n<w.from||w.last>=n)return
  w.last=n;w.now=null
  if(n>1&&story.E.core(s))news(s)
  if(!story.E.core(s))return
  if(n>1&&(bonds.deck.some(c=>c.n===story.E.core(s))||story.echo(s)))return
  const due=w.log.find(l=>l.due<=n&&!l.returned)
  if(due&&(!s.history.at(-1)?.crash||n>=48)){
    w.now={n,id:due.id,echo:true};return
  }
  const last=s.history.at(-1)
  if(n>1&&!last?.crash&&rand(s,889+n)>.84)return
  const score=c=>{
    const f=c.kind,contact=w.people[c.who]
    return rand(s,n*167+c.id)*4-(w.seen.includes(c.id)?5:0)+(c.id>=85?2:0)+
      (f==='h'?6:0)+(f==='f'&&(s.family<55||s.cash<500)?1.8:0)+(f==='m'&&last?.pos===1?2:0)+
      (f==='r'&&s.tension>55?2:0)+(f==='d'&&s.rapport<60?1:0)+(contact[3]>15?1:0)+
      (s.partner&&f==='a'?1:0)+(w.traits[6]>65&&f==='m'?.7:0)-
      (w.log.slice(-2).some(l=>C.deck[l.id].kind===f)?2:0)-(w.log.at(-1)&&C.deck[w.log.at(-1).id].who===c.who?4:0)
  }
  const c=n===1?C.deck[w.o]:C.deck.filter(x=>eligible(s,x)).sort((a,b)=>score(b)-score(a))[0]
  if(c)w.now={n,id:c.id,echo:false}
 }
 function pending(s){return !s.beat&&s.phase==='event'&&s.world?.now?.n===number(s)?s.world.now:null}
 function details(s){
  const w=s.world,a=pending(s),c=C.deck[a.id],p=w.people[c.who],prior=w.log.find(x=>x.id===a.id)
  const k=Object.keys(C.cast).find(k=>C.cast[k]===c.who)
  const slot=a.slot??(p[3]>20?4:(c.id+(a.echo?1:0)+roll(s,a.n+527,7))%7)
  const line=a.echo?(prior.first===2?c.branch[7]:c.echo[prior.pick]):c.line
  const options=a.echo?c.branch.slice(3,5):c.answers
  return {a,c,p,prior,line,options,slot,follow:a.echo||p[3]>20?C.topics[k][slot]:c.branch[a.first],silent:C.topics[k][7],
    answers:a.echo?C.replies[slot]:[C.replies[slot][0],C.replies[slot][1],c.branch[5]]}
 }
 function act(s,i){
  if(!pending(s)||!Number.isInteger(i)||i<0||i>2)throw Error('Escena no disponible')
  const w=s.world,{a,c,p,prior,slot}=details(s)
  if(a.first===undefined){a.first=i;a.slot=slot;return}
  if(a.done||i===2&&!bonus(w))throw Error('Respuesta no disponible')
  const first=a.first,kind=c.kind,n=a.n
  const pick=first===2?Number(i===1):first
  const trust=(pick===0?4:-2)+(i===1?-2:3)
  const deltas=[trust,i===0?4:-1,pick===1?4:2,i===1?5:-4,i===1?-2:3,pick?2:-1]
  deltas.forEach((d,j)=>p[j]=clamp(p[j]+d))
  const family=['Papá','Inés','Mamá'].includes(c.who)
  const effect=family?{family:trust,mood:i===1?-1:2}:kind==='r'?{tension:pick===1?6:-4,control:pick?1:0}:kind==='m'?{fans:pick?80:35,prestige:i===1?-1:2}:{rapport:trust,energy:pick?2:-1}
  if(c.who==='Nico Weber')w.drivers[2].relation=clamp(w.drivers[2].relation+trust*2)
  if(kind==='h')effect.mood=3
  if(!a.echo&&first!==2){
    if(c.id===91&&pick===0)Object.assign(effect,{prestige:8,speed:2,energy:-5})
    if(c.id===56)Object.assign(effect,pick?{control:1,rapport:-3}:{prestige:4,rapport:5})
    if(c.id===51)Object.assign(effect,pick?{speed:2,rapport:-8}:{rapport:10,prestige:3})
    if(c.id===24||c.id===29)Object.assign(effect,pick?{mood:3}:{control:2})
    if(c.id===8)Object.assign(effect,pick?{corner:2,family:-9}:{family:10,energy:-4})
    if(c.id===87||c.id===65)Object.assign(effect,pick?{fans:80}:{prestige:4})
    if(c.id===38&&pick===0)effect.mood=5
    if(c.id===1){const amount=pick?120:200;s.cash+=amount;s.payments.push({season:s.season,round:s.round,label:pick?'Tienda de motos':'Venta de la consola',amount})}
  }
  if(c.id===93&&!a.echo&&first===0){const paid=Math.min(300,s.cash);s.cash-=paid;s.payments.push({season:s.season,round:s.round,label:'Recuperar la moto',amount:-paid})}
  alter(s,effect)
  shift(w,0,pick?3:-1);shift(w,2,pick?-3:3);shift(w,3,trust);shift(w,5,i===1?6:-3);shift(w,6,first===2?-6:3);shift(w,7,i===2?5:1)
  const record={n,id:c.id,first,pick,slot,second:i,echo:a.echo,trust,effect}
  if(a.echo){prior.returned=n;alter(s,{mood:p[0]>=55?4:-2})}
  else w.log.push({...record,due:n+(n===1?8:4+roll(s,n+121,9))})
  w.events.push(record)
  a.done=true
 }
 function bonus(w){return w.traits[7]>=60||w.traits[3]>=62||w.traits[5]>=64}
 function finish(s){if(!pending(s)?.done)throw Error('Falta una respuesta');s.world.now=null}
 function nickname(s){
  const w=s.world,t=w.traits,r=s.history
  if(r.filter(x=>x.pos===1).length>=12)return 'El Extraterrestre'
  if(r.filter(x=>x.round===2&&x.pos===1).length>=2)return 'El Rey de la Lluvia'
  if(t[5]>68)return 'El Rebelde'
  if(t[1]>=70)return 'El Último de los Valientes'
  if(t[4]>=68)return 'El Cirujano'
  if(t[2]>=70)return 'El compañero de todos'
  return r.length<4?'Sin apodo todavía':r.some(x=>x.pos===1)?'El Niño de Oro':'La promesa del box'
 }
 function endings(s,l){
  if(!s.world)return []
  const w=s.world
  const ok=[l.gp>0&&(s.family<60||w.traits[3]<38),s.history.some(r=>r.round===story.E.rounds(s)-1&&r.rank===2),s.family>=75,s.mood<55||s.tension>=60,
    w.drivers[2].relation>=60&&w.log.some(x=>C.deck[x.id].who==='Nico Weber'),s.history.at(-1)?.rank===1,
    s.partner&&s.love>=60,s.fans>=5000,w.people['Inés'][0]>=75,s.history.some(r=>r.round===2&&!r.skip)&&w.traits[1]<60,s.rapport>=75]
  return C.endings.filter((e,i)=>ok[i])
 }
  function contact(s,who){
   const w=s.world,n=number(s)
   if(!w||s.beat||w.now||!['practice','qualifying','event','life'].includes(s.phase)||!Object.hasOwn(w.people,who)||w.out.some(x=>x.n===n))return false
   const p=w.people[who],last=w.log.filter(l=>C.deck[l.id].who===who).at(-1)
   const line=last?C.deck[last.id].branch[p[3]>15?7:p[0]>55?6:8]:C.topics[Object.keys(C.cast).find(k=>C.cast[k]===who)][roll(s,n*495,8)]
   w.out.push({n,who,line})
   p[0]=clamp(p[0]+4);p[1]=clamp(p[1]+6);p[3]=clamp(p[3]-3);shift(w,6,3)
   alter(s,{energy:-2,mood:2})
   return true
 }
 function invitation(s,i){
  const w=s.world,n=number(s),x=w.news.find(x=>x.n===n&&x.invite)
  if(!x||x.answer!==undefined||![0,1].includes(i)||s.beat||w.now||!['practice','qualifying','event','life'].includes(s.phase))return false
  x.answer=i
  const p=w.people[x.who]
  p[1]=clamp(p[1]+(i?-3:6));p[3]=clamp(p[3]+(i?2:-2))
  alter(s,i?{energy:3}:{energy:-4,mood:4});return true
 }
 function valid(s){
  const w=s.world
  if(w===undefined)return true
  const int=(v,max=100,min=0)=>Number.isInteger(v)&&v>=min&&v<=max
  const vec=(a,k)=>Array.isArray(a)&&a.length===k&&a.every(v=>int(v))
  const contact=x=>Object.values(C.cast).includes(x)
  const n=number(s)
  const item=x=>x&&int(x.n,n,1)&&int(x.id,99)&&typeof x.echo==='boolean'
  const record=x=>item(x)&&int(x.first,2)&&int(x.pick,1)&&int(x.slot,7)&&int(x.second,2)&&Number.isFinite(x.trust)&&x.effect&&Object.entries(x.effect).every(([k,v])=>['family','mood','energy','control','speed','corner','tension','rapport','prestige','fans'].includes(k)&&Number.isFinite(v))
  if(!w||!int(w.o,7)||!int(w.from,53,1)||!int(w.last,n)||!vec(w.traits,8)||typeof w.old!=='boolean'||!w.people||
     !Object.values(C.cast).every(k=>vec(w.people[k],6))||
     !['grid','drivers','log','events','out','seen','news','films'].every(k=>Array.isArray(w[k]))||
     w.drivers.length!==24||w.grid.length!==11||new Set(w.grid).size!==11||!w.grid.every(i=>int(i,23))||
     !w.drivers.every((d,i)=>d&&d.name===names[i]&&int(d.level,5)&&int(d.spec,5)&&int(d.skill,5,-5)&&int(d.team,5)&&int(d.relation)&&Array.isArray(d.history)&&d.history.every(h=>h&&int(h.t,25,1)&&typeof h.change==='string'))||
     w.events.length>52||w.log.length>52||w.news.length>900||w.out.length>550||
     !w.log.every(l=>record(l)&&!l.echo&&int(l.due,566,1))||!w.events.every(record)||new Set(w.events.map(l=>l.n)).size!==w.events.length||
     !w.events.every(x=>w.log.some(l=>l.id===x.id&&(!x.echo||l.n<x.n)))||
     !w.out.every(x=>x&&int(x.n,n,1)&&contact(x.who)&&typeof x.line==='string')||
     !w.news.every(x=>x&&int(x.n,n,1)&&typeof x.text==='string'&&(contact(x.who)||names.includes(x.who))&&(!x.invite||contact(x.who)))||
     !w.seen.every(id=>int(id,99))||!w.films.every(id=>int(id,19)))return false
  const a=w.now
  return !a||item(a)&&a.n===n&&['life','event'].includes(s.phase)&&(!a.echo||w.log.some(l=>l.id===a.id))&&
    (a.first===undefined||int(a.first,2)&&int(a.slot,7))&&(!a.done||w.events.some(l=>l.n===n&&l.id===a.id))
 }
 return {valid,contact,invitation,origins,traits,axes,names,teams,specialties,roll,init,plan,pace,classify,learn,pending,details,act,bonus,finish,nickname,endings}
})()
if(typeof module!=='undefined')module.exports=Lives
