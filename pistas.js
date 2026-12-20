// Trazados de ficción. Las mismas coordenadas alimentan el mapa y las cámaras.
const Pistas=(()=>{
 const extra=[
 ['Costa de la Luz','Cádiz, España','speed','Soleado',29],['Alpes','Spielberg, Austria','control','Lluvia',17],
 ['Valle del Po','Misano, Italia','corner','Soleado',27],['Estrecho','Phillip Island, Australia','speed','Nublado',16],
 ['Desierto','Lusail, Catar','speed','Soleado',34],['Bosque','Brno, Chequia','corner','Nublado',21],
 ['La Sarthe','Le Mans, Francia','control','Lluvia',15],['Costa del Pacífico','California, EE. UU.','corner','Soleado',25],
 ['Tierras Altas','Silverstone, Reino Unido','speed','Nublado',18],['Isla del Sol','Mandalika, Indonesia','corner','Lluvia',31],
 ['Llanura','Buriram, Tailandia','control','Soleado',35],['Río Dulce','Termas, Argentina','speed','Soleado',28],
 ['Selva','Sepang, Malasia','control','Lluvia',32],['Colinas','Sachsenring, Alemania','corner','Nublado',20]
 ]
 const lengths=[4010,5080,4420,4660,5230,4540,4590,4800,4210,4350,4240,4450,5380,5400,4190,3610,5890,4310,4550,4810,5540,3670]
 const shape=[
 [163,194,163,130,116,76,80,33,16],[142,166,200,125,98,86,42,18,24],[177,199,151,140,110,93,66,34,13],
 [121,161,188,167,134,91,69,20,49],[181,197,173,148,114,80,54,30,18],[150,180,159,118,100,78,56,40,12],
 [132,181,198,144,132,90,68,31,56],[186,194,163,130,117,95,67,22,12],[167,190,154,139,112,74,57,38,10],
 [137,189,167,128,98,84,47,19,14],[168,199,178,132,108,74,45,14,39],[146,196,157,129,107,81,66,37,11],
 [182,198,160,146,101,94,58,14,19],[109,156,192,174,128,86,56,26,27]
 ]
 const paths=shape.map(([a,b,c,d,e,f,g,h,i],k)=>{
  const y=14+k*7%22,z=44+k*13%36,u=55+k*11%21
  return 'M36 103 H'+a+' Q'+b+' 103 '+b+' 82 L'+c+' 60 Q'+b+' '+y+' '+d+' '+y+' L'+e+' '+z+' Q'+f+' 97 '+f+' '+u+' L'+g+' 29 Q'+h+' 7 '+h+' 39 L'+i+' 76 Q9 103 36 103Z'
 })
 const info=id=>({m:lengths[id],turns:10+id*7%11,hill:[9,38,24,31,48,7,67,19][id%8]+Math.floor(id/8),surface:['Fino','Abrasivo','Pulido','Mixto'][id%4],wear:[1,1.14,.91,1.06][id%4],pass:[1,2,0,1,2,0,1][id%7]})
 const incidents=[
  ['Un rival abre la trazada','Entrar por dentro','Buscar el rebufo','Esperar otro error','Cuidar la goma'],
  ['Falla el encendido','Mantener el mapa rápido','Cambiar el mapa','Levantar en la recta','Cortar gas y revisar'],
  ['Te cierran el paso','Cruzar la trazada','Abrir la curva','Presionar','Ceder espacio'],
  ['El tren delantero se desliza','Forzar la entrada','Enderezar antes','Soltar freno','Bajar el ritmo'],
  ['Primeras gotas en el visor','Seguir el carril seco','Buscar agarre','Evitar pintura','Dejar pasar al grupo'],
  ['Vibra una aleta','Mantener velocidad','Recoger los codos','Cambiar de línea','Reducir en recta'],
  ['Tu compañero pide rueda','Romper el grupo','Marcar referencias','Proteger la posición','Esperar al compañero'],
  ['Revisan tu última frenada','Defender la plaza','Cambiar el punto','Dejar un hueco','Devolver tiempo'],
  ['Notas un tirón en el brazo','Apretar los dientes','Cambiar el apoyo','Relajar el agarre','Descargar el brazo'],
  ['El grupo de cabeza se frena','Saltar del grupo','Acercarte en recta','Mantener distancia','Ahorrar para el final']
 ]
 function flash(s,run,E){
  const part=s.week.log.length
  if(run.entry.v22)return s.week.flashes?.[part]?null:run.entry.signal
  if(!s.visor||E.now(s)<s.visor.from||!run.entry.frames||run.entry.crash||s.week.flashes?.[part]||part&&E.draw(s,4101+part,4)>1)return
  const index=E.draw(s,4120+part,run.entry.frames.length-1)+1
  let id=E.draw(s,4140+part,10)
  if(id===4&&(!s.week.forecast.change||s.week.forecast.wet||part!==1))id=3
  if(id===5&&s.level<3)id=1
  if(run.entry.flags.some(([k])=>k===run.start*3+index))return
  return {at:run.start+index/3,index,id,part}
 }
 function resolve(s,event,pick,E){
  if(event?.v22)return (typeof module==='undefined'?Curvas:require('./curvas')).resolve(s,event,pick)
  const w=s.week
  w.flashes??={}
  if(w.flashes[event.part]||![0,1,2,3].includes(pick)||event.part!==w.log.length)return
  const risk=E.draw(s,4220+event.part,100)<(event.id===7?55:29)
  const ms=[risk?970:-525,-185,-40,320][pick]+(event.id===6&&pick===3?220:0)
  w.flashes[event.part]={...event,pick,ms,wear:[5,2,0,-4][pick]}
  if(event.id===6)s.rapport=E.clamp(s.rapport+[-4,3,0,5][pick])
 }
 return {info,extra,paths,flash,resolve,incidents}
})()
if(typeof module!=='undefined')module.exports=Pistas
