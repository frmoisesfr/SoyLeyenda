// Interfaz local de Vidas cruzadas. Las decisiones solo se anotan en Lives.
const Paths=(()=>{
 const L=Lives,C=Chapters
 const themesList=[
  ['dark','Oscuro','#151a23','#ff803b','Asfalto y naranja'],
  ['light','Claro','#f6f7fa','#a52b17','Marfil y granate'],
  ['modern','Moderno','#091d29','#51efd2','Petróleo y turquesa'],
  ['vintage','Vintage','#f0dfb9','#833727','Papel y terracota'],
  ['night','Neón','#18122e','#ff8adc','Violeta y rosa']
 ]
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('leyenda-'+k))??f}catch{return f}}
 const write=(k,v)=>{try{localStorage.setItem('leyenda-'+k,JSON.stringify(v))}catch{}}
 function theme(id){
  document.documentElement.dataset.theme=themesList.some(x=>x[0]===id)?id:'dark'
  document.querySelectorAll('[data-theme-id]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.themeId===id)))
 }
 theme(read('theme','dark'))
 function themes(){
  return '<fieldset class="swatches"><legend>Aspecto del juego</legend>'+themesList.map(([id,label,bg,ink,hint])=>
    `<button type="button" aria-pressed="${id===document.documentElement.dataset.theme}" title="${hint}" data-theme-id="${id}" data-do="path-theme-${id}" style="--sw:${bg};--ink:${ink}"><i></i>${label}</button>`).join('')+'</fieldset>'
 }
 function photo(i,cls=''){
  return `<span aria-hidden="true" class="snapshot ${cls}"><span style="background-image:url(assets/mundo${Math.floor(i/16)}.png);background-position:${i%4*100/3}% ${Math.floor(i%16/4)*100/3}%"></span></span>`
 }
 function originForm(){
   return `<label class="origin-label">Tu origen<select id="origins" name="origin"><option value="-1">Sorpréndeme</option>${L.origins.map(([name,d],i)=>`<option value="${i}">${name} · ${d}</option>`).join('')}</select></label>
   <div id="origin-art" aria-live="polite"></div>`
 }
 function listen(form){
  const show=()=>{
    const i=+form.elements.origin.value,o=L.origins[i]
    $('origin-art').innerHTML=photo(o?i:9)+'<div><b>'+(o?o[1]+' · '+num(1200+o[3])+' €':'Ocho formas de empezar')+'</b><p>'+(o?o[2]:'Tu historia familiar se descubrirá en la primera escena.')+'</p></div>'
  }
  form.querySelector('.debut-links').insertAdjacentHTML('beforebegin','<details class="welcome-themes"><summary>Aspecto del juego</summary>'+themes()+'</details>')
  form.elements.origin.onchange=show;show()
 }
 function begin(form){
   const seen=read('seen',[])
   L.init(s,+form.elements.origin.value,Array.isArray(seen)?seen:[])
 }
 const origin=()=>s.world.old?'Trayectoria anterior':L.origins[s.world.o][0]
 function strip(){
  const w=s.world
  return `<div class="world-strip"><button data-do="pilot">${photo(w.old?9:w.o)}<span><small>${origin()}</small><b>${L.nickname(s)}</b></span></button>
    <button data-do="path-grid">${icon('flag',17)}Generación</button><button data-do="phone-circle">${icon('message-circle',17)}Mi círculo${w.news.some(x=>x.n===Story.number(s)&&x.invite&&x.answer===undefined)?' •':''}</button>
    <button data-do="path-bio">${icon('history',17)}Mi historia</button></div>`
 }
 function speech(who,line,years){
  return `<div class="speech${who==='Yo'?' mine':''}"><b>${who==='Yo'?html(s.name):who}</b>${Dubbing.mark(who,line,years,line)}</div>`
 }
 function scene(before){
  const {a,c,prior,line,options,follow,answers}=L.details(s)
  const intro=a.id<8&&!a.echo,age=G.age(s)
  const last=s.world.events.at(-1),first=a.first
  const talk=first===undefined?speech(c.who,line,age):a.done?speech('Yo',answers[last.second],age):
    (first===2?'<p class="pause-line">No contestas. Se hace un silencio.</p>':speech('Yo',options[first],age))+speech(c.who,follow,age)
  const list=first===undefined?[...options,'Guardar silencio']:answers.slice(0,L.bonus(s.world)?3:2)
  let caption=intro?L.origins[c.id][2]:a.echo?'A los '+Era.age(s,prior.n)+' años, '+(prior.first===2?'dejaste la pregunta en el aire.':'dijiste «'+c.answers[prior.pick]+'»'):''
  if(c.id===93&&!a.echo&&first===undefined)caption='Recuperar la moto cuesta '+num(Math.min(s.cash,300))+' €.'
  const head=a.echo?'Tiempo después · '+age+' años':(c.id>=85?'Historia secreta':intro?origin():'Entre carreras')+' · '+age+' años'
  const note=last?.trust>0?'La conversación os acerca.':'Algo queda sin decir.'
  const impact=a.done&&s.visor?Jornada.reflection(last.effect,before):''
  const buttons=a.done?'<p class="afterword">'+note+'</p>'+(impact||'<div class="effects">'+effects(last.effect||{})+'</div>')+btn('path-next','Seguir con la historia '+icon('arrow-right',18),'primary full'):
   list.map((opt,i)=>btn('path-answer-'+i,'<strong>'+html(opt)+'</strong>'+icon('chevron-right',16),'choice')).join('')
  modal(c.title,`<div class="fork"><div>${photo(c.pic,'scene-photo')}${caption?'<p>'+caption+'</p>':''}</div>
    <div><div class="exchange">${talk}</div>${a.done?'':'<div class="turn-label">'+(first===undefined?'¿Qué haces?':'Tu respuesta')+'</div>'}${buttons}</div></div>`,head)
 }
 function meters(labels,values){
  return labels.map((label,i)=>`<div class="axis"><span>${label}</span><meter max="100" value="${values[i]}"></meter><b>${values[i]}</b></div>`).join('')
 }
 function profile(){
   const w=s.world
   return `<section class="panel portrait-grid"><div>${photo(w.old?9:w.o,'profile-shot')}</div><div>
    <div class="eyebrow">${origin()}</div><h2>${L.nickname(s)}</h2>
    <p>${w.old?'Mantienes el historial anterior. Tu personalidad evoluciona con las nuevas decisiones.':L.origins[w.o][2]}</p>
    ${meters(L.traits,w.traits)}<p class="note">Una lealtad de 62, carácter de 64 o fortaleza de 60 abre una tercera respuesta.</p>
    ${btn('path-people','Relaciones '+icon('arrow-right',17),'link')}</div></section>`
 }
 function people(){
   const w=s.world
   modal('Quién sigue a tu lado',Object.entries(w.people).map(([name,p])=>{
    const log=w.events.filter(l=>C.deck[l.id].who===name)
    const update=w.news.filter(x=>x.who===name&&!x.deleted).at(-1)
    return `<details class="person"><summary>${Calls.face(name,G.age(s))}<span><b>${name}</b><small>${p[3]>15?'Cuenta pendiente':p[0]>=70?'Confianza plena':p[4]>=60?'A tu lado':'En contacto'}</small></span></summary>
     ${meters(L.axes,p)}${update?'<p>'+name+' '+html(update.text)+'.</p>':''}
     ${log.map(x=>'<small>Con '+Era.age(s,x.n)+' años · '+C.deck[x.id].title+(x.echo?' · Reencuentro':'')+'</small>').join('')}</details>`
   }).join(''),'Mi círculo · '+G.age(s)+' años')
 }
 function grid(){
   const w=s.world,t=s.season
   const list=w.drivers.map((d,i)=>({...d,i})).sort((a,b)=>Number(w.grid.includes(b.i))-Number(w.grid.includes(a.i)))
   modal('Tu generación','<p>Toca cada nombre para seguir su historia.</p>'+(s.tour?.invited||[]).map(id=>'<p>Invitación · '+html(s.tour.pool[id].name)+'</p>').join('')+list.map(d=>{
    const here=w.grid.includes(d.i)&&!Era.guest(s,w.grid.indexOf(d.i)),status=d.retired?'Retirada · T'+d.retired:d.out===t?'Lesión':here?'En pista':G.classes[d.level]
    const duels=s.history.filter(r=>r.field?.includes(d.i)&&r.pos)
    const won=duels.filter(r=>r.pos<r.order.indexOf(r.field.indexOf(d.i)+1)+1).length
    return `<details class="person"><summary><span><b>${d.name}</b><small>${L.teams[d.team]} · ${L.specialties[d.spec]}</small></span><i>${status}</i></summary>
      <p>${d.relation>65?'Amistad':d.relation<25?'Enemistad':d.relation<40?'Tensión':'Competencia'} · ${d.wins} victorias frente a tu parrilla · ${won} de ${duels.length} duelos para ti.</p>
      ${d.history.map(h=>'<small>T'+h.t+' · '+html(h.change)+' · '+G.classes[h.level]+'</small>').join('')}</details>`
   }).join(''),'Temporada '+t+' · '+G.classes[s.level])
 }
 const phoneLink=()=>`<button data-phone="circle" class="inbox-row to-voices">${icon('phone',20)}<span><b>Mi círculo</b><small>Videollamadas · Fotos · Invitaciones</small></span>${icon('chevron-right',18)}</button>`
 function inbox(){
  const w=s.world,n=Story.number(s),last=w.out.at(-1)
  const active=!w.now&&!s.beat&&['event','practice','qualifying','life'].includes(s.phase)
  const call=last?.n===n
  const contact=call?`<div class="current-video"><div class="videoline">${photo(22)}${Calls.face(last.who,G.age(s),'alegría')}<b>${last.who}</b><small>Videollamada · Hoy</small></div>
     <p>${Dubbing.mark(last.who,last.line,G.age(s))}</p></div>`:
   active?`<div class="dial"><select aria-label="Persona" id="person">${Object.keys(w.people).map(k=>'<option>'+k+'</option>').join('')}</select><button class="primary" data-phone="dial">Llamar</button></div><small>Una videollamada por ronda · −2 de energía</small>`:'<small>Las llamadas salientes se abren al cerrar la escena y antes de la carrera.</small>'
  const messages=w.news.filter(x=>Object.hasOwn(w.people,x.who)).map(x=>{
    const invitation=!x.invite?'':x.answer!==undefined?'<small>'+(!x.answer?'Aceptaste la invitación':'Rechazaste la invitación')+'</small>':
      x.n<n?'<small>Invitación caducada</small>':'<p>¿Te vienes esta tarde a tomar algo?</p>'+(active?'<div class="dial"><button class="secondary" data-phone="meet-0">Ir · −4 energía</button><button class="secondary" data-phone="meet-1">Descansar</button></div>':'<small>Responde antes de salir a pista.</small>')
    return [x.n,`<div class="circle-msg"><b>${x.who} · T${Math.ceil(x.n/Era.rounds(s))}</b><p>${x.deleted?'Mensaje eliminado':x.who+' '+html(x.text)+'.'}</p>${invitation}</div>`]
  })
  for(const l of w.log){
    if(l.n>=n)continue
    const c=C.deck[l.id]
    messages.push([l.n+1,`<div class="circle-msg"><b>${c.who} · Foto y nota de voz</b>${photo(c.pic,'circle-shot')}<p>${Dubbing.mark(c.who,c.branch[l.trust>0?6:7],Era.age(s,l.n+1))}</p></div>`])
  }
  for(const l of w.out.slice(0,call?-1:undefined))messages.push([l.n,`<div class="circle-msg"><b>${l.who} · Videollamada</b><p>${Dubbing.mark(l.who,l.line,Era.age(s,l.n))}</p></div>`])
  return '<div class="circle-feed">'+contact+messages.sort((a,b)=>b[0]-a[0]).map(x=>x[1]).join('')+'</div>'
 }
 function library(){
  const w=s.world
  return `<section class="panel"><div class="eyebrow">Vidas cruzadas</div><h2>Los años que llevamos dentro</h2>
    <p>${w.events.length} conversaciones · ${w.films.length} de 20 cortos · ${w.log.filter(x=>x.id>=85).length} secretos</p>
    ${btn('path-bio','Ver mi documental','primary')}${btn('path-people','Mis relaciones','secondary')}
    <div class="reel-index">${w.films.map(i=>btn('path-reel-'+i,photo(Reel.films[i][1][0])+'<b>'+Reel.films[i][0]+'</b>')).join('')}</div>
    ${w.events.slice().reverse().map(l=>{
      const c=C.deck[l.id],e=w.log.find(x=>x.id===l.id),age=Era.age(s,l.n)
      const question=l.echo?(e.first===2?c.branch[7]:c.echo[e.pick]):c.line
      const answer=l.first===2?'Guardé silencio.':l.echo?c.branch[3+l.first]:c.answers[l.first]
      return `<details class="person"><summary>${photo(c.pic)}<span><b>${c.title}</b><small>${age} años · ${c.who}${l.echo?' · El recuerdo vuelve':''}</small></span></summary>
      <p>${Dubbing.mark(c.who,question,age)}</p><p>${html(answer)}</p></details>`
    }).join('')}</section>`
 }
 function transcript(){
  return [origin(),L.nickname(s),...s.world.events.map(l=>{
   const c=C.deck[l.id]
   return Era.age(s,l.n)+' años · '+c.who+' · '+c.title+' — '+(l.first===2?'Silencio':l.echo?c.branch[3+l.first]:c.answers[l.first])
  })]
 }
 function handle(key){
  const [,cmd,id]=key.split('-')
  if(cmd==='theme'){theme(id);write('theme',id);return}
  if(cmd==='grid')return grid()
  if(cmd==='people')return people()
  if(cmd==='bio')return Reel.bio()
  if(cmd==='reel'&&s.world.films.includes(+id))return Reel.play(+id)
  const a=L.pending(s)
  if(!a)return
  if(cmd==='answer'&&!a.done){
    const before=s.visor?Jornada.values():null
    L.act(s,+id)
    if(a.done&&!a.echo){
     const old=read('seen',[])
     write('seen',[...(Array.isArray(old)?old:[]),a.id].slice(-45))
    }
    save();render();scene(before)
  }else if(cmd==='next'&&a.done){
    const movie=Reel.forEvent({...a,n:Era.core(s,a.n)||Math.round(a.n*52/Era.total(s))})
    L.finish(s)
    const replay=s.world.films.includes(movie)
    if(!replay)s.world.films.push(movie)
    save();render();play()
    if(!replay&&Atmosphere.settings.motion&&!Atmosphere.reduce.matches)Reel.play(movie)
  }
 }
 return {themes,photo,originForm,listen,begin,strip,profile,scene,handle,library,transcript,phoneLink,inbox}
})()
