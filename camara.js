const Camara=(function(){
 const names=['Mapa','Casco','Trasera','Onboard','Televisión','Aérea','Boxes','Automática']
 const {cos,sin,PI}=Math,turn=PI*2
 function circuit(id){
  const p=document.createElementNS('http://www.w3.org/2000/svg','path')
  p.setAttribute('d',Timing.paths[id])
  const len=p.getTotalLength(),spec=Pistas.info(id),n=900
  const pts=Array.from({length:n},(_,i)=>{
   const u=i/n,q=p.getPointAtLength(u*len)
   return [q.x*spec.m/len,spec.hill*(sin(u*turn*2)*.34+sin(u*turn*5)*.11),q.y*spec.m/len]
  })
  function point(u){
   const f=((u%1+1)%1)*n,i=Math.floor(f)
   return pts[i].map((x,j)=>x+(pts[(i+1)%n][j]-x)*(f-i))
  }
  function at(u){
   const a=point(u-.002),b=point(u+.002),angle=Math.atan2(b[2]-a[2],b[0]-a[0])
   const [x,y,z]=point(u)
   return {angle,pos:(side,h=0,dist=0)=>[x-side*sin(angle)+dist*cos(angle),y+h,z+side*cos(angle)+dist*sin(angle)]}
  }
  const bend=u=>Math.max(-1,Math.min(1,sin(at(u+.009).angle-at(u-.004).angle)*1.45))
  return {at,bend,spec}
 }
 function instruments(path,u,level,grip,wet,offset=0){
  const lean=path.bend(u+offset),ahead=Math.abs(path.bend(u+.013+offset)),brake=Math.max(0,ahead-Math.abs(lean))
  const speed=Math.round((120+level*42)*(1-.56*Math.abs(lean)-.22*brake)*(wet?.9:1)*(.94+grip*.0006))
  return [speed,Math.round(brake*100),Math.round(100*(1-Math.max(brake,Math.abs(lean)*.65))),Math.round(lean*56),Math.min(6,1+Math.floor(speed/(24+level*5))),Math.round((wet?65:82)+Math.abs(lean)*13+(100-grip)*.08),100-grip]
 }
 // Geometría de la pista, escapatorias y motos, en metros. Se reutiliza el buffer estático.
 function scene(canvas,path,signal){
  const gl=canvas.getContext('webgl',{antialias:Aventura.pref.quality>=2,alpha:false})
  if(!gl)return
  const program=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,`attribute vec3 p,c; uniform vec3 eye,right,up,front; varying vec3 color;
   void main(){vec3 v=p-eye; float d=dot(v,front);gl_Position=vec4(dot(v,right)*.86,dot(v,up)*1.72,d*1.00024-.24,d);color=mix(c,vec3(.69,.75,.81),smoothstep(80.,660.,d));}`],
   [gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}']]){
   const h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h)
   if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))return
   gl.attachShader(program,h);gl.deleteShader(h)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  const base=gl.createBuffer(),dynamic=gl.createBuffer(),verts=[]
  function quad(a,b,c,d,r,k=1){
   const red=(r>>16)/255*k,g=(r>>8&255)/255*k,blue=(r&255)/255*k
   for(const v of [a,b,c,a,c,d])verts.push(...v,red,g,blue)
  }
  function box(pos,x,y,z,w,h,d,color){
   const layer=t=>[pos(x-w,t,z-d),pos(x+w,t,z-d),pos(x+w,t,z+d),pos(x-w,t,z+d)]
   const a=layer(y),b=layer(y+h)
   quad(...b,color)
   for(let j=0;j<4;j++)quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],color,.62+j*.09)
  }
  for(let i=0;i<900;i++){
   const a=path.at(i/900).pos,b=path.at((i+1)/900).pos
   const strip=(x,y,c,h=0,k=h)=>quad(a(x,h),b(x,h),b(y,k),a(y,k),c)
   strip(-7,7,i%2?0x424654:0x444956)
   for(const side of [-1,1]){
    strip(6.6*side,7*side,0xfaf2d6,.026)
    strip(7*side,8.35*side,i%2?0xe34a36:0xfff9df,.03)
    strip(8.35*side,13*side,0x297e80)
    strip(13*side,23*side,0xc0a480)
    strip(23*side,36*side,0x567853,-.12,-2.5)
    strip(21*side,21*side,i%6<3?0x142436:0xdd6031,0,1.25)
   }
   if(i%140<30){
    for(let j=0;j<4;j++)strip(23+j*3,26+j*3,0x273148,2+j*2,4+j*2)
    for(let j=0;j<6;j++)box(a,23+j*2,2+j*1.35,(j%3)-1,.35,.95,.32,[0xff7432,0xffffee,0x172b46][(j+i)%3])
   }
   if(i%36===0){box(a,-16,0,0,.32,1.5,.28,0xff6825);box(a,-16,1.5,0,.2,.4,.19,0xffe6c6)}
   if(i%17===0)box(a,-28,-1,0,2,7+i%9,4,0x284837)
   if(i===0){box(a,-10,0,0,.4,9,.4,0x202633);box(a,10,0,0,.4,9,.4,0x202633);box(a,0,7,0,11,2,.55,0xed6029);strip(-7,7,0xffffff,.07)}
  }
  const ground=path.spec.hill+3
  quad([-1600,-ground,-1600],[-1600,-ground,3600],[3600,-ground,3600],[3600,-ground,-1600],0x526c44)
  const count=verts.length/6
  gl.bindBuffer(gl.ARRAY_BUFFER,base);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
  function draw(buffer,count){
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
   for(const [i,name] of ['p','c'].entries()){
    const a=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)
   }
   gl.drawArrays(gl.TRIANGLES,0,count)
  }
  function rider(u,id,lane,fall){
   const pos=path.at(u).pos,tilt=fall?1.38:path.bend(u)*.86
   const local=(x,h,d)=>pos(lane+x*cos(tilt)+h*sin(tilt),h*cos(tilt)-x*sin(tilt)+.02,d)
   const color=[0xff7319,0x26b4ee,0xff3243,0xad64f1,0x8edf32,0xfcde43][id%6]
   for(const offset of [-.72,.72]){
    const pt=(j,w,r)=>local(w,.33+r*sin(j*turn/12),offset+r*cos(j*turn/12))
    for(let j=0;j<12;j++){
     quad(pt(j,-.13,.33),pt(j,.13,.33),pt(j+1,.13,.33),pt(j+1,-.13,.33),0x11151e,.7+.3*sin(j))
     for(const k of [-.13,.13])quad(pt(j,k,.32),pt(j+1,k,.32),pt(j+1,k,.18),pt(j,k,.18),0x242532)
    }
   }
   box(local,0,.28,0,.26,.42,.49,color);box(local,0,.64,.43,.32,.32,.24,color)
   box(local,0,.73,-.54,.21,.16,.35,color);box(local,0,.79,-.9,.13,.06,.02,0xff3333)
   box(local,0,.79,-.02,.245,.35,.42,0x13182a);box(local,0,.95,-.08,.27,.15,.25,color)
   // Casco redondo con visera y hombros adelantados sobre el depósito.
   function shell(j,q){
    const phi=(q-3)*PI/6,t=j*turn/12
    return local(.19*cos(phi)*cos(t),1.26+.2*sin(phi),.32+.215*cos(phi)*sin(t))
   }
   for(let q=0;q<6;q++)for(let j=0;j<12;j++)quad(shell(j,q),shell(j+1,q),shell(j+1,q+1),shell(j,q+1),q===3&&j<6?0x0a2533:q===4?color:0xffffff,.61+.065*q)
   for(const side of [-1,1]){
    box(local,side*.26,1.01,.26,.067,.145,.255,color)
    box(local,side*.315,.91,.44,.066,.12,.16,0x141826)
    box(local,side*.28,.36,-.18,.065,.28,.15,0x0a1124)
   }
   for(const x of [-.31,.31])box(local,x,.55,0,.08,.42,.17,0x141826)
  }
  signal.addEventListener('abort',()=>{gl.deleteBuffer(base);gl.deleteBuffer(dynamic);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()})
  return function(x,mode,run,u,lean){
   const a=path.at(u),crash=!x.pos
   const eye=a.pos(...[[0,0],[0,1.45,-.4],[0,1.08,-1.2],[0,.94,.45],[-4.3,1.9,6.8],[0,64,-34]][mode])
   const look=mode===4?a.pos(0,.8):path.at(u+(mode===2?-.005:.005)).pos(0,mode===5?0:1.04)
   const norm=v=>{const l=Math.hypot(...v);return v.map(n=>n/l)}
   const f=norm(look.map((n,i)=>n-eye[i])),r=norm([-f[2],0,f[0]]),v=[-f[1]*r[2],f[0]*r[2]-f[2]*r[0],f[1]*r[0]]
   const roll=mode<4&&!x.reduced?lean*.28:0
   function uniform(k,val){gl.uniform3fv(gl.getUniformLocation(program,k),val)}
   uniform('eye',eye);uniform('front',f);uniform('right',r.map((n,i)=>n*cos(roll)-v[i]*sin(roll)))
   uniform('up',v.map((n,i)=>n*cos(roll)+r[i]*sin(roll)))
   gl.clearColor(...(x.wet?[.48,.55,.63,1]:[.5,.72,.88,1]))
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(base,count);verts.length=0
   if(mode>=4||crash)rider(u,0,crash?9:0,crash)
   for(const id of x.order)if(id)rider(u+(x.gaps[0]-x.gaps[id])/run.lapMs,id,((id%2)?1:-1)*(1+id%4)+.48*sin(id+u*turn*4),false)
   gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW)
   draw(dynamic,verts.length/6)
  }
 }
 function director(signal,run){
  const el=dialog.querySelector('.track-window'),panel=dialog.querySelector('.visor20'),instrument=panel.lastChild,button=$('helmet20')
  const path=circuit(G.trackId(s)),canvas=document.createElement('canvas'),hud=document.createElement('canvas')
  canvas.width=hud.width=[480,640,880,1200][Aventura.pref.quality];canvas.height=hud.height=canvas.width/2
  canvas.ariaLabel='Vista del circuito en carrera'
  canvas.className=hud.className='lens21'
  const c=hud.getContext('2d');c.scale(canvas.width/840,canvas.width/840)
  panel.insertBefore(canvas,instrument);panel.insertBefore(hud,instrument)
  let mode=s.live.cam??s.week.camera??(button.textContent==='Ver mapa'?1:0),renderGL,last
  const board=document.createElement('div')
  board.className='pit21';dialog.querySelector('.race-progress').after(board)
  button.onclick=null
  const select=document.createElement('select')
  select.id='helmet20';select.ariaLabel='Cámara'
  select.innerHTML=names.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')
  button.replaceWith(select);select.value=mode
  select.onchange=()=>{mode=s.week.camera=s.live.cam=+select.value;save();if(last)paint(last)}
  let cached='',heading,position
  function standings(x){
   const k=x.order.join(',')
   if(k===cached)return
   cached=k
   // El mismo desempate y los mismos puntos de Sprint que el resultado oficial.
   const table=order=>G.standings({...s,history:s.history.concat({season:s.season,order,week:{sprint:s.week.sprint}})})
   const provisional=table(x.order),lead=provisional[0],me=provisional.find(p=>!p.id)
   const final=s.round===Era.rounds(s)-1
   let msg=lead.id===0?(final?'Campeón provisional':'Líder provisional'):'P'+(provisional.indexOf(me)+1)+' · '+(lead.points-me.points)+' pts al líder'
   if(final&&lead.id&&x.pos){
    const order=x.order.filter(Boolean)
    for(let i=x.pos-2;i>=0;i--){
     const test=order.slice();test.splice(i,0,0)
     if(!table(test)[0].id){msg='Necesitas P'+(i+1)+' para el título';break}
    }
   }
   board.textContent=msg+'  •  '+provisional.slice(0,3).map(p=>(p.id?p.name:'Tú')+' '+p.points).join('  /  ')
   board.classList.toggle('title21',final&&(!lead.id||lead.points-me.points<=5))
   if(final&&heading!==undefined&&lead.id!==heading)Atmosphere.cue('pass')
   if(final&&board.classList.contains('title21')&&heading!==lead.id&&!x.paused)Atmosphere.cue('grid')
   heading=lead.id;position=x.pos
  }
  function paint(x){
   last=x;standings(x)
   let shot=mode,at=x.at,replay=false
   if(mode===7){
    const pass=run.events.findLast(p=>Math.abs(p.at-at)<.12&&(p.winner===0||p.loser===0))
    shot=!x.pos?4:x.done?6:board.classList.contains('title21')&&run.end-at<.22?4:pass?at<pass.at?1:4:Math.abs(x.gaps[x.order[position-2]]-x.gaps[0])<250?1:[4,3,5,2][Math.floor(at*2)%4]
    if(pass&&shot===4&&x.pos){at=pass.at-.04+(at-pass.at)*.6;x=run.sample(at);replay=true}
   }
   el.classList.toggle('helmet',shot!==0)
   if(!shot)return
   if(renderGL===undefined)renderGL=Aventura.pref.quality?scene(canvas,path,signal)||null:null
   const u=at-x.gaps[0]/run.lapMs,lean=path.bend(u),[v,brake,gas]=instruments(path,u,s.level,x.grip,x.wet)
   const speed=Math.round(v*Math.min(1,at*4)),gear=Math.min(6,1+Math.floor(speed/(24+s.level*5)))
   c.clearRect(0,0,840,420)
   if(shot===6){
    c.fillStyle='#111927';c.fillRect(0,0,840,420)
    const photo=$('crew21')
    if(photo?.naturalWidth)c.drawImage(photo,0,photo.naturalHeight*.4,photo.naturalWidth/5,photo.naturalHeight/5,0,0,840,420)
    else if(!photo){const img=new Image();img.id='crew21';img.hidden=true;img.src='assets/visor21.png';panel.append(img);img.onload=()=>{if(!signal.aborted&&last)paint(last)}}
    c.fillStyle='#10141ce8';c.fillRect(0,0,840,60);c.fillStyle='#fff';c.font='bold 25px Inter';c.fillText(!x.pos?'BERTO   /   ¡Que venga el médico!':x.pos<=3?'BERTO   /   ¡Vamos! La grada está en pie.':'BERTO   /   Mantén la cabeza fría.',22,40)
   }else if(renderGL)renderGL(x,shot,run,u,lean)
   else{
    // Proyección 2D de los mismos puntos para equipos sin WebGL.
    c.fillStyle=x.wet?'#8a99a3':'#adc7ee';c.fillRect(0,0,840,420);c.fillStyle='#678348';c.fillRect(0,150,840,270)
    const top=shot===5||shot===4,a=path.at(u),[ox,,oz]=a.pos(0),d=shot===2?-1:1
    function project(t,lane){
     const [xx,,zz]=path.at(t).pos(lane),X=xx-ox,Z=zz-oz,side=Z*cos(a.angle)-X*sin(a.angle),depth=d*(X*cos(a.angle)+Z*sin(a.angle))
     return top?[420+side*4,280-depth*2,1]:[420+side*820/(depth+12),150+2810/(depth+12),12/(depth+12)]
    }
    for(let i=80;i>=-1;i--){
     let [x,y,z]=project(u+d*i*.0005,0)
     if(z<=0||z>2)continue
     c.fillStyle=i%2?'#454953':'#484e5c';c.fillRect(x-z*(top?30:490),y,z*(top?60:980),top?7:60*z)
    }
    for(const id of x.order){
     let [xx,y,z]=project(u+(x.gaps[0]-x.gaps[id])/run.lapMs,id?((id%5)-2)*2:0)
     if(z>0&&z<=1.05){c.fillStyle=id?'#0c2849':'#ff751c';c.fillRect(xx-9*z,y-34*z,18*z,34*z)}
    }
   }
   if(shot===1||shot===3){
    c.save();c.translate(420,x.reduced?0:sin(at*500)*1.7+brake*.32-(gas>95&&at<.1?16:0))
    c.fillStyle='#11243a61';c.strokeStyle='#cdeaf899';c.lineWidth=4;c.beginPath();c.ellipse(0,430,284,174,0,PI,turn);c.fill();c.stroke()
    for(const side of [-1,1]){
     c.save();c.scale(side,1);c.translate(0,shot===3?55:0)
     c.lineCap='round';c.lineWidth=38;c.strokeStyle='#0c1016';c.beginPath();c.moveTo(50,411);c.lineTo(339,346);c.stroke()
     c.strokeStyle='#8c9ca3';c.lineWidth=9;c.stroke()
     c.translate(273,363);c.rotate(-.27)
     for(let i=0;i<4;i++){c.fillStyle='#202938';c.beginPath();c.roundRect(-58+i*26,-37,25,81,10);c.fill();c.fillStyle=i<2?'#ef6223':'#efefed';c.fillRect(-57+i*26,-14,22,10)}
     c.fillStyle='#101721';c.fillRect(-61,17,110,65);c.fillStyle='#ff7524';c.fillRect(-61,27,110,9);c.restore()
    }
    c.restore()
   }
   if(shot!==6){
    const haze=c.createLinearGradient(0,0,0,218)
    haze.addColorStop(0,x.wet?'#17233b88':'#3667ad88');haze.addColorStop(.8,x.wet?'#cad6df46':'#ffe6b452');haze.addColorStop(1,'#fff0')
    c.fillStyle=haze;c.fillRect(0,0,840,218)
   }
   if(x.wet&&shot!==6){const shimmer=c.createLinearGradient(0,200,0,410);shimmer.addColorStop(0,'#c7e9ff00');shimmer.addColorStop(.55,'#c7e9ff33');shimmer.addColorStop(1,'#c7e9ff00');c.fillStyle=shimmer;c.fillRect(0,190,840,230)}
   if(x.wet&&!x.reduced)for(let k=0;k<102;k++){c.fillStyle='#effaff70';c.fillRect(k*37%840,(at*800+k*107)%420,1,16)}
   instrument.textContent=(replay?'REPETICIÓN':names[shot])+' · '+(x.pos?'P'+x.pos+' · '+speed+' km/h · '+gear+'ª':'Caída')
  }
  return {paint,active:()=>mode!==0}
 }
 function data(w){
  const r=s.history.findLast(r=>r.week===w),track=r?Timing.paths.findIndex((_,id)=>G.track({...s,round:id,season:1,visor:{from:1},tour:{rounds:22}})[0]===r.track):G.trackId(s)
  const laps=[]
  for(const e of w.log)for(let i=0;i<e.splits?.length;i+=3)if(i+3<=e.splits.length)laps.push({lap:e.lap+i/3,ms:e.splits.slice(i,i+3),ref:e.comparison?.slice(i,i+3),grip:Math.round(e.grip+e.wear*(1-(i+3)/e.splits.length))})
  if(!laps.length)return modal('Telemetría','<p>Aún no hay una vuelta completa.</p>'+btn('g-garage','Abrir el box','secondary full'))
  const route=circuit(Math.max(0,track)),options=laps.map((l,i)=>'<option value="'+i+'">Vuelta '+l.lap+'</option>').join('')
  modal('Telemetría',`<p>${html(r?.track||G.track(s)[0])} · Datos del simulador</p><div class="gl-tabs"><select id="lap21">${options}</select><select id="ref21">${laps[0].ref?'<option value="-1">'+html(w.log[0].reference||'Compañero')+'</option>':''}${options}</select></div>
  <select id="metric21">${['Velocidad · km/h','Freno · %','Acelerador · %','Inclinación · °','Marcha','Temperatura · °C','Desgaste · %'].map(l=>'<option>'+l+'</option>').join('')}</select><div id="plot21"></div><input id="seek21" type="range" min="0" max="119" value="60" aria-label="Distancia"><div id="advice21"></div>`+btn('g-garage','Ajustar la moto','primary full')+btn('continue','Continuar','secondary full'),'Berto · Comparar vueltas')
  $('lap21').selectedIndex=laps.length-1
  function plot(){
   const a=laps[+$('lap21').value],b=laps[+$('ref21').value]||{...a,ms:a.ref},idx=$('metric21').selectedIndex
   const curves=[a,b].map((l,j)=>Array.from({length:120},(_,i)=>{
    const ratio=a.ms[Math.floor(i/40)]/l.ms[Math.floor(i/40)],u=i/120
    const v=instruments(route,u,r?.level??s.level,Math.min(100,l.grip+(1-u)*3),w.forecast?.wet,(ratio-1)*.12+(l.lap%3)*.0004)
    v[0]*=ratio
    return Math.round(v[idx])
   }))
   const hi=Math.max(...curves.flat()),lo=Math.min(...curves.flat()),k=+$('seek21').value
   const dif=a.ms.map((ms,j)=>ms-b.ms[j]),j=dif.indexOf(Math.max(...dif))
   $('plot21').innerHTML=`<svg viewBox="0 0 480 160" width="100%"><path d="M160 0V160M320 0V160M${k*4} 0V160" stroke="#8293ac"/>${curves.map((v,i)=>`<polyline fill="none" stroke="${i?'#4ed5cf':'#f77b31'}" stroke-width="2.6" points="${v.map((x,j)=>j*4+','+(149-139*(x-lo)/(hi-lo||1))).join(' ')}"/>`).join('')}</svg>`+Aventura.row(Math.round(route.spec.m*k/120)+' m','Tú '+curves[0][k]+' / Ref. '+curves[1][k])
   $('advice21').innerHTML=dif.map((d,i)=>Aventura.row('Sector '+(i+1),(d>0?'+':'')+(d/1000).toFixed(3)+' s')).join('')+'<p>Berto · '+(dif[j]>0?'Pierdes más en S'+(j+1)+'. Revisa '+['la salida y el motor','la entrada y el chasis','la frenada'][j]+' en la próxima tanda.':'No cedes tiempo por sector. Conserva este reglaje.')+'</p>'
  }
  for(const id of ['seek21','metric21','lap21','ref21'])$(id).oninput=plot
  plot()
 }
 return {director,data}
})()
