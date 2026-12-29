// Conocimiento local. Un rumor solo sale de una escena si alguien lo comunica.
// Las decisiones que cambian la siguiente tanda se resuelven antes de entrar al box.
const Cronicas=(()=>{
 const A=typeof module==='undefined'?Asfalto:require('./asfalto')
 const E=typeof module==='undefined'?Era:require('./era')
 const T=typeof module==='undefined'?Tramas:require('./tramas')
 const {now,rounds,age,clamp,draw,total}=E
 const intense=[2,3,5]
 const at=(s,id)=>s.road?.chapters.find(x=>x.id===id)
 const person=(name,s,c)=>name==='Pareja'?c?.who||s.partner:name
 const knows=(c,who)=>!!c?.known.includes(who)
 const route=c=>c.picks[0]*2+c.picks[1]
 const isFree=s=>A.active(s)&&!s.live&&!s.beat&&!s.world.now&&['practice','result'].includes(s.phase)
 function tell(s,who,text,topic,open=false){
   const item={n:now(s),who,text,topic,open}
   s.road.letters.unshift(item)
   if(open)E.bulletin(s,text)
   return item
 }
 function announce(s,c,who){
   if(!knows(c,who))c.known.push(who)
 }
 // Algunas decisiones del entorno tienen lugar aunque el piloto no vuelva a abrir el teléfono.
 function calendar(s){
   if(!A.active(s))return
   const x=s.road,n=now(s)
   for(const c of x.chapters){
     if(c.closed||c.paused)continue
     if([4,7].includes(c.id)&&c.who!==s.partner){
       c.paused=true
       tell(s,c.who,'Ahora que hemos cambiado de planes, guardaré nuestra conversación.',c.id)
       continue
     }
     if(c.picks.length===1&&!c.moved&&n>c.dates[0]){
       const a=c.picks[0],items=[
         ['Papá',a?'Tu madre ha escrito a otras familias del paddock.':'He preguntado por el turno de noche sin decírtelo. Hoy prefiero que lo sepas.'],
         ['Marta','He pedido las fechas de todas las ofertas. Ya tengo la carpeta.'],
         ['Nico Weber','En la siguiente tanda buscaré mi propia referencia.'],
         ['Cruz','Hoy he caminado hasta esa curva. Te mando una foto de la salida.'],
         [c.who,'He cambiado los turnos de casa. Necesito que hablemos del siguiente viaje.'],
         ['Ari','Tengo el sábado libre. He dejado las llaves de la bici donde siempre.'],
         ['Berto','Las dos hojas de tiempos están en la puerta del camión.'],
         [c.who,'He aceptado el puesto. El lunes tengo que estar allí.'],
         ['Berto','He tomado una decisión sobre el taller. Quiero contártela yo.'],
         ['Inés','Acabo de salir de la emisora. Seguimos preparando la respuesta.'],
         ['Piloto','Me han dado otra mañana de pruebas. Esta vez voy a entrar sin mirar tu crono.'],
         ['Papá','He limpiado la furgoneta. Voy a llevar la caja conmigo.']
       ]
       const [who,line]=items[c.id]
       c.moved=true
       if(c.id!==2)tell(s,who,line,c.id)
     }
   }
   if(x.apology&&n>=x.apology.due&&!x.apology.resolved){
      x.apology.resolved=true
      if(x.apology.met){
        x.duo=true;x.trust=clamp(x.trust+16)
        tell(s,'Nico Weber','He visto que me esperabas en el muro. Si quieres, mañana nos turnamos otra vez.',2)
      }else tell(s,'Nico Weber','Te esperé en el muro. Aún no estoy listo para compartir mis tiempos.',2)
   }
   if(s.round===0&&s.season>1){
     const key=draw(s,8019,5),a=age(s)
     const notices=[
      ['Mamá','Este año he cambiado mis turnos. Por fin puedo elegir a qué carreras ir.'],
      ['Inés',a<18?'Estoy aprendiendo a grabar el sonido de las motos desde la grada.':'Me han dado mi propio espacio en la radio del barrio.'],
      ['Ari',a<18?'Han abierto una escuela de música cerca de casa. He pedido una plaza.':'Toco el viernes y quiero ver a alguien conocido entre el público.'],
      ['Papá',a<20?'He preparado una caja de herramientas para prestarla en la escuela.':'Hoy he dejado el taller en manos de otra persona y me he ido a pescar.'],
      ['Cruz','Esta temporada voy a llevar a otra promoción de pilotos. Me han preguntado por tus primeras carreras.']
     ]
     const [who,line]=notices[key]
     if(!x.letters.some(item=>item.text===line))tell(s,who,line,-1)
   }
 }
 function eligible(s,id,track){
   const x=s.road,n=now(s),a=age(s),left=total(s)-n
   const scar=A.bestZone(s,track),pain=s.history.some(r=>r.fall?.zone===scar.id)
   if(id!==11&&left<4)return false
   if(id!==3&&!A.canWork(s))return false
   switch(id){
     case 0:return a<18
     case 1:return a>=18&&s.season>2
     case 2:return a>=14&&a<31&&s.world.grid.includes(2)&&!E.guest(s,s.world.grid.indexOf(2))
     case 3:return pain&&!!x.fear[scar.id]&&s.health>=65&&!E.grounded(s)
     case 4:return !!s.tour.born&&!!s.partner&&a<=s.tour.born+2
     case 5:return a>=16&&(s.mood<55||s.tour.mind[6]>53||a>=23)
     case 6:return s.level>=2&&a>=16
     case 7:return a>=20&&!!s.partner&&s.love>=40
     case 8:return a>=28
     case 9:return a>=16&&s.fans>=1000
     case 10:return a>=27
     case 11:return s.season===E.seasons(s)&&left>=2
   }
   return false
 }
 function scene(s,id,k){
   const p=T.book[id],c=at(s,id),second=c?.picks[0]===0?p.left:p.right
   const answer=k===0?[p.a[0],p.b[0]]:k===1?second.slice(1):[]
   const news=k===1&&c.moved&&s.road.letters.find(l=>l.topic===id&&l.n>c.dates[0]&&!l.open)
   return {id,k,title:p.title,who:person(k===1?p.second:k===2?p.closing||p.actor:p.actor,s,c),line:k===0?p.open:k===1?second[0]:p.ends[route(c)],answer,
     intro:k===0?p.setting:k===1?(id===2?'En el pasillo de prensa, Alma levanta el micrófono.':news?'Mensaje de '+news.who+' · «'+news.text+'»':'La conversación que quedó pendiente vuelve a tu día.'):
      id===2?'Nico ha escuchado tu respuesta a Alma. Por fin te envía una nota.':id===11?'Se ha acabado la última carrera de tu vida deportiva. Papá abre la caja.':'La última vez que hablasteis de esto fue en la ronda '+((c.dates[1]-1)%rounds(s)+1)+' de la temporada '+Math.ceil(c.dates[1]/rounds(s))+'.',
     partner:c?.who,previous:k?historyLine(c,k-1):'',alt:!!draw(s,80400+id*3+k,2)}
 }
 function historyLine(c,j){
   const p=T.book[c.id],i=c.picks[0]
   if(!j)return (i?p.b:p.a)[0]
   return (i?p.right:p.left)[1+c.picks[1]]
 }
 function next(s,track,soft=false){
   if(!isFree(s))return
   const n=now(s),x=s.road,w=x.week,post=s.phase==='result'
   if(!w||w.n!==n||n===1||w[post?'post':'read']||!post&&w.lock)return
   const allowed=i=>!soft||!intense.includes(i)
   const detective=at(s,2)
   if(post){
     if(detective?.dates[0]===n&&detective.picks.length===1&&allowed(2)&&!s.history.at(-1)?.skip)return scene(s,2,1)
     const last=at(s,11)
     if(n===total(s)&&last?.picks.length===2&&!last.closed)return scene(s,11,2)
     return
   }
   const priority=i=>i===11?0:i===4?1:i===3?2:3
   const open=x.chapters.filter(c=>allowed(c.id)&&!(c.id===11&&c.picks.length===2)&&!c.closed&&!c.paused&&c.due<=n&&
     (![4,7].includes(c.id)||s.partner===c.who)&&(![2,3,6,10].includes(c.id)||A.canWork(s)))
     .sort((a,b)=>priority(a.id)-priority(b.id)||a.due-b.due)
   const fresh=T.book.map((_,id)=>id).filter(i=>allowed(i)&&!at(s,i)&&eligible(s,i,track))
     .sort((a,b)=>priority(a)-priority(b)||draw(s,77320+a,999)-draw(s,77320+b,999))
   const first=fresh[0],wait=total(s)-n
   if(first===11)return scene(s,first,0)
   if(open.length){
     const t=open[0]
     if(t.id!==2||t.picks.length===1||track===t.track||n>=t.due+rounds(s))return scene(s,t.id,t.picks.length)
   }
   if(wait<2)return
   const latest=Math.max(0,...x.chapters.map(c=>c.dates.at(-1)),...x.quiet.map(a=>a[0]))
   if(first!=null&&(first===0||priority(first)<3||n-latest>=Math.max(1,Math.floor(rounds(s)/4))))return scene(s,first,0)
   if(n-latest<Math.max(1,Math.round(rounds(s)/4))||!A.canWork(s))return
   const quiet=T.quiet.map((_,i)=>i).filter(i=>!x.quiet.some(a=>a[1]===i)&&
     (i!==10||s.partner)&&(i!==8||[2,5,9,14,17,20].includes(track))&&(i!==1||age(s)<18)&&(i!==11||age(s)>=20))
   if(quiet.length&&draw(s,71099,5)<3){
     const i=quiet[draw(s,71098,quiet.length)],[title,art,actor,line,intro]=T.quiet[i]
     return {id:i,k:3,title,art,who:person(actor,s),line,intro,answer:[]}
   }
 }
 // Un cierre y una huella por cada par de decisiones, en el orden del libreto.
 const impact=[
  ['Papá ha rechazado el turno de noche. Descansáis juntos antes de salir.','El transporte compartido del club reduce el coste de cada viaje.','El calendario de turnos deja tiempo y dinero para la familia.','Papá vuelve de la grada con una foto tuya en la salida.'],
  ['Recuperas el dinero. Marta contrasta las fechas de tus próximas ofertas.','El coste de la revisión sale de tu saldo y la cláusula desaparece.','Negociar después de los libres te permite defender tus datos en persona.','Marta recibe una copia de las ofertas para que no se os pase ningún plazo.'],
  ['Nico y tú volvéis a compartir referencias en pista.','La entrevista ha roto la confianza de Nico. Puedes llamarlo en Mi entorno.','Nico te confía sus parciales porque respetaste su silencio.','Nico ha retirado tu nombre de la hoja de pruebas. Puedes llamarlo en Mi entorno.'],
  ['Completar la vuelta sin reloj te ayuda a confiar en esa curva.','El árbol se convierte en tu nueva referencia de frenada.','Repasar la trazada con Cruz te ayuda a volver a inclinar la moto.','Vuelves a trazar la curva entera en la libreta de Cruz.'],
  ['Pierdes el ingreso del acto y vuelves a casa para el primer viaje en familia.','La videollamada te deja pasar la mañana en casa.','Las fotos del bebé se quedan en el álbum familiar.','La campaña del casco atrae nuevos seguidores sin publicar la foto del bebé.'],
  ['Rodar en tierra con Ari te devuelve las ganas de competir.','Pasas la tarde en la grada explicando cómo trazar la curva.','Hablar con Ari alivia la presión que te llevabas a casa.','Ari vuelve a la grada para acompañarte, aunque termines lejos del podio.'],
  ['El equipo utiliza los datos de las dos motos para mejorar el motor.','Ahora el box comparte los ensayos de chasis entre los dos pilotos.','La prueba a ciegas sirve para mejorar el sistema de frenos.','Con la segunda unidad puedes completar el ensayo de electrónica.'],
  ['La mudanza cuesta dinero. Ya hay sitio en el piso para tu casco.','Los viajes entre dos casas te quitan horas de descanso.','Respetar la fecha que pactasteis fortalece vuestra relación.','Tu pareja guarda el primer pase de acceso al box.'],
  ['La aprendiz lleva el box. Berto te aconseja desde el taller.','La libreta se queda con el equipo y Berto sigue en contacto desde casa.','Berto reconoce los cambios de motor en tus notas de voz.','Berto enseña a sus alumnos con los datos que guardó de vuestra última tanda.'],
  ['La entrevista completa atrae seguidores. El equipo agradece que des la cara.','La emisora archiva la versión sin cortes, aunque apenas circula la rectificación.','Contar lo ocurrido en persona te abre la puerta a las reuniones de equipo.','Inés deja fuera los nombres que el equipo pidió mantener en privado.'],
  ['Las dos tandas se comparan con el mismo material. Tenéis un reglaje nuevo.','Tu dibujo acaba en la escuela. El equipo se queda con la referencia de salida.','El equipo respeta que cada piloto decida qué datos compartir.','Habéis intercambiado los tiempos en la misma reunión.'],
  ['Tu primer dorsal vuelve a casa con la cinta torcida.','La última imagen de la temporada es la de tus padres al final de la valla.','Tu despedida se queda en el box, entre quienes viajaron contigo.','Has guardado los guantes. La última llamada es para tu padre.']
 ]
 function change(s,k,d){
   if(k==='cash'){
      const amount=Math.max(-s.cash,Math.round(d*(s.level+1)))
      s.cash+=amount;s.payments.push({season:s.season,round:s.round,label:'Historia personal',amount});return
   }
   if(k==='fans')s.fans=Math.max(0,s.fans+d)
   else s[k]=clamp(s[k]+d)
 }
 function outcome(s,c){
   const x=s.road,w=x.week,i=c.id,q=route(c),a=c.picks[0],b=c.picks[1]
   switch(i){
     case 0:change(s,'family',6);change(s,'energy',5);if(q===1||q===2)change(s,'cash',70);x.club=q===1||q===2;break
     case 1:x.audit=true;change(s,'cash',q===0?110:q===1?-55:0);change(s,'prestige',a?3:2);break
     case 2:x.duo=!b;w.duo=b?2:1;x.trust=clamp(x.trust+(b?-18:16));s.world.drivers[2].relation=clamp(s.world.drivers[2].relation+(b?-19:14));break
     case 3:x.fear[c.scar]=clamp((x.fear[c.scar]||0)-(a?26:44));E.shift(s,[8,-11]);break
     case 4:change(s,'love',7);change(s,'family',7);change(s,'fans',q===3?360:0);if(q===0)change(s,'cash',-45);break
     case 5:E.shift(s,[6,-3,-9,4,12,9,-14,-6]);change(s,'mood',10);break
     case 6:s.tour.tech+=2;s.tour.bikes[s.team][q]=clamp(s.tour.bikes[s.team][q]+4);change(s,'rapport',5);break
     case 7:change(s,'love',q===2?10:5);if(!a)change(s,'cash',-65);x.move=q;break
     case 8:x.mentor=true;change(s,'rapport',4);s.tour.tech+=2;break
     case 9:change(s,'fans',b?80:420);change(s,'rapport',a?6:3);break
     case 10:change(s,'prestige',a?2:6);s.tour.tech+=Number(!a);x.pupil=!a;break
     case 11:change(s,'family',8);x.farewell=q;break
   }
   const text=impact[i][q]
   tell(s,T.book[i].closing||c.who,text,i,i===9||i===11&&!a)
   return text
 }
 function act(s,track,id,k,pick,soft=false){
   const p=next(s,track,soft)
   if(!p||id!==p.id||p.k!==k||!A.int(pick,0,k<2?1:0))return false
   const x=s.road,n=now(s),w=x.week,post=s.phase==='result'
   w[post?'post':'read']=true
   if(k===3){x.quiet.push([n,id,p.who]);change(s,'mood',2);return {p,quiet:true}}
   const item=T.book[id]
   let c=at(s,id),reply='',info='',who=p.who
   if(k===0){
     c={id,who,track,picks:[pick],dates:[n],known:['Yo',who],due:n+Math.max(1,Math.round(rounds(s)/4))}
     x.chapters.push(c)
     reply=(pick?item.b:item.a)[1]
     if(id===0&&pick)announce(s,c,'Mamá')
     if(id===4&&pick){announce(s,c,'Público');tell(s,'Familia','La familia del piloto da la bienvenida al bebé y pide conservar las fotos en privado.',4,true)}
     if(id===1){announce(s,c,'Marta');x.independent=!!pick}
     if(id===2){w.duo=pick?2:1;info=pick?'Tu referencia de frenada sigue siendo privada.':'Compartís referencias de entrada y salida durante los libres.'}
     if(id===3){c.scar=A.bestZone(s,track).id;x.fear[c.scar]=clamp(x.fear[c.scar]-(pick?8:16))}
     if(id===5)E.shift(s,[0,0,pick?3:-4,0,pick?-2:4])
     if(id===6&&pick===0)w.shared=true
     if(id===9){announce(s,c,'Inés');if(pick)announce(s,c,'Berto')}
     if(id===11){if(!pick){announce(s,c,'Público');tell(s,who,'La familia confirma que esta será la última temporada.',11,true)}c.due=Math.min(total(s)-1,n+1)}
   }else if(k===1){
     c.picks.push(pick);c.dates.push(n)
     c.due=id===2?Math.min(total(s),n+Math.max(1,Math.floor(rounds(s)*.5))):Math.min(total(s)-1,n+Math.max(1,Math.round(rounds(s)*.3)))
     if(id===11)c.due=total(s)
     if(id===2){
       if(pick){
         for(const who of ['Alma','Público','Berto'])announce(s,c,who)
         info='La entrevista revela lo que Nico te confió.'
         tell(s,'Alma','Weber afrontó el miedo a otra caída, según su rival.',2,true)
         change(s,'fans',340);x.duo=false
       }else{
         info='La entrevista termina sin revelar la confidencia.'
         tell(s,'Alma','El piloto habla de la frenada y deja a Weber contar su propia historia.',2,true)
       }
     }
     if(id===9){announce(s,c,'Público');announce(s,c,'Berto')}
     if(id===11&&!c.picks[0])announce(s,c,'Público')
     if(id===0&&pick===0)change(s,'family',3)
     if(id===0&&(route(c)===1||route(c)===2))announce(s,c,'Club')
     if(id===4&&route(c)===3)announce(s,c,'Patrocinador')
     if(id===8)x.mentor=true
     if(id===2&&post)s.history.at(-1).press=pick?'Me habló del miedo y salió a pelear.':'Lo que hablamos en privado lo cuenta Nico si quiere.'
   }else{
     c.closed=true;c.dates.push(n);info=outcome(s,c)
   }
   const key=['Papá','Mamá','Leo','Ari',s.partner,'Berto','Representante','Nico Weber','Piloto','Cruz'].indexOf(c.who)
   if(key>=0)s.visor.rep[key]=clamp(s.visor.rep[key]+(id===2&&k===1&&pick?-12:k===2?3:1))
   return {p,reply,info,who,spoken:p.answer[pick],c}
 }
 function decline(s,track,id,k,soft=false){
   const p=next(s,track,soft)
   if(!p||p.id!==id||p.k!==k)return false
   s.road.week[s.phase==='result'?'post':'read']=true
   return true
 }
 function apologize(s){
   const c=at(s,2),x=s.road
   if(!c?.closed||!c.picks[1]||x.apology||!isFree(s)||now(s)+2>total(s))return false
   x.apology={due:now(s)+2}
   tell(s,'Nico Weber','El próximo viernes, si sigues ahí, empezamos de nuevo.',2)
   return true
 }
 function meet(s){
   const a=s.road?.apology
   if(!a||a.resolved||a.met||!A.canWork(s)||s.road.week.runs.length||now(s)!==a.due-1)return false
   a.met=true;s.energy=clamp(s.energy-3);return true
 }
 return {calendar,next,at,knows,historyLine,act,decline,apologize,meet,scene,outcome,route,impact}
})()
if(typeof module!=='undefined')module.exports=Cronicas
