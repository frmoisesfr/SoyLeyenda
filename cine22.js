// Montaje local con instantes de la campaña. El reproductor nunca invoca el simulador.
const Cine22=(()=>{
 const game=typeof module==='undefined'?Game:require('./engine')
 const T=typeof module==='undefined'?Tramas:require('./tramas')
 const L=typeof module==='undefined'?Libreto:require('./libreto')
 const R=typeof module==='undefined'?Replicas:require('./replicas')
 const {A,H}=game,E=game.script.E
 const kind=['Adelantamiento','Te superan','Caída','Mantienes la posición','Bandera a cuadros']
 const format=r=>r.skip?r.reserve?'Piloto de pruebas':'Baja médica':r.crash?'Caída':r.pos===1?'Victoria':'P'+r.pos
 const moment=m=>m[0]===2?10:m[0]===1?8:m[0]===0?m[9]===1?7:11:m[0]===4?35:m[5]&&m[6]<=0&&m[7]<=0?34:m[8]===1?9:null
 function clip(r,i){
   const reel=r.reels[i],m=reel.m,z=A.zone(r.circuit,m[2]%3),k=m[0]
   const change=k===2?'P'+m[3]+' → NC':k===3||k===4?'P'+m[4]:'P'+m[3]+' → P'+m[4]
   const move=reel.move==null?'':game.C.incidents[reel.move][1+m[9]]+'. '
   const gap=(Math.abs(m[7])/1000).toFixed(3).replace('.',',')+' s'
   const text=k===2?r.fall.cause+'.':!reel.name?'La moto sigue en pista.':k===4?(m[7]>0?'Cruzas detrás de ':'Llegas por delante de ')+reel.name+' por '+gap+'.':
      k===0?'Ganas la posición a '+reel.name+' y sales con '+gap+' de margen.':
      k===1?reel.name+' sale por delante por '+gap+'.':reel.name+' queda a '+gap+(m[7]>0?' por delante.':' por detrás.')
   const best=r.week.best||r.week.grid?.[r.week.start-1]?.ms||r.week.fpTime
   return {type:'race',reel,r:{circuit:r.circuit,level:r.level,week:{best}},label:kind[k],title:z.name,sub:r.track+' · V'+(Math.floor(m[1]/3)+1)+' · '+change,
     text:move+text,audio:reel.move===2&&m[9]===1&&k===3&&m[8]?T.cues[36]:moment(m)==null?null:T.cues[moment(m)]}
 }
 // No transformar una hipótesis en un testimonio. Solo entran frases realmente elegidas.
 function sequence(p,season=0){
   const distance=E.rounds(p),all=!season,start=all?1:(season-1)*distance+1
   const rows=p.history.slice(start-1,all?undefined:season*distance)
   if(!rows.length)return []
   const last=rows.at(-1),end=start+rows.length-1,complete=all?p.phase==='end':last.round===distance-1
   const wins=rows.filter(r=>r.pos===1).length,finishes=rows.filter(r=>r.pos).length,awards=rows.filter(r=>r.round===distance-1&&r.rank===1).length
   const name=all?'La memoria del asfalto':'Temporada '+season
   const cut=[],seen=new Set()
   const remember=(i,why)=>{
      const r=rows[i]
      if(!r||seen.has(i))return
      seen.add(i)
      const n=start+i,choices=r.reels||[],relevant=r.crash?2:r.pos===1?0:choices.some(x=>x.m[0]===0)?0:4
      let which=choices.findLastIndex(x=>x.m[0]===relevant)
      if(which<0)which=choices.length-1
      const story=which>=0?clip(r,which):{type:'photo',title:r.track,art:r.crash?15:r.skip?7:r.pos===1?24:12,sub:game.classes[r.level]+' · '+format(r),text:r.strategy||format(r)}
      cut.push({...story,n,why,label:why+' · '+format(r),text:story.text+(r.press?' En prensa «'+r.press+'»':'')})
   }
   remember(0,start===1?'El debut':'Primera cita')
   const win=rows.findIndex(r=>r.pos===1),fall=rows.findIndex(r=>r.crash&&r.fall)
   if(win>=0)remember(win,'La primera victoria')
   if(fall>=0){
     remember(fall,'El suelo')
     const z=rows[fall].fall.zone,back=rows.findIndex((r,i)=>i>fall&&r.circuit===Math.floor(z/3)&&r.pos)
     if(back>=0)remember(back,'El regreso')
   }
   const best=new Set()
   if(all)for(const [i,r] of rows.entries()){
     if(!best.has(r.level)&&r.pos){remember(i,game.classes[r.level]);best.add(r.level)}
   }
   const tight=rows.map((r,i)=>({i,b:Math.min(...(r.reels||[]).filter(a=>a.m[0]===0).map(a=>Math.abs(a.m[7])))})).filter(a=>isFinite(a.b)).sort((a,b)=>a.b-b.b)[0]
   if(tight)remember(tight.i,'Por milésimas')
   remember(rows.length-1,complete?'La despedida':'La última cita')
   const personal=[]
   for(const c of p.road?.chapters||[]){
     const t=T.book[c.id]
     for(const [j,n] of c.dates.entries()){
       if(n<start||n>end)continue
       const answer=j<2?H.historyLine(c,j):t.ends[H.route(c)],who=j===2?t.closing||c.who:'Yo'
       const past=j===0?t.open:j===1?(c.picks[0]?t.right:t.left)[0]:H.historyLine(c,1)
       personal.push({n,type:'memory',pic:c.id,title:t.title,sub:j===2?'Lo que quedó':'Una decisión',label:j===2?who:c.who,
         text:(j===2?'Tu respuesta':j===1&&t.second!=='Pareja'?t.second:c.who)+' · «'+past+'»',audio:[who,answer],priority:j===2?4:j+1})
     }
   }
   for(const [n,i,who] of p.road?.quiet||[])if(n>=start&&n<=end){
     const [title,art,,line,text]=T.quiet[i]
     personal.push({n,title,art,type:'photo',sub:'Un día cualquiera',label:who,text,audio:[who,line],priority:1})
   }
   if(personal.length<3)for(const m of p.visor?.mem||[])if(m.n>=start&&m.n<=end&&m.i<4){
     const q=L.scripts[m.id]
     personal.push({n:m.n,title:q.title,type:'photo',art:[0,2,21,3,4,10,16,12,20,8][q.group],sub:'En el libro',label:m.people[0],
       text:q.lines[m.j],audio:['Yo',R.answer(m.id,m.j,m.i,!!m.text22)],priority:m.promise?3:1})
   }
   const used=new Set()
   for(const v of personal.sort((a,b)=>b.priority-a.priority||a.n-b.n)){
     if(used.size>=(all?5:3))break
     if(!used.has(v.title)){cut.push(v);used.add(v.title)}
   }
   cut.sort((a,b)=>a.n-b.n||Number(a.type==='race')-Number(b.type==='race'))
   const intro={n:start,type:'memory',pic:15,title:name,label:complete?'Documental':'Hasta hoy',sub:p.name+' · #'+p.number,
     text:'De '+rows[0].track+' a '+last.track+'. '+rows.length+' fines de semana, '+finishes+' carreras terminadas.',audio:all?T.cues[13]:complete?T.cues[12]:null}
   const lastPage={n:end,type:'album',pic:all?8:7,title:all?game.legacy(p).verdict:'P'+last.rank+' en '+game.classes[last.level],
     art:awards?18:wins?24:23,label:complete?'Créditos':'Continuará',sub:wins+' victorias · '+awards+' títulos',text:all&&p.ending?
       game.endings(p).find(e=>e.id===p.ending)?.close||last.track:last.track+' · '+format(last)+'. '+(last.pulse?.style>=0?'Estilo en pista · '+A.styles[last.pulse.style]+'.':''),
     audio:complete?T.cues[fall>=0&&p.road?.chapters.some(c=>c.id===3&&c.closed&&c.dates[2]<=end)?14:all?15:16]:null}
   return [intro,...cut,lastPage]
 }
 let controller
 function stop(){
   if(!controller)return
   controller.abort();controller=undefined;Dubbing.stop()
   Atmosphere.score(s.beat?'event':s.phase)
 }
 function transcript(){
   return (s.road?.chapters||[]).flatMap(c=>c.dates.map((n,j)=>Gloria.day(n)+' · '+T.book[c.id].title+' · '+(j<2?H.historyLine(c,j):T.book[c.id].ends[H.route(c)])))
 }
 function after(r){
   if(!s.road)return ''
   const season=r.round===E.rounds(s)-1,quick=r.reels?.findLastIndex(q=>q.m[0]===2||q.m[0]===0)
   const play=r.reels?.length?Vista22.b('cinema-race-'+s.history.length+'-'+Math.max(0,quick),'▶ Repetición · '+r.reels.length+' momentos'):''
   const end=season?Vista22.b('cinema-film-'+r.season,'▶ Documental de la temporada '+r.season,'primary full'):''
   return play+end
 }
 function library(season=s.history.at(-1)?.season||1){
   const V=Vista22,rows=s.history.map((r,i)=>[r,i+1]).filter(([r])=>r.season===season),list=rows.slice().reverse()
   const recent=rows.at(-1)?.[0]
   const select=Array.from(new Set(s.history.map(r=>r.season))).reverse().map(t=>`<option value="${t}" ${t===season?'selected':''}>Temporada ${t}</option>`).join('')
   const movies=recent?'<label>Archivo<select id="r22-season">'+select+'</select></label>'+V.b('cinema-film-'+season,'▶ '+(recent.round===E.rounds(s)-1?'Documental':'Resumen')+' · T'+season):''
   modal('Sala de cine',V.pair(V.art(15)+V.title('La memoria del asfalto','Tu trayectoria')+
      '<p>Escucha a quienes viajaron contigo y vuelve a las curvas que cambiaron tu historia.</p>'+
      (s.history.length?V.b('cinema-film-0','▶ Mi carrera'+(s.phase==='end'?' completa':' hasta hoy'),'primary full'):'')+
      btn('v-films','Más películas','secondary full')+btn('continue','Continuar historia','secondary full'),
      movies+'<h3>Repeticiones</h3>'+(list.some(([r])=>r.reels?.length)?list.filter(([r])=>r.reels?.length).map(([r,n])=>V.action('cinema-race-'+n+'-0',r.track+' · '+format(r),Gloria.day(n)+' · '+r.reels.length+' momentos')).join(''):'<p>Al disputar una carrera con la 0.22 podrás repasar los duelos desde aquí. Las temporadas anteriores siguen en tus documentales.</p>')),'Archivo privado · En este dispositivo')
   if($('r22-season'))$('r22-season').onchange=e=>library(+e.target.value)
 }
 function open(mode='',a=0,b=0){
   if(mode==='race'){
      const r=s.history[Number(a)-1]
      if(r?.reels?.length)return project(r.reels.map((_,i)=>({...clip(r,i),n:+a})),+b,'Repetición',r.season)
   }
   if(mode==='film'){
     const film=sequence(s,+a)
     if(film.length)return project(film,0,+a?'Documental · T'+a:'Mi carrera',+a||s.season)
   }
   return library(+a||undefined)
 }
 function graph(reel){
   const m=reel.m
   if(!m[5])return ''
   const vals=[m[6],m[10],m[7]],h=Math.max(15,...vals.map(Math.abs))
   const pts=vals.map((v,i)=>[63+138*i,52-27*v/h])
   return `<figure class="r22-chart"><figcaption>Diferencia con ${html(reel.name)} · Menos es mejor</figcaption><svg viewBox="0 0 402 115" role="img" aria-label="Diferencia en la frenada, el vértice y la salida">
     <path d="M22 52H380" stroke="currentColor" stroke-dasharray="3 4" opacity=".6" />
     <polyline fill="none" stroke="var(--orange)" stroke-width="2.8" points="${pts.map(p=>p.join(',')).join(' ')}"/>
     ${pts.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="5" fill="var(--orange)"/><text x="${x}" y="${y-11}">${Vista22.sec(vals[j])}</text><text x="${x}" y="104">${['Frenada','Vértice','Salida'][j]}</text>`).join('')}</svg></figure>`
 }
 function project(slides,i,label,season,autoplay=!Aventura.still(),rate=1){
   const V=Vista22,p=slides[i]
   if(!p)return library(season)
   const age=E.age(s,p.n),end=i===slides.length-1
   const title=V.title(p.title,p.label),caption='<p>'+html(p.text)+'</p>'
   const take=p.audio?V.voice(...p.audio,false,Cast.emotion(p.audio[1]),age):''
   const media=p.type==='race'?'<div class="r22-clip"><canvas width="840" height="420" id="r22-screen" aria-label="Reconstrucción del momento de carrera"></canvas><div class="r22-overlay"><b>'+html(p.label)+'</b><span id="r22-gap"></span></div></div>':
     p.type==='memory'?V.art(p.pic):p.type==='album'?V.shot(p.pic):'<div class="r22-quiet">'+Aventura.art(p.art)+'</div>'
   const controls=`<div class="r22-player">
     ${p.reel?'<label class="r22-speed">Velocidad de repetición<select id="r22-rate"><option value="0.5">0,5×</option><option value="1">1×</option><option value="2">2×</option></select></label>':''}
     <input type="range" min="0" max="1000" value="0" aria-label="Instante de la escena" id="r22-time">
     <div><button id="r22-prev" ${!i?'disabled':''}>Anterior</button><button id="r22-play">Pausa</button>
     <button id="r22-next">${end?'Terminar':'Siguiente'}</button></div></div>`
   const extra=p.reel?V.row('Velocidad de referencia',p.reel.metric[0]+' km/h')+V.row('Inclinación',Math.abs(p.reel.metric[3])+'°')+V.row('Asfalto',p.reel.m[8]?'Mojado':'Seco'):''
   const exit=s.phase==='result'?btn('continue','Volver al resultado','primary full'):s.ending?btn('v-epilogue','Leer el epílogo','primary full'):''
   Mundo.stop()
   modal(html(label)+' · '+(i+1)+' / '+slides.length,V.pair(media+controls+(p.reel?graph(p.reel):''),title+'<strong>'+html(p.sub)+'</strong>'+caption+take+extra+
     (s.phase==='practice'?btn('continue','Volver al viernes','primary full'):'')+V.b('cinema-library-'+season,'Sala de cine')+exit),Gloria.day(p.n)+' · '+age+' años')
   Atmosphere.score(p.reel?'race':'event')
   controller=new AbortController()
   const {signal}=controller,play=$('r22-play'),bar=$('r22-time')
   const speed=$('r22-rate')
   if(speed){speed.value=String(rate);speed.onchange=()=>{rate=Number(speed.value)}}
   const render=p.reel?Camara.replay($('r22-screen'),p.r,p.reel,signal):null
   let paused=!autoplay,elapsed=0,last=0,raf=0,stamp=0
   const length=Math.max(7600,(p.text.length+(p.audio?.[1].length||0))*54)
   function show(){
     const q=elapsed/length
     bar.value=String(Math.round(q*1000))
     play.toggleAttribute('data-paused',paused)
     play.textContent=paused?(q>=1?'Repetir':'Reanudar'):'Pausa'
     if(render){
       render(q,!paused&&!document.hidden)
       const m=p.reel.m,ms=game.C.distance(m,q)
       $('r22-gap').textContent=m[0]===2?(q>.86?'NC':'P'+m[3]):m[5]?(ms>0?'+':'−')+Timing.seconds(Math.abs(ms)):'P'+m[4]
     }
   }
   function next(j,auto){if(!signal.aborted)project(slides,j,label,season,auto,rate)}
   function tick(t){
     if(signal.aborted||paused||!dialog.open||document.hidden)return
     if(last)elapsed=Math.min(length,elapsed+Math.min(130,t-last)*(p.reel?rate:1))
     last=t
     if(t-stamp>=(Aventura.still()?350:41)||elapsed===length){stamp=t;show()}
     if(elapsed>=length&&!dialog.querySelector('.speaking')){
       if(!end)return next(i+1,true)
       paused=true;show();return
     }
     raf=requestAnimationFrame(tick)
   }
   function update(){
     cancelAnimationFrame(raf);last=0;show()
     if(!paused&&!document.hidden)raf=requestAnimationFrame(tick)
   }
   play.onclick=()=>{
     paused=!paused
     if(elapsed===length){elapsed=0;paused=false}
     if(paused)Dubbing.stop();else if(elapsed<120)Dubbing.auto(dialog)
     update()
   }
   bar.oninput=()=>{elapsed=Number(bar.value)*length/1000;paused=true;Dubbing.stop();update()}
   $('r22-prev').onclick=()=>next(i-1,!paused)
   $('r22-next').onclick=()=>end?library(season):next(i+1,!paused)
   dialog.addEventListener('close',()=>{if(!dialog.open)stop()},{signal})
   document.addEventListener('visibilitychange',update,{signal})
   signal.addEventListener('abort',()=>cancelAnimationFrame(raf))
   update()
 }
 return {open,after,sequence,clip,transcript,stop}
})()
if(typeof module!=='undefined')module.exports=Cine22
