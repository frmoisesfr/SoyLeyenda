// El motor solo confirma una maniobra al salir del directo. Mientras tanto
// se guarda la elección y el instante de carrera para poder reanudarla.
const Live=(()=>{
  let frame=0,controller,speed=1
  const colors=['#ff812e','#60d8ff','#ba98ff','#ff698e','#a6eb83','#f6d87a','#729fff','#56dbc1','#ff98d6','#ccdcf3','#6ad69c','#b2b4fb']
  function circuit(id){
    const d=Timing.paths[id]
    const path=(attrs)=>`<path d="${d}" ${attrs}/>`
    return `<svg class="live-map" role="img" aria-label="Posiciones en el trazado. Los números indican el puesto en carrera." viewBox="-4 -4 220 130">
      <defs><pattern id="finish" width="2.4" height="2.4" patternUnits="userSpaceOnUse"><rect width="2.4" height="2.4" fill="white"/><path d="M0 0h1.2v1.2H0ZM1.2 1.2h1.2v1.2H1.2Z" fill="#060911"/></pattern></defs>
      <g fill="none" stroke-linejoin="round">
        ${path('stroke="#0007" stroke-width="10" transform="translate(0 1.4)"')}
        ${path('id="route" stroke="#667386" stroke-width="7.5"')}
        ${path('stroke="#243043" stroke-width="6.3"')}
        ${path('stroke="#aab9cf" stroke-width=".4" stroke-dasharray="2 2"')}
        ${path('id="lap-trace" stroke="#ff8638" stroke-width="1.25" stroke-linecap="round"')}
      </g>
      <g id="sectors"></g><g id="anchors"></g><g id="markers"></g>
    </svg>`
  }
  function map(run,index){
    const route=$('route'),length=route.getTotalLength(),line=Timing.line[index]
    const origin=Math.hypot(line[0]-route.getPointAtLength(0).x,line[1]-route.getPointAtLength(0).y)
    const point=t=>route.getPointAtLength(((origin+t*length)%length+length)%length)
    $('lap-trace').style.strokeDashoffset=-origin
    $('sectors').innerHTML=[0,1,2].map(n=>{
      const {x,y}=point(n/3)
      return n?`<g transform="translate(${x} ${y})"><circle r="1.5" fill="#dbe5f4"/><text y="-5" text-anchor="middle" class="sector">S${n+1}</text></g>`:
        `<g transform="translate(${x} ${y})"><rect x="-2.4" y="-4.8" width="4.8" height="9.6" fill="url(#finish)"/><text class="sector" y="10" text-anchor="middle">META</text></g>`
    }).join('')
    $('anchors').innerHTML=colors.map(c=>`<g><line stroke="${c}" stroke-width=".48" opacity=".8"/><circle fill="${c}" stroke="#101720" stroke-width=".4" r="1.55"/></g>`).join('')
    $('markers').innerHTML=colors.map((c,id)=>`<g data-rider="${id}" style="--paint:${c}"><circle class="focus-ring" r="6.4"/><circle r="4.9" fill="${c}" stroke="#0a111c" stroke-width=".72"/><text dy=".35em" text-anchor="middle"></text></g>`).join('')
    const pins=colors.map((_,id)=>({
      id,tag:$('markers').children[id],anchor:$('anchors').children[id],offset:null
    }))
    // En grupo ampliado se separan los marcadores a lo largo de la pista.
    // La cabeza conserva siempre su posición real y marca el paso por meta.
    return (snap,selected,real)=>{
      $('lap-trace').style.strokeDasharray=(snap.at%1*length)+' '+length
      const group=snap.pos?snap.order:[...snap.order,0]
      for(const [rank,id] of group.entries()){
        const pin=pins[id]
        const gap=snap.gaps[id]/run.lapMs
        const offset=real?gap:gap+rank*12.6/length
        // Al cambiar el orden los dos marcadores se cruzan en lugar de saltar.
        const sliding=pin.offset!==null&&!real&&!snap.done&&!snap.paused&&!snap.reduced&&Math.abs(offset-pin.offset)>.0001
        pin.offset=sliding?pin.offset+(offset-pin.offset)*.24:offset
        const {x,y}=point(snap.at-pin.offset)
        pin.anchor.setAttribute('transform',`translate(${x} ${y})`)
        pin.anchor.style.display=real?'':'none'
        const watched=selected===id,show=!real||watched||!id
        pin.tag.style.display=show?'':'none'
        if(!show)continue
        const dy=real?(id===selected?-9:9):0
        pin.tag.setAttribute('transform',`translate(${x} ${y+dy})`)
        pin.tag.classList.toggle('watched',watched)
        pin.tag.lastElementChild.textContent=(!id&&!snap.pos)?'×':rank+1
        pin.anchor.firstElementChild.setAttribute('y2',dy)
      }
    }
  }
  function pilots(){
    const names=[]
    for(const pilot of G.standings(s))names[pilot.id]=pilot.name
    return names
  }
  function logs(items){
    return items.slice().reverse().map(e=>
      `<div><b>V${e.lap}</b><span>${html(e.text)}</span></div>`).join('')
  }
  function history(week){
    return week.log.flatMap((entry,i)=>{
      if(!entry.gaps)return []
      const prev={...s,week:{...week,grip:week.log[i-1]?.grip??100,log:week.log.slice(0,i)}}
      return Timing.commentary(prev,Timing.build(prev,entry),pilots())
    })
  }
  function report(r){
    if(!r.week?.log.at(-1)?.gaps)return ''
    return `<details class="telemetry"><summary>Crónica vuelta a vuelta</summary><div class="radio-log">${logs(history(r.week))}</div></details>`
  }
  function stop(){
    cancelAnimationFrame(frame)
    controller?.abort()
    controller=null
  }
  function start(choice){
    Dubbing.stop()
    Cine22.stop()
    stop()
    if(choice!==undefined){
      s.live={choice,at:0,speed,paused:false,selected:0,real:s.week.realScale||false}
      Atmosphere.cue('chase')
    }
    const state=s.live
    const run=Timing.build(s,G.segment(s,state.choice).entry)
    state.at=Math.max(run.start,state.at)
    if(choice!==undefined){save();render()}
    const names=pilots(),feed=Timing.commentary(s,run,names),past=history(s.week)
    const index=G.trackId(s)
    const [track,,,weatherName,temp]=G.track(s)
    let keyMoments=Gloria.mode()===1
    speed=state.speed
    dialog.className='broadcast'
    dialog.innerHTML=`
      <div class="cast-head">
        <span class="on-air" id="air"></span><h2 id="modal-title">${track}</h2>
        <span class="conditions">${category()} <i></i>${icon(weather(),17)} ${weatherName} · ${temp}°C</span>
        <details id="view23"><summary>Ver</summary>
          <div class="view23">
            <label for="helmet20">Cámara</label><button id="helmet20"></button>
            <label for="watch23">Seguir</label>
            <select id="watch23">${names.map((name,i)=>'<option value="'+i+'">'+(i?html(name):'Tu piloto')+'</option>').join('')}</select>
            <span>Escala del mapa</span><button id="scale" type="button"></button>
            <span>Velocidad</span><button type="button" id="speed" title="Cambiar velocidad"></button>
            <button type="button" id="return23">Volver a la pista</button>
          </div>
        </details><span hidden id="tv20"></span>${audioButton()}${tool('close','x','Cerrar y guardar')}
      </div>
      <div class="cast-body">
        <div class="screen">
          <div class="metrics">
            <div>Vuelta<strong id="lap"></strong></div>
            <div>Tu puesto<strong id="place"></strong></div>
            <div>Al líder<strong id="delta"></strong></div>
            <div>Goma<strong id="rubber"></strong></div>
          </div>
          <div class="track-window">${circuit(index)}${choice!==undefined&&!run.start&&Atmosphere.settings.motion?'<div class="lights20" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>':""}

            <div class="map-key"><b></b> Tú · #${s.number}<span id="watch"></span></div>
          </div>
          <div class="race-progress"><i id="progress"></i></div>
          ${run.entry.v22?'<div id="info22" aria-label="Datos del sector"></div>':''}
          <div class="radio" aria-live="polite" aria-atomic="true">
            <div><span class="wave">▂▅▇▃▆</span> <b id="call"></b></div>
            <p id="comment"></p>
          </div>
        </div>
        <aside class="tower">
          <div class="tower-head"><span>Pos</span><span>Piloto</span><span>Al líder</span></div>
          <div class="timings">${names.map((name,id)=>`
            <button type="button" class="rider ${id===0?'player':''}" data-rider="${id}" style="--paint:${colors[id]}" title="Seguir a ${html(name)}">
              <b></b><span>${id===0?'Tú':html(name)}</span><i></i><strong></strong>
            </button>`).join('')}</div>
          <small>Selecciona un piloto para seguirlo</small>
        </aside>
        <div class="broadcast-tools">
          <button type="button" id="freeze"></button>
          <span id="rate23"></span>
          <button type="button" id="next-cut"></button>
        </div>
      </div>
      <details class="archive"><summary>Crónica vuelta a vuelta</summary><div class="radio-log" id="archive"></div></details>`
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    controller=new AbortController()
    const {signal}=controller
    const headset=Gloria.visor(signal,run)
    const cameras=Camara.director(signal,run)
    const view=$('view23')
    function hideView(){
      view.open=false
      view.querySelector('summary').focus({preventScroll:true})
    }
    $('return23').onclick=hideView
    $('watch23').onchange=e=>{state.selected=Number(e.target.value);paint();save()}
    dialog.addEventListener('cancel',e=>{if(view.open){e.preventDefault();hideView()}},{signal})
    dialog.addEventListener('click',e=>{if(!view.contains(e.target))view.open=false},{signal})
    const impulse=Pistas.flash(s,run,Era)
    function interrupt(){
      if(!impulse||state.at<impulse.at)return false
      if($('flash21'))return true
      view.open=false
      state.at=impulse.at;state.paused=true;paint();controls();save()
      const box=document.createElement('section'),[title,...options]=(impulse.v22?Curvas:Pistas).incidents[impulse.id]
      box.id='flash21'
      box.innerHTML='<small>Vuelta '+(Math.floor(state.at)+1)+' · S'+((Math.round(state.at*3)%3)+1)+' · '+$('place').textContent+' · Goma '+$('rubber').textContent+'</small><h3>'+title+'</h3><div class="gl-tabs">'+options.map((t,i)=>'<button data-impulse="'+i+'">'+t+'</button>').join('')+'</div><small id="count21">De mayor a menor riesgo y desgaste</small>'
      if(impulse.v22){
        const z=Asfalto.zone(index,impulse.index),r=impulse.target
        const titleLine=(r?html(names[r])+(impulse.id===1?' detrás':' delante')+' · '+Timing.seconds(impulse.gap):title)
        const near=impulse.id===0&&impulse.behind&&impulse.back<470?' '+html(names[impulse.behind])+' te sigue a '+Timing.seconds(impulse.back)+'.':''
        const fine=s.road.mode===2?' · Agua '+impulse.water+' % / carril '+impulse.lane+' % · Apoyo '+impulse.weak+' %':''
        box.className='r22-decision'
        box.setAttribute('role','group');box.setAttribute('aria-label',title)
        box.innerHTML='<small>V'+(Math.floor(state.at)+1)+' · P'+run.sample(state.at).pos+' · '+z.name+' · '+Asfalto.focus[z.kind]+fine+'</small><h3>'+titleLine+'</h3><p>'+html(impulse.detail)+near+'</p><div class="gl-tabs">'+
          options.map((t,i)=>'<button data-impulse="'+i+'">'+t+'</button>').join('')+'</div><small id="count21">De mayor a menor riesgo y desgaste</small>'
      }
      dialog.querySelector('.track-window').append(box)
      $('next-cut').disabled=$('freeze').disabled=$('speed').disabled=true
      function reply(i){
        if(!box.isConnected||signal.aborted||!Number.isInteger(i)||i<0||i>3)return
        Pistas.resolve(s,impulse,i,Era)
        const ms=s.week.flashes[impulse.part].ms
        state.paused=false;delete state.left;save();start()
        $('comment').textContent=options[i]+' · '+(ms>0?'+':'')+(ms/1000).toFixed(3)+' s en este sector'
      }
      box.onclick=ev=>{const el=ev.target.closest('button');if(el)reply(+el.dataset.impulse)}
      box.querySelector('button').focus({preventScroll:true})
      if(Aventura.pref.timer){
        state.left??=150
        const timer=setInterval(()=>{
          if(!dialog.open||!box.isConnected||signal.aborted)return clearInterval(timer)
          if(document.hidden||$('film'))return
          $('count21').textContent='En '+Math.ceil(state.left/10)+' s se elegirá la opción prudente'
          if(--state.left<=0)reply(3)
        },100)
        signal.addEventListener('abort',()=>clearInterval(timer))
      }
      return true
    }
    const draw=map(run,index),rows=[...dialog.querySelectorAll('.rider')]
    let last=0,lastSave=0,lastPaint=0,story=-1,previous,displayed,done=false
    const reduce=()=>!Atmosphere.settings.motion||Atmosphere.reduce.matches
    function controls(){
      const frozen=state.paused||done
      $('scale').textContent=(state.real?'Escala real':'Grupo ampliado')+' ⇄'
      $('scale').ariaPressed=String(state.real)
      $('air').textContent=done?(run.entry.crash?'Caída':run.end===run.total?'Meta':'Box'):frozen?'Pausa':'Directo'
      dialog.classList.toggle('stopped',frozen)
      $('freeze').disabled=done
      $('freeze').innerHTML=state.paused&&!done?'▶ <span>Reanudar</span>':'Ⅱ <span>Pausar</span>'
      $('freeze').ariaLabel=state.paused&&!done?'Reanudar':'Pausar'
      $('speed').disabled=done||!!$('flash21')
      $('rate23').textContent=$('speed').textContent=state.speed+'×'
      $('speed').ariaLabel='Velocidad '+state.speed+'×'
      $('next-cut').className=done?'primary':''
      $('next-cut').innerHTML=(done?(run.entry.crash||run.end===run.total?'Ver resultado':'Tomar decisión'):'Saltar tramo')+icon('chevrons-right',17)
    }
    function radio(snap){
      const current=feed.findLastIndex(e=>e.at<=snap.at)
      if(story===current)return
      const fresh=feed.slice(story+1,current+1)
      story=current
      $('archive').innerHTML=logs(past.concat(feed.slice(0,current+1)))
      const e=feed[current]
      const important=x=>x.kind!=='Adelantamiento'
      // Dar tiempo para leer la llamada de vuelta o un duelo propio.
      if(!snap.done&&displayed&&important(displayed)&&!important(e)&&snap.at-displayed.at<.36)return
      displayed=snap.done?e:fresh.findLast(important)||e
      $('call').textContent='V'+displayed.lap+'  ·  '+displayed.kind
      headset.talk(displayed)
      $('comment').textContent=displayed.text
      if(displayed.kind==='Adelantas'&&!state.paused&&!snap.done)Atmosphere.cue('pass')
    }
    function paint(){
      const snap=run.sample(state.at)
      const {order,gaps,pos,lap}=snap
      if(done!==snap.done){
        done=snap.done
        controls()
        if(done){
          save()
          if(!state.paused)Atmosphere.cue(run.entry.crash?'fall':run.end===run.total?'result':'tap')
        }
      }
      $('lap').innerHTML=lap+'<small> / '+run.total+'</small>'
      $('place').textContent=pos?'P'+pos:'NC'
      $('delta').textContent=!pos?'—':pos===1?'Líder':diffTime(gaps[0])
      $('rubber').textContent=snap.grip+' %'
      if(s.week.forecast)dialog.querySelector('.conditions').textContent=category()+' · '+((snap.rain??snap.wet)?'Lluvia':snap.wet?'Secándose':'Seco')+' · '+s.week.forecast.heat+' °C'
      if(snap.metric){
        const m=snap.metric,z=Asfalto.zone(index,snap.zone%3),d=Asfalto.focus[z.kind]
        const data=s.road.mode===2?' · Del. '+m[7]+' % / '+m[5]+' °C · Tras. '+m[8]+' % / '+m[6]+' °C · Agua '+m[9]+' %':
          s.road.mode===1?' · '+(m[10]>18?'Mojado':m[9]>14?'Carril limpio':'Seco')+' · Del. '+m[7]+' % · Tras. '+m[8]+' %':''
        $('info22').textContent='S'+(snap.zone%3+1)+' · '+z.name+' · '+d+data
      }
      $('progress').style.width=(snap.at/run.total*100)+'%'
      const watch=state.selected
      if(+$("watch23").value!==watch)$("watch23").value=watch
      $('watch').textContent=watch?names[watch]+' · P'+(order.indexOf(watch)+1):''
      $('watch').style.color=colors[watch]
      snap.paused=state.paused
      snap.reduced=reduce()
      draw(snap,watch,state.real)
      headset.draw(snap,cameras.active(),cameras.signals(snap))
      cameras.paint(snap)
      for(const [id,row] of rows.entries()){
        const rank=order.indexOf(id)+1,prev=previous?.indexOf(id)+1
        row.style.setProperty('--pos',(rank||12)-1)
        row.setAttribute('aria-pressed',String(watch===id))
        row.firstElementChild.textContent=rank||'NC'
        row.lastElementChild.textContent=!rank?'Caída':rank===1?'Líder':diffTime(gaps[id])
        if(prev&&rank&&prev!==rank){
          const arrow=row.children[2]
          arrow.textContent=rank<prev?'▲':'▼'
          arrow.className=rank<prev?'plus':'minus'
          row.dataset.until=snap.at+.22
        }else if(snap.at>Number(row.dataset.until))row.children[2].textContent=''
      }
      previous=order
      if(snap.at===0&&dialog.querySelector('.lights20')){
        $('call').textContent='Parrilla'
        $('comment').textContent='Los motores suben de vueltas. Esperamos a que se apaguen los semáforos.'
      }else radio(snap)
    }
    const lights=dialog.querySelector('.lights20')
    function tick(now){
      if(!dialog.open||signal.aborted||done||state.paused||document.hidden)return
      if(lights?.isConnected&&getComputedStyle(lights).visibility!=='hidden'&&getComputedStyle(lights).display!=='none'){
        frame=requestAnimationFrame(tick)
        return
      }
      if(keyMoments){
        const focus=feed.some(x=>x.kind!=='Vuelta'&&x.kind!=='Adelantamiento'&&Math.abs(x.at-state.at)<.36)
        const rate=focus||run.end-state.at<.3?1:4
        if(rate!==state.speed){state.speed=rate;controls()}
      }
      if(last)state.at=Math.min(run.end,state.at+Math.min(now-last,250)*state.speed/7500)
      if(interrupt())return
      last=now
      if(now-lastPaint>=(reduce()?650:25)||state.at===run.end){
        paint()
        lastPaint=now
      }
      if(now-lastSave>=1200){save();lastSave=now}
      if(!done)frame=requestAnimationFrame(tick)
    }
    function resume(){
      cancelAnimationFrame(frame)
      last=0
      if(!done&&!state.paused&&!document.hidden&&!$('film'))frame=requestAnimationFrame(tick)
    }
    dialog.addEventListener('close',()=>{if(!dialog.open){stop();save()}},{signal})
    window.addEventListener('pagehide',save,{signal})
    document.addEventListener('visibilitychange',()=>{save();resume()},{signal})
    dialog.addEventListener('click',e=>{
      const watch=e.target.closest('[data-rider]')
      if(watch){
        state.selected=+watch.dataset.rider
        paint();save()
      }
    },{signal})
    $('freeze').onclick=()=>{
      Dubbing.stop()
      state.paused=!state.paused
      paint();controls();save();resume()
    }
    $('scale').onclick=()=>{
      state.real=!state.real
      s.week.realScale=state.real
      save();controls();paint()
    }
    $('speed').onclick=()=>{
      keyMoments=false
      speed=state.speed=state.speed===4?1:state.speed*2
      controls();save()
    }
    $('next-cut').onclick=()=>{
      if(!done){
        lights?.remove()
        state.at=run.end
        if(interrupt())return
        paint()
        return
      }
      stop()
      G.advance(s,state.choice)
      save();render();play()
      if(s.phase==='result'){
        if(s.week.pos===1)Atmosphere.cue('win')
        if(s.week.pos>0&&s.week.pos<=3&&G.legacy(s).podiums===1)Prologue.auto('podio')
      }
    }
    controls();paint()
    if(interrupt())return
    ;(done?$('next-cut'):$('freeze')).focus({preventScroll:true})
    if(choice!==undefined&&s.phase==='race'&&!s.history.some(r=>!r.skip))Prologue.auto('parrilla',resume)
    else resume()
  }
  return {start,report}
})()
