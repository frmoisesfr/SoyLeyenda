// Recorre todas las ramas sin abrir partidas ni leer perfiles.
const G=require('../engine.js'),D=require('../dialogues.js'),S=G.script
const {key}=require('../voices.js')
function catalogue(){
  const takes=new Map()
  let years=12
  function record(who,line,alt=false){
    if(!line)throw Error('Falta texto de '+who)
    const v=key(who,line,years,alt),prev=takes.get(v.file)
    if(prev&&(prev.text!==v.text||prev.who!==v.who||prev.young!==v.young))throw Error('Colisión en '+v.file)
    takes.set(v.file,v)
  }
  function conversation([who,a,b,...rest]){
    record(who,a)
    record('Yo',b)
    rest.forEach(t=>record(who,t))
  }
  function choices(event){
    event.slice(2).forEach(([t])=>record('Yo',t))
  }
  function chapter(n,seed=1){
    return {...G.create(seed),season:1+Math.floor((n-1)/4),round:(n-1)%4}
  }
  function visit(s){
    years=G.age(s)
    conversation(D.scene(s))
    choices(G.story(s))
  }
  for(let n=1;n<=52;n++){
    visit({...chapter(n),narrativeFrom:0,history:[{pos:1}]})
    if(n===40)visit(chapter(n))
  }
  const {openings,second,deck,rehab}=require('../episodes.js')
  for(const n of [1,9,13]){
    visit({...chapter(n),health:40,narrativeFrom:0})
    for(const card of [...deck,...rehab,...(n===1?[...openings,second]:[])].filter(Boolean)){
      years=S.ageAt(n)
      conversation(card.lines)
      choices(card.event)
    }
  }
  for(const [n,at,entry] of [
    [16,4,{decision:'Estar en primera fila'}],[16,4,{decision:'Buscar la vuelta perfecta'}],
    [35,16,{decision:'Acudir a la cena'}],[36,6,{reply:0}],[36,6,{reply:1}],
    [42,1,{decision:'Ser su mentor'}],[49,47,{decision:'Apagar el móvil y entrenar sin avisar'}],
    [49,47,{scene:{recovery:true}}],[50,1,{decision:'Aprender con papá'}],
    [50,1,{scene:{intent:'Aprender con papá'}}]
  ])for(let i=1;i<=3;i++){
    const s={...chapter(n,i),narrativeFrom:0}
    if(n===49)s.history[34]={reply:1}
    s.history[at-1]=entry
    visit(s)
  }
  for(const t of S.threads){
    years=S.ageAt(t.from)
    conversation([t.who,...t.lines])
    t.paths.forEach((r,reply)=>{
      years=S.ageAt(t.from)
      record('Yo',r.say)
      record(t.who,r.answer)
      const s=chapter(t.to)
      s.history[t.from-1]={reply}
      visit(s)
    })
  }
  for(let i=1;i<=20;i++)for(let n=13;n<=52;n++)for(const partner of [null,'Dani','Alexis','Vega','Noa'])for(const love of [10,50,80]){
    const s={...chapter(n,i),partner,love}
    years=G.age(s)
    conversation(D.life(s))
    choices(G.relationship(s))
  }
  years=37
  for(const e of S.endings(G.create(),{gp:1},true))conversation([e.who,e.line,e.response])
  conversation(['Inés','¿Te acuerdas de cómo te presentabas siempre?', 'Con mi nombre, mi dorsal y el equipo.', '¿Y mañana? ¿Qué vas a decir cuando te pregunten a qué te dedicas?'])
  for(const line of ['Tenemos una hora antes de los libres. Podemos revisar las ofertas juntos o ir al box y verlas más tarde.',
    'El año pasado nos faltó cumplir un objetivo. Mira bien qué exige cada marca antes de firmar.',
    'La prima del año pasado ya está en la cuenta. ¿Quieres buscar un fijo mejor esta vez?',
    'Las marcas han visto tus resultados. Si alguna te interesa, podemos pedir otras condiciones.',
    ...G.sponsors.map(x=>'Ya está firmado con '+x.name+'. Vamos al box.')])record('Marta',line)
  for(const line of ['Nos quedan seis vueltas. ¿Preparamos el sábado o pensamos ya en la carrera?','La goma tarda en entrar en temperatura. Elige qué quieres probar antes de volver al box.','Hoy nos interesa cómo responde la moto al frenar. ¿Qué probamos primero?','Hay una ventana sin tráfico. Dime en qué nos centramos esta tanda.'])record('Berto',line)
  for(const line of ['Mañana corres tu primera carrera. ¿Qué ponemos en el carenado?','Ya tenemos la primera página','¿Te quedaban fuerzas?'])record('Papá',line)
  record('Jefe de equipo','Hablemos de la próxima temporada antes de que llegue la prensa.')
  record('Representante','Tenemos otra temporada para conseguir la plaza. Miremos qué nos falta antes de firmar.')
  for(const next of G.classes.slice(1))record('Representante','Hay sitio para ti en '+next+'. ¿Con quién quieres dar el salto?')
  for(const p of ['Dani','Alexis','Vega','Noa'])record(p,'He visto cada vuelta. Cuando vuelvas, cenamos y me cuentas esa última curva')
  for(const [n,who,line] of require("../bonds.js").lines()){years=S.ageAt(n);record(who,line)}
  for(const yearsAt of [12,16,24]){
    years=yearsAt
    const ch=require('../chapters.js')
    for(const c of ch.deck){
      if(years>=18||'jhfr'.includes(c.kind)||+c.kind>=0){
        record(c.who,c.line)
        for(const text of c.answers)record('Yo',text)
      }
      for(const text of c.echo)record(c.who,text)
    }
    for(const [person,line] of ch.extras?.(years)||[])record(person,line)
  }
  const m=require('../motivos.js')
  for(years of [12,16,24]){
    for(const [who,title,...lines] of m.arcs)for(const text of lines)record(who,text)
    for(const line of [...m.answers.flat(),...m.lines.flat()])record('Yo',line)
  }
  for(const [who,line] of m.radio)record(who,line)
  for(const line of m.last)record('Yo',line)
  record('Papá','¿Y ahora qué vas a hacer con todo ese tiempo?')
  require("../libreto").catalogue((who,text,age)=>{years=age;record(who,text);if(require("../libreto").scripts.some(p=>p.lines.includes(text)||p.question===text))record(who,text,true)})
  require('../tramas').catalogue((who,text,age,alt)=>{years=age;record(who,text,alt)})
  for(years of [12,24])for(const line of require('../replicas').pairs.flat())record('Yo',line)
  for(years of [12,24])for(const line of require('../ecos22').flat())record('Yo',line)
  return [...takes.values()]
}
if(require.main===module)console.log(JSON.stringify(catalogue()))
module.exports=catalogue
