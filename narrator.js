// Presentación de la campaña. La simulación y los desbloqueos viven en el motor.
const Narrator=(()=>{
  function speech(person,line,mine=false){
    return `<div class="speech${mine?' mine':''}"><b>${html(person)}</b><span>${html(line)}</span></div>`
  }
  function exchange([who,a,b,c]){
    return `<div class="exchange">${speech(who,a)}${speech(s.name,b,true)}${c?speech(who,c):''}</div>`
  }
  const years=n=>12+Math.floor((n-1)/4)*2
  function letter(){
    const echo=Story.echo(s)
    if(!echo)return ''
    const {thread,route}=echo
    const receipt=s.history[thread.from-1].receipt
    return `<div class="letter"><div>Hace ${G.age(s)-years(thread.from)} años respondiste</div>
      <blockquote>«${route.say}»</blockquote>
      <p><b>${html(thread.who)} · Hoy</b><br>${route.letter}</p><div class="effects">${effects(receipt||{})}</div>
      ${s.health<65?'<small>Con la baja médica tendrás que dejar pasar la oferta. Conservas los efectos de la carta.</small>':''}</div>`
  }
  function lastAnswer(){
    const from=Story.number(s)-1,thread=Story.threads.find(t=>t.from===from)
    const reply=thread&&Story.path(s,thread)
    if(!reply)return ''
    return `<div class="letter"><div>${thread.who} · Después de la carrera</div>
      <p>«${reply.answer}»</p><div class="effects">${effects(s.history[from-1].replyEffect||{})}</div></div>`
  }
  function chapterText(desc){
    if(daily)return `<p>${desc}</p>`
    const n=Story.number(s)
    const text=n===1&&!Episodes.pick(s)?`Papá escribe «${html(s.name)}» bajo el dorsal ${s.number}. Mañana debutas en Valencia. Fuera, tus amigos arrancan las motos.`:chapter(desc)
    return lastAnswer()+letter()+`<p>${text}</p>`+exchange(Dialogue.scene(s))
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
        <div>${speech(t.who,t.lines[2])}${speech(s.name,r.say,true)}${speech(t.who,r.answer)}
        ${receipt?`<div class="letter"><div>${years(t.to)} años · ${r.later}</div>
          <p>${r.letter}</p><div class="effects">${effects(receipt)}</div>
          ${decision?`<p>Tu decisión · <b>${html(decision)}</b></p>${fulfilled?`<p>${r.after}</p>`:''}`:'<small>Tu respuesta está pendiente.</small>'}</div>`:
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
      modal(e.title,`<p>${e.scene}</p>${exchange([e.who,e.line,e.response])}
        <p class="afterword">${e.close}</p><p>${html(Story.coda(s))}</p>
        <div class="finish-line">#${s.number} · ${html(s.name)} · ${verdict}</div>${summary()}
        ${btn('download','Descargar mi historia '+icon('download',17),'primary full')}${btn('legacy','Volver a Legado','secondary full')}`,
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
    if(daily||s.phase!=='end'||s.ending)return
    const e=G.endings(s).find(x=>x.id===id)
    if(!e)return
    modal(e.action,`<p>${e.why}</p><p>Al confirmar, este será el final de tu carrera. Podrás volver a leerlo en Legado.</p>
      ${btn('seal-'+id,'Confirmar mi futuro '+icon('check',18),'primary full')}
      ${btn('continue','Ver los demás caminos','secondary full')}`,'Última decisión',e.art)
  }
  return {exchange,chapterText,reaction,conversation,diary,transcript,finale,confirm}
})()
