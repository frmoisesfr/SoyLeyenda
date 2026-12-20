// Presentación. Solo Game.respond puede anotar una llamada y aplicar sus efectos.
const Calls=(()=>{
  function face(who,age,mood='calma'){
    const portrait=typeof Aventura!=='undefined'&&Aventura.face(who,age,mood)
    if(portrait&&mood==='calma')return portrait
    const rows={'Yo':[0,age<18?0:1],'Papá':[0,age<26?2:3],
      'Inés':[1,age<18?0:1],Berto:[age<28?1:6,2],Cruz:[age<28?1:6,3],
      'Nico Weber':[2,age<18?0:1],'Mamá':[2,2],Marta:[2,3],
      Ari:[3,age<16?0:1],Leo:[3,2],Piloto:[3,3],
      Alma:[4,0],Mara:[4,1],'Jefe de equipo':[4,2],Representante:[4,3],
      Alexis:[5,0],Dani:[5,1],Vega:[5,2],Noa:[5,3],'Lía':[6,age<30?0:1]}
    if(!Object.hasOwn(rows,who))return ''
    const [sheet,row]=rows[who],col=Cast.moods[mood][4]
    return `<span aria-hidden="true" class="actor-face" style="--sheet:url(assets/rostros${sheet}.webp);--row:${row*100/3}%;--look:${col*100/3}%"></span>`
  }
  // Dirección de voz. Se conserva la interpretación al recuperar una llamada.
  function turn(who,text,age,mood=Cast.emotion(text)){
    const mine=who==='Yo'
    return `<div class="speech${mine?' mine':''}"><b>${html(mine?s.name:who)}</b>${Dubbing.mark(who,text,age,text,mood)}</div>`
  }
  function head(c){
    const who=c.who,p=Bonds.profile(s,who)
    return `<div class="caller">${face(who,G.age(s))}<div><strong>${who}</strong><small>${Bonds.people[who][0]} · ${p.state}</small></div>${audioButton()}</div>`
  }
  function ring(c){
    const timed=[11,29,32].includes(c.n)
    modal(c.who,`<div class="incoming">
      <div class="pulse">${face(c.who,G.age(s))}</div>
      <b>${Bonds.people[c.who][0]} · ${Bonds.profile(s,c.who).state}</b>
      <p>Si no contestas, podrás escuchar su nota de voz en Mi móvil.</p>
      ${timed?'<label><input id="pressure" type="checkbox"> Responder en 20 s o pasar al buzón</label>':''}
      <div class="call-keys">${btn('call-'+c.n+'-2','Al buzón','secondary')}${btn('call-'+c.n+'-answer',icon('phone',18)+'Contestar','primary')}</div>
    </div>`,'Llamada entrante · '+G.age(s)+' años')
    Atmosphere.cue('phone')
  }
  function countdown(c){
    const meter=$('time-left')
    let last=performance.now(),left=20000
    const clock=setInterval(()=>{
      if(!meter.isConnected||!dialog.open||Bonds.pending(s)!==c)return clearInterval(clock)
      const now=performance.now()
      if(!document.hidden&&!$('film')&&!$('mobile')&&!dialog.querySelector('.speaking,.listen-all[aria-pressed=true]'))left-=Math.min(300,now-last)
      last=now
      meter.textContent=Math.max(0,Math.ceil(left/1000))+' s'
      if(left<=0){clearInterval(clock);handle(c.n,'2')}
    },200)
  }
  function handle(n,action){
    const c=Bonds.pending(s)
    if(!c||c.n!==n)return
    const who=c.who,age=G.age(s)
    if(action==='answer'){
      const timed=$('pressure')?.checked
      const choices=c.answers.map(([,text],i)=>btn('call-'+n+'-'+i,'<strong>'+html(text)+'</strong>'+icon('chevron-right',17),'choice')).join('')
      modal(c.title,`<div class="handset">${head(c)}
        <div class="exchange">${turn(who,Bonds.opening(s,c),age,Bonds.direction(s,c))}</div>
        <div class="turn-label">¿Qué le dices? ${timed?'<span id="time-left">20 s</span>':''}</div>
        ${choices}</div>`,'En línea · '+Mobile.day(n))
      if(timed)countdown(c)
      return
    }
    const change=G.respond(s,n,+action)
    save();render()
    const {state,log}=Bonds.profile(s,who),m=log.find(x=>x.call&&x.n===n)
    const shifts=m.diff.map((v,k)=>v?Bonds.axes[k]+' '+(v>0?'+':'')+v:'').filter(Boolean)
    const content=m.say?`<div class="exchange">${turn('Yo',m.say,age,m.delivery)}${turn(who,m.line,age,m.response)}</div>`:
      `<p>Has recibido una nota de voz de ${who}. Podrás volver a escucharla en Mi móvil → Mensajes → Personas y voces.</p>`
    modal(m.say?c.title:'Llamada perdida',`<div class="handset">${head(c)}${content}
      <div class="bond-receipt"><strong>${state}</strong><div>${shifts.join(' · ')}</div>
      ${Object.keys(change).length?'<div class="effects">'+effects(change)+'</div>':''}</div>
      ${m.say?'':btn('phone-voices','Escuchar en el buzón','secondary full')}
      ${btn('continue','Continuar la historia '+icon('arrow-right',18),'primary full')}</div>`,
      'Fin de llamada · '+Mobile.day(n))
  }
  function inbox(button){
    const profiles=Object.keys(Bonds.people).map(who=>({who,...Bonds.profile(s,who)}))
    profiles.sort((a,b)=>(b.log.at(-1)?.n||0)-(a.log.at(-1)?.n||0))
    return button('messages',icon('arrow-left',17)+'Mensajes','back-voices')+
      '<p class="voice-help">Abre una ficha para escuchar las llamadas y notas de voz. Cada recuerdo conserva la voz de entonces.</p>'+
      profiles.map(({who,values,state,log},i)=>{
        const stats=Bonds.axes.map((axis,j)=>`<div class="bond-axis">${axis}<meter min="0" max="100" value="${values[j]}"></meter><b>${values[j]}</b></div>`).join('')
        const timeline=log.reverse().map(m=>{
          const age=Story.ageAt(m.n)
          return `<div class="recollection${m.call?' handset':''}"><small>${age} años · ${Mobile.day(m.n)} · ${m.say?m.call?'Llamada':'Conversación':'Nota de voz'}</small>
            <h4>${m.title}</h4>
            ${m.say&&m.call?turn(who,m.opening,age,m.mood):''}
            ${m.say?turn('Yo',m.say,age,m.delivery):''}${turn(who,m.line,age,m.response)}</div>`
        }).join('')
        return `<details class="dossier" name="personas"${!i&&log.length?' open':''}>
          <summary>${face(who,G.age(s))}<span><b>${who}</b><small>${state} · ${log.length} ${log.length===1?'recuerdo':'recuerdos'}</small></span>${icon('chevron-right',18)}</summary>
          <div class="bond-body"><p>${Bonds.people[who][1]}</p>${stats}
          ${timeline||'<p>Todavía no hay recuerdos compartidos.</p>'}</div></details>`
      }).join('')
  }
  return {ring,handle,inbox,face}
})()
