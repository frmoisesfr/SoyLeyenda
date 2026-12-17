const Cloud=(()=>{
  const hosted=document.documentElement.dataset.online==='true'
  const site='https://soy-leyenda-paddock.frmoisesfr-6401.chatgpt.site'
  const guest='https://frmoisesfr.github.io/SoyLeyenda/'
  const transferKey='leyenda-transfer-v5'
  let user,dirty=false,writing=null,conflict=false,issue='',timer,imported,waiting=false
  const key=()=>'leyenda-pending-'+user.alias
  const current=()=>({career,challenge})
  const link=(href,label,kind='primary')=>`<a class="${kind} full cloud-link" href="${href}" target="_top">${label}</a>`
  const info={
    signin:'Tu sesión ha caducado. Vuelve a entrar para sincronizar.',
    account:'La cuenta ha cambiado. Vuelve a entrar con tu perfil.',
    save:'No se reconoce la partida. Se conserva la copia anterior.',
    challenge:'El reto no está completo o ha cambiado el día UTC.',
    taken:'Ese alias ya está registrado. Elige otro.',
    alias:'Usa entre 3 y 18 letras sin tildes, números o guiones bajos.',
    limit:'La partida supera el tamaño permitido.',
    conflict:'La nube contiene otra versión. Elige cuál conservar.'
  }
  async function api(route,body){
    const res=await fetch((hosted?'':site)+'/api/'+route,{
      credentials:hosted?'same-origin':'omit',signal:AbortSignal.timeout(15000),
      ...(body?{method:'POST',headers:{'Content-Type':'application/json','X-Soy-Leyenda':'1'},body:JSON.stringify(body)}:{})
    })
    if(res.status===401)throw Error('signin')
    const data=await res.json()
    if(!res.ok)throw Error(data.error)
    return data
  }
  const problem=e=>info[e.message]||'Sin conexión con el servidor. Inténtalo de nuevo.'
  function status(){
    return !user?'Invitado · Local':conflict?'Revisar partida':issue?'Sin sincronizar':writing?'Guardando…':dirty?'Pendiente':'En la nube'
  }
  function update(){
    document.querySelectorAll('[data-cloud-status]').forEach(x=>x.textContent=status())
    document.querySelectorAll('.cloud-pill').forEach(x=>{
      x.classList.toggle('synced',!!user&&!dirty&&!writing&&!issue&&!conflict)
      x.classList.toggle('failed',!!issue||conflict)
    })
  }
  function pending(){
    try{
      if(dirty)sessionStorage.setItem(key(),JSON.stringify({version:user.version,progress:current()}))
      else sessionStorage.removeItem(key())
    }catch{local=false}
  }
  function change(){
    if(!user)return
    dirty=true
    pending();update()
    if(timer&&!career.live){clearTimeout(timer);timer=null}
    if(!timer&&!conflict)timer=setTimeout(flush,career.live?7000:550)
  }
  async function flush(){
    clearTimeout(timer);timer=null
    if(!user||conflict)return
    if(writing){await writing;if(!issue&&dirty)return flush();return}
    if(!dirty)return
    dirty=false
    issue=''
    writing=api('save',{alias:user.alias,version:user.version,progress:current()})
      .then(data=>{Object.assign(user,data);pending()})
      .catch(e=>{
        dirty=true
        conflict=e.message==='conflict'
        issue=problem(e)
        if(conflict&&!dialog.open)account()
      }).finally(()=>{writing=null;update()})
    update()
    await writing
  }
  function apply(progress){
    career=G.restore(progress.career)
    challenge=progress.challenge?G.restore(progress.challenge):null
    s=career;daily=false;page='home'
  }
  function connect(data){
    user={alias:data.alias,version:data.version,saved:data.saved}
    apply(data.progress)
    let cached
    try{cached=JSON.parse(sessionStorage.getItem(key()))}catch{}
    if(cached){
      apply(cached.progress)
      conflict=cached.version!==user.version
      change()
    }
    render();update()
    if(conflict)account()
    else if(imported){
      modal('Ya tienes una carrera',`<p>Has iniciado sesión como <b>${html(user.alias)}</b>. Se ha cargado tu partida de la nube. Puedes mantenerla o sustituirla por la partida de invitado que acabas de traer.</p>
        ${btn('keep','Mantener la de la nube','primary full')}${btn('replace','Revisar la de invitado','secondary full')}`,'Cuenta online')
    }
  }
  function validTransfer(value){
    const c=value?.career
    return c&&Array.isArray(c.history)&&typeof c.name==='string'&&Number.isInteger(c.level)&&Number.isInteger(c.season)
  }
  function discardTransfer(){
    imported=null
    try{sessionStorage.removeItem(transferKey)}catch{}
  }
  function clock(ms){return new Date(ms).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})}
  function details(progress){
    const x=progress.career
    return `<b>${html(x.name)}</b> · T${html(x.season)} · ${html(G.classes[x.level])} · ${html(x.history.length)} rondas`
  }
  function header(){
    return `<div class="cloud-bar">
      <button class="cloud-pill" data-do="account">${icon('user-round',16)}<b>${user?html(user.alias):'Entrar o registrarse'}</b><span data-cloud-status>${status()}</span></button>
      ${btn('world',icon('globe',16)+'Clasificación online','cloud-rank')}
    </div>`
  }
  function account(){
    if(!user){
      modal('Tu cuenta de piloto',`<p>Registra un alias con tu cuenta de ChatGPT para continuar desde cualquier dispositivo y competir en la clasificación online.</p>
        <div class="cloud-card">Partida de invitado<br>${details(current())}</div>
        ${btn('transfer','Llevar mi partida al modo online','primary full')}
        ${link(site+'/','Entrar sin llevar mi partida','secondary')}
        <p class="note">Se abrirá el servidor de Soy Leyenda. La copia de invitado se queda en este navegador. Solo se publican tu alias y los resultados que envíes.</p><p id="online-error" role="alert"></p>`,'Soy Leyenda · Online')
      return
    }
    modal(html(user.alias),`<div class="cloud-card"><span data-cloud-status>${status()}</span><br>${details(current())}<br>Último guardado · ${clock(user.saved)}</div>
      ${issue?'<p class="minus">'+html(issue)+'</p>':''}
      ${conflict?`<p>Otra pestaña o dispositivo ha guardado cambios. Revisa las dos partidas antes de continuar.</p>${btn('compare','Comparar partidas','primary full')}`:
        btn('sync','Sincronizar ahora','primary full')}
      ${btn('world','Clasificación online','secondary full')}
      ${imported?btn('replace','Revisar partida de invitado','secondary full'):''}
      ${btn('logout','Cerrar sesión','secondary full')}
      <p class="note">Solo el alias y los resultados publicados son visibles para otros jugadores. El cierre de sesión vuelve al acceso del juego.</p>
      <p id="online-error" role="alert"></p>`,'Cuenta online')
  }
  // Fragment data never enters HTTP requests. It is consumed before sign-in
  // and only submitted to the private API on explicit registration/import.
  async function transfer(){
    const stream=new Blob([JSON.stringify(current())]).stream().pipeThrough(new CompressionStream('gzip'))
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
    let raw=''
    for(const n of bytes)raw+=String.fromCharCode(n)
    location.assign(site+'/#partida='+btoa(raw))
  }
  async function receive(){
    if(location.hash.startsWith('#partida=')){
      const encoded=location.hash.slice(9)
      history.replaceState(null,'','/')
      if(encoded.length>600000)throw Error('limit')
      const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
      const chunks=[]
      let size=0
      while(true){
        const {value,done}=await reader.read()
        if(done)break
        size+=value.length
        if(size>700000){await reader.cancel();throw Error('limit')}
        chunks.push(value)
      }
      const raw=await new Blob(chunks).text()
      if(!validTransfer(JSON.parse(raw)))throw Error('save')
      sessionStorage.setItem(transferKey,raw)
    }
    imported=JSON.parse(sessionStorage.getItem(transferKey)||'null')
  }
  function gate(title,body){
    $('head').innerHTML='';$('footer').innerHTML=''
    $('main').innerHTML=`<section class="cloud-gate"><div class="frame cloud-art" aria-hidden="true"></div>
      <div class="cloud-content"><div class="logo"><img src="marca.svg" alt="">Soy <em>Leyenda</em></div>
      <h1>${title}</h1>${body}<p id="online-error" role="alert"></p>
      <a class="subtle" href="${guest}">Volver al modo invitado</a></div></section>`
  }
  const signIn=()=>link('/signin-with-chatgpt?return_to=%2F','Continuar con ChatGPT')
  function register(){
    gate('Elige tu alias',`<p>Los demás pilotos verán este nombre en la clasificación. Tu partida es privada.</p>
      <form id="signup"><label>Alias público<input name="alias" maxlength="18" minlength="3" pattern="[A-Za-z0-9_]{3,18}" autocomplete="nickname" placeholder="Ej. Curva27" required></label>
      <small>3 a 18 letras sin tildes, números o guiones bajos.</small>
      ${imported?'<label class="cloud-check"><input name="bring" type="checkbox" checked> Usar la partida de invitado que he traído</label>':''}
      <button class="primary full" type="submit">Registrar piloto</button></form>
      ${link('/signout-with-chatgpt?return_to=%2F','Cambiar de cuenta','secondary')}`)
    $('signup').onsubmit=async e=>{
      e.preventDefault()
      const form=e.currentTarget,fields=new FormData(form)
      form.querySelector('button').disabled=true
      try{
        const data=await api('register',{alias:fields.get('alias'),progress:fields.get('bring')?imported:current()})
        discardTransfer();connect(data);toast('Cuenta creada · Partida sincronizada')
      }catch(err){
        $('online-error').textContent=problem(err)
        form.querySelector('button').disabled=false
      }
    }
  }
  async function init(){
    if(!hosted){save();render();return}
    gate('Parque cerrado','<p>Buscando tu partida…</p>')
    try{
      await receive()
      const data=await api('me')
      if(data.registered)connect(data)
      else register()
    }catch(e){
      if(e.message==='save'||e.message==='limit')discardTransfer()
      if(e.message==='signin')gate('Acceso al paddock',`<p>Entra para recuperar tu carrera o registrar un nuevo piloto. Juega desde cualquier dispositivo y compite en el reto diario.</p>
        ${imported?'<div class="cloud-card">Partida de invitado lista para importar.</div>':''}${signIn()}`)
      else gate('Conexión pendiente',`<p>${problem(e)}</p>${link('/','Reintentar')}`)
    }
  }
  async function ranking(all=false,publish=false){
    const ready=challenge?.daily===today()&&challenge.phase==='end'
    modal('Clasificación online',`<div class="cloud-tabs">${btn('world','Hoy',!all?'chosen':'')}${btn('overall','Histórica',all?'chosen':'')}</div>
      <div id="ranking">Cargando tiempos…</div><p id="online-error" role="alert"></p>`,'Reto diario · '+today()+' UTC')
    const box=$('ranking')
    try{
      const data=publish?await api('score',{alias:user.alias,day:challenge.daily,actions:challenge.actions.join('')}):await api('board?scope='+(all?'all':'day'))
      if(!box.isConnected)return
      const mine=data.rows.find(r=>r.mine)
      box.innerHTML=`
        ${mine?`<div class="cloud-card"><b>P${mine.place} de ${data.players} · ${mine.points} pts</b> · ${mine.wins} ${mine.wins===1?'victoria':'victorias'}</div>`:''}
        ${publish?'<p class="plus">'+(data.posted?'Resultado verificado y publicado.':'Tu resultado de hoy ya estaba registrado.')+'</p>':''}
        ${data.players?`<div class="scroll"><table><thead><tr><th>Pos.</th><th>Piloto</th><th>${all?'Días':'Equil.'}</th><th>Vict.</th><th>Pts.</th></tr></thead><tbody>
        ${data.rows.map(r=>`<tr class="${r.mine?'focus':''}"><td>${r.place}</td><td>${html(r.alias)}</td><td>${all?r.days:r.balance}</td><td>${r.wins}</td><td>${r.points}</td></tr>`).join('')}</tbody></table></div>`:'<p>Aún no hay marcas. Termina las cuatro rondas del reto para inaugurar la clasificación.</p>'}
        <p class="note">${all?'Suma de los retos publicados.':'Cuatro rondas en las mismas condiciones. Un resultado por piloto y día UTC.'} En caso de empate cuentan las victorias, el equilibrio personal y después el alias. Se muestran los 50 primeros y tu puesto.</p>
        ${!user?btn('account','Entrar o registrarse','primary full'):ready&&!all&&!mine?btn('submit-score','Publicar mis '+G.replay(today(),challenge.actions.join('')).points+' puntos','primary full'):''}
        ${!ready?btn('enter','Jugar reto diario','secondary full'):''}`
    }catch(e){
      box.innerHTML='<p>'+html(problem(e))+'</p>'+btn('world','Reintentar','secondary full')+(!user?link(site+'/','Entrar al modo online'):'')
    }
  }
  function dailyActions(finished){
    return (user&&finished?btn('submit-score','Verificar y publicar resultado','primary full')+'<p class="note">El servidor reproduce tus decisiones y publica tu alias y puntuación. Solo puedes publicar una vez al día.</p>':'')+
      btn('world','Clasificación online','secondary full')+(!user?btn('account',finished?'Entrar para publicar mi resultado':'Entrar o registrarse','secondary full'):'')
  }
  async function action(a){
    if(waiting)return
    waiting=true
    try{
      if(a==='account')account()
      if(a==='transfer')await transfer()
      if(a==='keep'){discardTransfer();dialog.close()}
      if(a==='sync'||a==='logout'){
        await flush()
        if(conflict||issue||dirty){
          if(issue===info.signin||issue===info.account)modal('Sesión finalizada','<p>Entra de nuevo con tu cuenta para recuperar los cambios de esta pestaña.</p>'+signIn())
          else account()
        }else if(a==='logout'){
          discardTransfer()
          location.assign('/signout-with-chatgpt?return_to=%2F')
        }else{
          const remote=await api('me')
          if(remote.alias!==user.alias)throw Error('account')
          if(!dirty&&!writing&&remote.version>user.version){connect(remote);if(!imported)dialog.close();toast('Partida actualizada');return}
          account();$('online-error').textContent='Sincronización completada.'
        }
      }
      if(a==='compare'||a==='replace'){
        if(a==='replace'){await flush();if(conflict||dirty){account();return}}
        const remote=await api('me')
        if(remote.alias!==user.alias)throw Error('account')
        const replacing=a==='replace'
        modal('Elige la partida',`<div class="cloud-card">Nube · ${clock(remote.saved)}<br>${details(remote.progress)}</div>
          <div class="cloud-card">${replacing?'Invitado':'Esta pestaña'}<br>${details(replacing?imported:current())}</div>
          <p>La partida elegida sustituirá a la otra en esta cuenta, incluido el reto en curso. Los puntos publicados se conservan.</p>
          <button id="pull" class="primary full">Usar la de la nube</button>
          <button id="push" class="secondary full">Sustituir la de la nube</button><p id="online-error" role="alert"></p>`)
        $('pull').onclick=()=>{
          dirty=conflict=false;issue='';pending();discardTransfer()
          connect(remote);dialog.close();toast('Partida recuperada')
        }
        $('push').onclick=async()=>{
          $('push').disabled=$('pull').disabled=true
          try{
            const updated=await api('save',{alias:user.alias,version:remote.version,progress:replacing?imported:current()})
            dirty=conflict=false;issue='';pending();discardTransfer()
            Object.assign(user,updated)
            const latest=await api('me')
            if(latest.alias!==user.alias)throw Error('account')
            connect(latest);dialog.close();toast('Partida sincronizada')
          }catch(e){issue=problem(e);conflict=e.message==='conflict';account()}
        }
      }
    }catch(e){if($('online-error'))$('online-error').textContent=problem(e);else toast(problem(e))}
    finally{waiting=false}
  }
  function handle(a){
    if(['world','overall','submit-score'].includes(a)){ranking(a==='overall',a==='submit-score');return true}
    if(['account','transfer','sync','logout','compare','keep','replace'].includes(a)){action(a);return true}
    return false
  }
  addEventListener('online',flush)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
  addEventListener('pageshow',e=>{if(hosted&&e.persisted)location.reload()})
  return {hosted,change,init,handle,header,update,dailyActions,status}
})()
