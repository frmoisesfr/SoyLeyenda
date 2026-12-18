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
    invalid:'El correo o la contraseña no son correctos.',
    unavailable:'No se pudo completar el registro. Comprueba el correo y el alias o inicia sesión si ya tienes cuenta.',
    password:'Usa una contraseña de 12 a 128 caracteres.',
    email:'Introduce un correo electrónico válido.',
    badCode:'El correo o el código de recuperación no son correctos.',
    signedIn:'Ya hay una sesión activa. Recarga para continuar.',
    limitLogin:'Demasiados intentos. Espera diez minutos y vuelve a intentarlo.',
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
    const data=await res.json().catch(()=>({error:res.status===401?'signin':'server'}))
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
  // Cambiar la carrera en memoria solo después de confirmar el guardado en la cuenta.
  async function restart(next){
    await flush()
    if(!user||conflict||dirty||issue)throw Error(issue||'Revisa la sincronización de tu cuenta antes de reiniciar.')
    try{
      const data=await api('save',{alias:user.alias,version:user.version,progress:{career:next,challenge}})
      Object.assign(user,data)
      pending()
    }catch(e){
      if(e.message==='conflict'){conflict=true;issue=problem(e);update()}
      throw Error(problem(e))
    }
  }
  function apply(progress){
    career=G.restore(progress.career)
    challenge=progress.challenge?G.restore(progress.challenge):null
    s=career;daily=false;page='home'
  }
  function connect(data){
    user={alias:data.alias,version:data.version,saved:data.saved,via:data.via,emailEnabled:!!data.emailEnabled}
    apply(data.progress)
    let cached
    try{cached=JSON.parse(sessionStorage.getItem(key()))}catch{}
    if(cached){
      apply(cached.progress)
      conflict=cached.version!==user.version
      change()
    }
    if(conflict)account()
    else if(imported){
      modal('Ya tienes una carrera',`<p>Has iniciado sesión como <b>${html(user.alias)}</b>. Se ha cargado tu partida de la nube. Puedes mantenerla o sustituirla por la partida de invitado que acabas de traer.</p>
        ${btn('keep','Mantener la de la nube','primary full')}${btn('replace','Revisar la de invitado','secondary full')}`,'Cuenta online')
    }
    render();update()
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
      modal('Tu cuenta de piloto',`<p>Crea una cuenta con correo y contraseña para continuar desde cualquier dispositivo y competir en la clasificación online.</p>
        <div class="cloud-card">Partida de invitado<br>${details(current())}</div>
        ${btn('transfer','Llevar mi partida al modo online','primary full')}
        ${link(site+'/#registro','Crear cuenta sin llevar mi partida','secondary')}
        ${link(site+'/','Iniciar sesión','secondary')}
        <p class="note">Se abrirá el servidor de Soy Leyenda. La copia de invitado se queda en este navegador. Solo se publican tu alias y los resultados que envíes.</p><p id="online-error" role="alert"></p>`,'Soy Leyenda · Online')
      return
    }
    modal(html(user.alias),`<div class="cloud-card"><span data-cloud-status>${status()}</span><br>${G.needsProfile(career)?'Piloto pendiente de crear':details(current())}<br>Último guardado · ${clock(user.saved)}</div>
      ${issue?'<p class="minus">'+html(issue)+'</p>':''}
      ${conflict?`<p>Otra pestaña o dispositivo ha guardado cambios. Revisa las dos partidas antes de continuar.</p>${btn('compare','Comparar partidas','primary full')}`:
        btn('sync','Sincronizar ahora','primary full')}
      ${G.needsProfile(career)?'':btn('world','Clasificación online','secondary full')}
      ${imported?btn('replace','Revisar partida de invitado','secondary full'):''}
      ${!user.emailEnabled&&user.via==='sites'?btn('link-email','Añadir acceso con correo','secondary full'):''}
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
  const nativeLogin=()=>link('/signin-with-chatgpt?return_to=%2F','Continuar con ChatGPT','secondary')
  const aliasInput='<label>Alias público<input name="alias" maxlength="18" minlength="3" pattern="[A-Za-z0-9_]{3,18}" autocomplete="nickname" placeholder="Ej. Curva27" required></label><small>3 a 18 letras sin tildes, números o guiones bajos.</small>'
  const bringInput=()=>imported?'<label class="cloud-check"><input name="bring" type="checkbox" checked> Usar la partida de invitado que he traído</label>':''
  function showCode(code,linked){
    if(dialog.open)dialog.close()
    gate('Guarda tu código',`<p>Lo necesitarás para cambiar la contraseña si la olvidas. Solo se muestra una vez. Guárdalo en un lugar privado.</p>
      <div class="rescue"><code id="rescue-code"></code>
      <button type="button" class="secondary full" id="copy-code">Copiar código</button></div>
      <p class="note">No lo compartas. Quien tenga tu correo y el código podrá acceder a tu partida.</p>
      <button type="button" id="saved-code" class="primary full">Ya lo he guardado</button>`)
    $('rescue-code').textContent=code
    $('copy-code').onclick=async()=>{
      try{await navigator.clipboard.writeText(code);$('copy-code').textContent='Copiado'}
      catch{$('online-error').textContent='Selecciona el código para copiarlo manualmente.'}
    }
    $('saved-code').onclick=()=>{
      if(linked){user.emailEnabled=true;render();update();toast('Acceso con correo activado')}
      else init()
    }
  }
  function emailForm(mode='login'){
    const create=mode==='signup',recover=mode==='recover',linking=mode==='link',login=mode==='login'
    const title=linking?'Añadir correo':recover?'Recupera tu cuenta':'Acceso al paddock'
    const intro=linking?'Añade una contraseña para entrar en esta misma carrera con tu correo. Mantendrás tu alias y todos tus resultados.':
      recover?'Introduce el correo de tu cuenta y el código que guardaste. Se cerrarán las sesiones de correo anteriores.':''
    const tabs=`<div class="cloud-tabs">
      <button type="button" data-form="login" class="${login?'chosen':''}" aria-pressed="${login}">Iniciar sesión</button>
      <button type="button" data-form="signup" class="${create?'chosen':''}" aria-pressed="${create}">Crear cuenta</button></div>`
    const form=`<div class="auth-panel">
      ${intro?'<p>'+intro+'</p>':tabs}
      ${imported&&login?'<div class="cloud-card">Partida de invitado lista para importar.</div>':''}
      <form id="email-form" method="post">
        ${create?aliasInput:''}
        <label>Correo electrónico<input name="email" type="email" autocomplete="username" autocapitalize="none" inputmode="email" spellcheck="false" maxlength="254" placeholder="tu@correo.com" required></label>
        ${recover?'<label>Código de recuperación<input name="code" autocomplete="off" maxlength="64" required spellcheck="false"></label>':''}
        <label>${recover?'Nueva contraseña':'Contraseña'}
          <span class="password-field"><input name="password" type="password" minlength="12" maxlength="128" autocomplete="${login?'current-password':'new-password'}" placeholder="${login?'Tu contraseña':'Mínimo 12 caracteres'}" required>
          <button type="button" id="reveal">Mostrar</button></span>
        </label>
        ${login?'<button type="button" class="subtle forgotten" data-form="recover">He olvidado mi contraseña</button>':
          '<label>Repetir contraseña<input name="repeat" type="password" minlength="12" maxlength="128" autocomplete="new-password" required></label>'}
        ${create?bringInput():''}
        ${create||linking?'<small class="auth-note">Usa un correo propio. No enviamos mensajes de verificación. Solo tu alias y los resultados que publiques serán visibles.</small>':''}
        <p id="form-error" role="alert"></p>
        <button type="submit" class="primary full">${create?'Crear cuenta':linking?'Vincular correo':recover?'Cambiar contraseña':'Entrar'}</button>
      </form>
      ${linking?'':recover?'<button class="secondary full" data-form="login">Volver a iniciar sesión</button>':
        '<div class="auth-divider">o</div>'+nativeLogin()}
      </div>`
    if(linking)modal(title,form,'Cuenta · '+html(user.alias))
    else gate(title,form)
    const el=$('email-form')
    document.querySelectorAll('[data-form]').forEach(button=>button.onclick=()=>{
      const email=el.elements.email.value
      emailForm(button.dataset.form)
      $('email-form').elements.email.value=email
    })
    $('reveal').onclick=()=>{
      const visible=el.elements.password.type==='password'
      el.querySelectorAll('[name=password],[name=repeat]').forEach(field=>field.type=visible?'text':'password')
      $('reveal').textContent=visible?'Ocultar':'Mostrar'
    }
    el.onsubmit=async event=>{
      event.preventDefault()
      const fields=new FormData(el)
      const warning=$('form-error')
      const data={email:fields.get('email'),password:fields.get('password')}
      if(!login&&data.password!==fields.get('repeat')){
        warning.textContent='Las contraseñas no coinciden.'
        return
      }
      if(create)Object.assign(data,{alias:fields.get('alias'),progress:fields.get('bring')?imported:current()})
      if(linking)data.alias=user.alias
      if(recover)data.code=fields.get('code')
      const buttons=el.closest('.auth-panel').querySelectorAll('button')
      buttons.forEach(b=>b.disabled=true)
      warning.textContent='Un momento…'
      try{
        const result=await api(mode,data)
        el.reset()
        if(create)discardTransfer()
        if(result.recovery)showCode(result.recovery,linking)
        else connect(await api('me'))
      }catch(e){
        buttons.forEach(b=>b.disabled=false)
        warning.textContent=problem(e)
      }
    }
  }
  function register(){
    gate('Elige tu alias',`<p>Has entrado con ChatGPT. Los demás pilotos verán este nombre en la clasificación. Tu partida es privada.</p>
      <form id="signup">${aliasInput}${bringInput()}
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
      if(e.message==='signin'){
        const signup=location.hash==='#registro'||!!imported
        if(location.hash)history.replaceState(null,'','/')
        emailForm(signup?'signup':'login')
      }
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
      if(a==='link-email')emailForm('link')
      if(a==='transfer')await transfer()
      if(a==='keep'){discardTransfer();dialog.close()}
      if(a==='sync'||a==='logout'){
        await flush()
        if(conflict||issue||dirty){
          if(issue===info.signin||issue===info.account)modal('Sesión finalizada','<p>Entra de nuevo con tu cuenta para recuperar los cambios de esta pestaña.</p>'+link('/','Volver a entrar'))
          else account()
        }else if(a==='logout'){
          discardTransfer()
          await api('logout',{})
          location.replace(user.via==='sites'?'/signout-with-chatgpt?return_to=%2F':'/')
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
    if(['account','transfer','sync','link-email','logout','compare','keep','replace'].includes(a)){action(a);return true}
    return false
  }
  addEventListener('online',flush)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
  addEventListener('pageshow',e=>{if(hosted&&e.persisted)location.reload()})
  const loginLink=()=>`<a href="${site}/" target="_top">Entrar o registrarse</a>`
  return {hosted,change,flush,restart,init,handle,header,update,dailyActions,status,loginLink}
})()
