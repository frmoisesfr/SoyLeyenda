// Guía del fin de semana. Las decisiones siguen pasando por el motor deportivo.
const Jornada = (() => {
  const day = () => Director.day(s)
  const friday = () => s.phase === 'practice'
  const duration = units => friday() ? units*10+' min' : units+' h'
  const clock = () => day().done || !day().left ? '10:00' : '09:'+(60-day().left*10).toString().padStart(2,'0')
  const more = (label, content) => content ? `<details class="jd-more"><summary>${label}</summary>${content}</details>` : ''
  const forward = (key,label) => btn(key,label+icon('chevrons-right',18),'primary full')
  const guide = ['Preparación','Libres','Clasificación','Carrera']
  const steps = current => '<ol class="jd-steps">'+guide.map((item,i)=>
    `<li ${i===current?'aria-current="step"':''} class="${i<=current?'reached':''}">${item}</li>`).join('')+'</ol>'
  const track = () => `<div class="jd-map" role="img" aria-label="Trazado de ${html(G.track(s)[0])}">${trackArt()}<span class="jd-sector"></span></div>`
  const driverKeys = ['cash','energy','mood','family','rapport','setup','control','health','speed','corner','fans','love','prestige','tension']
  const values = () => Object.fromEntries([...driverKeys.map(k=>[k,s[k]]),
    ...s.tour.mind.map((v,i)=>[Era.mind[i],v])])
  function changes(before) {
    return Object.entries(values()).filter(([k,v])=>before[k]!==v).map(([k,v])=>[k,before[k],v])
  }
  const statName = k => k==='cash'?'Presupuesto (€)':G.labels[k] || k
  const delta = value => (value>0?'+':'')+num(value)
  function receipt(list) {
    if (!Array.isArray(list)) return ''
    const valid = list.filter(entry=>Array.isArray(entry) && (driverKeys.includes(entry[0]) || Era.mind.includes(entry[0])) &&
      Number.isFinite(entry[1]) && Number.isFinite(entry[2]) && entry[1]!==entry[2])
    if (!valid.length) return '<small>Tu estado se mantiene.</small>'
    const row = ([key,from,to]) => {
      const positive = (to>from)!==['Presión','Miedo','Agotamiento','Obsesión','tension'].includes(key)
      return `<span>${statName(key)} <b>${num(from)} → ${num(to)}</b> <em class="${positive?'gain':'cost'}">${delta(to-from)}</em></span>`
    }
    const body = valid.filter(([key])=>driverKeys.includes(key))
    const mind = valid.filter(([key])=>Era.mind.includes(key))
    return `<div class="jd-changes">${body.map(row).join('')}</div>`+
      more('Estado mental',mind.length?'<div class="jd-changes">'+mind.map(row).join('')+'</div>':'')
  }
  function mood(diff=[]) {
    const shift = key => {
      const change = diff.find(d=>d?.[0]===key)
      return change ? change[2]-change[1] : 0
    }
    if (s.health<65 || s.energy<36 || s.mood<40 || shift('mood')<0 || shift('family')<0) return 'preocupación'
    if (shift('mood')>0 || shift('family')>0 || shift('rapport')>0 || shift('energy')>0) return 'alegría'
    return 'calma'
  }
  function portrait(diff=[]) {
    const tone = mood(Array.isArray(diff)?diff:[])
    const status = tone==='preocupación'?(s.energy<36?'Con poca energía':'Con dudas'):tone==='alegría'?'Con ilusión':'Concentración'
    return `<div class="jd-pilot" data-feeling="${tone}">
      ${Calls.face('Yo',G.age(s),tone)}
      <div><strong>${html(s.name)}</strong><span>${G.age(s)} años · ${category()}</span>
      <small>${G.teams[s.team][0]} · ${status}</small></div><i>#${s.number}</i></div>`
  }
  function gauge() {
    return '<div class="jd-meters">'+['energy','mood','family','rapport'].map(k=>
      `<div>${G.labels[k]} <b>${s[k]}</b><meter min="0" max="100" value="${s[k]}">${s[k]}</meter></div>`).join('')+'</div>'
  }
  function reflection(effect=s.effect, before) {
    if (!s.visor || !effect) return ''
    const diff = before ? changes(before) : Object.entries(effect).filter(([k])=>driverKeys.includes(k)).map(([k,x])=>[k,s[k]-x,s[k]])
    return portrait(diff)+receipt(diff)
  }
  // Inicio y el diálogo consultan las mismas condiciones, incluso al cargar una partida.
  function pending() {
    if (!Asfalto.active(s)) return
    if (s.phase==='race' && s.week?.reviewPending===true && s.week.grid?.length===12 && !s.live) return 'grid'
    if (friday() && (!s.beat || s.beat==='office') && s.health>=65 && !Era.grounded(s) &&
        !Era.reserve(s) && !s.world?.now && !s.road.week.runs.length && !day().arrived && (s.sponsor===null || s.round)) return 'arrival'
  }
  function intercept() {
    const next=pending()
    if (!next) return false
    if (next==='grid') {grid();return true}
    const [name,location,,weather] = G.track(s)
    const debut = !s.history.length
    const role = ['la categoría infantil','la categoría de formación','el campeonato júnior','el Mundial de Moto3','el Mundial de Moto2','MotoGP'][s.level]
    const intro = debut ? `Bajas de la furgoneta y oyes rugir las minimotos. Buscas el ${s.number} en la lista de inscritos. Papá señala tu nombre. «Ahí estás. Tu primera carrera».` :
      `El equipo descarga tu moto en ${html(location)}. Disputas la ronda ${s.round+1} de ${Era.rounds(s)} en ${role}. ${weather==='Lluvia'?'Llueve. Berto busca las gomas de agua.':'Berto ya ha marcado en su cuaderno la primera curva que quiere revisar.'}`
    const schedule = [['Viernes','Libres','Conoce la pista y prepara la moto.'],['Sábado','Clasificación','Tu tiempo decide desde dónde sales.'],['Domingo','Carrera','Compites por los puntos del campeonato.']]
    const link = s.beat==='office'?'Recoger mi acreditación':day().done?'Entrar al box':'Prepararme para los libres'
    modal(name,`<div class="jd-layout"><div>${track()}${portrait()}</div>
      <div><h3>${debut?'Tu debut en '+role:'Tu fin de semana'}</h3><p>${intro}</p>
      <ol class="jd-program">${schedule.map(([when,what,why])=>`<li><b>${when}</b><div>${what}<small>${why}</small></div></li>`).join('')}</ol>
      ${forward('jd-arrive',link)}</div></div>`,`Viernes · ${html(location)} · R${s.round+1}/${Era.rounds(s)}`)
    Maqueta.mount(dialog.querySelector('.jd-map'),G.trackId(s))
    return true
  }
  const tasks = [
    ['Desayunar con el equipo','Entre tostadas, el equipo te cuenta cómo han dejado la moto.'],
    ['Recorrer el primer sector',null],
    ['Estudiar la telemetría','Comparas dos trazadas y marcas el punto donde volver a dar gas.'],
    ['Atender a la prensa','Se enciende la luz de la cámara. Sales de la entrevista pensando en una pregunta incómoda.'],
    ['Entrenar el equilibrio','Te tiemblan las piernas, pero ya consigues mantener la moto recta a paso lento.'],
    ['Saludar a la grada','Al otro lado de la valla, alguien sujeta una pancarta con tu dorsal.'],
    ['Llamar a casa','Al colgar, todavía escuchas las risas de casa.'],
    ['Llamar a tu pareja','Cuelgas con una sonrisa y una promesa de volver a llamar.'],
    ['Reunirte con el equipo','Acordáis las señales que vas a buscar en la pizarra del muro.'],
    ['Descansar','Respiras despacio. Cuando abres los ojos, vuelves a sentir ligeros los hombros.']
  ]
  function record(id,before) {
    const entry = {id, diff:changes(before)}
    ;(day().results??=[]).push(entry)
    return entry
  }
  function result(entry) {
    const text = entry.id===10?'Has echado una mano en el circuito.':
      entry.id===11?'Así te ha sentado la conversación.':
      entry.id===1?`Ya sabes dónde soltar el freno al llegar a ${Asfalto.zone(G.trackId(s),0).name}.`:
      tasks[entry.id]?.[1]
    return text ? `<div class="jd-feedback" role="status"><p>${text}</p>${receipt(entry.diff)}</div>` : ''
  }
  function task(i) {
    const before = values()
    const previous = day().left
    Director.task(s,i)
    if (previous===day().left) return
    record(i,before)
    save()
    render()
    Aventura.handle('v-day')
  }
  function agenda(events, rare) {
    const d = day()
    const available = Director.tasks.map((_,i)=>i).filter(i=>!d.used.includes(i) && Director.tasks[i][1]<=d.left &&
        (i!==7 || s.partner) && (i!==4 || s.health>=65))
    const choice = i => {
      const [name,time,deltaMap] = Director.tasks[i]
      const effects = Object.entries(deltaMap).map(([k,x])=>{
        const real = ['fans','setup'].includes(k)?x:Era.clamp(s[k]+x)-s[k]
        return G.labels[k]+' '+(real?delta(real):x>0?'al máximo':'al mínimo')
      }).join(' · ')
      return btn('v-task-'+i,`<span>${friday()?tasks[i][0]:name}<small>${effects}</small></span><b>${duration(time)}</b>`,'jd-task')
    }
    const priority = [s.energy<75?9:1,s.family<60?6:0,s.mood<70?5:6,2,9,0]
    const ranked = [...new Set([...priority,...available])].filter(i=>available.includes(i))
    const last = d.results?.at(-1)
    const shown = innerWidth<430 || innerHeight<550 ? 2 : 3
    const note = d.left ? (friday()?'Tienes '+duration(d.left)+' antes de los libres de las 10:00.':'Elige qué hacer con tus '+duration(d.left)+' antes de seguir la historia.') :
      (friday()?'Son las 10:00. El equipo te espera para los libres.':'Has completado tu agenda.')
    const talks = events.map(p=>btn('v-talk-'+p.id,html(p.who==='Pareja'?s.partner:p.who)+' · '+html(p.title),'secondary full')).join('')
    const extra = rare>=0 ? '<p>'+Director.rare[rare]+'</p>'+btn('v-rare-'+rare,'Echar una mano · −3 energía','secondary full'):''
    const history = d.results?.slice(0,-1).reverse().map(result).join('')||''
    const next = friday()?'Entrar al box':'Continuar historia'
    const close = d.left && available.length ? forward('v-auto','Completar la agenda por mí')+
      btn('v-finish',friday()?'Ir al box sin usar el tiempo restante':'Terminar sin más actividades','link jd-link') : forward('v-finish',next)
    modal('Mi día',`<section class="jd-layout"><div>${portrait(last?.diff)}${gauge()}
        ${last?result(last):'<p class="jd-thought">«'+html(Aventura.thought())+'»</p>'}
        ${more('Decisiones anteriores',history)}</div>
       <div>${friday()?steps(0):''}<p>${note}</p>${Vista22.rendezvous()}
       ${ranked.slice(0,shown).map(choice).join('')}${more('Más actividades',ranked.slice(shown).map(choice).join(''))}
       ${more('Conversaciones pendientes',talks)}${extra}<div class="jd-finish">${close}</div></div></section>`,
       (friday()?'Viernes · '+clock()+' · ':'Víspera · ')+G.track(s)[0])
  }
  function career() {
    const initial = G.styles[s.style][1]
    const profile = Asfalto.active(s) ? Asfalto.style(s) : -1
    const style = profile<0 ? G.styles[s.style][0] : Asfalto.styles[profile]
    const current = s.visor?.day
    const recent = current?.n===Era.now(s) ? current.results?.at(-1)?.diff : []
    const stats = G.stats.map((k,i)=>`<div><span>${G.labels[k]}</span><b>${initial[i]} → ${s[k]}</b></div>`).join('')
    return `<section class="jd-career panel">${portrait(recent)}
      <div><h3>Desde mi debut · ${style}</h3>
      <div class="jd-progress">${stats}</div></div></section>`
  }
  function grid() {
    const w=s.week
    const q = w.q1 ? 'En Q1 hiciste P'+w.q1+'. '+(w.q1<=8?'Pasaste a Q2.':'Te quedaste fuera de Q2.') : ''
    const position = w.pit?'Saldrás desde boxes':w.start===1?'Has hecho la pole':'Sales en P'+w.start
    const risk = w.spoiled?'Fallaste la vuelta rápida. Contó tu vuelta de reserva.':'Completaste tu vuelta rápida.'
    const sunday = w.pit?'Mañana tendrás que esperar a que pase la parrilla para incorporarte.':
      w.start<=3?'Estás en primera fila. El domingo tendrás pista libre para atacar.':'Mañana tendrás que buscar hueco en la primera curva.'
    const sprint = w.sprint?'<p>Sprint del sábado · P'+(w.sprint.indexOf(0)+1)+'</p>':''
    modal(position,`<section class="jd-layout"><div>${track()}${portrait()}</div><div>${steps(2)}
      <h3>${chrono(w.grid[w.start-1].ms)} · ${html(G.qualifying(s)[w.qualifying][0])}</h3>
      <p>${risk} ${q} ${sunday}</p>${sprint}${timedGrid(w.grid)}
      ${forward('jd-grid','Domingo · Preparar la salida')}</div></section>`,'Sábado · Clasificación terminada · '+G.track(s)[0])
    Maqueta.mount(dialog.querySelector('.jd-map'),G.trackId(s))
  }
  function handle(action) {
    if (action==='jd-arrive' && friday()) day().arrived=true
    else if (action==='jd-grid' && s.phase==='race') delete s.week.reviewPending
    else return
    save()
    render()
    play()
  }
  function routine() {
    const recap = day().routine
    if (!recap) return ''
    return more('Lo que ha preparado el equipo',receipt(recap.diff))
  }
  function summary(start,before) {
    const diff = changes(before)
    const list = day().used.slice(start).map(i=>friday()?tasks[i][0]:Director.tasks[i][0])
    modal('Tu preparación',portrait(diff)+'<p>'+list.join(' · ')+'</p>'+receipt(diff)+
      forward('continue',friday()?'Entrar al box':'Continuar historia'),G.track(s)[0])
  }
  return {changes,mood,routine,career,track,pending,intercept,handle,agenda,values,record,task,reflection,receipt,summary,clock,duration,more,steps}
})()
