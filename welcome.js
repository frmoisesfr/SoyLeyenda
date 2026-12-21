// El prólogo solo aparece en carreras nuevas o en la ficha de ejemplo intacta de versiones anteriores.
const Prologue=(()=>{
  const shorts=[
    ['amanecer','La víspera de Valencia','Suena el reloj. Papá y yo llegamos al circuito el viernes.',()=>s.history.length||s.phase!=='event'&&s.beat!=='reply'],
    ['parrilla','El primer semáforo','Se apagan las luces de salida y acelero por la recta.',()=>s.live||['chase','finale'].includes(s.phase)||s.history.some(r=>!r.skip)],
    ['llave','La llave de latón','Papá me espera fuera del box con una llave en el bolsillo.',()=>s.history[0]?.reply!==undefined||s.history.length===1&&s.phase==='talk'],
    ['podio','El primer podio','Levanto la copa y pienso en la gente de casa.',()=>G.legacy(s).podiums>0],
    ['dieciseis','16 años · Escuchar al rival','Del taller de papá al box de Nico.',()=>G.age(s)>=16],
    ['veintidos','22 años · Las horas del box','Del café con la familia a otra noche trabajando con Berto.',()=>G.age(s)>=22],
    ['treinta','30 años · Sin decir nada','Berto y papá me conocen sin necesidad de hablar.',()=>G.age(s)>=30],
    ['despedida','El último domingo','Se vacía el circuito. Vuelvo al taller con papá.',()=>s.phase==='end']
  ]
  function library(){
    return '<section class="panel journal">'+title('history','Escenas de mi carrera')+
      shorts.map(([id,label,,available])=>available()?btn('film-'+id,'▶ &nbsp; '+label,'secondary full'):'').join('')+
      '<p class="note">Cada escena se guarda en Legado al llegar a ese momento de tu historia.</p></section>'
  }
  function birthday(){
    const film=Story.birthdays[G.age(s)]
    if(film)auto(film)
  }
  function auto(id,after){
    if(Atmosphere.reduce.matches||!Atmosphere.settings.motion)return after?.()
    showFilm(id,after)
  }
  function showFilm(id='intro',after){
    const intro=id==='intro'
    const file=Story.filmFile(s,id)
    const clip=shorts.find(([key])=>key===id)
    if($('film')||!intro&&!clip)return after?.()
    Dubbing.stop()
    const cinema=document.createElement('dialog')
    cinema.id='film'
    cinema.setAttribute('aria-label',intro?'Introducción de Soy Leyenda':clip[1])
    cinema.innerHTML=`<video playsinline preload="auto" aria-label="Papá y yo teníamos una moto y un sueño. De niño a veterano, de la parrilla al podio y de nuevo al taller. Ahora te toca a ti."></video>
      <div id="film-prompt" hidden>
        <img src="marca.svg" alt="">
        <button id="film-start" class="primary">▶ Reproducir con sonido</button>
      </div>
      <div class="film-tools"><button id="film-audio"></button><button id="film-toggle">Pausar</button>
      <button id="film-skip">Saltar ${intro?'intro':'escena'} ${icon('chevrons-right',17)}</button></div>`
    document.body.append(cinema)
    Atmosphere.soundtrack()
    const v=cinema.querySelector('video'),toggle=$('film-toggle'),audio=$('film-audio')
    if(!intro)v.setAttribute('aria-label',clip[2])
    const prompt=$('film-prompt'),start=$('film-start')
    const portrait=matchMedia('(orientation: portrait) and (max-width: 900px), (orientation: portrait) and (pointer: coarse)')
    let timer,position=0,verticalFailed=false,wantsPlay=true
    function finish(){
      if(!cinema.isConnected)return
      clearTimeout(timer)
      portrait.removeEventListener('change',orient)
      cinema.close()
      v.pause()
      cinema.remove()
      Atmosphere.soundtrack()
      v.removeAttribute('src')
      v.load()
      after?.()
      if(!after)Dubbing.auto(dialog.open?dialog:$('debut'))
    }
    function watch(){
      clearTimeout(timer)
      timer=setTimeout(()=>{if(!v.paused||!v.readyState)fallback()},9500)
    }
    function sound(){
      audio.innerHTML=icon(v.muted?'muted':'audio',18)+(v.muted?'Activar sonido':'Silenciar')
    }
    function playVideo(){
      prompt.hidden=true
      wantsPlay=true
      const source=v.src
      watch()
      v.play().catch(e=>{
        if(!cinema.isConnected||source!==v.src)return
        if(e.name==='NotAllowedError'){
          wantsPlay=false
          clearTimeout(timer)
          toggle.textContent='Reproducir'
          prompt.hidden=false
          start.textContent=v.muted?'▶ Reproducir':'▶ Reproducir con sonido'
          start.focus()
        }else if(e.name!=='AbortError')fallback()
      })
    }
    function orient(){
      const vertical=portrait.matches&&!verticalFailed
      const src='assets/'+file+(vertical?'-vertical':'')+'.mp4'
      if(v.getAttribute('src')===src)return
      if(v.readyState&&!v.seeking)position=v.currentTime
      cinema.classList.toggle('portrait-film',vertical)
      v.src=src
      v.onloadedmetadata=()=>{
        if(position>0)v.currentTime=Math.min(position,v.duration)
      }
      if(wantsPlay)playVideo()
      else toggle.textContent='Reproducir'
    }
    function fallback(){
      if(!cinema.isConnected)return
      if(!cinema.classList.contains('portrait-film'))return finish()
      verticalFailed=true
      orient()
    }
    v.onended=finish
    v.onerror=()=>{if(v.error)fallback()}
    v.onwaiting=watch
    v.onplaying=()=>{clearTimeout(timer);toggle.textContent='Pausar'}
    v.onpause=()=>{clearTimeout(timer);toggle.textContent='Reproducir'}
    v.muted=Atmosphere.silent()
    start.onclick=playVideo
    v.volume=(Atmosphere.settings.volume||32)/100
    sound()
    audio.onclick=()=>{v.muted=!v.muted;sound();if(v.paused)playVideo()}
    toggle.onclick=()=>{
      if(v.paused)return playVideo()
      wantsPlay=false
      v.pause()
    }
    $('film-skip').onclick=finish
    cinema.oncancel=e=>{e.preventDefault();finish()}
    cinema.showModal()
    portrait.addEventListener('change',orient)
    orient()
  }
  function applyProfile(player,form,locked=false){
    const data=new FormData(form)
    player.name=data.get('name').trim()
    player.number=+data.get('number')
    player.country=data.get('country')
    if(!locked){
      player.style=+data.get('style')
      G.stats.forEach((key,i)=>player[key]=G.styles[player.style][1][i])
    }
  }
  const styles=[
    'Te adaptas a cada circuito. Tu primera moto responde igual de bien en rectas y curvas.',
    'Buscas el rebufo y apuras cada marcha para pasar en la recta.',
    'Ves el hueco en el vértice y sales de la curva con ventaja.',
    'Lees los movimientos del rival y mantienes el pulso en la frenada.'
  ]
  function welcome(){
    if($('welcome')?.player===s)return
    $('head').replaceChildren()
    $('footer').replaceChildren()
    $('main').innerHTML=`<section id="welcome" aria-labelledby="welcome-title">
      <div class="debut-art">
        <div class="drift"></div>${Atmosphere.sparks(28)}
        <div class="logo"><img src="marca.svg" alt=""><span>Soy <em>Leyenda</em></span></div>
        <div class="debut-bib" aria-hidden="true">
          <div class="eyebrow"><span class="dash"></span> MotoMini 160 · 12 años</div>
          <div><em id="bib"></em> <span id="rider"></span></div>
        </div>
      </div>
      <form id="debut">
        <div class="eyebrow">Prólogo &nbsp; / &nbsp; El primer dorsal</div>
        <h1 id="welcome-title">Bienvenida <em>al box</em></h1>
        <p>En el taller, papá despega unos números de una hoja de adhesivos. ${Dubbing.mark('Papá','Mañana corres tu primera carrera. ¿Qué ponemos en el carenado?',12,'«Mañana corres tu primera carrera. ¿Qué ponemos en el carenado?»')}</p>
        ${Partida.issue?'<p class="storage-warning" role="alert">'+html(Partida.issue)+'</p>':''}
        <div class="start23"><h3>1 · Tu piloto</h3>
        <div class="debut-fields">
          <label>Nombre del piloto<input name="name" autocomplete="nickname" placeholder="Tu nombre o apodo" required maxlength="24" pattern=".*\\S.*" title="Escribe un nombre o apodo"></label>
          <label>Dorsal<input type="number" name="number" inputmode="numeric" min="1" max="99" required value="${s.number}"></label>
        </div>
        <label>País<select name="country">${Object.entries(countries).map(([v,f])=>`<option value="${v}">${f} &nbsp;${v}</option>`).join('')}</select></label>
        </div><div class="start23"><h3>2 · Origen y estilo</h3>${Paths.originForm()}
        <fieldset><legend>Estilo de pilotaje</legend>
          <div class="riding-styles">${G.styles.map(([label],i)=>`<label><input type="radio" name="style" value="${i}" ${i?'':'checked'}><span>${label}</span></label>`).join('')}</div>
          <div id="style-preview" aria-live="polite"></div>
        </fieldset>
        </div><div class="start23"><h3>3 · Tu carrera</h3>${Gloria.begin()}</div>
        <div class="start23"><h3>4 · Revisa tu piloto</h3><div id="review23"></div></div>
        <div class="steps23"><button id="prev23" type="button" class="secondary">Atrás</button><button type="button" id="next23" class="primary">Siguiente ${icon('arrow-right',18)}</button><button type="submit" class="primary full">Empezar mi historia ${icon('arrow-right',19)}</button>
        </div><div class="debut-links"><button type="button" id="replay-film">Ver introducción</button>
          <button type="button" data-do="import">Importar partida</button></div>
      </form></section>`
    $('welcome').player=s
    const form=$('debut')
    function preview(){
      const fields=form.elements,style=+fields.style.value
      $('rider').textContent=fields.name.value.trim()||'Tu nombre'
      $('bib').textContent='#'+(fields.number.validity.valid?fields.number.value:'–')
      $('style-preview').innerHTML=`<p>${styles[style]}</p><div>${G.styles[style][1].map((v,i)=>`<span>${G.labels[G.stats[i]]} <b>${v}</b></span>`).join('')}</div>`
    }
    form.oninput=preview
    Gloria.listen(form)
    Paths.listen(form)
    preview()
    const panels=[...form.querySelectorAll('.start23')],submit=form.querySelector('[type=submit]')
    let step=0
    function show(i){
      step=i
      panels.forEach((p,j)=>p.hidden=j!==i)
      $('prev23').hidden=!i
      $('next23').hidden=i===3
      submit.hidden=i!==3
      const f=form.elements
      if(i===3){
        const pick=field=>field.selectedOptions[0].textContent
        const review=[['Piloto',f.name.value.trim()+' · #'+f.number.value],['País',f.country.value],['Origen',pick(f.origin)],['Estilo',G.styles[+f.style.value][0]],['Duración',pick(f.duration)],['Pruebas',pick(f.rounds)],['Experiencia',pick(f.experience)],['Ranura',Partida.slot]]
        if(f.past)review.push(['Universo',pick(f.past)])
        $('review23').innerHTML=review.map(([k,v])=>'<p><b>'+k+'</b> '+html(v)+'</p>').join('')
      }
    }
    const change=i=>{
      if(i>step&&!form.reportValidity())return
      show(i)
      const h=panels[i].querySelector('h3')
      h.tabIndex=-1;h.focus({preventScroll:true});form.scrollIntoView({block:'start'})
    }
    $('prev23').onclick=()=>change(step-1)
    $('next23').onclick=()=>change(step+1)
    show(0)
    form.onsubmit=e=>{
      if(step!==3){e.preventDefault();return change(step+1)}
      e.preventDefault()
      if(!form.reportValidity())return
      applyProfile(s,form)
      s.introduced=true
      Paths.begin(form)
      Gloria.start(form)
      save()
      navigate('home')
      Atmosphere.cue('tap')
      play()
    }
    $('replay-film').onclick=()=>showFilm()
    window.scrollTo(0,0)
    if(!Atmosphere.reduce.matches&&Atmosphere.settings.motion&&!dialog.open)showFilm()
  }
  return {welcome,showFilm,applyProfile,library,auto,birthday}
})()
