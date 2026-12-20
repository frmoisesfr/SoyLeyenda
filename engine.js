// Motor local de la campaña.
const Game = (() => {
  const D=typeof module==='undefined'?Director:require('./director')
  const P=typeof module==='undefined'?Pistas:require('./pistas')
  const E=typeof module==='undefined'?Era:require('./era')
  const A=typeof module==='undefined'?Asfalto:require('./asfalto')
  const H=typeof module==='undefined'?Cronicas:require('./cronicas')
  const C=typeof module==='undefined'?Curvas:require('./curvas')
  const sectors=typeof module==='undefined'?Sectores:require('./sectores')
  const lives=typeof module==='undefined'?Lives:require('./lives.js')
  const episodes=typeof module==='undefined'?Episodes:require('./episodes.js')
  const script=typeof module==='undefined'?Story:require('./story.js')
  const bonds=typeof module==='undefined'?Bonds:require('./bonds.js')
  const respond=(s,n,i)=>bonds.resolve(s,n,i,changes)
  const classes = ['MotoMini 160', 'Moto4', 'MotoJunior', 'Moto3', 'Moto2', 'MotoGP']
  const ages = [12,14,16,18,20,22]
  const labels = {
    energy:'Energía', health:'Salud', mood:'Ánimo', family:'Familia', fans:'Seguidores',
    speed:'Velocidad', corner:'Trazada', control:'Control', rapport:'Equipo', setup:'Ritmo',love:'Vínculo',tension:'Tensión',prestige:'Prestigio'
  }
  const styles = [
    ['Equilibrado', [44,44,44]], ['Velocista',[52,41,39]],
    ['Especialista en curvas',[40,52,40]], ['Estratega',[40,40,52]]
  ]
  const teams = [
    ['Horizonte Racing','El equipo de casa. Recuperas 6 de energía extra entre carreras.'],
    ['Vértice Motor','Moto rápida (+3 de ritmo). La presión cuesta 5 de ánimo por carrera.'],
    ['Norte Academy','Telemetría avanzada. Mejoras un punto extra en la especialidad de cada pista.'],
    ['Imperio GP','Equipo de fábrica. +4 de ritmo y −7 de ánimo al terminar fuera del podio.'],
    ['Atlas Corse','Equipo de fábrica. +2 de ritmo y −3 puntos de riesgo de caída.']
  ]
  const rivals = ['Luca Moretti','Hugo Vidal','Nico Weber','Enzo Serra','Akira Sato','Mateo Costa','Leo Martín','Noah Keller','Rafa Gil','Sam Taylor','Tomás Ríos']
  const tracks = [
    ['Circuito de Valencia','Chiva, España','corner', 'Soleado',24],
    ['Circuito de Aragón','Alcañiz, España','speed','Nublado',21],
    ['Circuito de Jerez','Jerez, España','control','Lluvia',18],
    ['Circuito de Cataluña','Montmeló, España','corner','Soleado',26],
    ['Circuito de Mugello','Scarperia, Italia','speed','Soleado',28],
    ['Circuito de Assen','Assen, Países Bajos','control','Lluvia',16],
    ['Circuito de Portimão','Portimão, Portugal','corner','Nublado',22],
    ['Circuito de Motegi','Motegi, Japón','control','Nublado',20]
  ]
  tracks.push(...P.extra)
  const dates = ['12 de abril','7 de junio','6 de septiembre','8 de noviembre']
  const stats = ['speed','corner','control']
  const events = [
    ['El taller de papá','Tu padre quiere preparar la moto contigo. Tus amigos te esperan en el circuito.',
      ['Aprender con papá',{family:9,control:2,setup:2}],['Rodar con mis amigos',{mood:9,corner:3,energy:-12,family:-5}],['Descansar en casa',{health:7,energy:18}]],
    ['Tu primera afición','La cuenta del equipo quiere contar tu historia. En casa prefieren mantener cierta privacidad.',
      ['Grabar con el equipo',{fans:280,rapport:8,energy:-12,family:-6}],['Publicar solo la vuelta rápida',{fans:100,control:1}],['Reservar la tarde para casa',{family:9,mood:6,energy:10}]],
    ['Un cielo gris','Tu entrenador ofrece una sesión en mojado justo antes de competir.',
      ['Entrenar bajo la lluvia',{control:4,energy:-16,setup:3}],['Revisar la telemetría',{corner:2,rapport:5}],['Guardar fuerzas',{energy:20,health:9}]],
    ['La final o el festival','La función de tu hermana coincide con el último test antes de la final.',
      ['Estar en primera fila',{family:14,mood:12,setup:-2}],['Buscar la vuelta perfecta',{speed:3,setup:4,family:-12,energy:-9}],['Llegar para el aplauso final',{family:3,corner:1,energy:-4}]],
    ['Una plaza lejos de casa','La academia te invita a pasar un mes fuera. Es la primera vez que viajarías sin tu familia.',
      ['Aceptar la beca',{speed:4,control:2,family:-14,mood:-6}],['Entrenar en la pista local',{family:6,corner:2}],['Viajar solo los fines de semana',{speed:2,rapport:6,energy:-10}]],
    ['La foto del adelantamiento','Tu rival dice que le cerraste la puerta. El vídeo se está compartiendo en redes.',
      ['Hablar antes con mi rival',{control:2,mood:8,rapport:9}],['Subir mi cámara a bordo',{fans:460,energy:-8,rapport:-9}],['Desconectar el móvil',{energy:14,family:6,fans:-40}]],
    ['Deberes en el box','Mañana tienes examen. El jefe técnico acaba de traer un nuevo carenado.',
      ['Estudiar con mi madre',{family:10,control:2,setup:-2}],['Probar el carenado',{speed:2,setup:5,family:-8}],['Hacer las dos cosas',{energy:-18,rapport:8,corner:3}]],
    ['Dos formas de ganar','Tu compañero quiere compartir datos para el final de temporada.',
      ['Cruzar las telemetrías',{rapport:12,control:2}],['Proteger mi reglaje',{setup:5,rapport:-10}],['Practicar juntos',{corner:3,mood:5,energy:-12}]],
    ['El patrocinador local','Una tienda de motos se ofrece a pagar pruebas si participas en sus anuncios.',
      ['Firmar la campaña',{fans:650,speed:3,energy:-17}],['Pedir menos apariciones',{fans:190,corner:1,rapport:5}],['Quedarme con los míos',{family:8,mood:6,energy:10}]],
    ['El casco de la suerte','Tu hermano ha diseñado un casco. La escudería quiere mantener sus colores.',
      ['Llevar su diseño',{family:10,fans:420,rapport:-10}],['Mantener los colores',{rapport:10,setup:3}],['Diseñar juntos otra versión',{mood:6,family:5,energy:-7}]],
    ['La escuela del barrio','La escuela donde empezaste te invita a enseñar a los más pequeños.',
      ['Dar una clase',{fans:340,control:2,mood:7,energy:-10}],['Mandar un vídeo',{fans:100,energy:6}],['Trabajar en la frenada',{corner:3,setup:3,energy:-11}]],
    ['Una llamada del Mundial','Un ojeador estará en la grada. Tu equipo prefiere que no cambies el plan.',
      ['Montar un desarrollo corto',{setup:5,speed:1,rapport:-8}],['Respetar el plan',{rapport:10,control:2}],['Pasear con mi familia',{energy:18,family:6}]],
    ['El primer piso','Cerca de la fábrica podrías entrenar más. En casa siempre tienes apoyo.',
      ['Mudarme cerca del box',{rapport:8,speed:3,family:-12}],['Seguir en casa',{family:10,energy:12,mood:4}],['Compartir piso con otro piloto',{corner:2,mood:7,energy:-6}]],
    ['Una entrevista incómoda','Un periodista insiste en saber qué falla en la moto.',
      ['Defender al equipo',{rapport:10,mood:-4,setup:2}],['Hablar sin filtros',{fans:800,rapport:-12,mood:6}],['Pedir cambios en privado',{control:2,energy:-6,setup:4}]],
    ['Una moto nerviosa','El tren delantero se mueve al frenar. Hay tiempo para un último ajuste.',
      ['Probar una nueva horquilla',{corner:3,setup:4,energy:-15}],['Volver al reglaje base',{control:2,rapport:5}],['Descansar antes de la salida',{health:10,energy:18}]],
    ['Cumpleaños en casa','Tu familia te ha preparado una fiesta sorpresa. También hay una cena de patrocinadores.',
      ['Volver a casa',{family:15,mood:10,energy:-6}],['Acudir a la cena',{fans:900,rapport:8,family:-13}],['Cenar por videollamada',{family:3,energy:12}]],
    ['Tu voz en el paddock','Los pilotos jóvenes piden que les representes en una reunión.',
      ['Tomar la palabra',{fans:650,control:2,energy:-10}],['Preparar datos con el equipo',{rapport:9,corner:2}],['Priorizar la recuperación',{health:10,energy:14}]],
    ['El precio de la fama','Una marca ofrece un documental con acceso a tu vida privada.',
      ['Abrir las puertas',{fans:1500,family:-15,energy:-10}],['Grabar solo en el box',{fans:550,rapport:-5,setup:2}],['Proteger mi intimidad',{mood:8,family:9}]],
    ['La vieja escuela','Tu primer entrenador te invita a probar la moto con la que debutaste.',
      ['Volver a mis raíces',{family:9,mood:10,corner:1}],['Entrenar con la moto actual',{speed:3,setup:4,energy:-15}],['Organizar un encuentro con fans',{fans:950,mood:6,energy:-8}]],
    ['Órdenes de equipo','El box te pide que ayudes a tu compañero a encontrar ritmo.',
      ['Darle rueda',{rapport:14,setup:-3,control:2}],['Centrarme en mi carrera',{setup:5,rapport:-10}],['Compartir mis referencias',{rapport:5,corner:2,energy:-7}]],
    ['Dos generaciones','La fábrica te ofrece una moto nueva. La anterior aún lleva meses de trabajo de tus mecánicos.',
      ['Desarrollar la nueva moto',{speed:3,rapport:-8,energy:-10}],['Pulir la anterior',{control:1,setup:3,rapport:6}],['Comparar datos en privado',{corner:2,energy:-5}]],
    ['Ventana de lluvia','El radar anuncia diez minutos en seco. Tu compañero aún no ha salido.',
      ['Cederle el turno',{rapport:15,setup:-2}],['Salir ya',{setup:5,energy:-12}],['Guardar neumáticos',{control:2,energy:6}]],
    ['Un vídeo sin contexto','Una broma en el box se ha hecho viral y tu mecánico se siente ridiculizado.',
      ['Pedir disculpas en público',{rapport:14,fans:-260}],['Hablar con él en privado',{rapport:5,mood:6}],['Aprovechar la atención',{fans:1100,rapport:-18,mood:-6}]],
    ['La silla vacía','Tu padre ha dejado de acompañarte a los circuitos. Echa de menos los domingos tranquilos.',
      ['Volver al taller juntos',{family:14,mood:7,energy:-10}],['Invitarlo al muro',{family:6,control:2}],['Seguir la agenda de prensa',{family:-10,fans:800,setup:2}]],
    ['Nuevo jefe técnico','El equipo quiere fichar a una ingeniera con ideas distintas sobre cómo frenas.',
      ['Cambiar de método',{corner:4,energy:-14}],['Mantener mi rutina',{setup:3,rapport:-6}],['Preparar un test conjunto',{control:1,rapport:9}]],
    ['El coste del viaje','Los vuelos encadenados dejan una única tarde libre.',
      ['Dormir en el hotel',{energy:25,health:5}],['Hacer un directo',{fans:850,energy:-7}],['Llamar a casa',{family:9,mood:9}]],
    ['La joven promesa','Una piloto de MotoMini te pide que la acompañes en su debut.',
      ['Ser su mentor',{fans:500,mood:12,energy:-14}],['Revisar sus datos',{control:2,energy:-5}],['Preparar mi propia carrera',{speed:2,setup:2}]],
    ['El muro de mensajes','Tu equipo ha impreso los mensajes de la afición antes de la final.',
      ['Contestar a mano',{fans:800,mood:8,energy:-9}],['Leerlos con la familia',{family:8,mood:6}],['Aislarme en el box',{setup:4,fans:-200}]],
    ['Vuelta a los orígenes','El dueño del karting donde empezaste quiere cerrar. Hay una última carrera benéfica.',
      ['Organizar la despedida',{family:10,fans:900,energy:-14}],['Ceder mi primer casco',{mood:6,fans:300}],['Concentrarme en el campeonato',{setup:4,family:-8}]],
    ['La curva que se resiste','Pierdes dos décimas en el mismo viraje. Un rival te ofrece su rueda.',
      ['Estudiar su trazada',{corner:3,energy:-10}],['Cambiar el desarrollo',{speed:2,setup:2,rapport:-5}],['Aceptar una vuelta más lenta',{control:2,mood:6}]],
    ['La portada','Una revista quiere poner a tu familia en portada junto a ti.',
      ['Posar juntos',{fans:1250,family:-12}],['Hablar solo de la moto',{rapport:8,fans:250}],['Pasar el día sin cámaras',{family:9,energy:10}]],
    ['El box se divide','Parte del equipo quiere arriesgar para la última carrera. Los demás quieren asegurar puntos.',
      ['Escuchar a todos',{rapport:12,energy:-9}],['Imponer mi reglaje',{setup:5,rapport:-10}],['Guardar fuerzas',{health:6,energy:14}]],
    ['Un invierno diferente','Ya no recuperas igual entre pruebas. Toca rehacer la pretemporada.',
      ['Priorizar el descanso',{health:12,energy:18}],['Trabajar la precisión',{control:3,energy:-12}],['Prepararme en casa',{family:7,mood:8}]],
    ['La oferta de televisión','Te proponen comentar las carreras al retirarte. La prueba coincide con una sesión técnica.',
      ['Hacer la prueba',{fans:900,rapport:-7}],['Aplazar la respuesta',{mood:5,energy:7}],['Ir al simulador',{speed:2,setup:3,energy:-11}]],
    ['Una promesa familiar','Hace años prometiste pasar un verano entero en casa.',
      ['Cumplir mi palabra',{family:17,mood:9,setup:-3}],['Repartir el verano',{family:5,control:1}],['Probar un chasis nuevo',{corner:3,setup:3,family:-15}]],
    ['La foto de la parrilla','Tu rival de la infancia anuncia su retirada. Te invita a una última cena.',
      ['Brindar por los dos',{mood:12,energy:-10,fans:300}],['Mandar un recuerdo',{mood:5,energy:6}],['Revisar la salida',{setup:4,mood:-5}]],
    ['El futuro del equipo','La escudería quiere que formes al piloto que podría sustituirte.',
      ['Enseñarle mis secretos',{rapport:15,mood:8,energy:-10}],['Compartir solo datos',{rapport:5,control:1}],['Luchar por mi plaza',{speed:3,rapport:-8}]],
    ['La grada naranja','Un grupo de seguidores ha cruzado el país para verte entrenar.',
      ['Abrir el garaje',{fans:1150,rapport:-10}],['Firmar después de entrenar',{fans:650,energy:-12,corner:1}],['Saludar desde el muro',{energy:10,mood:4}]],
    ['El viaje de vuelta','Hay una escala larga cerca de casa antes de la próxima prueba.',
      ['Sorprender a mi familia',{family:12,energy:-10}],['Descansar en el hotel',{energy:20}],['Revisar vídeos del circuito',{control:2,setup:2}]],
    ['Una moto para el museo','Un museo pide la moto de tu primer podio. Tu padre la guarda en su taller.',
      ['Exponerla con su historia',{fans:1100,family:-6}],['Conservarla en casa',{family:12,mood:5}],['Organizar visitas al taller',{family:5,fans:450,energy:-9}]],
    ['El último gran cambio','Un nuevo estilo de frenada está ganando terreno entre los más jóvenes.',
      ['Aprender desde cero',{corner:4,energy:-18}],['Adaptar lo que sé',{control:2,setup:1}],['Ser fiel a mi estilo',{mood:8,setup:2}]],
    ['Una escuela propia','El ayuntamiento te ofrece un terreno para enseñar a pilotar.',
      ['Diseñar la escuela',{fans:1000,energy:-15,mood:9}],['Involucrar a mi familia',{family:10,fans:250}],['Dejarlo para la retirada',{energy:10,setup:2}]],
    ['Un mensaje de madrugada','Tu equipo sigue trabajando en una avería. Llevan horas en el box.',
      ['Acompañar al equipo',{rapport:12,energy:-12,setup:4}],['Mandar la cena',{rapport:6,mood:4}],['Dormir hasta la salida',{energy:20,rapport:-5}]],
    ['El peso de los años','Tras una sesión larga vuelves a sentir el desgaste de tantos kilómetros.',
      ['Acortar el entrenamiento',{health:14,energy:12,setup:-2}],['Pedir una ergonomía nueva',{control:2,rapport:-5}],['Buscar una última décima',{setup:5,energy:-13,health:-5}]],
    ['Un hueco en la agenda','El patrocinador ha cancelado una gira. Tienes una semana por delante.',
      ['Escaparme con la familia',{family:10,energy:12}],['Reunir a la afición',{fans:1000,mood:6}],['Entrenar a puerta cerrada',{speed:3,setup:2,energy:-12}]],
    ['La caja de herramientas','Tu mecánico se jubila y busca a alguien que continúe su trabajo.',
      ['Formar a su aprendiz',{rapport:10,energy:-9,control:2}],['Contratar experiencia',{setup:4,rapport:-8}],['Pedir consejo a papá',{family:7,mood:5}]],
    ['El sonido del silencio','Durante el viaje descubres cuánto echas de menos una tarde sin compromisos.',
      ['Apagar el teléfono',{mood:11,energy:14,fans:-100}],['Llamar a mi hermana',{family:12,mood:6}],['Repasar el circuito',{setup:3,corner:1}]],
    ['Antes del último año','Hay una sesión de pruebas justo después de la final. El equipo quiere contar contigo.',
      ['Reservar fuerzas',{energy:20,health:8}],['Pedir una moto a mi medida',{setup:4,rapport:-6}],['Confiar en mi equipo',{rapport:9,mood:6}]],
    ['El anuncio','Es tu última temporada. Todo el mundo quiere saber cuándo colgarás el casco.',
      ['Anunciarlo con mi familia',{family:11,mood:8}],['Grabar una despedida',{fans:1400,energy:-12}],['Esperar a la última carrera',{setup:4,mood:-6}]],
    ['La última libreta','Tu primera libreta de reglajes ha aparecido en una caja del taller.',
      ['Releerla con papá',{family:12,mood:9}],['Publicar unas páginas',{fans:1000,rapport:-8}],['Compararla con mis datos',{control:2,setup:3}]],
    ['Una última petición','El equipo quiere que pruebes el prototipo del año que viene.',
      ['Ayudar al próximo piloto',{rapport:15,energy:-14,mood:6}],['Centrarme en el presente',{setup:4,rapport:-5}],['Despedirme de la fábrica',{health:8,mood:8}]],
    ['La última vuelta','Empieza tu último fin de semana. Papá te espera a la entrada del box.',
      ['Abrazar a los míos',{family:14,mood:12}],['Saludar a la grada',{fans:1600,mood:6}],['Cerrar los ojos y trazar cada curva',{setup:6,control:2}]]
  ]
  const recovery = ['El regreso al circuito','Tras la caída aún te duele el hombro. Sin el alta tendrás que perderte esta ronda.',
    ['Rehabilitación intensiva',{health:38,energy:-14}],['Recuperarme en familia',{health:24,family:12,mood:8}],['Reposo y apoyo del equipo',{health:28,rapport:8,energy:15}]]
  const risks=[1,5,17]
  function create(seed=1){
    return {...defaults(0),narrativeFrom:1,seed, name:'Álex Navarro', number:27, country:'España', style:0, team:0,
      season:1, level:0, round:0, phase:'event', energy:85, health:100, mood:78, family:92,
      fans:125, rapport:65, speed:44, corner:44, control:44, setup:0,
      week:null,live:null,history:[], actions:[], message:'', read:0}
  }
  const age=s=>E.age(s)
  const trackId=s=>s.visor&&E.now(s)>=s.visor.from&&E.rounds(s)>4
    ?(s.round+(s.season-1)*3)%22:E.rounds(s)>4?(s.round+(s.season-1)*3)%8:(s.level<2?[0,1,2,3]:s.level===2?[6,1,2,3]:[4,5,7,0])[s.round]
  const track=s=>tracks[trackId(s)]
  function story(s){
    if(E.extra(s))return E.event(s)
    const chapter=episodes.pick(s)
    if(chapter)return chapter.event
    if(s.health<65){
      const last=s.tour?.wounds.at(-1)
      if(A.active(s)&&last)return [recovery[0],E.injuries[last.type]+'. '+(E.grounded(s)?'El equipo ya ha llamado al sustituto. Hoy toca elegir cómo recuperarte.':'El equipo médico volverá a valorar tu estado antes de los libres.'),...recovery.slice(2)]
      return recovery
    }
    const event=events[(E.core(s)||1)-1]
    if(E.core(s)===40&&!s.history.some(r=>r.pos&&r.pos<=3))
      return [event[0],'Un museo pide la moto de tu debut. Tu padre la guarda en su taller.',...event.slice(2)]
    if(E.core(s)===50&&script.intent(s.history[0])==='Aprender con papá'){
      return [event[0],'Tu padre ha encontrado los primeros reglajes que anotasteis juntos, antes del debut en Valencia.',
        ['Repetir aquel ritual',{family:12,mood:9,setup:4}],...event.slice(3)]
    }
    if(E.core(s)===42&&!script.echo(s)&&s.history.some(r=>r.decision==='Ser su mentor')){
      return [event[0],'La piloto a la que ayudaste en MotoMini quiere enseñar en tu escuela.',
        ['Fundar la escuela juntos',{fans:1000,rapport:8,mood:9}],...event.slice(3)]
    }
    return script.rewrite(s,event)
  }
  const seasonRaces=s=>s.history.filter(r=>r.season===s.season)
  const clamp=(n,lo=0,hi=100)=>Math.min(hi,Math.max(lo,n))
  const factor=s=>scale(s.level)
  const scale=level=>[1,2,4,10,25,100][level]
  const sponsors=[
    {name:'Brújula',goal:'Terminar tres carreras',base:260,bonus:520,min:0,need:3},
    {name:'Apex Wear',goal:'Ganar dos duelos',base:190,bonus:1050,min:100,need:2},
    {name:'Voltia',goal:'Lograr dos podios',base:120,bonus:1800,min:700,need:2}
  ]
  const upgrades=[
    {name:'Test de telemetría',cost:900,detail:'+2 de ritmo esta ronda y +1 en la habilidad clave.'},
    {name:'Fisioterapia',cost:650,detail:'+16 de salud y +12 de energía antes de la salida.'},
    {name:'Neumáticos de ensayo',cost:550,detail:'−5 puntos de riesgo de caída esta ronda, con un mínimo del 1 %.'}
  ]
  const stances=[
    ['Respeto','Sin cambios de ritmo ni riesgo. La tensión baja 4.'],
    ['Compartir datos','Ambos ganáis 1 de ritmo. Confianza +4 y tensión −15.'],
    ['Desafiar','Ritmo +1,5, riesgo +4 puntos y tensión +15. Vencer atrae afición. Perder cuesta ánimo.']
  ]
  const packages=[
    ['Base','Sueldo garantizado y prima por podio.'],
    ['Más sueldo','60 % más de sueldo a cambio de la prima por podio.'],
    ['Prioridad técnica','+1,5 de ritmo toda la temporada a cambio del 40 % del sueldo.']
  ]
  // Presupuesto de la temporada. La escudería garantiza los gastos de inscripción.
  function defaults(level){
    return {cash:1200*scale(level),sponsor:null,upgrade:null,stance:0,tension:25,
      partner:null,love:0,cohabit:false,breakups:0,lifeLog:[],deals:[],offers:{},deal:0,
      payments:[],duels:{},prestige:30,brandOffers:{},brandDeal:0}
  }
  function needsProfile(p){
    if(p.introduced===true||p.phase!=='event'||p.actions.length||p.history.length||
      p.season!==1||p.round!==0||p.sponsor!==null||p.upgrade!==null||p.stance)return false
    const sample=create()
    return ['name','number','country','style'].every(k=>p[k]===sample[k])
  }
  function restore(s){
    const restored={week:null,...defaults(s.level),...s}
    if(!bonds.valid(s))delete restored.calls
    if(s.narrativeFrom===undefined)restored.narrativeFrom=needsProfile(restored)?1:script.number(s)+1
    if(s.phase==='race'&&!s.week)restored.phase='practice'
    return restored
  }
  const openMarket=s=>(!s.beat||s.beat==='office')&&['event','practice','qualifying','life'].includes(s.phase)
  const brandWindow=s=>!s.round&&s.sponsor===null&&(!s.beat||s.beat==='office')&&
    ['practice','qualifying'].includes(s.phase)
  const rivalId=s=>[3,2,3,2,1,1][s.level]
  const rival=s=>rivals[rivalId(s)-1]
  function duelRecord(s){
    return s.duels[rivalId(s)]||{wins:0,losses:0}
  }
  function moveCash(s,label,amount){
    if(!amount)return
    if(s.cash+amount<0)throw Error('Presupuesto insuficiente')
    s.cash+=amount
    s.payments.push({season:s.season,round:s.round,label,amount})
  }
  const brandPackages=[
    ['Base','Fijo por salida y prima por objetivo.'],
    ['Más fijo','40 % más por salida a cambio de la mitad de la prima.'],
    ['Prima por rendimiento','75 % más de prima a cambio de un 25 % menos por salida y un resultado más.']
  ]
  function brandTerms(id,deal=0){
    const v=sponsors[id]
    const extra=deal===2
    return {...v,base:Math.round(v.base*[1,1.4,.75][deal]),bonus:Math.round(v.bonus*[1,.5,1.75][deal]),
      need:v.need+Number(extra),goal:extra?['Terminar cuatro carreras','Ganar tres duelos','Lograr tres podios'][id]:v.goal}
  }
  function brandLock(s,id){
    const min=sponsors[id].min*factor(s)
    return s.fans<min?'Requiere '+min.toLocaleString('es-ES')+' seguidores.':''
  }
  function brandProposal(s,id,deal){
    const reach=Math.min(25,s.fans/(factor(s)*40))
    const chance=clamp(Math.round(32+reach+(s.road?.audit?4:0)+s.prestige*.45-id*6+(deal===2?14:0)),10,95)
    return {...brandTerms(id,deal),chance:deal?chance:100}
  }
  function brandBargain(s,id,deal){
    if(!brandWindow(s)||!Number.isInteger(id)||!sponsors[id]||
      ![1,2].includes(deal)||brandLock(s,id)||s.brandOffers[id])throw Error('Contraoferta no disponible')
    const {chance}=brandProposal(s,id,deal)
    const accepted=roll(s,60+id)*100<chance
    s.brandOffers[id]={deal,accepted,chance,at:brandTime(s)}
    if(!accepted)apply(s,{mood:-2})
  }
  const brandTime=s=>s.phase==='qualifying'?34:24
  function sponsorProgress(s){
    const target=s.sponsor==null?null:brandTerms(s.sponsor,s.brandDeal)
    if(!target)return null
    const n=seasonRaces(s).filter(r=>[r.pos>0,r.duel?.won,r.pos>0&&r.pos<=3][s.sponsor]).length
    return {...target,n,complete:n>=target.need}
  }
  function manage(s,action,id){
    if(!openMarket(s)||!Number.isInteger(id)||id<0||id>2)throw Error('Gestión cerrada')
    if(action==='sponsor'){
      if(!brandWindow(s)||brandLock(s,id))throw Error('Patrocinio no disponible')
      s.sponsor=id
      s.brandDeal=s.brandOffers[id]?.accepted?s.brandOffers[id].deal:0
      s.brandAt=brandTime(s)+3
    }else if(action==='upgrade'){
      if(s.upgrade!==null)throw Error('Ya has invertido esta ronda')
      const item=upgrades[id]
      moveCash(s,item.name,-item.cost*factor(s))
      s.upgrade=id
      if(id===0)apply(s,{[track(s)[2]]:1})
      if(id===1)apply(s,{health:16,energy:12})
    }else if(action==='stance')s.stance=id
    else throw Error('Acción desconocida')
  }
  function relationship(s){
    if(age(s)<18)return null
    if(!s.partner){
      const variant=s.narrativeFrom<=script.number(s)?s.seed%4:0
      const person=['Dani','Alexis','Vega','Noa'][(s.season-4+variant)%4]
      if(variant&&(s.season+variant)%2)return ['La foto que falta',person+', de '+(age(s)+1)+' años, ha fotografiado todo el fin de semana. Cuando te pide una foto juntos, te quedas sin palabras.',
        ['Invitar a '+person+' a cenar sin cámaras',{love:55,mood:9,energy:-6},person],
        ['Presentarle a la pandilla',{mood:6,family:4}],['Posar y volver al hotel',{energy:12,control:1}]]
      return ['Después de la carrera','En una cena conoces a '+person+', de '+(age(s)+1)+' años. Os pasáis la noche hablando y te propone volver a quedar.',
        ['Empezar una relación con '+person,{love:55,mood:9,energy:-6},person],
        ['Quedar como amigos',{mood:6,family:4}],['Seguir por mi cuenta',{energy:12,control:1}]]
    }
    const p=s.partner
    if(s.love<40)return ['Una conversación pendiente',p+' siente que el equipo decide hasta cuándo podéis veros.',
      ['Reservar los días libres para los dos',{love:27,energy:-9,family:5}],
      ['Mantener la agenda de viajes',{love:-17,setup:2}],
      ['Terminar la relación de mutuo acuerdo',{mood:-5},'end']]
    if(!s.cohabit&&s.love>=70)return ['Dos juegos de llaves',p+' te propone compartir casa. Buscáis un lugar cerca del circuito.',
      ['Mudarnos juntos',{love:10,family:5,energy:-9},'home'],
      ['Conservar nuestros espacios',{love:4,mood:8}],
      ['Dejar la relación',{mood:-4},'end']]
    const together=s.cohabit?'La mudanza os dio estabilidad, pero apenas coincidís. ':''
    const scenes=[
      ['Vacaciones en duda',together+p+' ha pedido una semana libre. Tu equipo ofrece una prueba en esas fechas.',
        ['Hacer el viaje',{love:24,mood:10,energy:6}],['Repartir la semana',{love:10,control:1}],['Ir al test completo',{love:-15,speed:2,energy:-6}]],
      ['Bajo los focos',p+' prefiere que vuestra vida privada quede fuera de las redes. Una marca os ofrece una campaña.',
        ['Declinar la campaña',{love:22,mood:8}],['Grabar a solas',{love:8,fans:350,energy:-6}],['Insistir en aparecer juntos',{love:-17,fans:800,mood:-6}]],
      ['Una oportunidad lejos',p+' ha recibido una oferta de trabajo en otra ciudad.',
        ['Adaptar el calendario',{love:21,energy:-8,family:7}],['Acordar visitas regulares',{love:10,mood:5}],['Priorizar los entrenamientos',{love:-16,corner:2}]]
    ]
    if(s.narrativeFrom<=script.number(s))scenes.push(
      ['Una noche sin cobertura',p+' ha reservado una cabaña en un valle sin señal. El equipo quiere hablar cada tarde.',
        ['Desconectar juntos',{love:23,energy:12,rapport:-5}],['Pactar una sola llamada',{love:11,mood:6}],['Dormir cerca del box',{love:-14,setup:2}]],
      ['Un dorsal para dos',p+' quiere correr una prueba popular contigo. Tu calendario ya incluye una sesión técnica ese día.',
        ['Entrenar y correr juntos',{love:20,mood:9,energy:-10}],['Esperar en la meta',{love:10,family:6}],['Quedarme en la fábrica',{love:-15,control:2}]])
    const scene=scenes[(s.season+(scenes.length===3?0:s.seed))%scenes.length]
    // Siempre es posible cerrar la relación sin esperar a una crisis.
    return [...scene,['Seguir caminos distintos',{mood:-4},'end']]
  }
  function personalChoice(s,i){
    const [label,delta,move]=relationship(s)[2+i]
    const before=s.partner
    if(move==='home')s.cohabit=true
    else if(move&&move!=='end')s.partner=move
    const effect=apply(s,delta)
    const ended=!!before&&(move==='end'||s.love<20)
    if(ended){
      if(move!=='end')apply(s,{mood:-12})
      s.breakups++
      s.partner=null
      s.cohabit=false
      s.love=0
    }
    s.lifeLog.push({season:s.season,label,person:before||s.partner,ended,effect})
  }
  function promotion(s){
    const races=seasonRaces(s),pos=rank(s)
    const pts=races.reduce((n,r)=>n+(r.points||0)+(r.sprint||0),0)
    const wins=races.filter(r=>r.pos===1).length
    const podiums=races.filter(r=>r.pos>0&&r.pos<=3).length
    const requirements=[
      ['Puesto',pos,targets[s.level],pos<=targets[s.level]&&races.length>0],
      ['Puntos',pts,[28,36,48,58,85,0][s.level]],
      ['Podios',podiums,[0,0,1,2,3,0][s.level]],
      ['Victorias',wins,[0,0,0,0,2,0][s.level]],
      ['Duelos',races.filter(r=>r.duel?r.duel.won:r.pos>0&&r.pos<r.order.indexOf(1)+1).length,s.level===4?3:0]
    ].filter(r=>r[2]).map(([label,value,target,met])=>({label,value,target,met:met??value>=target}))
    for(const r of requirements)if(r.label!=="Puesto"){r.target=Math.ceil(r.target*E.rounds(s)/4);r.met=r.value>=r.target}
    const passed=requirements.every(r=>r.met)
    return {requirements,passed,pts,pos,wins,podiums,up:s.season<E.seasons(s)&&s.level<5&&races.length===E.rounds(s)&&passed&&age(s)+(E.rounds(s)===4?2:1)>=ages[s.level+1]}
  }
  const qualifies=s=>promotion(s).up
  const nextLevel=s=>s.tour?.fallback==='lower'?Math.max(0,s.level-1):s.tour?.fallback==='test'?s.level:s.level+Number(qualifies(s))
  const premium=s=>(seasonRaces(s).length>0&&rank(s)<=3)||s.fans>=2000*factor(s)||s.rapport>=85
  function teamLock(s,id){
    const mentor=s.visor?.lineage.at(-1)
    if(mentor&&id===4&&nextLevel(s)===5&&s.visor.rep[7]<45)return mentor.rival+' exige respeto en pista para aceptar tu fichaje.'
    if(E.lock(s,id))return E.lock(s,id)
    if(id===1&&!premium(s))return 'Top 3, confianza 85 o '+(2000*factor(s)).toLocaleString('es-ES')+' seguidores.'
    if(id>=3){
      if(nextLevel(s)<3)return 'Disponible a partir de Moto3.'
      if(id===3&&(rank(s)>3||s.prestige<45))return 'Top 3 y prestigio 45.'
      if(id===4&&(s.rapport<70||s.prestige<55))return 'Confianza 70 y prestigio 55.'
    }
    return ''
  }
  function terms(team,deal,level){
    const unit=scale(level)
    const salary=[260,370,210,480,410][team]
    return {pay:Math.round(salary*[1,1.6,.6][deal])*unit,bonus:deal===1?0:[150,250,120,350,240][team]*unit,
      pace:[0,3,0,4,2][team]+(deal===2?1.5:0)}
  }
  // El objetivo se fija al firmar. Los contratos anteriores y el del debut quedan exentos.
  function teamGoal(team,deal,level){
    const need=[3,2,2,2,3][team]+Number(deal!==0)
    const goal=['Terminar carreras','Acabar en el top 5','Ganar duelos','Subir al podio','Acabar en el top 6'][team]
    return {goal,need,prize:([250,480,350,750,550][team]+(deal?200:0))*scale(level)}
  }
  function teamProgress(s){
    if(!s.deals.some(d=>d.season===s.season&&d.objective))return null
    const target=teamGoal(s.team,s.deal,s.level)
    const n=seasonRaces(s).filter(r=>r.pos>0&&[true,r.pos<=5,r.duel?.won,r.pos<=3,r.pos<=6][s.team]).length
    return {...target,n,complete:n>=target.need}
  }
  function proposal(s,team,deal){
    const chance=clamp(Math.round(12+(s.road?.audit?6:0)+(s.tour?.own.includes(9)&&!s.road?.independent?10:0)+s.prestige*.36+s.rapport*.31+(4-rank(s))*4-(team>=3?12:0)-(deal===2?6:0)),10,95)
    const level=nextLevel(s)
    return {...terms(team,deal,level),...teamGoal(team,deal,level),chance:deal?chance:100}
  }
  function bargain(s,id,deal){
    if(s.season>=E.seasons(s)||s.phase!=='contract'||!Number.isInteger(id)||!teams[id]||![1,2].includes(deal)||teamLock(s,id)||s.offers[id])throw Error('Contraoferta no disponible')
    const {chance}=proposal(s,id,deal)
    const accepted=roll(s,50+id)*100<chance
    s.offers[id]={deal,accepted,chance}
    if(!accepted)apply(s,{mood:-5})
  }
  function sign(s,id){
    if(s.season>=E.seasons(s)||!teams[id]||teamLock(s,id))throw Error('Sin oferta')
    const up=qualifies(s)&&!s.tour?.fallback
    const previous=rivalId(s)
    if(up)s.level++
    if(s.tour?.fallback==='lower')s.level=Math.max(0,s.level-1)
    if(rivalId(s)!==previous)s.tension=duelRecord(s).tension??25
    E.winter(s,id)
    s.team=id
    s.deal=s.offers[id]?.accepted?s.offers[id].deal:0
    s.season++
    s.deals.push({season:s.season,team:id,deal:s.deal,level:s.level,objective:true})
    if(s.history.length&&Object.keys(s.offers).length)s.history.at(-1).teamOffers=s.offers
    s.offers={}
    s.sponsor=null
    s.brandOffers={}
    s.brandDeal=0
    delete s.brandAt
    s.round=0
    for(const k of stats)apply(s,{[k]:age(s)>30?-4:up?3:0})
    apply(s,{health:45,energy:35,mood:6,rapport:-5})
    prepare(s)
  }
  function settle(s,r){
    const unit=factor(s),start=s.cash
    const contract=terms(s.team,s.deal,s.level)
    const id=rivalId(s),other=r.order.indexOf(id)+1
    const won=r.pos>0&&r.pos<other
    const record=duelRecord(s)
    record[won?'wins':'losses']++
    s.duels[id]=record
    r.duel={name:rival(s),other,won,stance:s.stance}
    r.upgrade=s.upgrade
    r.sponsor=s.sponsor
    if(!s.round){
      if(s.brandAt)r.brandAt=s.brandAt
      if(Object.keys(s.brandOffers).length)r.brandOffers=s.brandOffers
    }
    if(s.brandDeal)r.brandDeal=s.brandDeal
    r.deal=s.deal
    if(!r.skip){
      const clash=s.stance===2
      const d=apply(s,{tension:[-4,-15,15][s.stance],rapport:s.stance===1?4:0,
        prestige:won?(clash?4:2):r.crash?-4:-1,mood:won?3:clash?-8:-2,fans:clash&&won?300:0})
      for(const [k,v] of Object.entries(d))r.change[k]=(r.change[k]||0)+v
    }
    moveCash(s,'Sueldo',contract.pay)
    if(r.pos>0&&r.pos<=3)moveCash(s,'Prima de podio',contract.bonus)
    moveCash(s,'Premio',r.points*10*unit)
    if(s.sponsor!==null){
      const target=sponsorProgress(s)
      if(!r.skip)moveCash(s,target.name,target.base*unit)
      if(s.round===E.rounds(s)-1){
        r.sponsorMet=target.complete
        if(target.complete)moveCash(s,'Objetivo · '+target.name,target.bonus*unit)
        const d=apply(s,{prestige:target.complete?6:-4})
        r.change.prestige=(r.change.prestige||0)+(d.prestige||0)
      }
    }
    const goal=teamProgress(s)
    if(goal){
      r.teamCount=goal.n
      if(s.round===E.rounds(s)-1){
        r.teamMet=goal.complete
        if(goal.complete)moveCash(s,'Objetivo · '+teams[s.team][0],goal.prize)
        const d=apply(s,goal.complete?{rapport:7,prestige:3}:{rapport:-8,prestige:-3})
        for(const [k,v] of Object.entries(d))r.change[k]=(r.change[k]||0)+v
      }
    }
    const cost=(r.crash?850:300)*unit
    const trip=s.road?.club&&s.level<3?Math.round(cost*.8):cost
    moveCash(s,r.crash?'Viaje y reparación':'Desplazamiento',-Math.min(trip,s.cash))
    r.net=s.cash-start-(s.upgrade!==null?upgrades[s.upgrade].cost*unit:0)
    r.cash=s.cash
    record.tension=s.tension
    r.tension=s.tension
    r.prestige=s.prestige
  }

  function changes(s,delta){
    const changed={}
    for(const [k,value] of Object.entries(delta)){
      const v=k==='fans'?value*factor(s):value
      const next=k==='setup'?s[k]+v:clamp(s[k]+v,0,k==='fans'?1e9:100)
      if(next!==s[k]) changed[k]=next-s[k]
    }
    return changed
  }
  function apply(s,delta){
    const d=changes(s,delta)
    for(const key in d)s[key]+=d[key]
    return d
  }
  function roll(s,i){
    let x=(s.seed+Math.imul(s.season,2357)+s.round*313+i*127)>>>0
    x=Math.imul(x^(x>>>16),0x7feb352d)
    x=Math.imul(x^(x>>>15),0x846ca68b)
    return ((x^(x>>>16))>>>0)/4294967296
  }
  function risk(s,i){
    const extra=(s.team===4?-3:0)+(s.upgrade===2?-5:0)+(s.stance===2?4:0)+(s.tension>=70?3:0)
    return clamp(Math.round(extra+risks[i]+(track(s)[3]==='Lluvia'?5:0)+
      Math.max(0,55-s.energy)*.48+Math.max(0,85-s.health)*.38-(s.control-44)*.085),1,65)
  }
  function performance(s){
    const skill=track(s)[2]
    const bike=terms(s.team,s.deal,s.level).pace
    const prep=E.setup(s)+s.setup+(s.upgrade===0?2:0)
    const duel=s.stance===2?1.5:s.stance
    const technique=(s.speed+s.corner+s.control+2*s[skill])/5
    const fitness=(s.energy-75)*.09+(s.health-95)*.14+A.fit(s)
    const focus=(s.mood-75)*.07+(s.rapport-65)*.05
    const total=technique+bike+prep+duel+fitness+focus
    const category=A.active(s)?A.category(total,s.level)-total:0
    return {technique,bike,prep,duel,fitness,focus,total:total+category,...(category?{category}:{})}
  }
  const points=[25,20,16,13,11,10,9,8,7,6,5,4]
  function standings(s){
    const names=[s.name,...(s.world?s.world.grid.map((i,j)=>E.guest(s,j)?.name||s.world.drivers[i].name):rivals)], races=seasonRaces(s)
    return names.map((name,id)=>{
      const results=races.map(r=>r.order.indexOf(id))
      return {id,name,points:races.reduce((sum,r)=>sum+(sectors.sprint[r.week?.sprint?.indexOf(id)]||0),0)+results.reduce((a,p)=>a+(points[p]||0),0),results}
    }).sort((a,b)=>{
      if(b.points!==a.points)return b.points-a.points
      for(let pos=0;pos<12;pos++){
        const diff=b.results.filter(n=>n===pos).length-a.results.filter(n=>n===pos).length
        if(diff)return diff
      }
      return a.id-b.id
    })
  }
  const rank=s=>standings(s).findIndex(p=>!p.id)+1
  const targets=[6,5,3,2,1,1]
  // Una misma parrilla conserva su ritmo de referencia durante todo el domingo.
  function field(s){
    const base=[46,56,69,83,102,104][s.level]+Math.min(6,(age(s)-ages[s.level])*.65)
    return rivals.map((_,j)=>({id:j+1,score:base+5-j*1.35+lives.pace(s,j,wet(s))+roll(s,j+3)*15-7.5+
      (j+1===rivalId(s)?(s.stance===1?1:0)+(s.tension>=70?2:0):0)}))
  }
  const wet=s=>track(s)[3]==='Lluvia'
  const laps=s=>[8,10,12,16,20,24][s.level]
  const practice=[
    ['Ensayar la vuelta rápida','+3 de ritmo en clasificación · −4 de energía'],
    ['Probar una tanda larga','−8 de desgaste en cada tramo · −3 de energía'],
    ['Afinar la suspensión','+1 de ritmo en carrera · −6 de energía']
  ]
  function practiceRun(s,i){
    apply(s,{energy:-[4,3,6][i]})
    const skill=track(s)[2]
    const score=performance(s).total+roll(s,70)*6-3+(i===0?3:0)
    const fpPos=1+field(s).filter(o=>o.score+roll(s,70+o.id)*6-3>score).length
    s.week={practice:i,fpPos,fpTime:time(s,score,850),skill,grip:100,pace:0,log:[]}
    A.configure(s,trackId(s),s.week)
    if(s.week.lab)s.week.fpPos=1+field(s).filter(o=>o.score+roll(s,70+o.id)*6-3>score+s.week.lab.delta/107).length
    s.phase='qualifying'
  }
  function time(s,score,pad=0){
    // Milisegundos ficticios. El mismo crono de referencia rige para los 12 pilotos.
    return Math.round((s.level===0?52000:92000)+(s.round%4)*2740+(wet(s)?4300:0)+pad+(44-score)*107)
  }
  function qualifying(s){
    const extra=wet(s)?8:0
    return [
      ['Buscar pista libre',0,0,0],
      ['Seguir un rebufo',3,13+extra,2],
      ['Una vuelta al límite',6,32+extra,5]
    ]
  }
  function qualify(s,i){
    const [,boost,chance,cost]=qualifying(s)[i]
    const w=s.week
    const spoiled=roll(s,84)*100<chance
    const score=performance(s).total+(w.practice===0?3:0)+(w.lab?.delta||0)/109+roll(s,85)*8-4+(spoiled?-7:boost)
    const grid=field(s).map(o=>({id:o.id,ms:time(s,o.score+roll(s,85+o.id)*8-4)}))
    grid.push({id:0,ms:time(s,score)})
    grid.sort((a,b)=>a.ms-b.ms||a.id-b.id)
    const pos=grid.findIndex(o=>o.id===0)+1
    Object.assign(w,{qualifying:i,spoiled,grid,pos,start:pos})
    apply(s,{energy:-cost})
    if(E.active(s))sectors.saturday(s,w,field(s),wet(s))
    w.base=performance(s)
    s.phase='race'
  }
  const segments=['race','chase','finale']
  // Las incidencias usan tiradas distintas de las caídas. Algunas rutas
  // preparan una oportunidad que solo se aprovecha en la última vuelta.
  function incident(s){
    if(s.phase!=='chase')return null
    const w=s.week,leading=w.pos===1
    const conditions=[
      {title:'Un hueco en la frenada',text:'El grupo se abre en dos al llegar a la horquilla. El carril interior es más corto, pero tendrás que frenar sobre los baches.',action:'Colarme por dentro',boost:3,danger:5},
      {title:'El grupo se estira',text:'Ves cómo desaparece el hueco entre las motos. Si te quedas en el rebufo ahora, tendrás una oportunidad extra en la última vuelta.',action:'Preparar el adelantamiento',later:2},
      {title:'La rueda protesta',text:'La moto ha empezado a vibrar al inclinar. Suelta un poco el gas y conservarás doce puntos extra de goma para el final.',action:'Aliviar el neumático',save:12},
      {title:'La recta del fondo',text:'Sientes una ráfaga lateral al salir de la curva. Recoger el cuerpo tras la cúpula te dará más velocidad sin forzar la frenada.',action:'Aprovechar el viento',steady:2}
    ]
    if(A.active(s)){
      const e=w.log[0],node=e.frames.at(-1),n=node.order.indexOf(0),j=node.order[n-1]
      const z=A.zone(trackId(s),0),c=A.climate(s,trackId(s),(Math.ceil(laps(s)/2)-1)*3,laps(s),w.forecast)
      if(w.grip<55)return conditions[2]
      if(c.wet)return {title:'Agua en '+z.name,text:c.puddle?'Se está acumulando agua junto al piano.':'El carril más transitado ofrece algo más de agarre.',action:'Mantener el carril limpio',steady:1}
      if(j&&node.gaps[0]-node.gaps[j]<z.room)return conditions[0]
      if(n===0&&node.gaps[node.order[1]]<z.room)return {title:'Escuchas otra moto',text:'En el muro te señalan el hueco de la segunda moto.',action:'Reservar la salida',later:1}
      return w.forecast.wind>29?conditions[3]:null
    }
    if(w.grip<55)return conditions[2]
    if(wet(s))return {title:'Una línea seca',text:'Las ruedas han abierto una franja seca. La línea es estrecha y el agua sigue corriendo por el exterior.',action:'Buscar el asfalto seco',boost:4,danger:6}
    if(leading)return {title:'Aprietan por detrás',text:'En el muro te enseñan la diferencia con el segundo. Si cierras la puerta ahora, podrás defender el interior en la última frenada.',action:'Guardar el interior',later:2}
    if(w.log[0].order[w.pos-2]===rivalId(s))return {title:'Tu rival se va largo',text:rival(s)+' se ha pasado de frenada. Si te metes por dentro, tendrás que aguantar la moto hasta el piano.',action:'Aprovechar su error',boost:4,danger:3}
    return conditions[Math.floor(roll(s,160)*conditions.length)]
  }
  function moves(s){
    const part=segments.indexOf(s.phase),w=s.week
    const lead=w.pos===1
    const event=incident(s)
    const choices=[
      ['Salir con suavidad','Buscar el interior','Apurar la primera frenada'],
      [wet(s)?'Evitar los charcos':'Enfriar la goma',lead?'Cerrar la puerta':'Seguir su rueda',lead?'Romper el grupo':wet(s)?'Pasar por fuera':'Frenar por dentro'],
      [lead?'Proteger la trazada':'Asegurar los puntos',lead?'Defender la salida':'Acelerar antes',lead?'Buscar la vuelta rápida':'Jugarlo todo en la curva final']
    ][part]
    if(A.active(s)){
      const near=w.log.at(-1)?.frames.at(-1)
      if(part===1)choices.splice(0,3,'Cuidar las dos gomas','Clavar las referencias','Forzar el ritmo')
      if(part===2&&near&&((lead&&near.gaps[near.order[1]]>400)||(!lead&&near.gaps[0]-near.gaps[near.order[w.pos-2]]>400)))
        choices.splice(0,3,'Llegar sin riesgos','Mantener el parcial','Buscar la vuelta rápida')
    }
    return choices.map((name,i)=>{
      let wear=Math.max(0,(w.forecast?([6,0,-5,1][w.tyre]+Math.round((50-s.tour.bikes[s.team][7])/8)):0)+[16,30,46][i]-(w.practice===1?8:0)+(wet(s)?3:0)-(i===0?event?.save||0:0))
      if(A.active(s)){
        const len=laps(s),distance=[Math.ceil(len/2)-1,len-Math.ceil(len/2),1][part]/len
        wear=Math.round(wear*(.38+1.86*distance)*P.info(trackId(s)).wear)
      }
      const shortfall=Math.max(0,wear-(w.forecast&&w.log.length&&w.log.at(-1).set!==w.tyre?100:w.grip))
      const chance=risk(s,i)+(w.forecast?Math.max(0,-E.mental(s))+s.tour.mind[1]/20:0)
      const danger=clamp(Math.round(chance*.38+shortfall*.46+(i===2?event?.danger||0:0)),1,65)
      const bonus=i===2?event?.boost||0:i===1?event?.steady||0:0
      const later=i===1?event?.later||0:0
      if(event&&(bonus||later||(i===0&&event.save)))name=event.action
      const pace=[-3,1,5][i]-shortfall*.42+bonus+(w.log.at(-1)?.later||0)
      return {name,wear,cost:[3,5,9][i],danger,pace,shortfall,later}
    })
  }
  function segment(s,i){
    const part=segments.indexOf(s.phase),w=s.week
    const incidentTitle=incident(s)?.title??null
    const move=moves(s)[i]
    const from=w.pos,lap=[1,Math.ceil(laps(s)/2),laps(s)][part]
    const crash=roll(s,[101,102,1][part])*100<move.danger
    if(!A.active(s)&&s.visor&&E.now(s)>=s.visor.from)move.wear=Math.round(move.wear*P.info(trackId(s)).wear)
    const entry={lap,from,choice:i,...move,crash,grip:clamp(w.grip-move.wear),incident:incidentTitle}
    const opponents=field(s)
    const grid=(id)=>6.5-(w.grid.findIndex(o=>o.id===id)+1)
    // La ventaja de salida se diluye con las vueltas. El desgaste se acumula.
    const influence=[.85,.44,.20][part]
    const day=roll(s,2)*12-6
    const practiceBoost=w.practice===2?1:0
    const tactic=(w.pace+move.pace)/(part+1)
    const score=w.base.total+practiceBoost+grid(0)*influence+tactic+day+
      (2-part)*(roll(s,110+part)-.5)*3
    for(const o of opponents)o.score+=grid(o.id)*influence+(2-part)*(roll(s,120+part*12+o.id)-.5)*3
    if(!crash)opponents.push({id:0,score})
    opponents.sort((a,b)=>b.score-a.score)
    const order=opponents.map(o=>o.id)
    entry.pos=order.indexOf(0)+1
    entry.order=order
    // Distancia temporal al primero, en milisegundos y en orden de paso.
    entry.gaps=opponents.map(o=>Math.round((opponents[0].score-o.score)*125*(part+1)))
    entry.gap=crash?0:entry.gaps[entry.pos-1]
    const report={...w.base,day,tactic,practice:practiceBoost,grid:grid(0)*influence,score,leader:opponents[0].score}
    if(w.forecast&&A.active(s))return C.run(s,entry,report,field(s),laps(s),trackId(s))
    if(w.forecast)return sectors.run(s,entry,report,field(s),laps(s),s.visor&&E.now(s)>=s.visor.from?P.info(trackId(s)):null)
    return {entry,report}
  }
  function onTrack(s,i){
    const w=s.week,part=w.log.length
    const {entry,report}=segment(s,i)
    const {order,crash,cost}=entry
    w.grip=entry.grip
    w.pace+=entry.pace
    w.pos=entry.pos
    w.log.push(entry)
    if(w.lab&&A.active(s))w.experience=s.road.mode
    s.live=null
    entry.energy=apply(s,{energy:-cost}).energy||0
    if(!crash&&part<2){
      s.phase=segments[part+1]
      return
    }
    finishRace(s,order,crash,false,report,w)
  }
  // Si no hay alta médica, se conserva la clasificación del resto de la parrilla.
  function rest(s){
    const order=field(s).sort((a,b)=>b.score-a.score).map(p=>p.id)
    finishRace(s,order,false,true)
  }
  function finishRace(s,order,crash,skip,report,week){
    const pos=order.indexOf(0)+1
    const attacks=week?week.log.filter(e=>e.choice===2).length:0
    const change=apply(s,skip?{health:40,energy:25,mood:-4}:{
      health:crash?-62:-2*attacks,energy:0,
      fans:crash?25:Math.round(650/pos),mood:(crash?-15:pos<=3?9:pos<=7?2:-6)-(s.team===1?5:s.team===3&&(!pos||pos>3)?7:0),
      rapport:crash?-5:pos<=5?5:-2,
      [track(s)[2]]:(age(s)<30?2:1)+(s.team===2?1:0)
    })
    if(week)change.energy=week.log.reduce((n,e)=>n+e.energy,0)
    const record={season:s.season,level:s.level,round:s.round,track:track(s)[0],
      team:s.team,pos,order,skip,crash,points:points[pos-1]||0,decision:s.message,change,
      strategy:skip?(E.reserve(s)?'Piloto de pruebas':'Baja médica'):week.log.at(-1).name}
    if(s.scene)record.scene=s.scene
    if(week)record.week=week
    if(report&&pos)record.report=report
    if(week?.sprint)record.sprint=sectors.sprint[week.sprint.indexOf(0)]||0
    if(skip&&E.reserve(s)){record.reserve=true;s.tour.tech++;s.control=clamp(s.control+1)}
    s.history.push(record)
    settle(s,record)
    lives.classify(s,record)
    record.rank=rank(s)
    if(E.active(s)&&s.round===E.rounds(s)-1&&record.rank===1){const top=standings(s);record.winMargin=top[0].points-top[1].points}
    E.result(s,record)
    D.race(s,record)
    A.log(s,record,trackId(s))
    s.phase='result'
  }
  // La campaña intercala cierres sin gastar turnos ni realizar tiradas adicionales.
  function choose(s,i){
    const from=s.phase
    advance(s,i)
    if(from==='event')s.beat='reply'
    else if(from==='talk')s.beat='answer'
    else if(from==='life')s.beat='personal'
    else if(s.phase==='event'&&s.health<65&&script.echo(s))s.beat='letter'
  }
  function validBeat(s){
    switch(s.beat){
      case undefined:return true
      case 'reply':return s.phase==='practice'&&[0,1,2].includes(s.scene?.choice)
      case 'office':return s.phase==='practice'&&!s.round&&!!s.scene
      case 'personal':return s.phase==='event'&&s.round===1&&s.lifeLog.at(-1)?.season===s.season
      case 'answer':return ['life','event'].includes(s.phase)&&script.calendar(s).some(t=>t.from===script.number(s)-1&&script.path(s,t))
      case 'letter':return s.phase==='event'&&!!script.echo(s)
      default:return false
    }
  }
  function resume(s){
    if(!s.beat||!validBeat(s))throw Error('Escena no disponible')
    const previous=s.beat
    delete s.beat
    if(previous==='reply'&&brandWindow(s)&&s.health>=65&&!s.scene.recovery)s.beat='office'
    else if(previous!=='letter'&&s.phase==='event'&&s.health<65&&script.echo(s))s.beat='letter'
  }
  function advance(s,i){
    if(s.beat||lives.pending(s))throw Error('Termina la escena actual')
    const previousPhase=s.phase
    const limit=s.phase==='talk'?2:s.phase==='contract'?teams.length:s.phase==='life'?relationship(s).length-2:3
    if(!Number.isInteger(i)||i<0||i>=limit)throw Error('Elección incorrecta')
    if(s.phase==='talk'){
      const thread=script.fork(s),record=s.history.at(-1)
      if(!thread||s.history.length!==thread.from||record.reply!==undefined)throw Error('Conversación no disponible')
      record.reply=i
      record.replyEffect=apply(s,thread.paths[i].now)
      s.round++
      prepare(s)
    }else if(s.phase==='life'){
      personalChoice(s,i)
      s.phase='event'
    }else if(s.phase==='event'){
      const [choice,delta]=story(s)[2+i]
      const echo=script.echo(s)
      s.scene={...(E.extra(s)?{extra:true}:{}),choice:i,recovery:s.health<65,offer:!!echo&&s.health>=65&&i===0}
      const n=script.number(s)
      if(n<=2&&s.health>=65&&episodes.pick(s))s.scene.intent=events[n-1][2+i][0]
      s.message=choice
      if(s.scene.extra)E.answer(s,i)
      s.effect=apply(s,delta)
      if(E.grounded(s))s.health=Math.min(s.health,64)
      s.phase='practice'
    }else if(s.phase==='practice'&&s.health>=65&&!E.grounded(s)&&!E.reserve(s)){
      practiceRun(s,i)
    }else if(s.phase==='qualifying'){
      qualify(s,i)
    }else if(segments.includes(s.phase)){
      onTrack(s,i)
    }else if(s.phase==='practice'){
      if((s.health<65||E.reserve(s))&&i!==0)throw Error('Sin alta')
      rest(s)
    }else if(s.phase==='result'){
      if(i!==0)throw Error('Acción incorrecta')
      if(script.fork(s)){
        s.phase='talk'
      }else if(s.round===E.rounds(s)-1){
        s.phase=(s.season>=E.seasons(s))?'end':'contract'
      }else{
        s.round++
        prepare(s)
      }
    }else if(s.phase==='contract'){
      sign(s,i)
    }else throw Error('Partida terminada')
    s.actions.push(i)
    lives.learn(s,previousPhase,i)
    if(s.phase==='event'||s.phase==='life'){lives.plan(s);E.plan(s)}
  }
  function prepare(s){
    if(s.tour&&s.round===0&&s.season>1){s.mood=clamp(s.mood+5);s.health=clamp(s.health+8)}
    if(s.tour){sectors.compact(s.history.at(-1));C.compact(s.history.at(-1))}
    A.start(s)
    H.calendar(s)
    s.week=null
    apply(s,{energy:12+(s.team===0?6:0)+(s.family>=75?6:0),mood:s.family<45?-9:s.family>=75?4:0,
      health:s.health<65?0:4})
    s.message=''
    delete s.scene
    s.setup=0
    s.upgrade=null
    s.stance=0
    if(s.partner){
      apply(s,{love:E.rounds(s)===4?-3:-Math.round((s.round+1)*12/E.rounds(s))+Math.round(s.round*12/E.rounds(s)),mood:s.love>=65?5:s.love<40?-5:0,energy:s.cohabit?5:0})
    }
    if(E.grounded(s))s.health=Math.min(s.health,64)
    const echo=script.echo(s)
    if(echo){
      const record=s.history[echo.thread.from-1]
      if(!record.receipt)record.receipt=apply(s,echo.route.gift)
    }
    s.phase=age(s)>=18&&s.round===1?'life':'event'
  }
  function legacy(s){
    const wins=s.history.filter(r=>r.pos===1).length
    const podiums=s.history.filter(r=>r.pos&&r.pos<=3).length
    const titles=s.history.filter(r=>r.round===E.rounds(s)-1&&r.rank===1)
    const gp=titles.filter(r=>r.level===5).length
    const legend=gp>=2&&s.family>=60&&s.health>=65&&s.mood>=60&&s.fans>=100000
    const verdict=legend?'Leyenda':gp?'Campeón de MotoGP':s.level===5?'Piloto de élite':s.level>=3?'Mundialista':titles.length?'Campeón de cantera':'Promesa'
    return {titles,gp,wins,podiums,verdict}
  }
  const endings=s=>script.endings(s,legacy(s)).concat(lives.endings(s,legacy(s)),E.endings(s),D.endings(s))
  function seal(s,id){
    if(s.phase!=='end'||s.ending||!endings(s).some(e=>e.id===id))throw Error('Final no disponible')
    s.ending=id
  }
  return {A,C,H,lives,script,bonds,respond,endings,seal,needsProfile,practice,qualifying,moves,incident,laps,segments,segment,trackId,roll,rivalId,create,classes,teams,styles,stats,labels,age,story,track,dates,changes,advance,
    restore,manage,relationship,proposal,bargain,teamLock,terms,nextLevel,packages,stances,rival,duelRecord,sponsors,sponsorProgress,upgrades,factor,promotion,openMarket,performance,
    choose,resume,validBeat,brandWindow,brandPackages,brandLock,brandTerms,brandProposal,brandBargain,teamProgress,teamGoal,
    standings,seasonRaces,rank,targets,qualifies,premium,risk,legacy}
})()
if(typeof module!=='undefined')module.exports=Game
