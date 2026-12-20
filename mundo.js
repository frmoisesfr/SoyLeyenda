const Mundo=(function(){
 const media=['Motor Total','Paddock Insider','La Última Curva','Racing Global','Fuera de Pista','Radio Motor']
 const writers=['Alma Ríos','Bruno Salas','Elsa Costa','Andrea Rossi','Lucía Rey','Gus Vidal']
 const groups=['Incondicionales','Afición local','Equipo','Rivales','Periodistas','Patrocinadores','Críticos']
 const posts=['Foto del garaje','Hoy toca entrenar','Una tarde en familia','Responder a la grada','Bloquear insultos','Pedir disculpas','Celebrar la victoria','Solidaridad con la cantera','Guardar silencio']
 const impact=[[3,1,2,0,1,2,0],[1,1,3,1,0,2,1],[3,3,0,1,2,-1,-1],[3,2,1,2,1,0,2],[1,0,1,-1,-1,0,-3],[0,2,-1,3,3,-1,4],[4,4,3,-3,2,3,-2],[3,4,1,2,2,2,2],[-1,0,1,0,-3,0,1]]
 const filmText=[
 'La llave está fría.|Papá espera a que yo la coja.|El motor despierta al barrio.',
 'La alarma aún no suena.|Repaso cada curva en el techo.|Hoy voy a salir primero de casa.',
 'Dos tazas y un plato vacío.|Hay un sitio guardado.|Todavía llego a desayunar.',
 'Otra noche en el aparcamiento.|La manta huele a aceite.|A un metro de mí duerme la moto.',
 'Mi llave, mi puerta.|La casa se hace enorme al llegar.|Dejo el casco donde puedo verlo.',
 'Embarque por la puerta siete.|El teléfono sigue en mi mano.|En casa todavía duermen.',
 'Subimos por encima de la tormenta.|El circuito cabe en la ventanilla.|Cierro los ojos.',
 'Habitación de hotel.|El reloj marca otra hora.|Marco el número de casa.',
 'La pista parece otra a pie.|Una grieta atraviesa el piano.|Mañana la notaré en la muñeca.',
 'Abren el paddock.|Una familia busca mi dorsal.|Me acerco a saludar.',
 'Las manos de Berto no paran.|Escucha la cadena.|Un cuarto de vuelta y queda lista.',
 'Se enciende la pantalla.|Solo quedará un intento.|Respiro tres veces.',
 'Se abre la parrilla.|Un último vistazo a los míos.|El ruido se queda fuera del casco.',
 'Una gota.|Otra más.|Ahora solo distingo la luz de delante.',
 'Primero veo las banderas.|Luego oigo mi nombre.|Alguien lleva mi primer dorsal.',
 'El motor ha callado.|Me piden que mueva los dedos.|Pienso en avisar a casa.',
 'El papel ya está sobre la mesa.|La tinta tarda en secarse.|Mi nombre pesa más cada año.',
 'Se enciende una luz roja.|Alma repite la pregunta.|Esta vez pienso antes de hablar.',
 'Termina la temporada.|Brillan los trofeos.|Recuerdo a quienes trabajaban de madrugada.',
 'La sala está cerrada.|Paso un dedo por el cristal.|Cada pieza tiene una fecha.',
 'Los pequeños forman una fila.|Uno apenas llega al suelo.|Me reconozco en él.',
 'Aquí aprendí a girar.|Dos mochilas hacían de meta.|Todo parecía posible.',
 'Queda una sola lámpara encendida.|El motor sigue abierto.|Acerco un café.',
 'Ya no queda nadie en la recta.|Bajo una sábana asoma un manillar.|Mi primera minimoto.',
 'Noto el frío en el cuello.|Me cuesta respirar entre los abrazos.|Quiero guardar este segundo.'
 ]
 const b=(...args)=>Aventura.b(...args),row=(...args)=>Aventura.row(...args)
 const art=(i,cls)=>Aventura.art(i,cls),day=n=>Gloria.day(n)
 const sceneFor=r=>r?.crash||r?.skip?15:r?.pos===1?24:r?.pos<=3?14:12
 const tabs=()=>'<div class="gl-apps">'+Aventura.apps()+'</div>'
 function press(i=0){
  const v=s.visor,n=Era.now(s),r=s.history.at(-1),win=r?.pos===1
  const head=[r?position(r)+' en '+r.track:'Un dorsal nuevo en el paddock',r?.risk21?'¿Demasiado riesgo en el box?':'¿Quién ocupará el próximo asiento?',r?.week?'El coste de salir desde P'+r.week.start:'Primera toma de contacto',G.classes[s.level]+' · '+s.country+' sigue a su piloto',s.family<50?'El precio de tantos viajes':'La gente detrás del casco',win?'La voz de la victoria':'El domingo, desde dentro']
  const line=[r?'Suma '+r.points+' puntos en la carrera principal.':'El equipo prepara el estreno.',s.tour.pre!=null?'Hay un preacuerdo para la próxima temporada.':'La fábrica evita confirmar movimientos.',r?.week?'Goma restante al cierre, '+r.week.grip+' %.':'Aún faltan referencias.',G.legacy(s).wins+' victorias en la trayectoria.','La relación familiar marca '+s.family+' sobre 100.','La última tertulia ya está disponible.']
  const item=s.road?.letters.find(l=>l.open&&n-l.n<=1)
  if(item&&i===1){head[i]='Lo que se oyó en el paddock';line[i]=item.text}
  if(v.lineage.length&&i===3){
   const l=v.lineage.at(-1)
   line[i]+=' '+l.name+(l.gp?' lo comenta en la cabina.':' sigue la carrera desde el muro de su escudería.')
  }
  modal(media[i],tabs()+`<div class="gl-tabs">${media.map((m,j)=>b('press-'+j,m,'gl-link')).join('')}</div>
  <div class="cover21">${art(sceneFor(r))}<small>${r?day(s.history.length):'Pretemporada'} · ${html(s.name)}</small><h2>${html(head[i])}</h2></div>
  <p>${writers[i]} · ${v.media[i]} / 100</p><p>${html(line[i])} ${v.media[i]<47?'Nuestra redacción cuestiona su silencio.':v.media[i]>52?'Su franqueza merece crédito.':''}</p>`+
  (v.covers.at(-1)?.[0]===n||!Mobile.canUse(s)?'<p>La edición de hoy está cerrada.</p>':b('respond-'+i+'-1','Responder a '+writers[i])+b('respond-'+i+'-0','Declinar la entrevista'))+b('lineage','Archivo del campeonato'),'Prensa deportiva')
 }
 function feed(){
  const v=s.visor,n=Era.now(s)
  const last=v.posts.at(-1)
  const reactions=last?'<p>'+posts[last[1]]+' · '+groups.map((g,j)=>[g,impact[last[1]][j]]).filter(x=>x[1]).map(([g,k])=>g+' '+(k>0?'+':'')+k).join(' · ')+'</p>':''
  modal('Mi comunidad',tabs()+reactions+`<h3>${num(s.fans)} seguidores</h3>`+groups.map((g,i)=>row(g,v.public[i]+' / 100')).join('')+
   (v.posts.at(-1)?.[0]===n||!Mobile.canUse(s)?'<p>Publicaciones cerradas.</p>':`<div class="gl-tabs">${posts.map((t,i)=>i===6&&s.history.at(-1)?.pos!==1?'':b('post-'+i,t,'gl-link')).join('')}</div>`)+v.posts.slice(-6).reverse().map(([n,i])=>(i===0?art(10,'still21'):'')+row(day(n),posts[i])).join(''),'Identidad pública')
 }
 let player,controller
 function stop(){
  controller?.abort();player?.pause();player=null
  $('pod21')?.remove();Atmosphere.duck(false)
 }
 const showId=()=>{const r=s.history.at(-1);return s.phase==='end'?5:!r?0:r.crash||r.skip?2:r.pos===1?1:r.pos<=3?3:4}
 function radio(){
  const id=showId()
  modal('Radio Motor',tabs()+`<div class="cover21">${art(17)}<h2>${['El debut','Tras la victoria','La recuperación','En el podio','Fuera del podio','La despedida'][id]}</h2></div>`+b('listen','▶ Escuchar mientras juegas','primary full')+b('stop','Detener')+Libreto.radio[id].map((line,i)=>'<p><b>'+Libreto.anchor(i)+'</b> · '+line+'</p>').join(''),'Tertulia · '+day(Era.now(s)))
 }
 async function listen(){
  stop()
  if(Atmosphere.silent()||!Atmosphere.settings.voices)return toast('Activa sonido y voces en Ajustes.')
  Dubbing.stop();Atmosphere.duck(true)
  controller=new AbortController()
  const {signal}=controller,lines=Libreto.radio[showId()]
  const badge=document.createElement('button')
  badge.id='pod21';badge.textContent='Ⅱ  Radio Motor · Detener';badge.onclick=stop;document.body.append(badge)
  try{
   for(const [i,t] of lines.entries()){
    if(signal.aborted)return
    let url=Cast.key(Libreto.anchor(i),t,28).file
    if(document.documentElement.hasAttribute('data-takes')){
     const data=await Dubbing.readTake(url,signal)
     url=URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}))
    }
    const a=player=new Audio(url)
    a.volume=Atmosphere.settings.voices*Atmosphere.settings.volume/10000
    try{await new Promise((ok,fail)=>{signal.addEventListener('abort',ok,{once:true});a.onended=ok;a.onerror=fail;a.play().catch(fail)})}
    finally{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}
   }
  }catch{if(!signal.aborted)toast('No se pudo reproducir esta tertulia.')}
  if(!signal.aborted)stop()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 function chapters(){
  const v=s.visor,l=G.legacy(s),out=[['El niño del garaje','Con doce años elegí el dorsal '+s.number+'. En casa aprendí a mirar una moto antes de subir a ella.',25,1]]
  const seen=new Set()
  s.history.forEach((r,j)=>{
   const key=r.crash?'caida':r.pos===1?'victoria'+r.level:'inicio'+r.level
   const title=r.crash?'El suelo':r.pos===1?'Ganar en '+G.classes[r.level]:G.classes[r.level]
   if(!seen.has(key)||r.round===Era.rounds(s)-1){
    seen.add(key)
    out.push([title,r.track+' · '+position(r)+'. '+(r.decision||'')+'. '+(r.strategy||'')+'. '+(r.rank===1&&r.round===Era.rounds(s)-1?'El campeonato fue nuestro.':''),sceneFor(r),j+1])
   }
  })
  for(const m of v.mem){
   const p=Libreto.scripts[m.id]
   out.push([p.title,m.people.join(', ')+' · «'+p.lines[m.j]+'» '+(m.i===4?'Guardé silencio.':'Respondí «'+Replicas.answer(m.id,m.j,m.i,!!m.text22)+'»')+(m.promise?' Cumplí mi promesa.':'')+(m.shared?' Lo supo '+m.shared+'.':''),[0,2,21,3,4,10,16,12,20,8][p.group],m.n])
  }
  for(const c of s.road?.chapters||[]){
   const p=Tramas.book[c.id]
   c.dates.forEach((n,j)=>out.push([p.title,j===2?(p.closing||c.who)+' · «'+p.ends[Cronicas.route(c)]+'»':(j===0?c.who:personName(p.second,c))+' · «'+(j===0?p.open:(c.picks[0]?p.right:p.left)[0])+'» Respondí «'+Cronicas.historyLine(c,j)+'»',p.art,n]))
  }
  function personName(name,c){return name==='Pareja'?c.who:name}
  for(const [n,i,who] of s.road?.quiet||[]){const [label,pic,,line,desc]=Tramas.quiet[i];out.push([label,who+' · «'+line+'» '+desc,pic,n])}
  for(const [n,i] of v.rareLog||[])out.push(['Fuera de programa',Director.rare[i]+' Decidí echar una mano.',9,n])
  for(const [n,i,yes] of v.covers)out.push([media[i],writers[i]+' pidió una entrevista. '+(yes?'Le conté mi versión.':'Preferí callar.'),17,n])
  for(const [n,i] of v.posts)out.push(['Mensaje a la grada',posts[i],14,n])
  for(const {thread,route,receipt} of Story.journal(s))out.push([thread.title,receipt?route.letter:route.say,1,thread.from])
  for(const w of s.tour.wounds)out.push(['Volver a empezar',w.track+' · '+Era.injuries[w.type]+'. '+w.off+' citas de recuperación.',15,w.n])
  if(s.ending)out.push(['Mi última vuelta',G.endings(s).find(x=>x.id===s.ending).close,23,Era.now(s)])
  out.sort((a,b)=>a[3]-b[3])
  out.push([l.verdict,s.history.length+' carreras · '+l.wins+' victorias · '+l.podiums+' podios · '+l.gp+' títulos de MotoGP.',19,Era.now(s)])
  return out
 }
 function book(i=0){
  const list=chapters(),[title,text,pic,n]=list[i]
  modal('Mi autobiografía',`<div class="cover21">${art(pic)}<small>${day(n)} · ${Era.age(s,n)} años</small><h2>${html(title)}</h2></div><p>${html(text)}</p>
  <div class="gl-menu">${i?b('book-'+(i-1),'‹ Anterior','link'):''}${i<list.length-1?b('book-'+(i+1),'Siguiente ›','link'):''}</div>`+
  btn('r-cinema','Documentales y repeticiones','secondary full')+b('pdf','Descargar biografía PDF','primary full')+b('films','Cine de mi carrera')+b('lineage','Mi universo')+
  '<details><summary>Índice · '+list.length+' capítulos</summary>'+list.map(([title,,,n],j)=>b('book-'+j,day(n)+' · '+html(title))).join('')+'</details>','Capítulo '+(i+1)+' de '+list.length)
 }
 // PDF 1.4 con fuentes de navegador rasterizadas. Sin dependencias ni servicios externos.
 function pdf(){
  const list=chapters(),canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.width=1024;canvas.height=1448
  const blobs=[],refs=[0],kids=[]
  let bytes=0
  function put(x){blobs.push(x);bytes+=x.length}
  function object(id,body,stream){
   refs[id]=bytes;put(id+' 0 obj\n<<'+body+'>>\n')
   if(stream){put('stream\n');put(stream);put('\nendstream\n')}
   put('endobj\n')
  }
  put('%PDF-1.4\n')
  object(1,'/Type /Catalog /Pages 2 0 R')
  let i=0
  while(i<list.length){
   c.fillStyle='#fff9ed';c.fillRect(0,0,1024,1448);c.fillStyle='#141e31';c.fillRect(0,0,1024,210)
   c.fillStyle='#ff8835';c.font='bold 27px Inter';c.fillText('SOY LEYENDA     /     #'+s.number,65,68)
   c.fillStyle='white';c.font='italic 800 65px Barlow';c.fillText(s.name.toUpperCase(),65,151,895)
   let y=255
   while(i<list.length){
    const [title,text,,n]=list[i],lines=['']
    c.font='25px Inter'
    for(const word of String(text).split(' ')){
     if(c.measureText(lines.at(-1)+word).width>880)lines.push('')
     lines[lines.length-1]+=word+' '
    }
    if(y>255&&y+130+lines.length*36>1370)break
    c.fillStyle='#ae4919';c.font='bold 20px Inter';c.fillText(day(n)+'    /    '+Era.age(s,n)+' AÑOS',65,y)
    c.fillStyle='#141e31';c.font='italic 800 38px Barlow';c.fillText(title,65,y+46,888)
    c.font='25px Inter';y+=89
    for(const line of lines){c.fillText(line,65,y,890);y+=36}
    y+=39;i++
   }
   c.fillText('La memoria del asfalto     /     '+(kids.length+1),65,1405)
   const jpeg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.84).split(',')[1]),x=>x.charCodeAt(0))
   const id=3+kids.length*3,cmd='q 512 0 0 724 0 0 cm /Foto Do Q'
   kids.push(id+' 0 R')
   object(id,'/Type /Page /Parent 2 0 R /MediaBox [0 0 512 724] /Resources << /XObject << /Foto '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R')
   object(id+1,'/Type /XObject /Subtype /Image /Width 1024 /Height 1448 /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length '+jpeg.length,jpeg)
   object(id+2,'/Length '+cmd.length,cmd)
  }
  object(2,'/Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+']')
  const xref=bytes
  put('xref\n0 '+refs.length+'\n0000000000 65535 f \n'+refs.slice(1).map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+refs.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(blobs,{type:'application/pdf'}));a.download='Mi-historia-'+s.number+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 function lineage(){
  const v=s.visor
  modal('Mundo heredado',v.lineage.map((l,i)=>row('Generación '+(i+1)+' · '+html(l.name),l.wins+' victorias · '+(l.gp?'Comentarista':'Dirección deportiva'))+`<p>Curva ${html(l.name)} · ${G.teams[l.team]?.[0]} · ${html(l.rival)} forma a la nueva generación.</p>`).join('')+'<p>Al confirmar un final podrás iniciar otra carrera desde una ranura nueva y elegir este universo. Las motos conservan su evolución.</p>'+btn('g-slots','Cambiar de partida','secondary full'),'Memoria de los circuitos')
 }
 function unlocked(i){
  const h=s.history,t=s.tour.own
  return [true,true,true,h.length>1,t.includes(3)||t.includes(5),h.some(r=>r.level>=2),h.some(r=>r.level>=3),!!h.length,!!h.length,!!h.length,!!h.length,!!h.length,h.some(r=>!r.skip),h.some(r=>r.week?.forecast?.wet),s.fans>=700,h.some(r=>r.crash),s.deals.length>0,s.visor.covers.length>0,s.season>1,s.phase==='end',G.age(s)>=18,true,!!h.length,s.phase==='end',h.some(r=>r.pos===1)][i]
 }
 function film(i,end=false){
  const lines=filmText[i].split('|'),sequence=[i, i===23?25:[25,21,0,9,2,6,5,8,7,10,22,10,8,12,9,7,10,9,14,23,21,0,10,25,14][i],i]
  if(end){
   lines[0]=s.family>=60?'Escucho pasos. Papá lleva las llaves.':'He vuelto solo. Las llaves estaban en el buzón.'
   lines[1]=s.visor.mem.some(x=>x.promise)?'Al dorso de la foto, las promesas que cumplí.':'Tengo doce años en esa foto. Me queda grande el mono.'
   lines[2]=G.endings(s).find(e=>e.id===s.ending)?.close||lines[2]
  }
  Atmosphere.score('end')
  modal(Aventura.where[i],`<div class="sequence21">${sequence.map((pic,j)=>`<div style="--delay:${j*3}s">${art(pic)}<strong>${html(lines[j])}</strong></div>`).join('')}</div>`+(end?`<div class="exchange">${Aventura.speech('Papá',Libreto.farewell,false,'calma',12)}</div>`:'')+b(end?'epilogue':'films',end?'Leer el epílogo':'Volver a cine','primary full'),end?'Domingo · 18:43':'Cine de mi carrera')
 }
 function handle(cmd,i=0,x){
  const v=s.visor,n=Era.now(s)
  if(['post','respond'].includes(cmd)&&!Mobile.canUse(s))return toast('Espera al final de la escena o de la sesión.')
  if(cmd==='respond'&&v.covers.at(-1)?.[0]!==n&&s.phase!=='end'){
   v.covers.push([n,i,x]);v.media[i]=Era.clamp(v.media[i]+(x?4:-5));s.fans+=x?25:0
   s.tour.mind[2]=Era.clamp(s.tour.mind[2]+(x?2:-2));save();render();return press(i)
  }
  if(cmd==='post'&&v.posts.at(-1)?.[0]!==n&&s.phase!=='end'){
   v.posts.push([n,i]);v.public=v.public.map((a,j)=>Era.clamp(a+impact[i][j]))
   s.fans=Math.max(0,s.fans+impact[i].reduce((a,b)=>a+b)*3)
   save();render();return feed()
  }
  if(cmd==='films')return modal('Cine de mi carrera','<div class="gl-tabs">'+Aventura.where.map((t,j)=>unlocked(j)?b('clip-'+j,art(j,'still21')+t,'clip21'):'').join('')+'</div>',Aventura.where.filter((_,j)=>unlocked(j)).length+' de 25 cortos · Álbum local')
  if(cmd==='clip')return film(i)
  if(cmd==='book')return book(i||0)
  if(cmd==='press')return press(i||0)
  return ({feed,lineage,radio,listen,stop,pdf})[cmd]?.()
 }
 return {handle,film,stop,chapters}
})()
