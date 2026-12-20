// Timeline local a la campaña. Una ronda ocupa cien posiciones de orden.
// Solo se persisten interacciones y marcas de lectura, nunca el texto del guion.
const Mobile=(()=>{
  const game=typeof module==='undefined'?Game:require('./engine.js')
  const number=game.script.number
  const actions=new Set(['life','event','practice','qualifying','result','talk','contract'])
  const canUse=s=>!s.world?.now&&(!s.beat||s.beat==='office')&&!s.live&&actions.has(s.phase)
  const day=n=>'T'+Math.ceil(n/4)+' · R'+((n-1)%4+1)
  const people={
    dad:['Papá','Familia','wrench','#ff995e'],
    sis:['Inés','Familia','heart','#fa8ea6'],
    mates:['La curva dos','Amigos','users','#a492ff'],
    coach:['Cruz','Entrenadora','timer','#69d9c1'],
    berto:['Berto','Mecánico','wrench','#66b7ee'],
    lia:['Lía','Piloto','motorbike','#78c7ff'],
    nico:['Nico Weber','Rival','flag','#ff9e7d']
  }
  game.teams.forEach(([name],i)=>people['team'+i]=[name,'Escudería','gauge','#61c5ff'])
  game.sponsors.forEach(({name},i)=>people['brand'+i]=[name,'Patrocinador','handshake','#f6c459'])
  const threadContacts={1:'dad',6:'nico',18:'sis',27:'lia',35:'sis',46:'berto'}
  const replies={
    eve:[
      ['¿Me acompañas mañana al box?',{family:3,energy:-2},'Te espero a la salida del garaje. Cuando me veas, levanta el pulgar.'],
      ['Necesito concentrarme. ¿Hablamos mañana?',{energy:2,family:-2},'Claro. Te dejo el desayuno preparado.']
    ],
    first:[
      ['Estoy en el box. ¿Te quedas cerca?',{family:3,energy:-2},'Te espero a la salida del garaje. Cuando me veas, levanta el pulgar.'],
      ['Ya he llegado. Necesito concentrarme.',{energy:2,family:-2},'Lo entiendo. Esta noche dejo el teléfono junto a la cama.']
    ],
    fall:[
      ['Me vendría bien hablar un rato.',{family:3,mood:2,energy:-2},'Estoy bajando al box. Te acompaño a casa.'],
      ['Te aviso cuando salga de la revisión.',{energy:2,mood:-1},'De acuerdo. Escríbeme en cuanto puedas.']
    ],
    podium:[
      ['¡El próximo brindis lo hacemos juntos!',{mood:4,energy:-3},'Ya hemos apartado la mesa de la esquina.'],
      ['Os mando una foto y me voy a descansar.',{energy:2,mood:-2},'La vamos a imprimir para colgarla en el bar.']
    ],
    finish:[
      ['Revisemos juntos la carrera.',{rapport:3,energy:-2},'Te preparo los parciales y el vídeo de la última vuelta.'],
      ['Hablamos mañana, necesito dormir.',{energy:2,rapport:-2},'Vale. Te dejo el informe en el casillero.']
    ],
    dad:[
      ['¿Me cuentas cómo ha ido el día en el taller?',{family:3,energy:-2},'Hemos sacado una moneda de un carburador. Te la guardo para la suerte.'],
      ['Te llamo cuando esté más tranquilo.',{energy:2,family:-2},'Lo entiendo. Esta noche dejo el teléfono junto a la cama.']
    ],
    sis:[
      ['Pásame un audio. Quiero oírte ensayar.',{family:3,energy:-2},'Te mando la toma en la que se me olvida el texto. Es la mejor.'],
      ['Hoy necesito un rato a solas.',{mood:2,family:-2},'Vale. Cuando quieras hablar, aquí estoy.']
    ],
    mates:[
      ['¿Una videollamada con la pandilla?',{mood:4,energy:-3},'¡Sí! Santi ya ha puesto el móvil en mitad de la mesa.'],
      ['Hoy voy a desconectar pronto.',{energy:2,mood:-2},'Te guardamos sitio para la próxima.']
    ],
    coach:[
      ['Repasemos juntos la última tanda.',{rapport:3,energy:-3},'Tengo las imágenes. Empezamos por la curva que más te cuesta.'],
      ['Necesito parar y despejar la cabeza.',{mood:2,rapport:-2},'De acuerdo. Mañana hablamos sin cronómetro.']
    ],
    team:[
      ['Me quedo a revisar los datos.',{rapport:4,energy:-3},'Te hemos reservado una silla junto a la pantalla de telemetría.'],
      ['Os dejo el informe y me voy a descansar.',{energy:2,rapport:-2},'Recibido. Te avisamos si falta algún dato.']
    ],
    brand:[
      ['Grabo un saludo para la campaña.',{fans:55,energy:-3},'Ha quedado muy natural. Lo compartimos con la afición.'],
      ['Hoy prefiero evitar las cámaras.',{mood:2,fans:-12},'Lo respetamos. Usaremos una foto de la moto.']
    ],
    nico:[
      ['¿Comparamos las trazadas?',{mood:3,energy:-2},'Te paso mi vuelta. Mira dónde suelto el freno.'],
      ['Prefiero guardar mis referencias.',{energy:1,mood:-1},'Entonces nos vemos en la pista.']
    ],
    lia:[
      ['Cuéntame qué te está costando más.',{mood:3,energy:-2},'La frenada cuesta abajo. Voy a dibujarte la curva.'],
      ['Hoy solo puedo mandarte mis notas.',{energy:1,mood:-1},'Gracias. Las voy a leer en la furgoneta.']
    ]
  }
  // Se guarda la clave de la conversación para que al releerla no cambie de texto.
  const variations={
    dad:['¿Me mandas una foto del taller?','Busca mi chaqueta al fondo. Aún tiene tu primera acreditación.','Voy a dejar el móvil en la bolsa.','Lo pongo en silencio yo también.'],
    sis:['¿Me grabas el final de la escena?','Te lo mando sin música, así se oye hasta el suelo crujir.','Guárdame una copia para la vuelta.','Te la dejo en la carpeta de los viajes.'],
    mates:['¿Me enseñáis por vídeo cómo está la grada?','Ahora levantamos la pancarta. ¡Mira!','Guardadme las fotos para mañana.','Hecho. Hoy ni una notificación más.'],
    team:['¿Me guardáis sitio para revisar las frenadas?','Trae la libreta. Tenemos dos curvas para ti.','Hoy cierro pronto. ¿Me dejáis el informe?','Está junto a los guantes.'],
    finish:['¿Qué habéis visto desde el muro?','Ven a ver la repetición. Pausamos en la segunda curva.','Hoy ya he visto bastante asfalto.','Te dejamos el resumen en la mesa.'],
    coach:['Quiero entender dónde pierdo la referencia.','Trae el casco. Vamos a mirar por la visera.','Voy a dar una vuelta sin pensar en tiempos.','Te llamo cuando esté el informe.'],
    nico:['¿Por qué abres tanto antes de frenar?','Para enderezarla antes. Te lo enseño luego.','Me guardo una sorpresa para la recta.','Entonces tendré que mirar dos veces.'],
    lia:['¿Me enseñas dónde empiezas a frenar?','Te mando el plano con una flecha roja.','Te he dejado un dibujo en el box.','Lo tengo aquí al lado de los guantes.'],
    brand:['¿Os sirve un saludo desde la parrilla?','Lo montamos con las tomas de la grada.','Hoy prefiero que salga solo la moto.','Tenemos un primer plano del carenado.']
  }
  for(const [key,lines] of Object.entries(variations)){
    replies[key+'Alt']=replies[key].map(([,delta],i)=>[lines[2*i],delta,lines[2*i+1]])
  }
  const group=id=>id==='berto'||id.startsWith('team')?'team':id.startsWith('brand')?'brand':id
  function topic(s,id){
    const n=number(s),r=s.history[n-1]
    if(id==='dad'&&(r?.crash||r?.skip))return 'fall'
    if(id==='dad'&&game.script.E.core(s,n)===1&&!s.message)return 'eve'
    if(id==='mates'&&r?.pos>0&&r.pos<=3)return 'podium'
    const key=group(id)==='team'&&r?'finish':group(id)
    return s.narrativeFrom<=n&&variations[key]&&(n+s.seed+Math.floor(n/4))%2?key+'Alt':key
  }
  const replySet=(s,id)=>replies[topic(s,id)]
  const themes=[
    ['Dar las gracias',{fans:30,mood:2,energy:-2},'Te seguimos desde la primera parrilla.'],
    ['Compartir el trabajo del box',{fans:22,rapport:3,energy:-3},'Por fin alguien enseña las horas que hay detrás de una vuelta.'],
    ['Lanzar un reto',{fans:80,rapport:-3,energy:-4},'¡Guardamos la captura! Ahora toca cumplirlo.']
  ]
  function pitches(s){
    const n=number(s),r=s.history[n-1],track=game.track(s)[0]
    const intro=!r?'Próxima cita en '+track+'.':r.crash?'Hoy he acabado en la grava.':r.skip?'Hoy me toca ver la carrera desde el muro.':
      r.pos===1?'¡Victoria en '+track+'!':'P'+r.pos+' en '+track+'.'
    const texts=[
      intro+' Gracias a quienes estáis al otro lado de la valla. Os leo al volver a casa.',
      intro+' Esta foto es para la gente de '+game.teams[s.team][0]+' que cierra el box de madrugada.',
      intro+(r&&n===game.script.E.total(s)?' Mi último reto es encontrar a quien lleve este dorsal después de mí.':r?.skip||r?.crash?' Cuando vuelva a tener el alta, quiero pelear por la victoria.':r?.pos===1?' Que se preparen. Voy a por otra.':' Guárdame un sitio en el podio. Voy a por él.')
    ]
    return themes.map(([label,delta],i)=>({label,delta,text:texts[i]}))
  }
  const publicChoices={
    'Grabar con el equipo':['El debut sale de la pista','El equipo estrena un vídeo de los preparativos de su joven piloto. El reportaje dispara las visitas al canal.','social'],
    'Publicar solo la vuelta rápida':['Una vuelta sin filtros','La cámara del dorsal muestra las referencias de frenada. El resto del fin de semana queda fuera del montaje.','pov'],
    'Subir mi cámara a bordo':['Polémica en la curva','La cámara a bordo reabre el debate sobre la maniobra. Los aficionados discuten si quedaba espacio.','fight'],
    'Firmar la campaña':['De la parrilla al escaparate','La nueva campaña de una tienda de motos da visibilidad al campeonato de cantera.','deal'],
    'Hablar sin filtros':['Una crítica en el micrófono','Las declaraciones sobre la moto ponen al equipo en el centro de la conversación.','press'],
    'Abrir las puertas':['Un documental desde dentro','Una productora entra en la rutina del piloto. La afición podrá seguir una temporada desde el otro lado del muro.','press'],
    'Grabar solo en el box':['El box abre sus puertas','El documental sigue el trabajo de los mecánicos y deja la vida familiar fuera de plano.','crew'],
    'Pedir disculpas en público':['Una disculpa ante las cámaras','Tras la difusión del vídeo, el piloto pide respeto para su mecánico.','press'],
    'Aprovechar la atención':['El vídeo que divide al paddock','El vídeo del garaje gana visitas mientras crecen las críticas por el trato a los mecánicos.','social'],
    'Organizar la despedida':['El karting llena la grada','La carrera benéfica reúne a varias generaciones del barrio.','school'],
    'Hacer la prueba':['Una voz nueva en la cabina','La televisión prueba a un piloto en activo para explicar las carreras desde el micrófono.','press'],
    'Abrir una escuela gratuita con Lía':['Una segunda tanda para todos','Lía y su mentor anuncian una escuela gratuita de motociclismo.','school'],
    'Anunciarlo con mi familia':['El último campeonato','El piloto confirma que esta será su temporada de despedida.','family'],
    'Grabar una despedida':['Una despedida en vídeo','La afición ya pone fecha a la última carrera de uno de los veteranos de la parrilla.','social']
  }
  const mates=[
    '¿Nos guardas una pegatina del equipo? Hemos llenado la carpeta de dorsales.',
    'Hemos dejado la bici de Santi haciendo de caballete. El barrio sigue igual.',
    'Hoy vemos la carrera en el bar de la esquina. La mesa de siempre es tuya.',
    'Te mandamos una foto de la curva dos. ¿Te acuerdas de la marca de tiza?'
  ]
  const family=[
    'He metido una camiseta limpia en el bolsillo pequeño de la bolsa.',
    'Mamá pregunta a qué hora hay que poner la alarma para verte salir.',
    'Si tienes un rato, te enseño cómo suena la moto que acaba de entrar al taller.',
    'Voy a colgar la foto de esta temporada al lado de tu primer dorsal.'
  ]
  const socialCopy=[
    'Ya se oyen motores. ¿Quién se viene a la grada?',
    'Hoy nos fijamos en las frenadas. Se puede ganar mucho tiempo en la entrada.',
    'La gente de la curva dos ya ha desplegado su pancarta.',
    'Última cita de la temporada. Aún quedan puntos por repartir.'
  ]
  function timeline(s){
    const messages=[],social=[],news=[]
    const current=number(s),name=s.name,tag='#'+s.number
    for(let n=1;n<=current;n++){
      if(n===current&&s.beat==='answer')break
      const r=s.history[n-1],prev=s.history[n-2]
      const b=n*100,round=(n-1)%game.script.E.rounds(s),season=Math.ceil(n/game.script.E.rounds(s))
      const id=r?.team??s.team,team='team'+id,teamName=game.teams[id][0]
      const level=r?.level??s.level,category=game.classes[level]
      const sponsor=r?r.sponsor:s.sponsor
      const brand=sponsor==null?null:game.brandTerms(sponsor,r?r.brandDeal:s.brandDeal)
      const w=r?r.week:s.week,decision=r?game.script.intent(r):s.scene?.intent??s.message
      const track=r?.track||game.track(s)[0]
      const state=s.mobile?.rounds?.[n]||{}
      const msg=(step,contact,text,mine=false,delta)=>messages.push({at:b+step,contact,text,mine,delta})
      const feed=(step,author,text,art,comment,likes=8+level*108+n*3)=>social.push({at:b+step,author,text,art,comment,likes})
      const article=(step,source,title,text,art)=>news.push({at:b+step,source,title,text,art})
      if(game.script.E.core(s,n)===1){
        msg(1,'dad','¿Funciona esto, '+name.split(/\s+/)[0]+'? He puesto tu dorsal de fondo. Cuando estés en el box, mándame una señal.')
        msg(2,'mates','¡Ya estás en el grupo de la curva dos! Santi se ha pintado el '+tag+' en el brazo. Con rotulador permanente.')
        msg(3,team,'Bienvenido al box de '+teamName+'. Soy Berto. El caballete está listo. ¿Cómo llevas los nervios?')
        article(1,'Cantera','El '+tag+' debuta en Valencia',name+' da el salto a MotoMini 160 con '+teamName+'. La primera cita pondrá a prueba la trazada de la nueva promesa de doce años.','grid')
      }else{
        msg(1,round%2?'mates':'dad',round%2?mates[(season+round)%4]:family[(season+round)%4])
        if(round===0){
          const up=level>prev.level
          msg(3,team,(up?'¡Bienvenido a '+category+'! ':'Empezamos otro año. ')+(prev.team===id?'Conservas tu sitio en el garaje.':'Ya hemos puesto tu nombre en la taquilla de '+teamName+'.')+' Nos vemos en '+track+'.')
          article(3,'Mercado',name+(up?' asciende a '+category:prev.team===id?' renueva con '+teamName:' ficha por '+teamName),
            'Tras cerrar el curso en la posición '+prev.rank+' de '+game.classes[prev.level]+', el dorsal '+tag+' correrá con '+teamName+' en '+category+'. El primer examen será en '+track+'.','deal')
        }else msg(3,team,prev.crash?'Antes de preparar '+track+' queremos saber cómo llevas el hombro.':prev.skip?'Hemos dejado la moto a punto para tu regreso. ¿Cómo estás?':'Próxima cita en '+track+'. '+['','Vamos a estudiar las salidas.','Queremos comparar las presiones.','Nos queda una carrera para cerrar el año.'][round])
        if(prev.reply!==undefined){
          const t=game.script.calendar(s).find(t=>t.from===n-1)
          if(t)msg(4,threadContacts[t.original||t.from],t.paths[prev.reply].answer)
        }
        const before=s.mobile?.rounds?.[n-1]
        if(before?.reply){
          const {id:sender,choice}=before.reply
          const follow={
            dad:['Te mando la foto del garaje que me pediste. Se ve el dorsal al fondo.','Te dejé espacio la última vez. Si hoy te apetece hablar, llámame.'],
            sis:['¿Te llegó el audio? También tengo las tomas falsas.','Te mando un abrazo desde casa. No hace falta que contestes.'],
            mates:['Seguimos riéndonos de la última llamada. Santi acaba de poner la captura en el bar.','Ayer apagamos pronto el grupo para dejarte dormir. ¿Cómo vas?'],
            team:['He marcado en amarillo las dos curvas que vimos en el informe.','Guardamos las notas para que pudieras descansar. Están en tu mesa.'],
            brand:['El saludo que grabaste ha sido lo más visto de la campaña.','Seguimos usando fotos de la moto, como nos pediste.']
          }[group(sender)]
          if(follow&&(!sender.startsWith('team')||sender===team)&&(!sender.startsWith('brand')||sender==='brand'+sponsor))
            msg(8,sender,follow[choice])
        }
        if(before?.post?.choice===2&&prev.pos){
          const fulfilled=prev.pos<=3&&before.post.at%100<70
          msg(5,'mates',fulfilled?'¡Dijiste podio y subiste al cajón! Ya circula la captura.':'La grada sigue hablando de tu reto. Cuando vuelvas a salir, estaremos allí.')
        }
      }
      feed(2,'@CurvaDos',tag+' · '+track+'. '+socialCopy[round%4],round===game.script.E.rounds(s)-1?'flag':'grid','¡Nos vemos en la valla!')
      const t=game.script.calendar(s).find(x=>x.to===n)
      const branch=t&&game.script.path(s,t)
      if(branch&&(r||s.phase!=='life'&&s.beat!=='personal'))msg(round===1?9:6,threadContacts[t.original||t.from],branch.letter)
      if(round===1){
        const life=s.lifeLog.find(x=>x.season===season)
        if(life&&(r||s.beat!=='personal'))msg(7,'sis',life.ended?'Me he enterado de la ruptura. ¿Quieres que pase a buscarte?':life.person?'¿Qué tal con '+life.person+'? Aquí hay una silla más si queréis venir a cenar.':'Tenemos una noche libre. ¿Nos escapamos a cenar en familia?')
      }
      if(round===0){
        const terms=r||s
        const legacy=terms.brandAt===8||Object.values(terms.brandOffers||{}).some(o=>o.at===5)
        if(r||legacy||brand||game.brandWindow(s)||game.segments.includes(s.phase))
          msg(legacy?4:22,'brand0',game.script.E.core(s,n)===1?'Somos Brújula. Buscamos a alguien que termine tres carreras. En Contratos puedes revisar nuestra oferta o proponernos otras condiciones.':'Volvemos a tener presupuesto para tu dorsal. ¿Hablamos de las condiciones antes de la clasificación?')
        for(const [key,o] of Object.entries((r?r.brandOffers:s.brandOffers)||{})){
          msg(o.at,'brand'+key,'Me interesa el acuerdo «'+game.brandPackages[o.deal][0]+'». ¿Os encaja?',true)
          msg(o.at+1,'brand'+key,o.accepted?'He hablado con dirección. Aceptamos tu propuesta. Solo falta la firma.':'Lo siento, no nos dan margen. Sigue en pie la oferta inicial.')
        }
      }
      if(round===0&&brand){
        const signedAt=(r?r.brandAt:s.brandAt)||9
        msg(signedAt,'brand'+sponsor,'¡Contrato firmado con '+brand.name+'! Este año tu objetivo es '+brand.goal.toLowerCase()+'. Te escribiremos después de cada prueba.')
        feed(signedAt,'@'+brand.name.replaceAll(' ',''),'¡Bienvenido al equipo, '+tag+'! Nos vemos en '+category+'.','deal','Ese dorsal ya tiene una historia.')
        article(signedAt,'Patrocinios',brand.name+' apuesta por '+name,'La marca acompañará al piloto de '+teamName+' durante las pruebas de esta temporada. Su objetivo deportivo es '+brand.goal.toLowerCase()+'.','deal')
      }
      if(decision&&(r||s.beat!=='reply')){
        if(r?.scene?.recovery||!r&&s.scene?.recovery)msg(20,'coach','Recuperarse también es entrenar. He marcado un hueco para hablar cuando salgas de la revisión.')
        else if(game.script.E.core(s,n)===1&&decision==='Aprender con papá'&&(r||s).scene?.intent){
          const memory=['los reglajes','la curva de tiza','tus notas sobre el motor','la medida de las manetas'][s.seed%4]
          msg(20,'dad','He guardado en la libreta de reglajes una foto de '+memory+'. Hoy te toca probarlo en pista.')
        }
        else if(game.script.E.core(s,n)===1)msg(20,decision==='Rodar con mis amigos'?'mates':'dad',decision==='Aprender con papá'?'He guardado los reglajes que anotamos. Me ha gustado trabajar contigo.':decision==='Rodar con mis amigos'?'¡Menuda tarde! Al final has clavado la frenada donde te dijimos.':'Descansa. Te aviso yo en cuanto abran la pista.')
        else if(game.script.E.core(s,n)===4)msg(20,'sis',decision==='Estar en primera fila'?'¡He visto cómo aplaudías desde el escenario!':decision==='Buscar la vuelta perfecta'?'Dejé tu asiento vacío hasta la última frase. Te mando el vídeo.':'Llegaste justo para el aplauso. Te he visto al fondo.')
        else if(game.script.E.core(s,n)===47&&decision==='Apagar el móvil y entrenar sin avisar')msg(20,'sis','Esperé hasta que cerraron las puertas. Me habría bastado un mensaje.')
        else if(game.script.E.core(s,n)===27)msg(20,'lia',decision==='Ser su mentor'?'He practicado tu consejo de recitar las curvas. ¿Puedo enseñártelo?':'Gracias por escucharme. Ya he conseguido salir sin mirar el guante.')
        else if(game.script.E.core(s,n)===2&&decision==='Reservar la tarde para casa'||decision==='Proteger mi intimidad')msg(20,'sis','Gracias por apagar las cámaras. Por fin podemos comer sin repetir la toma.')
        else if(game.script.E.core(s,n)===6)msg(20,'nico',decision==='Hablar antes con mi rival'?'Gracias por llamarme antes de subir nada.':decision==='Subir mi cámara a bordo'?'He visto la grabación. Mira lo que están diciendo en los comentarios.':'Cuando enciendas el móvil, tenemos que hablar.')
        else if(game.script.E.core(s,n)===16)msg(20,'sis',decision==='Volver a casa'?'Te mando la foto de la tarta antes de que desaparezca.':decision==='Acudir a la cena'?'He guardado el trozo de limón. Acuérdate de pedirlo al volver.':'Tu silla ha acabado con un teléfono encima. La próxima vez ven en persona.')
        else if(game.script.E.core(s,n)===23)msg(20,'berto',decision==='Aprovechar la atención'?'Siguen compartiendo la broma. Hoy no quiero salir en ninguna foto.':'Gracias por escucharme. Ya he podido hablar con mi hijo.')
        else if(game.script.E.core(s,n)===24)msg(20,'dad',decision==='Seguir la agenda de prensa'?'El domingo voy a hacer pan solo. Te guardaré un trozo.':'Me hacía falta pasar un rato contigo fuera de la pista.')
        else if(game.script.E.core(s,n)===36)msg(20,'nico',decision==='Brindar por los dos'?'Te paso la foto de aquella cena. Qué poco hemos cambiado.':'Conservo tu número. Si algún día te apetece hablar de la primera parrilla, llámame.')
        else if(game.script.E.core(s,n)===42&&branch)msg(20,'lia',decision===branch.offer[0]?'He visto que te has apuntado. El lunes quiero enseñarte lo que hemos preparado.':'Seguiremos adelante por nuestra cuenta. Te mandaré las fotos.')
        else if(game.script.E.core(s,n)===47)msg(20,'sis',decision==='Avisar a Inés y pedirle otra fecha'?'El sábado repetimos la obra. Gracias por avisarme.':'El estreno ha salido bien. Gracias por hacerlo posible.')
        else if(game.script.E.core(s,n)===49)msg(20,'sis',decision==='Anunciarlo con mi familia'?'Esta vez hemos estado todos. Gracias por contar conmigo.':'Cuando se apaguen los focos, llámame. Hay mucho de qué hablar.')
        else if(n===game.script.E.total(s))msg(20,'dad','Hoy he encontrado la hoja de adhesivos de tu primer dorsal. Me la llevo al muro.')
        else if(round===2)msg(20,'coach','He leído tu plan. «'+decision+'». '+['No fuerces la primera vuelta.','¿Qué tal te ha sentado?','Vamos a revisar los reglajes antes de salir.'][season%3])
        const info=publicChoices[decision]
        if(info){
          article(21,'Paddock',info[0],name+' · '+info[1],info[2])
          feed(21,'@BoxAbierto',info[1],info[2],decision==='Subir mi cámara a bordo'?'Quiero ver también la cámara de Nico.':'Hay mucho por contar detrás del dorsal '+tag+'.')
        }
      }
      if(w?.fpPos)msg(30,team,'Libres · P'+w.fpPos+'. '+['Tenemos una referencia para la vuelta rápida.','La tanda larga nos va a ayudar a conservar goma.','El ajuste de suspensión ya se nota.'][w.practice])
      if(w?.start){
        msg(40,team,w.spoiled?'Cuenta la vuelta de reserva. Salimos desde P'+w.start+'.':'Parrilla confirmada. '+(w.start===1?'¡Has hecho la pole!':'Sales desde P'+w.start+'.'))
        article(41,'Parrilla',w.start===1?'Pole para '+name:name+' saldrá desde P'+w.start,track+' · '+category+'. '+(w.spoiled?'Un fallo ha obligado a utilizar la vuelta de reserva.':'El equipo prepara la estrategia de salida.'),'grid')
      }
      if(r){
        const result=r.skip?'Baja médica':r.crash?'Caída':r.pos===1?'Victoria':'P'+r.pos
        const media=r.skip?'recovery':r.crash?'fall':r.pos===1?'cup':r.pos<=3?'crew':'flag'
        const gain=(w?.start||r.pos)-r.pos
        const move=gain>0?'Remonta '+gain+' posiciones.':gain<0?'Pierde '+(-gain)+' posiciones respecto a la salida.':'Conserva su puesto de salida.'
        const title=r.skip?name+' se pierde la cita de '+category:r.crash?'Caída de '+name+' en '+track:r.pos===1?name+' gana en '+track:r.pos<=3?'Podio para '+name+' en '+track:name+' termina en P'+r.pos+' en '+track
        const story=r.skip?'El equipo ha dado prioridad a la recuperación.':r.crash?'La carrera termina antes de tiempo'+(w?.log?.length?' en la vuelta '+w.log.at(-1).lap:'')+'.':(w?move+' ':'')+'Suma '+r.points+' puntos con la estrategia «'+r.strategy+'».'
        article(70,category,title,story+' '+teamName+' cierra la jornada con su piloto en la posición '+r.rank+' del campeonato.',media)
        feed(71,'@GradaNaranja',result+' · '+track+' · '+tag+'. '+story,media,r.crash||r.skip?'Tómate tu tiempo. Te esperamos.':r.pos===1?'¡Esa vuelta de honor es nuestra!':gain>0?'¡Qué remontada desde la salida!':'Ya estamos mirando billetes para la siguiente.',(r.change?.fans||0)+15)
        msg(72,r.crash||r.skip?'dad':'mates',r.crash?'Da igual la moto. En cuanto puedas, llámame.':r.skip?'Te acompaño a la próxima revisión. Dime la hora.':r.pos===1?'¡Hemos perdido la voz! ¿Has visto la pancarta en la vuelta de honor?':r.pos<=3?'¡Al podio! El bar entero se ha puesto de pie.':gain>0?'Hemos contado cada adelantamiento desde el sofá. '+gain+' puestos ganados.':'Te vimos cruzar la meta en P'+r.pos+'. Te mandamos el vídeo al grupo.')
        if(r.duel&&!r.skip&&!r.crash&&r.duel.name==='Nico Weber')msg(73,'nico',r.duel.won?'Esta vez me has ganado. Quiero ver tu última frenada.':'Hoy he quedado delante. La próxima me toca defender la posición.')
        if(r.teamCount!==undefined){
          const target=game.teamGoal(id,r.deal,level)
          msg(77,team,target.goal+' · '+r.teamCount+'/'+target.need+'. '+(r.teamMet===true?'Has cumplido tu parte. La prima ya está en tu cuenta.':r.teamMet===false?'Nos quedamos cortos. Esto pesará cuando nos sentemos a negociar.':r.teamCount>=target.need?'Ya tenemos el objetivo. Cobramos al cierre.':'Repasamos los datos en el box.'))
        }
        if(round===game.script.E.rounds(s)-1){
          if(n===current&&s.phase==='contract'||n<current&&s.deals.some(d=>d.season===season+1&&d.objective))msg(86,team,'Han llegado las propuestas para la próxima temporada. Abre Contratos para comparar las motos antes de firmar.')
          for(const [key,o] of Object.entries(r.teamOffers||(n===current?s.offers:null)||{})){
            msg(87,'team'+key,'Os propongo «'+game.packages[o.deal][0]+'». Estoy dispuesto a asumir el objetivo extra.',true)
            msg(88,'team'+key,o.accepted?'Trato hecho si firmas. Contamos contigo para ese resultado extra.':'El presupuesto está cerrado. Podemos mantener las condiciones iniciales.')
          }
        }
        if(brand){
          const progress=s.history.slice(0,n).filter(x=>x.season===season&&[x.pos>0,x.duel?.won,x.pos>0&&x.pos<=3][sponsor]).length
          msg(74,'brand'+sponsor,r.sponsorMet===true?'¡Objetivo cumplido! La prima de '+brand.name+' ya está en tu balance.':r.sponsorMet===false?'Cerramos el año sin alcanzar el objetivo. Revisemos la próxima campaña.':brand.goal+' · '+progress+' de '+brand.need+'. '+(r.crash||r.skip?'Lo primero es recuperarte.':'Seguimos contigo.'))
        }
        const oldPost=s.mobile?.rounds?.[n-1]?.post
        if(state.post?.choice===2&&state.post.at%100<70||oldPost?.choice===2&&oldPost.at%100>=70){
          const success=r.pos>0&&r.pos<=3
          article(76,'La grada',success?'Del reto en redes al podio':'El podio tendrá que esperar',name+' había anunciado sus ambiciones en redes. '+(success?'Hoy cumple la promesa en '+track+'.':story),media)
        }
        if(round===game.script.E.rounds(s)-1){
          article(75,'Campeonato',r.rank===1?name+' conquista '+category:'Fin de temporada en '+category,name+' cierra el campeonato en P'+r.rank+' con '+s.history.slice(0,n).filter(x=>x.season===season).reduce((a,x)=>a+x.points,0)+' puntos. '+(r.sponsorMet===true?'También cumple el objetivo de '+game.sponsors[sponsor].name+'.':''),r.rank===1?'cup':'flag')
        }
      }
      const reply=state.reply
      if(reply){
        const [text,,answer]=replies[reply.topic][reply.choice]
        msg(reply.at-b,reply.id,text,true,reply.delta)
        msg(reply.at-b+1,reply.id,answer)
        if(group(reply.id)==='brand'&&reply.choice===0)feed(reply.at-b+1,'@'+people[reply.id][0].replaceAll(' ',''),'Un saludo desde el box de '+name+' para toda nuestra comunidad.','social','¡Gracias por el mensaje!')
      }
      if(state.post){
        const post=state.post
        const [headline,copy]=[
          ['Un mensaje para la grada','dedica unas palabras a quienes siguen sus carreras desde el otro lado de la valla.'],
          ['Los mecánicos toman la palabra','muestra el trabajo de '+teamName+' cuando las cámaras se apagan.'],
          ['El reto del '+tag,'hace pública su ambición. La grada espera una respuesta en la pista.']
        ][post.choice]
        feed(post.at-b,name,post.text,['crew','pit','fast'][post.choice],themes[post.choice][2],post.likes)
        article(post.at-b+1,'Redes',headline,name+' '+copy+' «'+post.text+'»','social')
        if(post.choice===2)msg(post.at-b+1,team,'Hemos leído tu reto. La próxima vez avísanos antes de subir el listón.')
      }
      if(r?.press){
        feed(82,'@SalaDePrensa',name+' · «'+r.press+'»','press','Lo ha dicho delante de todo el box.')
        article(83,'Rueda de prensa',r.press,name+' atiende a los medios en '+track+'.','press')
      }
      for(const x of s.tour?.news||[])if(x.n===n)article(88,'El mundo del motor',x.text,'Temporada '+season+' · '+category,'pit')
      for(const x of s.world?.news||[]){
        if(x.n===n&&!x.private&&!x.deleted)article(87,'Alrededor del box',x.who+' · '+x.text,x.who+' · '+x.text+'. '+(x.invite?'Tienes una invitación en tu círculo.':'Las noticias circulan por el paddock.'),'press')
      }
      if(n===game.script.E.total(s)&&s.phase==='end'){
        const end=game.endings(s).find(x=>x.id===s.ending)
        article(end?99:98,'Especial',end?name+' · '+end.title:'El adiós de '+name,game.legacy(s).verdict+' tras '+current+' rondas. '+(end?'Su próximo proyecto será '+end.action.toLowerCase()+'.':'Termina la carrera deportiva del dorsal '+tag+'.'),end?.art||'sunset')
        msg(end?99:98,'dad',end?'He leído lo que has elegido. «'+end.action+'». Aún recuerdo el día que pegamos el dorsal.':'Antes de decidir qué hacer el lunes, ven a cenar. Hay pan recién hecho.')
      }
    }
    const newest=(a,b)=>b.at-a.at
    return {messages:messages.sort(newest),social:social.sort(newest),news:news.sort(newest)}
  }
  function current(s){return s.mobile?.rounds?.[number(s)]||{}}
  function data(s){
    return s.mobile??={seen:{},rounds:{},likes:{}}
  }
  function unread(s,items=timeline(s)){
    const seen=s.mobile?.seen||{}
    const count={}
    // Los mensajes antiguos se conservan en el historial sin saturar el contador.
    const cutoff=number(s)*100
    for(const m of items.messages){
      if(!m.mine&&m.at>Math.max(cutoff,seen[m.contact]||0))count[m.contact]=(count[m.contact]||0)+1
    }
    const messages=Object.values(count).reduce((a,b)=>a+b,0)
    const total=id=>items[id].filter(x=>x.at>Math.max(cutoff,seen[id]||0)).length
    const social=total('social'),news=total('news')
    return {count,messages,news,social,all:messages+news+social}
  }
  function mark(s,id,items=timeline(s)){
    const seen=data(s).seen
    const list=id==='social'||id==='news'?items[id]:items.messages.filter(m=>m.contact===id)
    const latest=list[0]?.at
    if(!latest||latest<=(seen[id]||0))return false
    seen[id]=latest
    return true
  }
  function active(s,id){
    if(!Object.hasOwn(people,id))return false
    if(id.startsWith('team'))return id==='team'+s.team
    if(id.startsWith('brand'))return id==='brand'+s.sponsor||(id==='brand0'&&game.brandWindow(s))
    return true
  }
  function send(s,kind,choice,id){
    const reply=kind==='reply',n=number(s)
    if(!canUse(s)||!['reply','post'].includes(kind)||!Number.isInteger(choice)||choice<0||choice>=(reply?2:3)||current(s)[kind])
      throw Error('Acción no disponible')
    if(reply&&(!active(s,id)||!timeline(s).messages.some(m=>m.contact===id)))throw Error('Contacto no disponible')
    const entry=data(s).rounds[n]??={}
    const at=n*100+({event:12,life:12,practice:23,qualifying:33,result:80,talk:80,contract:80})[s.phase]+(entry.post||entry.reply?3:0)
    const pitch=!reply&&pitches(s)[choice]
    const delta=game.changes(s,reply?replySet(s,id)[choice][1]:pitch.delta)
    for(const [key,value] of Object.entries(delta))s[key]+=value
    entry[kind]=reply?{at,id,topic:topic(s,id),choice,delta}:{at,choice,delta,text:pitch.text,likes:Math.max(1,Math.round(s.fans*[.12,.08,.19][choice]))}
    if(s.world){
      const key=reply?3:6
      s.world.traits[key]=Math.max(0,Math.min(100,s.world.traits[key]+(reply&&choice===1?-1:2)))
      const who=reply&&people[id][0],p=s.world.people[who]
      if(p)p[0]=Math.max(0,Math.min(100,p[0]+(choice?-1:3)))
    }
    mark(s,reply?id:'social')
    return entry[kind]
  }
  function like(s,at){
    if(!Number.isInteger(at)||!timeline(s).social.some(post=>post.at===at))throw Error('Publicación no disponible')
    const likes=data(s).likes
    if(likes[at])delete likes[at]
    else likes[at]=true
  }
  function valid(s){
    const m=s.mobile
    if(m===undefined)return true
    const map=o=>o&&typeof o==='object'&&!Array.isArray(o)
    const int=(i,a,b)=>Number.isInteger(i)&&i>=a&&i<=b
    const max=number(s)*100+99
    if(!map(m)||!map(m.rounds)||!map(m.seen)||!map(m.likes))return false
    if(Object.entries(m.seen).some(([k,v])=>!['social','news'].includes(k)&&!Object.hasOwn(people,k)||!int(v,100,max)))return false
    if(Object.entries(m.likes).some(([k,v])=>!int(+k,100,max)||v!==true))return false
    for(const [key,round] of Object.entries(m.rounds)){
      if(!int(+key,1,number(s))||!map(round))return false
      for(const [kind,x] of Object.entries(round)){
        if(!map(x)||!int(x.at,+key*100,+key*100+99)||!map(x.delta)||
          Object.entries(x.delta).some(([key,value])=>!['energy','mood','rapport','family','fans'].includes(key)||!int(value,-100000,100000)))return false
        if(kind==='reply'){
          if(typeof x.id!=='string'||!Object.hasOwn(people,x.id)||typeof x.topic!=='string'||!Object.hasOwn(replies,x.topic)||!int(x.choice,0,1))return false
        }else if(kind==='post'){
          if(typeof x.text!=='string'||x.text.length>350||!int(x.likes,0,1e9)||!int(x.choice,0,2))return false
        }else return false
      }
    }
    return true
  }
  return {timeline,day,people,canUse,active,current,replySet,pitches,unread,mark,send,like,valid}
})()
if(typeof module!=='undefined')module.exports=Mobile
