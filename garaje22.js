// Interfaz de La memoria del asfalto. Una intención por pantalla, también en vertical.
const Vista22=(()=>{
 const A=Asfalto,H=Cronicas,E=Era,T=Tramas
 const b=(a,t,c='secondary full')=>btn('r-'+a,t,c)
 const row=(t,v)=>`<div class="r22-row"><span>${t}</span><b>${v}</b></div>`
 const active=()=>A.active(s),soft=()=>!!Aventura.pref.soft,track=()=>G.trackId(s)
 const label=(k,n)=>String.fromCharCode(65+k)+(n?' · '+n:'')
 const zone=j=>A.zone(track(),j)
 const sec=ms=>(ms>0?'+':ms<0?'−':'')+Timing.seconds(Math.abs(ms))
 const where=()=>Gloria.day(E.now(s))+' · '+G.track(s)[0]
 const art=i=>`<div class="r22-art" aria-hidden="true"><div style="--rx:${i%4*100/3}%;--ry:${Math.floor(i/4)*100/3}%"></div></div>`
 const shot=i=>`<div class="r22-art r22-box" aria-hidden="true"><div style="--rx:${i%3*50}%;--ry:${Math.floor(i/3)*50}%"></div></div>`
 const title=(t,sub)=>`<div class="r22-eyebrow">${sub}</div><h3 class="r22-title">${html(t)}</h3>`
 const cue=(i,y=G.age(s))=>{const [who,text]=T.cues[i];return Aventura.speech(who,text,false,Cast.emotion(text),y)}
 const voice=(actor,line,alt=false,mood=Cast.emotion(line),y=G.age(s))=>`<div class="r22-voice" ${alt?'data-bis':''}>${Aventura.face(actor,y,mood)}<div><b>${actor==='Yo'?html(s.name):html(actor)}</b>${Dubbing.mark(actor,line,y,line,mood)}</div></div>`
 const pair=(left,right)=>`<section class="r22-layout"><div class="r22-side">${left}</div><div class="r22-main">${right}</div></section>`
 const action=(a,t,note='',idx=null,selected=false)=>b(a,(idx!==null?' <i>'+String(idx+1).padStart(2,'0')+'</i>':'')+'<span><b>'+html(t)+'</b>'+(note?'<small>'+html(note)+'</small>':'')+'</span>'+icon(selected?'check':'chevron-right',18),'r22-action'+(selected?' selected':''))
 const badges=(values)=>`<div class="r22-badges">${values.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`
 const btnNext=(text='Continuar')=>btn('continue',text+icon('chevrons-right',18),'primary full')
 function persist(fn){save();render();if(fn)fn()}
 const explain=['El box elige el reglaje. El día se puede organizar automáticamente y en pista se destacan los duelos clave.','Reparte tu día, sigue el consejo de Berto o compara tandas. En directo tomas las decisiones de carrera.','Control manual de reglajes, piezas, datos por curva y desgaste de ambos flancos. Puedes delegar una sesión concreta.']
 const begin=()=>`<label>Experiencia de juego<select name="experience">${A.modes.map((v,i)=>`<option value="${i}" ${i===1?'selected':''}>${v}</option>`).join('')}</select></label><p class="note" id="r22-desc">${explain[1]}</p>`
 function options(){
   const x=s.road
   if(!x)return ''
   return '<h3>Experiencia de juego</h3><div class="r22-choices">'+A.modes.map((m,i)=>`<button aria-pressed="${x.mode===i}" data-do="r-mode-${i}">${m}</button>`).join('')+'</div><p class="note">'+explain[x.mode]+' Puedes cambiar sin reiniciar tu historia.'+(!active()?' La ronda que tenías abierta mantiene sus reglas hasta terminar.':'')+'</p>'
 }
 const desk=()=>H.next(s,track(),soft())
 function strip(){
   const x=s.road
   if(!x)return ''
   const name=A.style(s),fresh=active()&&x.week.n===E.now(s)
   return `<section class="r22-strip" aria-label="Mi carrera">
     ${b('pilot',icon('activity',18)+'<span>Mi preparación<small>'+(name<0?'Estilo en formación':A.styles[name])+'</small></span>','')}
     ${b('lab',icon('wrench',18)+'<span>Mi box<small>'+(fresh&&x.week.runs.length?x.week.runs.length+' tandas · '+label(x.week.selected):'Reglajes y rivales')+'</small></span>','')}
     ${b('life',icon('message-circle',18)+'<span>Mi entorno<small>'+(x.letters.length?'Mensajes · '+x.letters.length:'Historias personales')+'</small></span>','')}
     ${b('cinema',icon('history',18)+'<span>Sala de cine<small>Repeticiones y documentales</small></span>','')}
   </section>`
 }
 function playScene(p){
   const {id,k,who,title:t,intro,previous,line,answer,alt}=p
   const age=G.age(s),stage=['Primer encuentro','Tu respuesta','Tiempo después','Un respiro'][k]
   const shot=k===3?' <div class="r22-quiet">'+Aventura.art(p.art)+'</div>':art(id)
   let extra=(id===2&&k===1&&s.phase==='result')?'<p>'+html(position(s.history.at(-1)))+' · '+G.track(s)[0]+'</p>':''
   const member=(r,v)=>id===3?v.m[0]===2&&r.circuit===track():id===2?v.name==='Nico Weber':id===10&&v.m[0]===0
   if(k!==3&&[2,3,10].includes(id)){
      const n=s.history.findLastIndex(r=>r.reels?.some(v=>member(r,v)))
      if(n>=0){
        if(id===10&&k===1&&H.at(s,10).picks[0]===0)extra+=voice(...T.cues[38])
        const r=s.history[n],idx=r.reels.findLastIndex(v=>member(r,v))
        extra+=b('cinema-race-'+(n+1)+'-'+idx,'▶ '+(id===10?'Enseñarle la curva':id===3?'Recordar la caída':'Volver a la curva con Nico')+' · '+Gloria.day(n+1))
      }
   }
   const details=title(t,stage+' · '+age+' años')+'<p>'+html(intro)+'</p>'+extra+(previous?'<p class="r22-past">Dijiste «'+html(previous)+'»</p>':'')
   const left=shot+voice(who,line,alt,k===3?'calma':k===2&&id===2&&H.at(s,2).picks[1]?'decepción':Cast.emotion(line))
   const hints=id===2&&k===0?['Compartes la frenada y aprendes su salida.','Conservas tus referencias.']:id===2&&k===1?['Respetas una confidencia.','Haces pública la conversación.']:[]
   const choose=answer.map((x,i)=>action('say-'+id+'-'+k+'-'+i,x,hints[i],i)).join('')
   modal(k===3?'A puerta cerrada':k===1&&id===2?'En el pasillo de prensa':'La memoria del asfalto',pair(left,details+
       (choose||b('say-'+id+'-'+k+'-0',k===3?'Guardar este instante':'Guardar el recuerdo','primary full'))+
       (k<2?b('defer-'+id+'-'+k,'Seguir sin responder','link r22-link'):'')),where())
 }
 function receipt(){
   const w=s.road.week,f=w.follow
   const p=Tramas.book[f.id],c=H.at(s,f.id),i=c.picks[f.k]??0
   const left=art(f.id)+(f.k<2?voice('Yo',H.historyLine(c,f.k)):'')
   const t=f.k===0?'Lo que queda':f.k===1?'Tus palabras':'El recuerdo'
   const echo=f.k===1&&f.id===0?(H.route(c)===0?41:[1,2].includes(H.route(c))?42:null):null
   const right=title(p.title,t)+(f.k===0?voice(c.who,(i?p.b:p.a)[1]):echo!=null?voice(...T.cues[echo]):'')+'<p>'+html(f.info||'Vuestras palabras se guardan en Mi entorno.')+'</p>'+
      b('read','Continuar'+icon('chevrons-right'),'primary full')
   modal(t,pair(left,right),where())
 }
 function intercept(){
   if(!active()||!['practice','result'].includes(s.phase))return false
   const w=s.road.week
   if(w.follow&&w.follow.phase===s.phase){receipt();return true}
   const p=desk()
   if(p&&(s.phase==='result'||p.id===0&&p.k!==3||Director.day(s).done||s.health<65)){playScene(p);return true}
   if(s.phase==='practice'&&Director.day(s).done&&A.canWork(s)&&!w.lock&& !w.appointment&&rendezvous()){
     modal('Tu palabra',pair(art(2)+voice(...T.cues[20]),title('El viernes prometido','Nico Weber')+'<p>El equipo te espera en el box. En el muro hay un casco azul y un hueco libre a su lado.</p>'+rendezvous()+b('miss','Entrar al box sin parar')),where());return true
   }
   if(s.phase==='practice'&&!w.lock&&A.canWork(s)&&Director.day(s).done){
     if(s.road.mode===0){A.care(s,track());A.ready(s,track(),true);save();return false}
     lab();return true
   }
   return false
 }
 function life(){
   const x=s.road,p=desk(),n=E.now(s),a=x.apology,c=H.at(s,2)
   const activeStories=x.chapters.map(c=>{
    const t=T.book[c.id],k=c.picks.length
    const receipt=c.closed?t.ends[H.route(c)]:c.paused?'Vuestras vidas han tomado caminos distintos.':'Volverá cuando se den las condiciones.'
    return `<details class="r22-memory"><summary>${html(t.title)} · ${c.closed?'Resuelta':c.paused?'En pausa':k+' de 3'}</summary>
       ${art(c.id)}<p>${html(c.who)} · ${Gloria.day(c.dates[0])}</p>
       ${c.picks.map((_,j)=>'<p>'+html(j===0?t.open:(c.picks[0]?t.right:t.left)[0])+'</p>'+voice('Yo',H.historyLine(c,j),false,'calma',E.age(s,c.dates[j]))).join('')}
       ${c.closed?voice(t.closing||c.who,receipt,false,Cast.emotion(receipt),E.age(s,c.dates[2])):'<p>'+receipt+'</p>'}
       <small>Lo saben · ${c.known.map(html).join(' · ')}</small></details>`
   }).reverse().join('')
   const repair=c?.closed&&c.picks[1]===1&&!a&&n+2<=E.total(s)&&['practice','result'].includes(s.phase)?action('sorry','Llamar a Nico','Disculparme por haber hablado con la prensa.'):a&&!a.resolved&&!a.met?
     (n===a.due-1&&A.canWork(s)&&!x.week.runs.length?action('meet','Esperar a Nico en el muro','Cumplir tu palabra · −3 energía'):n===a.due-1?'<p>La cita era antes de salir a pista. Nico sigue esperando noticias.</p>':'<p>El próximo viernes tienes una cita en el muro.</p>'):''
   modal('Mi entorno',pair(art(2)+badges([['Historias',x.chapters.length],['Recuerdos',x.quiet.length],['Nico',x.trust+'/100']])+
    (p?action('scene',p.title,'Hablar con '+p.who):'')+repair+btnNext('Volver a mi historia'),
     '<h3>Mensajes</h3>'+(x.letters.length?'<div class="r22-mail">'+x.letters.map(l=>'<article><small>'+Gloria.day(l.n)+' · '+(l.open?'Prensa':'Privado')+'</small><b>'+html(l.who)+'</b><p>'+([43,44].some(i=>T.cues[i][1]===l.text)?Dubbing.mark(l.who,l.text,E.age(s,l.n)):html(l.text))+'</p></article>').join('')+'</div>':'<p>Cuando alguien tome una decisión fuera del circuito, aquí podrás leer su mensaje.</p>')+
     '<h3>Historias personales</h3>'+(activeStories||'<p>La primera historia podrá aparecer tras tu debut.</p>')+
     (x.quiet.length?'<h3>Pequeños recuerdos</h3>'+x.quiet.map(([n,i,actor])=>'<details class="r22-memory"><summary>'+Gloria.day(n)+' · '+T.quiet[i][0]+'</summary>'+voice(actor,T.quiet[i][3],false,'calma',E.age(s,n))+'<p>'+T.quiet[i][4]+'</p></details>').join(''):'')+btn('v-people','Todos mis vínculos','secondary full')),where())
 }
 function pilot(){
   const x=s.road,w=x.week,st=A.style(s),high=Math.max(10,...x.skill),scar=A.bestZone(s,track())
   const editable=active()&&s.phase==='practice'&&!s.beat&&!s.world.now&&w.work==null&&!w.runs.length&&!desk()&&!w.follow&&Director.day(s).done
   const bars=(values,labels,max)=>values.map((v,i)=>`<div class="r22-meter"><span>${labels[i]}</span><meter min="0" max="${max}" value="${v}"></meter><b>${v}</b></div>`).join('')
   const tips=['Más fuerza, con fatiga inmediata.','Más estabilidad en cambios de dirección.','Recuperas descanso y energía.','Descargas ambos grupos musculares.','Vuelves a mirar la salida de '+scar.name+'.']
   const drills=A.workouts.map((q,i)=>i<2&&(!A.canWork(s)||s.energy<9||x.body[i]>76)?'':action('train-'+i,q,tips[i]+(i<2?' −8 energía.':''))).join('')
   modal('Mi preparación',pair(shot(w?.work===4?5:w?.work===2||s.health<65?4:3)+title(st<0?'En formación':A.styles[st],'Tu estilo en pista')+
    bars(x.skill,A.styles,high)+'<p>El estilo cambia con tus decisiones de carrera. Los puntos más recientes pesan más al inicio de cada temporada.</p>'+
    (x.fear[scar.id]?row('Miedo en '+scar.name,x.fear[scar.id]+'/100')+voice(...T.cues[39]):'')+(x.body[0]>63?voice(...T.cues[37]):s.health<65?voice(...T.cues[6]):'')+btn('g-health','Centro médico','secondary full'),
    '<h3>Fatiga acumulada</h3>'+bars(x.body,['Antebrazos','Cuello y tronco','Falta de sueño'],100)+badges([['Fuerza',x.strength[0]],['Estabilidad',x.strength[1]],['Energía',s.energy]])+
    (editable?'<p>Una actividad antes de la primera tanda. El entrenamiento no sustituye al alta médica.</p>'+drills:'<p>'+(w?.work!=null?'Hoy has elegido '+A.workouts[w.work].toLowerCase()+'.':'Podrás entrenar antes de la primera tanda, al cerrar las conversaciones pendientes.')+'</p>')+btnNext()),where())
 }
 function rivals(){
   const list=Array.from({length:11},(_,j)=>{
     const r=A.driver(s,j+1)
     const learned=[0,1,2].flatMap(k=>{const z=zone(k),v=A.reading(s,r.key,z)
       return v[0]||v[1]?[z.name+' · '+v[0]+' por dentro y '+v[1]+' cruces']:[]})
     return '<details class="r22-memory"><summary>'+html(r.name)+' · '+A.types[r.type]+'</summary><p>'+[
       'Aprovecha la lluvia para frenar en las zonas limpias.','Apura hasta el vértice y protege el interior.','La presión le puede pasar factura al defender.',
       'Suele levantar antes la moto para acelerar.','Conserva goma para la última vuelta.','Busca el exterior si la curva deja espacio.'
     ][r.type]+'</p><small>'+(learned.length?'Recuerda tus ataques en '+learned.join(' · '):'Sin referencias tuyas recientes en este trazado.')+'</small></details>'
   }).join('')
   return '<h3>Rivales de esta temporada</h3>'+list
 }
 function returnToTrack(){
   if(!active()||s.phase!=='practice')return ''
   const id=track(),memory=r=>r.circuit===id&&r.reels?.some(match)
   const match=v=>v.m[0]===0||v.m[0]===1||v.m[0]===2&&!soft()
   const n=s.history.findLastIndex(memory)
   if(n<0)return ''
   const r=s.history[n],idx=r.reels.findLastIndex(match),v=r.reels[idx]
   const name=A.zone(id,v.m[2]%3).name
   const text=v.m[0]===2?'La caída en '+name:(v.name?'Con '+html(v.name)+' en ':'Duelo en ')+name
   return b('cinema-race-'+(n+1)+'-'+idx,'▶ '+text+' · T'+r.season,'link r22-link')
 }
 function circuit(){
   const x=s.road
   modal('Leer la pista',pair(([12,18,20].includes(track())?art(12):shot(6))+title(G.track(s)[0],G.track(s)[1])+
    [0,1,2].map(j=>{
      const z=zone(j)
      return row('S'+(j+1)+' · '+z.name+'<small>Curva '+z.turn+' · '+(z.left?'Izquierda':'Derecha')+' · '+A.focus[z.kind]+'</small>',(x.fear[z.id]?'Miedo '+x.fear[z.id]+' / 100':z.room>260?'Ancha':'Técnica'))
    }).join('')+returnToTrack()+btn('v-track','Cuaderno de pista','secondary full')+btnNext(),rivals()),where())
 }

 const presets=['De serie','Frenada','Curva','Tracción','Recta']
 function compare(w){
   const ref=w.runs[0],run=w.runs[w.selected],best=Math.min(...w.runs.map(r=>r.ms))
   const pick=w.runs.map((r,j)=>`<button data-do="r-select-${j}" ${w.lock?'disabled':''} aria-pressed="${j===w.selected}">
      <b>${label(j)} · ${chrono(r.ms)}</b><small>${r.ms===best?'Mejor · ':''}${j?sec(r.ms-ref.ms):'Referencia'}</small></button>`).join('')
   const a=ref.laps.indexOf(ref.ms),b=run.laps.indexOf(run.ms)
   const splits=run.data.map((col,i)=>{
     const diff=col[b]-ref.data[i][a]
     return row('S'+(i+1)+' · '+zone(i).name+'<small>'+A.focus[zone(i).kind]+'</small>',Timing.seconds(col[b])+
       (w.selected?'<small class="'+(diff<0?'plus':diff>0?'minus':'')+'">'+sec(diff)+'</small>':''))
   }).join('')
   const more=w.runs.map((r,i)=>'<div class="r22-ref"><b>'+label(i)+' · '+A.parts[r.part]+'</b><p>'+r.conf.map((q,j)=>A.settings[j]+' '+(q>0?'+':'')+q).join(' · ')+'</p>'+
      r.laps.map((v,j)=>row('Vuelta '+(j+1)+'<small>'+r.data.map(col=>(col[j]/1000).toFixed(3).replace('.',',')).join(' / ')+'</small>',chrono(v))).join('')+'</div>').join('')
   return '<div class="r22-runs">'+pick+'</div>'+title('Tanda '+label(w.selected)+' · '+A.parts[run.part],'Mejor vuelta frente a la A')+splits+
      '<details class="r22-memory" '+(s.road.mode===2&&innerWidth>780?'open':'')+'><summary>Ver las '+(w.runs.length*3)+' vueltas y los reglajes</summary>'+more+'</details>'
 }
 function banner(){
   const w=s.road?.week
   if(!active()||!w?.runs.length)return ''
   const r=w.runs[w.selected]
   const delta=r.ms-w.runs[0].ms
   const auto=w.delegated&&s.phase==='practice'
   const explanation=auto?'<p class="note">'+(s.road.mentor?'Nota del taller':'El box')+' · '+(delta<0?
     'La '+label(w.selected)+' recorta '+Timing.seconds(-delta)+' por vuelta frente a la A.'+(r.part?' Montamos '+A.parts[r.part].toLowerCase()+'.':''):
     'Nos quedamos con la referencia. Ninguna de las otras tandas ha sido más rápida.')+'</p>':''
   return explanation+b('lab','Tanda '+label(w.selected)+' · '+(w.delegated?'Elegida por el box':'Tu reglaje')+' · '+sec(delta))+(auto?returnToTrack():'')
 }
 function settings(w){
   const run=w.runs[w.selected],work=w.diagnosis??run.symptom
   const defaultConf=w.runs.length===1?A.presets[work+1]:run.conf
   const controls=A.settings.map((t,i)=>`<label>${t}
      <select id="r22-set${i}">${[-2,-1,0,1,2].map(n=>`<option value="${n}" ${n===defaultConf[i]?'selected':''}>${n>0?'+':''}${n}</option>`).join('')}</select>
     </label>`).join('')
   const part=s.level>=2?'<label>Pieza de prueba<select id="r22-part">'+A.parts.map((a,i)=>'<option value="'+i+'" '+(i===run.part?'selected':'')+'>'+a+'</option>').join('')+'</select></label>':''
   return '<h3>Preparar la '+label(w.runs.length)+'</h3><div class="r22-choices">'+presets.map((a,i)=>b('preset-'+i,a,'r22-tab')).join('')+
    '</div><details class="r22-memory" '+(s.road.mode===2?'open':'')+'><summary>Ajuste fino</summary><div class="r22-control">'+controls+'</div>'+
    '<p>Los extremos penalizan al resto de la vuelta. Cambia una cosa cada vez para aislar su efecto.</p></details>'+part+
    b('test','Probar '+label(w.runs.length)+' · 3 vueltas · '+(w.shared&&w.runs.length===1?'Sin coste':'−2 energía'))
 }
 function lab(){
   const x=s.road,w=x.week
   if(!active()||!w)return circuit()
   const access=A.canWork(s)&&Director.day(s).done&&!w.follow&&!desk()
   const open=access&&!w.lock,ref=w.runs[0],prior=w.runs.at(-1),scar=A.bestZone(s,track())
   if(!open&&!ref){
     const reason=s.phase!=='practice'?'Los ensayos se abren el viernes entre tu rutina y la última tanda de libres.':
      !A.canWork(s)?'El box te espera cuando terminen las conversaciones y tengas el alta para competir.':'Termina la conversación y organiza tu día antes de salir a pista.'
     return modal('Mi box',pair(art(13)+title(G.track(s)[0],'Viernes · Entrenamientos libres'),'<p>'+reason+'</p>'+btnNext()+b('circuit','Curvas y rivales')+btn('g-garage','Desarrollo y mercado','secondary full')),where())
   }
   const hint=ref?.symptom??A.hint(s,track())
   const z=[0,1,2].map(zone).find(q=>q.kind===Math.min(hint,2))
   const note=['Te cuesta meter la moto justo al soltar la maneta.','Llegas bien al vértice, pero tienes que corregir dos veces.','Notas que la rueda trasera se mueve cuando aprietas el puño.','La moto deja de empujar antes del cartel de frenada.'][hint]
   const selected=w.runs[w.selected]
   const locked=!open,hasTime=w.runs.length<4&&(s.energy>=3||w.shared&&w.runs.length===1)
   const intro=G.age(s)<15?'Papá traza una línea de tiza. Tu primera tanda será la referencia.':'El equipo prepara una tanda de referencia. Después podrás comparar hasta tres configuraciones más.'
   const state=locked?'Montamos la '+label(w.selected):!ref?'Primera salida':w.correct?'El diagnóstico encaja':w.correct===false?'Dos lecturas de la moto':'Qué has sentido'
   const first=G.age(s)<15?[5,28,29][s.round%3]:s.level>=2&&w.shared?32:[30,33,40,31][s.round%4]
   const say=x.mentor?17:!ref?first:locked?w.selected===0&&w.runs.length>1?25:w.selected===w.runs.length-1&&w.selected>0&&selected.ms<ref.ms?26:27:
      w.runs.length>1?2:w.diagnosis!=null?w.correct?23:24:x.fear[scar.id]>20?4:[0,21,1,22][hint]
   const diagnosis=ref?'<p><b>'+z.name+'</b> · '+note+'</p>'+(w.diagnosis!=null?'<p class="r22-past">'+(w.correct?'El equipo confirma tu lectura. Ganas 2 de afinidad y mejoras la puesta a punto.':'Tu lectura y los datos difieren. El box señala '+A.settings[hint].toLowerCase()+'. Puedes comprobarlo en los tiempos.')+'</p>':''):'<p>'+intro+'</p>'
   const left=(!ref?shot(G.age(s)<15?0:G.age(s)<19?1:2):'')+title(state,(x.mentor?'Mensaje desde el taller':'Viernes · Sesión técnica'))+
       '<div class="exchange">'+cue(say)+'</div>'+badges([['Energía',s.energy],['Tandas',w.runs.length+' / 4'],['Fatiga',Math.round(A.strain(s))+' %']])+
       (ref?compare(w):diagnosis+returnToTrack())+(w.shared?'<p>La otra moto debe probar la misma pieza. La primera comparación de hoy va por cuenta de la fábrica.</p>':'')+(w.duo===1?'<p>Nico te ha pasado su referencia de aceleración.</p>':'')+
       Jornada.more('Preparación y circuito','<div class="r22-box-links">'+(!ref&&w.work==null?b('pilot','Entrenar o recuperar antes de salir'):'')+b('circuit','Curvas y rivales')+'</div>')
   const finish=ref?b('lock','Montar '+label(w.selected)+' y seguir'+icon('chevrons-right',18),'primary full'):''
   let right=''
   if(locked)right=art(14)+title(chrono(selected.ms),'Mejor vuelta con tu reglaje')+'<p>'+(w.delegated?'El box ha elegido la '+label(w.selected)+' por su tiempo. '+(w.selected?'Gana '+Timing.seconds(ref.ms-selected.ms)+' frente a la A.':'La referencia de serie sigue siendo la más rápida.'):'Mantenemos tu elección.')+' El reglaje se conserva para la clasificación y la carrera.</p>'+btnNext()+btn('g-data','Telemetría','secondary full')
   else if(!ref)right=Jornada.steps(1)+title('¿Quién ajusta la moto?',G.track(s)[0])+'<p>Primero fijamos el reglaje. Después elegirás qué practicar en la última tanda de libres.</p>'+
      action('delegate','Que se encargue el equipo','El box compara dos tandas y monta la más rápida.')+action('test','Quiero probar la moto','Da tres vueltas y cuéntale al equipo qué notas.')
   else if(w.diagnosis==null)right=diagnosis+'<h3>¿Qué le dices al equipo?</h3>'+A.diagnoses.map((d,i)=>action('report-'+i,d,'',i)).join('')+b('delegate','Que elija el box')+finish
   else right=diagnosis+(hasTime?settings(w):'<p>La sesión de pruebas ha terminado. Elige la tanda con la que quieres quedarte.</p>')+
       (prior&&w.runs.length>1?'<p class="note">La última salida ha sido '+sec(prior.ms-ref.ms)+' respecto a la A. Pulsa una tanda para elegirla.</p>':'')+finish+b('delegate','Que elija el box')
   modal(locked?'Hoja de tiempos':'Libres · El box',pair(left,right).replace('r22-layout','r22-layout r22-lab'+(!ref?' r22-first':'')),where())
 }
 function rendezvous(){
   const a=s.road?.apology
   return a&&!a.met&&!a.resolved&&a.due===E.now(s)+1&&!s.road.week.runs.length&&A.canWork(s)?action('meet','Nico te espera en el muro','Cumplir tu palabra · −3 energía'):''
 }
 function readings(){
   if(!active()||!s.week?.forecast)return ''
   const w=s.week,lap=G.laps(s),k=[0,Math.ceil(lap/2)-1,lap-1][w.log.length]*3
   const c=[0,1,2].map(j=>A.climate(s,track(),k+j,lap,w.forecast))
   const t=w.log.at(-1),v=t&&t.set===w.tyre?t.stock[0].map(Math.round):Curvas.rubber(w.tyre)
   const light=['Día','Atardecer','Noche','Amanecer'][c[0].light]
   if(s.road.mode===0)return '<p>'+light+' · '+(c.some(v=>v.wet)?'Hay agua en pista.':'El carril está seco.')+'</p>'
   const peak=c.indexOf(c.reduce((p,q)=>p.water>q.water?p:q))
   const note=c[peak].puddle?'Cuidado con el charco en '+zone(peak).name+'.':c[peak].water?'Busca la franja limpia en '+zone(peak).name+'.':'Compara la temperatura de las dos ruedas.'
   const tyres=([a,b,temp,tempB,left,right,backLeft,backRight])=>row('Delantera · '+temp+' °C<small>Izq. '+left+' % · Dcha. '+right+' %</small>',a+' %')+
      row('Trasera · '+tempB+' °C<small>Izq. '+backLeft+' % · Dcha. '+backRight+' %</small>',b+' %')
   return '<details class="r22-memory" '+(s.road.mode===2?'open':'')+'><summary>'+light+' · Del. '+v[0]+' % · Tras. '+v[1]+' %</summary>'+tyres(v)+
      c.map((d,i)=>row(zone(i).name+'<small>Agua fuera / dentro del carril</small>',d.water+' % / '+d.lane+' %')).join('')+
      '<p>'+note+'</p>'+(c.some(q=>q.lane<12&&q.water>16)?cue(3):'')+'</details>'
 }
 function handle(a){
   const [,cmd,...args]=a.split('-'),[i,k,pick]=args.map(Number)
   if($('mobile')?.open)$('mobile').close()
   const x=s.road,w=x?.week
   if(!x)return
   Atmosphere.cue('tap')
   if(cmd==='mode'){if(A.mode(s,i))return persist(showOptions);return}
   if(cmd==='pilot')return pilot()
   if(cmd==='life')return life()
   if(cmd==='circuit')return circuit()
   if(cmd==='lab')return lab()
   if(cmd==='cinema')return Cine22.open(...args)
   if(!active())return play()
   if(cmd==='scene')return play()
   if(cmd==='say'){
     const event=H.act(s,track(),i,k,pick,soft())
     if(!event)return play()
     if(!event.quiet)w.follow={id:i,k,phase:s.phase,info:event.info}
     return persist(play)
   }
   if(cmd==='defer'){H.decline(s,track(),i,k,soft());return persist(play)}
   if(cmd==='read'){delete w.follow;return persist(play)}
   if(cmd==='miss'){w.appointment=true;return persist(play)}
   if(cmd==='sorry'&&H.apologize(s))return persist(()=>modal('Otra oportunidad','<div class="exchange">'+cue(19)+cue(20)+'</div><p>Vuelve al muro el próximo viernes. Pedir perdón no basta para recuperar la confianza.</p>'+btnNext(),where()))
   if(cmd==='meet'&&H.meet(s))return persist(()=>modal('Junto al muro',art(2)+'<div class="exchange">'+cue(18)+'</div><p>Pasa unos minutos en silencio. Esta vez has venido.</p>'+btnNext(),where()))
   if(cmd==='preset'&&A.presets[i]){
     A.presets[i].forEach((q,j)=>$('r22-set'+j).value=q)
     for(const el of dialog.querySelectorAll('.r22-tab'))el.setAttribute('aria-pressed',el.dataset.do===a)
     return
   }
   if(!Director.day(s).done||desk()||w.follow)return play()
   if(cmd==='train'&&A.work(s,track(),i))return persist(pilot)
   if(cmd==='test'){
     const conf=w.runs.length?A.settings.map((_,j)=>Number($('r22-set'+j).value)):A.presets[0]
     const part=Number($('r22-part')?.value||0)
     if(!A.stint(s,track(),conf,part))return lab()
     return persist(lab)
   }
   if(cmd==='report')A.report(s,track(),i)
   if(cmd==='select')A.select(s,i)
   if(cmd==='lock'||cmd==='delegate'){A.ready(s,track(),cmd==='delegate');return persist(play)}
   persist(lab)
 }
 return {begin,options,explain,strip,intercept,life,lab,circuit,pilot,banner,rendezvous,readings,handle,art,shot,title,row,b,voice,pair,action,badges,sec}
})()
