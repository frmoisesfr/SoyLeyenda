icons.phone='<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 5h4M11 19h2"/>'
const Phone=(()=>{
  let device,tab,chat,compose,limit,items,changed
  const sections=[['messages','Mensajes','message-circle'],['market','Contratos','handshake'],['social','Redes','heart'],['news','Prensa','notebook-text']]
  const button=(key,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-phone="${key}" ${attrs}>${text}</button>`
  const badge=n=>n?`<span class="phone-count">${n}</span>`:''
  const stamp=at=>Gloria.day(Math.floor(at/100))
  const status=()=>s.world?.now||s.beat&&s.beat!=='office'?'Termina la escena para responder.':s.phase==='end'?'La campaña ha terminado. Puedes releer tu historia.':'En pista solo puedes leer. Podrás responder después de la carrera.'
  function shortcut(){
    const total=Mobile.unread(s).all
    return `<button class="tool phone-launch" data-do="phone" aria-label="Móvil del piloto · ${total} novedades" title="Móvil del piloto">${icon('phone',21)}${badge(total)}</button>`
  }
  function portrait(id){
    const [,,key,color]=Mobile.people[id]
    return `<span class="portrait" style="--ink:${color}">${icon(key,21)}</span>`
  }
  function inbox(u){
    const rows=[...new Map(items.messages.slice().reverse().map(x=>[x.contact,x])).values()].sort((a,b)=>b.at-a.at)
    const notes=Object.values(s.calls||{}).filter(i=>i===2).length
    const privateCount=s.road?.letters.filter(x=>!x.open).length||0
    const people=s.road?btn('r-life',icon('message-circle',21)+'<span><b>Mi entorno</b><small>'+privateCount+' mensajes privados · Historias personales</small></span>'+icon('chevron-right',16),'inbox-row to-voices'):''
    return people+Paths.phoneLink()+button('voices',icon('audio',21)+'<span><b>Personas y voces</b><small>Relaciones · '+notes+' '+(notes===1?'nota de voz':'notas de voz')+'</small></span>'+icon('chevron-right',16),'inbox-row to-voices')+
      `<div class="inbox-title"><b>Conversaciones</b>${u.messages?button('read','Marcar como leídas'):''}</div>`+
      rows.map(m=>{
        const id=m.contact,[name,role]=Mobile.people[id]
        return button('chat-'+id,`${portrait(id)}<span><b>${html(name)}</b><small>${role}</small><span class="snippet">${html(m.text)}</span></span>
          <span class="chat-side"><small>${stamp(m.at)}</small>${badge(u.count[id])||icon('chevron-right',15)}</span>`,'inbox-row')
      }).join('')+'<p class="phone-note">Conversaciones simuladas. Solo se guardan en tu campaña.</p>'
  }
  function option(key,label,delta,body=''){
    return button(key,`<b>${html(label)}</b>${body?`<span>${html(body)}</span>`:''}<span class="effects">${effects(G.changes(s,delta))}</span>`,'phone-option')
  }
  function messages(){
    let prev=0
    const thread=items.messages.filter(m=>m.contact===chat).reverse()
    const lines=thread.map(m=>{
      const n=Math.floor(m.at/100)
      const date=prev===n?'':`<div class="chat-day">${stamp(m.at)} · ${Gloria.dates()[(n-1)%Era.rounds(s)]}</div>`
      prev=n
      return date+`<div class="bubble${m.mine?' sent':''}">${html(m.text)}${m.mine?icon('check-check',14):''}
        ${m.delta?`<div class="effects">${effects(m.delta)}</div>`:''}</div>`
    }).join('')
    const used=Mobile.current(s).reply
    const note=!Mobile.canUse(s)?status():!Mobile.active(s,chat)?'Conversación archivada.':used?'Esta ronda ya has respondido a '+Mobile.people[used.id][0]+'.':''
    const business=chat.startsWith('team')||chat.startsWith('brand')
    return `<div class="chat-screen">${lines}</div>`+(business?button('market',icon('handshake',18)+'Ver contratos','older'):'')+(note?`<p class="phone-note">${html(note)}</p>`:
      `<div class="phone-options"><small>Responder · Una conversación por ronda</small>${Mobile.replySet(s,chat).map(([text,delta],i)=>option('reply-'+i,text,delta)).join('')}</div>`)
  }
  function more(list){
    return list.length>limit?button('more','Ver anteriores '+icon('chevron-down',16),'older'):''
  }
  function photo(key,at){
    const years=at?Era.age(s,Math.floor(at/100)):G.age(s)
    return `<div class="frame mobile-art" aria-hidden="true">${still(key,years)}</div>`
  }
  function social(){
    const post=Mobile.current(s).post
    const composer=post?`<div class="posted">${icon('check-check',16)} Publicado esta ronda<div class="effects">${effects(post.delta)}</div></div>`:
      !Mobile.canUse(s)?`<p class="phone-note">${status()}</p>`:compose?
        `<div class="phone-options"><small>Elige una publicación para esta ronda</small>
        ${Mobile.pitches(s).map(({label,text,delta},i)=>option('post-'+i,label,delta,text)).join('')}
        ${button('compose','Cancelar','older')}</div>`:button('compose',icon('plus',18)+'Crear publicación','primary')
    return btn('v-feed','Mi comunidad','secondary full')+`<div class="network-intro"><div><strong>${num(s.fans)}</strong> seguidores</div>${composer}</div>
      <p class="phone-note">Red social simulada. Nada sale del juego.</p>`+
      items.social.slice(0,limit).map(x=>{
        const liked=!!s.mobile?.likes?.[x.at]
        return `<article class="phone-post"><div class="byline"><b>${html(x.author)}</b><small>${stamp(x.at)}</small></div>
          <p>${html(x.text)}</p>${photo(x.art,x.at)}<div class="social-controls">
          ${button('like-'+x.at,icon('heart',18)+num(x.likes+Number(liked)),'like',`aria-label="Me gusta" aria-pressed="${liked}"`)}
          <span>${icon('message-circle',16)} 1</span></div>
          <div class="fan-comment"><b>@VueltaFinal</b> ${html(x.comment)}</div></article>`
      }).join('')+more(items.social)
  }
  function news(){
    const hot=s.road?.letters.filter(l=>l.open).slice(0,4).map(l=>'<details class="article"><summary><span class="byline"><b>Desde el paddock</b><small>'+Gloria.day(l.n)+'</small></span><span class="paper-title">'+html(l.text)+icon('chevron-down',16)+'</span></summary><p>'+html(l.who)+' · Prensa del campeonato</p></details>').join('')||''
    return btn('v-press','Portadas y radio','secondary full')+hot+`<div class="paper"><div class="eyebrow">Prensa del campeonato</div>`+
      items.news.slice(0,limit).map((article,i)=>`<details class="article" ${i?'':'open'}>
        <summary><span class="byline"><b>${html(article.source)}</b><small>${stamp(article.at)}</small></span>
        <span class="paper-title">${html(article.title)}${icon('chevron-down',16)}</span></summary>
        ${photo(article.art,article.at)}<p>${html(article.text)}</p></details>`).join('')+more(items.news)+'</div>'
  }
  // Una misma mesa de negociación desde la bandeja, el paddock y las escenas.
  let selected,confirming,signedTeam,receipt
  const teamWindow=()=>s.phase==='contract'&&s.season<Era.seasons(s)
  const brandWindow=()=>G.brandWindow(s)
  const marketOpen=()=>teamWindow()||brandWindow()
  function quote(id,deal){
    const team=teamWindow()
    const o=team?G.proposal(s,id,deal):G.brandProposal(s,id,deal)
    const unit=G.factor(s)
    const terms=team?money(o.pay)+' por ronda · '+money(o.bonus)+' por podio · Ritmo +'+num(o.pace):
      money(o.base*unit)+' por salida · Prima '+money(o.bonus*unit)
    const objective=team?o.goal+' · '+o.need+' de '+Era.rounds(s)+' · Prima '+money(o.prize):o.goal
    return {terms,objective,chance:o.chance}
  }
  function progress(target){
    if(!target)return ''
    return `<div class="deal-goal"><div><b>${target.goal}</b><strong>${target.n}/${target.need}</strong></div>
      <progress value="${target.n}" max="${target.need}"></progress>
      ${target.complete?'Objetivo logrado':G.seasonRaces(s).length===Era.rounds(s)?'Objetivo incumplido':'En curso'} · Prima ${money(target.prize??target.bonus*G.factor(s))}</div>`
  }
  function commitments(){
    const goal=G.teamProgress(s),brand=G.sponsorProgress(s)
    const t=G.terms(s.team,s.deal,s.level)
    return `<div class="market-heading">Temporada ${s.season} · ${G.classes[s.level]}</div>
      <section class="deal-card"><b>${G.teams[s.team][0]} · ${G.packages[s.deal][0]}</b>
      <p>${money(t.pay)} por ronda · ${money(t.bonus)} por podio · Ritmo +${num(t.pace)}</p>
      ${goal?progress(goal):'<small>Sin objetivo adicional de equipo.</small>'}</section>
      ${brand?`<section class="deal-card"><b>${brand.name} · ${G.brandPackages[s.brandDeal][0]}</b>
      <p>${money(brand.base*G.factor(s))} por salida</p>${progress(brand)}</section>`:
      brandWindow()?'':!s.round&&s.sponsor===null&&(s.phase==='event'||s.beat==='reply')?'<div class="deal-card">Las propuestas llegarán el viernes al circuito.</div>':'<div class="deal-card">Sin patrocinio esta temporada.</div>'}`
  }
  function market(){
    if(selected!=null)return negotiation(selected)
    const team=teamWindow()
    const intro=team?'Elige la moto de la próxima temporada. Una mejora implica un resultado más para cobrar la prima.':
      brandWindow()?'Puedes firmar con una sola marca hasta confirmar la clasificación de esta ronda.':
      s.phase==='end'?'Tu última temporada queda archivada.':'Al cerrar la última ronda podrás negociar con los equipos. Las marcas vuelven en la primera ronda de cada temporada.'
    const cards=marketOpen()?(team?G.teams:G.sponsors).map((_,id)=>{
      const lock=team?G.teamLock(s,id):G.brandLock(s,id)
      const contact=(team?'team':'brand')+id
      const answer=(team?s.offers:s.brandOffers)[id]
      const deal=answer?.accepted?answer.deal:0
      const o=quote(id,deal)
      return button('offer-'+id,`<span class="byline">${portrait(contact)}<b>${Mobile.people[contact][0]}</b>${icon(lock?'lock-keyhole':'chevron-right',17)}</span>
        ${lock?`<span>${lock}</span>`:`<span>${o.terms}</span><strong>${o.objective}</strong>
        ${answer?`<small>${answer.accepted?'Contraoferta aceptada':'Se mantiene la oferta inicial'}</small>`:''}`}`,
        'deal-card deal-list',lock?'disabled':'')
    }).join(''):''
    return `<div class="market">
      ${receipt?`<div class="deal-reply" role="status">${icon('check-check',17)} ${receipt}</div>`:''}
      <div class="deal-cover">${photo(team?'deal':'press')}<div><small>${team?'Temporada '+(s.season+1)+' · '+G.classes[G.nextLevel(s)]:brandWindow()?num(s.fans)+' seguidores':'T'+s.season+' · R'+(s.round+1)}</small>
        <b>${team?'Ofertas de equipo':brandWindow()?'Patrocinadores':'Mis acuerdos'}</b></div></div>
      <p>${intro}</p>${cards}${commitments()}
      ${signedTeam?button('resume','Empezar temporada '+s.season,'primary full'):''}</div>`
  }
  function negotiation(id){
    const team=teamWindow(),contact=(team?'team':'brand')+id
    const name=Mobile.people[contact][0],list=team?G.packages:G.brandPackages
    const answer=(team?s.offers:s.brandOffers)[id]
    const deal=answer?.accepted?answer.deal:0
    const o=quote(id,deal)
    const pitch=team?G.teams[id][1]:['«Lo que nos importa es ver esa moto cruzar la meta.»','«Queremos que la grada hable de tu duelo hasta el lunes.»','«En el podio se ve mejor nuestro logo. ¿Te atreves?»'][id]
    const alternatives=[1,2].map(n=>{
      const alt=quote(id,n)
      return button('counter-'+n,`<div class="byline"><b>${list[n][0]}</b><strong>${alt.chance} %</strong></div>
        <span>${list[n][1]}</span><span>${alt.terms}</span><span>${alt.objective}</span><small>Enviar contraoferta →</small>`,'deal-card deal-list')
    }).join('')
    const reaction=answer?.accepted?'«Aceptamos tu propuesta. Solo nos falta tu firma.»':
      '«No podemos aceptar esos cambios. Mantenemos nuestra oferta inicial.» Ánimo −'+(team?5:2)+'.'
    return `<div class="market">
      ${button('market',icon('arrow-left',16)+'Comparar ofertas','market-back')}
      <div class="byline">${portrait(contact)}<h3>${name}</h3></div>
      <p>${pitch}</p>
      ${answer?`<div class="deal-reply" role="status">${list[answer.deal][0]} · ${answer.chance} %<br>${reaction}</div>`:''}
      <section class="deal-card deal-main"><small>${list[deal][0]} · T${s.season+Number(team)} · ${G.classes[team?G.nextLevel(s):s.level]}</small>
        <b>${o.terms}</b><strong>${o.objective}</strong>
        <p>${team?'Cumplir suma 7 de confianza y 3 de prestigio. Fallar resta 8 y 3 respectivamente.':'Cumplir suma 6 de prestigio. Fallar resta 4.'}</p>
        ${team&&s.tour?.bound>s.season&&id!==s.team?'<p>Rescisión por cambiar de equipo · '+money(Math.min(s.cash,s.tour.fee))+'</p>':''}${confirming?`<p>${team?'La firma iniciará la próxima temporada con '+name+'.':'Esta temporada correrás en exclusiva con '+name+'.'} No podrás cambiar el contrato.</p>
          ${button('sign','Confirmar firma '+icon('check',16),'primary full')}${button('cancel','Volver a negociar','older')}`:
          button('review','Revisar y firmar '+icon('chevron-right',17),'primary full')}
      </section>
      ${answer||confirming?'':`<div class="market-heading">Una contraoferta · Probabilidad de aceptación</div>
      <p>Si la rechazan, pierdes ${team?5:2} de ánimo y conservas la oferta inicial.${team?' Una mejora exige un resultado más.':''}</p>${alternatives}`}
    </div>`
  }
  function negotiate(action,value){
    const team=teamWindow()
    const id=action==='offer'?+value:selected
    if(!marketOpen()||!Number.isInteger(id)||!(team?G.teams:G.sponsors)[id]||
      (team?G.teamLock(s,id):G.brandLock(s,id)))return
    if(action==='offer')selected=id
    else if(action==='counter'){
      if((team?s.offers:s.brandOffers)[id]||confirming)return
      if(team)G.bargain(s,id,+value)
      else G.brandBargain(s,id,+value)
    }else if(action==='sign'&&confirming){
      if(team){
        G.choose(s,id)
        signedTeam=true
      }else G.manage(s,'sponsor',id)
      receipt='Contrato firmado con '+(team?G.teams[id][0]:G.sponsors[id].name)+' · T'+s.season
      selected=null
    }else{
      confirming=action==='review'
      return
    }
    confirming=false
    if(action!=='offer'){
      changed=true
      save()
      Atmosphere.cue('phone')
    }
  }
  function marketReturn(){
    if(tab!=='market'||selected!=null||teamWindow()||signedTeam)return ''
    const office=s.beat==='office'&&dialog.open
    if(!office&&!receipt)return ''
    const caption=office?(s.sponsor===null?'Volver con Marta':'Continuar historia'):
      dialog.open?'Volver a la escena':'Volver al juego'
    return '<div class="market-return">'+button('resume',caption+icon('chevrons-right',18),
      s.sponsor===null?'secondary full':'primary full')+'</div>'
  }
  function paint(keep=false){
    Dubbing.stop()
    const scroll=device.querySelector('.phone-scroll')?.scrollTop||0
    const active=document.activeElement?.dataset.phone
    items=Mobile.timeline(s)
    if(tab!=='circle'&&tab!=='market'&&tab!=='voices'&&(chat||tab!=='messages')&&Mobile.mark(s,chat||tab,items))save()
    const u=Mobile.unread(s,items)
    const label=tab==='circle'?'Mi círculo':tab==='voices'?'Personas y voces':chat?Mobile.people[chat][0]:sections.find(x=>x[0]===tab)[1]
    const inside=tab==='circle'?Paths.inbox():tab==='voices'?Calls.inbox(button):chat?messages():tab==='messages'?inbox(u):tab==='social'?social():tab==='market'?market():news()
    device.innerHTML=`<div class="phone-status"><span>${Gloria.day(Story.number(s))}</span><i></i>
      <span>${Gloria.dates()[s.round]}</span><span>${icon('zap',13)} ${s.energy}%</span></div>
      <div class="phone-top">${chat?button('back',icon('arrow-left'),'phone-circle','aria-label="Conversaciones"')+portrait(chat):tab==='circle'?button('messages',icon('arrow-left'),'phone-circle','aria-label="Mensajes"'):''}
        <div><small>${chat?Mobile.people[chat][1]:'Móvil · #'+s.number}</small><h2 id="phone-title">${html(label)}</h2></div>
        ${button('close',icon('x'),'phone-circle','aria-label="Cerrar móvil"')}</div>
      <div class="phone-scroll" tabindex="0">${inside}</div>
      ${marketReturn()}<div class="phone-tabs">${sections.map(([key,text,ic])=>button(key,icon(ic,19)+text+badge(u[key]),'',`aria-pressed="${tab===key}"`)).join('')}</div>`
    if(tab==='voices')Dubbing.portraits(device)
    const pane=device.querySelector('.phone-scroll')
    pane.scrollTop=keep?scroll:chat?pane.scrollHeight:0
    const focus=[...device.querySelectorAll('button')].find(x=>x.dataset.phone===active)
    ;((active==='sign'&&device.querySelector('[data-phone=resume]'))||focus||device.querySelector('[data-phone=close]')).focus({preventScroll:true})
  }
  function handle(event){
    const key=event.target.closest('[data-phone]')?.dataset.phone
    if(!key)return
    const [action,value]=key.split('-')
    if(action==='dial'||action==='meet'){
      if(action==='dial'?Lives.contact(s,$('person').value):Lives.invitation(s,+value)){
        changed=true;save();paint()
        if(action==='dial')Dubbing.auto(device.querySelector('.current-video'))
      }
      return
    }
    if(action==='close'||action==='resume')return device.close()
    if(['offer','counter','review','sign','cancel'].includes(action))negotiate(action,value)
    else if(action==='chat'||action==='back')chat=value
    else if(action==='read'){
      for(const id of Object.keys(Mobile.people))Mobile.mark(s,id,items)
      save()
    }else if(action==='more')limit+=10
    else if(action==='compose')compose=!compose
    else if(action==='like'){
      Mobile.like(s,+value);save()
    }else if(action==='reply'||action==='post'){
      Mobile.send(s,action,+value,chat)
      changed=true
      compose=false
      save()
      Atmosphere.cue('phone')
    }else{
      selected=null;confirming=false
      tab=action;chat=null;compose=false;limit=8
    }
    paint(action==='like'||action==='more')
  }
  function open(section='messages'){
    if(device?.open)return
    Dubbing.stop()
    device=document.createElement('dialog')
    device.id='mobile'
    device.setAttribute('aria-labelledby','phone-title')
    selected=null;confirming=signedTeam=false;receipt=''
    tab=section;chat=null;compose=changed=false;limit=8
    device.addEventListener('click',handle)
    const parent=dialog.open
    const parentRoute=Interfaz.route()
    const previous=dialog.querySelector(':focus')?.dataset.do
    device.addEventListener('cancel',e=>{
      if(selected!=null||chat||compose){
        e.preventDefault()
        if(confirming)confirming=false
        else if(selected!=null)selected=null
        else if(chat)chat=null
        else compose=false
        paint()
      }
    })
    device.onclose=event=>{
      event.currentTarget.remove()
      if(event.currentTarget!==device)return
      if(signedTeam){navigate('home');play();return Prologue.birthday()}
      render()
      if(parent&&dialog.open&&Interfaz.route()===parentRoute){
        if(changed){
          const office=s.beat==='office'&&s.sponsor!==null
          const top=office?0:dialog.scrollTop
          if(parentRoute==='path-people'||parentRoute==='g-garage'){
            const expanded=[...dialog.querySelectorAll('details')].map(d=>d.open)
            dispatchAction(parentRoute)
            dialog.querySelectorAll('details').forEach((el,i)=>el.open=!!expanded[i])
          }else play()
          dialog.scrollTop=top
          if(office){
            dialog.querySelector('[data-do=beat]')?.focus({preventScroll:true})
            return
          }
        }else{
          const launcher=dialog.querySelector('.phone-launch')
          if(launcher)launcher.outerHTML=shortcut()
        }
      }
      if(parent&&dialog.open)(dialog.querySelector('[data-do="'+previous+'"]')||dialog.querySelector('.phone-launch,[data-do=phone-market]'))?.focus({preventScroll:true})
      else if(!dialog.open)Interfaz.restore()
    }
    document.body.append(device)
    device.showModal()
    paint()
    Atmosphere.cue('phone')
  }
  return {shortcut,open}
})()
