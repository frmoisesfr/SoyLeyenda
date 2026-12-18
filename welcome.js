// El prólogo solo aparece en carreras nuevas o en la ficha de ejemplo intacta de versiones anteriores.
const Prologue=(()=>{
  function showFilm(){
    const cinema=document.createElement('dialog')
    cinema.id='film'
    cinema.setAttribute('aria-label','Introducción de Soy Leyenda')
    cinema.innerHTML=`<video muted playsinline preload="auto" aria-label="Papá y yo teníamos una moto y un sueño. Del taller a la parrilla, bajo la lluvia y hasta el podio. Ahora te toca a ti."></video>
      <div class="film-tools"><button id="film-audio"></button><button id="film-toggle">Pausar</button>
      <button id="film-skip">Saltar intro ${icon('chevrons-right',17)}</button></div>`
    document.body.append(cinema)
    Atmosphere.soundtrack()
    const v=cinema.querySelector('video'),toggle=$('film-toggle'),audio=$('film-audio')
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
    }
    function watch(){
      clearTimeout(timer)
      timer=setTimeout(()=>{if(!v.paused||!v.readyState)finish()},9500)
    }
    function sound(){
      audio.innerHTML=icon(v.muted?'muted':'audio',18)+(v.muted?'Activar sonido':'Silenciar')
    }
    function playVideo(){
      wantsPlay=true
      const source=v.src
      watch()
      v.play().catch(e=>{
        if(!cinema.isConnected||source!==v.src)return
        if(e.name==='NotAllowedError'){
          wantsPlay=false
          clearTimeout(timer)
          toggle.textContent='Reproducir'
          toggle.focus()
        }else if(e.name!=='AbortError')fallback()
      })
    }
    function orient(){
      const vertical=portrait.matches&&!verticalFailed
      const src=vertical?'assets/intro-vertical.mp4':'assets/intro.mp4'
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
    v.muted=true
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
        <p>En el taller, papá despega unos números de una hoja de adhesivos. «Mañana corres tu primera carrera. ¿Qué ponemos en el carenado?»</p>
        <div class="debut-fields">
          <label>Nombre del piloto<input name="name" autocomplete="nickname" placeholder="Tu nombre o apodo" required maxlength="24" pattern=".*\\S.*" title="Escribe un nombre o apodo"></label>
          <label>Dorsal<input type="number" name="number" inputmode="numeric" min="1" max="99" required value="${s.number}"></label>
        </div>
        <label>País<select name="country">${Object.entries(countries).map(([v,f])=>`<option value="${v}">${f} &nbsp;${v}</option>`).join('')}</select></label>
        <fieldset><legend>Estilo de pilotaje</legend>
          <div class="riding-styles">${G.styles.map(([label],i)=>`<label><input type="radio" name="style" value="${i}" ${i?'':'checked'}><span>${label}</span></label>`).join('')}</div>
          <div id="style-preview" aria-live="polite"></div>
        </fieldset>
        <button type="submit" class="primary full">Empezar mi historia ${icon('arrow-right',19)}</button>
        <div class="debut-links"><button type="button" id="replay-film">Ver introducción</button>
          ${Cloud.hosted?'<button type="button" data-do="account">Mi cuenta</button>':Cloud.loginLink()}</div>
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
    preview()
    form.onsubmit=e=>{
      e.preventDefault()
      if(!form.reportValidity())return
      applyProfile(s,form)
      s.introduced=true
      save()
      if(Cloud.hosted)Cloud.flush()
      navigate('home')
      Atmosphere.cue('tap')
      play()
    }
    $('replay-film').onclick=showFilm
    window.scrollTo(0,0)
    if(!Atmosphere.reduce.matches&&Atmosphere.settings.motion&&!dialog.open)showFilm()
  }
  return {welcome,showFilm,applyProfile}
})()
