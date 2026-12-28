// Presentación de la campaña. La simulación y los desbloqueos viven en el motor.
const Narrator=(()=>{
  function speech(person,line,mine=false,age=G.age(s)){
    return `<div class="speech${mine?' mine':''}"><b>${html(person)}</b>${Dubbing.mark(mine?'Yo':person,line,age)}</div>`
  }
  function exchange([who,a,b,c],age=G.age(s)){
    return `<div class="exchange">${speech(who,a,false,age)}${speech(s.name,b,true,age)}${c?speech(who,c,false,age):''}</div>`
  }
  const years=n=>Era.age(s,n)
  function letter(){
    const echo=Story.echo(s)
    if(!echo)return ''
    const {thread,route}=echo
    const receipt=s.history[thread.from-1].receipt
    return `<div class="letter"><div>Hace ${G.age(s)-years(thread.from)} años respondiste</div>
      <blockquote>${Dubbing.mark('Yo',route.say,years(thread.from),'«'+route.say+'»')}</blockquote>
      <p><b>${html(thread.who)} · Hoy</b><br>${Dubbing.mark(thread.who,route.letter,years(thread.to))}</p><div class="effects">${effects(receipt||{})}</div>
      ${s.health<65?'<small>Con la baja médica tendrás que dejar pasar la oferta. Conservas los efectos de la carta.</small>':''}</div>`
  }
  function beatInfo(){
    if(s.beat==='reply'&&s.scene?.extra)return {title:Era.scene(s).title,art:Era.scene(s).art,time:"Entre carreras"}
    if(s.beat==='office')return {title:s.sponsor===null?(s.season===1?'La primera oferta':'Patrocinios · Temporada '+s.season):'Acuerdo firmado',art:'deal',time:'Viernes · 09:00 · Oficina del circuito'}
    if(s.beat==='answer'){
      const thread=Story.calendar(s).find(t=>t.from===Story.number(s)-1)
      return {title:thread.title,art:thread.art,time:'Domingo · Después de la meta',thread}
    }
    if(s.beat==='personal')return {title:'Vida personal',time:G.age(s)+' años',art:'couple'}
    const echo=Story.echo(s)
    if(s.beat==='letter'||(echo&&!s.scene?.recovery))return {title:echo.route.later,time:'Carta de '+echo.thread.who,art:echo.thread.art}
    const scene=Episodes.pick(s,s.scene.recovery)
    const n=Story.number(s)
    return {title:scene?.event[0]||(s.scene.recovery?'El regreso al circuito':G.story(s)[0]),
      time:n===1?'Valencia · La víspera':'Capítulo '+n,art:eventArt()}
  }
  function closeScene(){
    const {title,art,time,thread}=beatInfo()
    let content,next='Continuar'
    if(s.beat==='office'){
      const signed=s.sponsor!==null
      const speaker='Marta · Coordinadora del equipo'
      const intro=s.season===1?'En la oficina de acreditaciones te entregan el pase de la temporada. Papá se sienta a tu lado. Vibra tu móvil. Es Brújula.':
        s.history.at(-1)?.level!==s.level?'Marta te entrega el pase de '+category()+'. En la carpeta ya hay propuestas para tu nueva categoría.':
        'Al recoger tu pase de '+G.teams[s.team][0]+', Marta te acerca la carpeta de las marcas.'
      const line=s.season===1?'Tenemos una hora antes de los libres. Podemos revisar las ofertas juntos o ir al box y verlas más tarde.':
        s.history.at(-1)?.sponsorMet===false?'El año pasado nos faltó cumplir un objetivo. Mira bien qué exige cada marca antes de firmar.':
        s.history.at(-1)?.sponsorMet?'La prima del año pasado ya está en la cuenta. ¿Quieres buscar un fijo mejor esta vez?':
        'Las marcas han visto tus resultados. Si alguna te interesa, podemos pedir otras condiciones.'
      content=signed?speech(speaker,'Ya está firmado con '+G.sponsors[s.sponsor].name+'. Vamos al box.'):
        '<p>'+intro+'</p>'+speech(speaker,line)+
        '<p class="note">Puedes firmar en Mi móvil → Contratos hasta confirmar la clasificación.</p>'+
        btn('phone-market',icon('phone',18)+'Revisar ofertas','primary full')
      next=s.visor&&!Director.day(s).done&&!Aventura.pref.auto&&s.road?.mode!==0?'Preparar mi día':'Ir a libres'
    }else if(s.beat==='answer'){
      const route=Story.path(s,thread)
      content=speech(s.name,route.say,true)+speech(thread.who,route.answer)+'<div class="effects">'+effects(s.history.at(-1).replyEffect||{})+'</div>'
      next='Siguiente capítulo'
    }else if(s.beat==='personal'){
      const r=s.lifeLog.at(-1)
      content=speech(s.name,r.label,true)+(r.ended?'<p>La relación con '+html(r.person)+' ha terminado.</p>':'')+'<div class="effects">'+effects(r.effect)+'</div>'
    }else if(s.beat==='letter'){
      content=letter()
      next='Ir a la revisión'
    }else{
      content=(s.scene.extra?Gloria.response():speech(s.name,s.message,true)+reaction())+(s.visor?Jornada.reflection():'<div class="effects">'+effects(s.effect)+'</div>')
      next=s.health<65?'Consultar el alta':Era.reserve(s)?'Ir a la prueba':'Llegar al circuito'
    }
    modal(title,'<div class="exchange">'+content+'</div>'+btn('beat',next+icon('chevrons-right',18),s.beat==='office'&&s.sponsor===null?'secondary full':'primary full'),time,art)
  }
  function chapterText(desc){
    const n=Story.number(s)
    if(Era.extra(s))return Gloria.story()
    const text=n===1&&s.health>=65&&!Episodes.pick(s)?`Papá escribe «${html(s.name)}» bajo el dorsal ${s.number}. Mañana debutas en Valencia. Fuera, tus amigos arrancan las motos.`:chapter(desc)
    if(s.health>=65&&Story.echo(s))return '<div class="exchange">'+letter()+'</div>'
    return `<p>${text}</p>`+exchange(Dialogue.scene(s))
  }
  function reaction(){
    if(!s.scene)return ''
    const echo=Story.echo(s)
    if(s.scene.offer&&echo)return `<p class="afterword">${echo.route.after}</p>`
    const lines=Dialogue.scene(s)
    return speech(lines[0],lines[4+s.scene.choice])
  }
  function conversation(){
    const thread=Story.fork(s)
    const r=s.history.at(-1)
    const lead=r.skip?'Vuelves de la revisión sin quitar la pulsera del hospital.':r.crash?'Hay grava en el fondo de la bolsa.':r.pos===1?'Dejas la copa en el suelo de la furgoneta.':'El circuito se vacía. Se oye el último camión al salir.'
    modal(thread.title,`<p>${lead}</p>${exchange([thread.who,...thread.lines])}
      <div class="turn-label">¿Qué respondes?</div>
      ${thread.paths.map(({say,now},i)=>choice(i,say,effects(G.changes(s,now)))).join('')}
      <p class="note">Tu respuesta quedará en el diario de Legado. Volverás a saber de ella a los ${years(thread.to)} años.</p>`,
      'Después de la meta · '+G.age(s)+' años',thread.art)
  }
  function diary(){
    const entries=Story.journal(s)
    const end=s.phase==='end'
    return `<section class="panel journal">${title('history','Diario del piloto')}
      ${end?btn('continue',s.ending?'Releer el epílogo':'Elegir mi futuro','primary full'):''}
      ${entries.length?'':'<p>Al volver de tu primera carrera tendrás una conversación con papá. Aquí podrás releer las respuestas que cambien tu futuro.</p>'}
      ${entries.reverse().map(({thread:t,route:r,receipt,decision,fulfilled},i)=>`
        <details ${i?'':'open'}><summary>${years(t.from)} años · ${t.title}<small>${receipt?'Carta recibida':'Pendiente'}</small></summary>
        <div>${picture(t.art,'','memory-photo',years(t.from))}${speech(t.who,t.lines[2],false,years(t.from))}${speech(s.name,r.say,true,years(t.from))}${speech(t.who,r.answer,false,years(t.from))}
        ${receipt?`<div class="letter"><div>${years(t.to)} años · ${r.later}</div>
          ${picture(t.art,'','memory-photo',years(t.to))}<p>${Dubbing.mark(t.who,r.letter,years(t.to))}</p><div class="effects">${effects(receipt)}</div>
          ${decision?`<p>Tu decisión · <b>${Dubbing.mark('Yo',decision,years(t.to))}</b></p>${fulfilled?`<p>${r.after}</p>`:''}`:'<small>Tu respuesta está pendiente.</small>'}</div>`:
          `<p>Esta historia continúa a los ${years(t.to)} años.</p>`}</div></details>`).join('')}
      </section>`
  }
  function epilogue(e){
    return [e.title,e.scene,e.who+' · '+e.line,s.name+' · '+e.response,e.close,Story.coda(s)]
  }
  function transcript(){
    const entries=Story.journal(s).flatMap(({thread:t,route:r,receipt,decision,fulfilled})=>[
      years(t.from)+' años · '+t.title,t.who+' · '+t.lines[2],s.name+' · '+r.say,t.who+' · '+r.answer,
      ...(receipt?[years(t.to)+' años · '+r.letter,decision||'Pendiente',...(fulfilled?[r.after]:[])]:[])])
    const e=s.ending&&G.endings(s).find(x=>x.id===s.ending)
    return [...entries,...(e?['EPÍLOGO',...epilogue(e)]:[])]
  }
  function finale(){
    const options=G.endings(s)
    const e=options.find(x=>x.id===s.ending)
    const verdict=G.legacy(s).verdict
    if(e){
      modal(e.title,`<p>${e.scene}</p>${exchange([e.who,e.line,e.response],G.age(s)+1)}
        <p class="afterword">${e.close}</p><p>${html(Story.coda(s))}</p>
        <div class="finish-line">#${s.number} · ${html(s.name)} · ${verdict}</div>${summary()}
        ${btn('r-cinema-film-0','▶ La memoria del asfalto · Mi carrera','primary full')}${btn('v-book','Mi autobiografía · PDF','primary full')}${btn('v-final','La última tarde','secondary full')}${btn('path-bio','Ver mi documental','primary full')}${btn('download','Descargar mi historia '+icon('download',17),'primary full')}${btn('legacy','Volver a Legado','secondary full')}`,
        'Epílogo · Un año después',e.art)
      return
    }
    const last=s.history.at(-1)
    const line=last?.skip?'Hoy no has podido rodar. Tu pase sigue en el bolsillo.':last?.crash?'Un mecánico te devuelve lo que queda del carenado.':'Has apagado el motor por última vez. El metal sigue crujiendo al enfriarse.'
    modal('El lunes siguiente',`<p>${line} El teléfono empieza a vibrar.</p>
      ${exchange(['Inés · Tu hermana','¿Te acuerdas de cómo te presentabas siempre?', 'Con mi nombre, mi dorsal y el equipo.', '¿Y mañana? ¿Qué vas a decir cuando te pregunten a qué te dedicas?'])}
      ${summary()}<div class="turn-label">Tu futuro · ${options.length} caminos disponibles</div>
      ${options.map(x=>option('future-'+x.id,x.action,x.why)).join('')}
      <p class="note">Tus decisiones y resultados determinan qué caminos se abren. Puedes revisar cada propuesta antes de elegir.</p>`,
      verdict+' · '+G.age(s)+' años','sunset')
  }
  function confirm(id){
    if(s.phase!=='end'||s.ending)return
    const e=G.endings(s).find(x=>x.id===id)
    if(!e)return
    modal(e.action,`<p>${e.why}</p><p>Al confirmar, este será el final de tu carrera. Podrás volver a leerlo en Legado.</p>
      ${btn('seal-'+id,'Confirmar mi futuro '+icon('check',18),'primary full')}
      ${btn('continue','Ver los demás caminos','secondary full')}`,'Última decisión',e.art)
  }
  return {exchange,chapterText,beatInfo,closeScene,conversation,diary,transcript,finale,confirm}
})()
