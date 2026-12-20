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
  return {id,at,bend,spec}
 }
 // Cada muestra conserva los máximos del sector. Se interpolan siguiendo el radio real del mapa.
 function roadSignals(path,u,m,level){
  const turn=path.bend(u),approach=Math.abs(path.bend(u+.012)),exit=Math.abs(path.bend(u-.009))
  const a=Math.abs(turn),b=Math.max(0,approach-a*.45),speed=Math.round(m[0]*(1-.47*a-.23*b))
  return [speed,Math.round(m[1]*b),Math.round(m[2]*Math.min(1,1-b-a*.7+exit*.32)),
     Math.round(turn*Math.abs(m[3])),Math.max(1,Math.min(m[4],1+Math.floor(speed/(24+level*5)))),...m.slice(5)]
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
  for(const [type,src] of [[gl.VERTEX_SHADER,`attribute vec3 p,c;
   uniform vec3 eye,right,up,front,sky,light;
   uniform float rain;
   varying vec3 color;
   void main(){
    vec3 v=p-eye;
    float d=dot(v,front);
    gl_Position=vec4(dot(v,right)*.86,dot(v,up)*1.72,d*1.00024-.24,d);
    vec3 tint=c*light;
    float lamps=step(.94,c.b)*step(.82,c.g)*step(.82,c.r);
    tint=mix(tint,c,.58*lamps);
    if(c.r>1.8){
      float glow=max(0.,1.-abs(dot(normalize(v),vec3(0.,1.,0.)))*2.1);
      float streak=.72+.22*sin(p.x*1.4+p.z)*cos(p.z*.71);
      tint=(c-vec3(2.,0.,0.))*light;
      tint=mix(tint,sky,streak*glow*rain*.74);
    }
    color=mix(tint,sky,smoothstep(42.,590.-rain*230.,d));
   }`],
   [gl.FRAGMENT_SHADER,'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}']]){
   const h=gl.createShader(type);gl.shaderSource(h,src);gl.compileShader(h)
   if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))return
   gl.attachShader(program,h);gl.deleteShader(h)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
  const base=gl.createBuffer(),dynamic=gl.createBuffer(),verts=[]
  function quad(a,b,c,d,r,k=1,road=false){
   const red=(r>>16)/255*k+(road?2:0),g=(r>>8&255)/255*k,blue=(r&255)/255*k
   for(const v of [a,b,c,a,c,d])verts.push(...v,red,g,blue)
  }
  function box(pos,x,y,z,w,h,d,color){
   const layer=t=>[pos(x-w,t,z-d),pos(x+w,t,z-d),pos(x+w,t,z+d),pos(x-w,t,z+d)]
   const a=layer(y),b=layer(y+h)
   quad(...b,color)
   for(let j=0;j<4;j++)quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],color,.62+j*.09)
  }
  const id=path.id
  const desert=id===12,coast=[0,5,6,8,11,15,17,19].includes(id),pine=[1,4,9,13,16,21].includes(id)
  const night=[12,18,20].includes(id),flat=[3,5,7,10,14,16,18].includes(id)
  const turf=desert?0xb9a382:coast?0x739065:pine?0x426248:0x608755
  const sand=desert?0xe3c081:coast?0xc1ac89:0x9b947c
  const paint=[0x178a8a,0x3461ac,0x38734f,0x386f76,0x37915e,0x2488a5][id%6]
  function tree(pos,x,h,i){
   box(pos,x,-1,0,.26,h*.81,.27,0x3f3429)
   for(let j=0;j<(pine?3:1);j++){
     const top=pos(x,h*(1-j*.21),0),r=h*(pine?.17+j*.044:.33)
     for(let k=0;k<6;k++){
       const end=m=>pos(x+r*cos(m*turn/6),h*(.67-j*.22),r*sin(m*turn/6))
       quad(end(k),end(k+1),top,top,pine?0x245044:0x427146,.7+(k%4)*.12)
       if(!pine)quad(end(k),end(k+1),pos(x,h*.39,0),pos(x,h*.39,0),0x355943)
     }
   }
  }
  for(let i=0;i<900;i++){
   const a=path.at(i/900).pos,b=path.at((i+1)/900).pos
   const strip=(x,y,c,h=0,k=h)=>quad(a(x,h),b(x,h),b(y,k),a(y,k),c)
   for(const [x,y,t] of [[-7,-3,0x424856],[-3,-2.5,0x373d48],[-2.5,2.5,0x3c4452],[2.5,3,0x373d48],[3,7,0x424856]])
     quad(a(x,0),b(x,0),b(y,0),a(y,0),t,.97+(i*19%7)*.006,true)
   for(const side of [-1,1]){
    strip(6.6*side,7*side,0xfaf2d6,.026)
    strip(7*side,8.35*side,i%2?0xe34a36:0xfff9df,.03)
    strip(8.35*side,13*side,paint)
    strip(13*side,23*side,sand)
    strip(23*side,62*side,turf,-.12,-3.5)
    strip(21*side,21*side,i%6<3?0x142436:0xdd6031,0,1.25)
   }
   if(i%140<30){
    for(let j=0;j<4;j++)strip(23+j*3,26+j*3,0x273148,2+j*2,4+j*2)
    for(let j=0;j<6;j++)box(a,23+j*2,2+j*1.35,(j%3)-1,.35,.95,.32,[0xff7432,0xffffee,0x172b46][(j+i)%3])
   }
   if(i%36===0){box(a,-16,0,0,.32,1.5,.28,0xff6825);box(a,-16,1.5,0,.2,.4,.19,0xffe6c6)}
   if(i%(pine?9:19)===0&&!desert)tree(a,-31-i%13,6+i%8,i)
   if(i%12===0&&i%140>=36&&pine)tree(a,31+i%11,7+i%12,i)
   if(i%31===0&&night){
     for(const side of [-1,1]){
       box(a,side*17,0,0,.19,13,.18,0x273753)
       box(a,side*17,12,0,2.3,1.6,.18,0xb6c4df)
       for(let j=-1;j<2;j++)box(a,side*17+j*1.4,12.2,0,.62,1.15,.22,0xfffffd)
     }
   }
   if((flat||desert)&&i%61===0){
     const x=-55-i%23,h=10+i*(id+1)%30
     box(a,x,-5,0,7,h,7,0x586579)
     for(let j=0;j<h-9;j+=4)box(a,x,j,0,7.15,1.15,7.1,night&&j%3===0?0xfffdfb:0x99a9b5)
   }
   if(i>=2&&i<35&&i%4===2){
     box(a,-15,0,0,5,4,9,0x7d8b98)
     box(a,-10,0,0,.18,3.8,8,0x182338)
     box(a,-15,4,0,5.6,.4,9.3,i%8===2?0xec5c29:0xffffff)
     box(a,-15,4.4,0,5,3.4,9,0x293f56)
     box(a,-15,7.8,0,6,.45,9,0xb6c4cd)
   }
   if(i%300===285||i%300===292){
     box(a,13,0,0,.15,2,.15,0x3a424c)
     box(a,13,1.65,0,1.25,1.6,.1,0xffffff)
     for(let j=0;j<(i%300===285?2:1);j++)box(a,12.5+j,1.92,-.13,.14,1.05,.08,0x161b23)
   }
   if(i===0){box(a,-10,0,0,.4,9,.4,0x202633);box(a,10,0,0,.4,9,.4,0x202633);box(a,0,7,0,11,2,.55,0xed6029);strip(-7,7,0xffffff,.07)}
  }
  const ground=path.spec.hill+3
  quad([-1600,-ground,-1600],[-1600,-ground,3600],[3600,-ground,3600],[3600,-ground,-1600],coast?0x36778a:turf)
  // Siluetas distintas alrededor de cada trazado. Un anillo bajo evita tapar la pista.
  for(let j=0;j<90;j++){
   const rim=(k,h)=>[680+1260*cos(k*turn/90),h,410+1260*sin(k*turn/90)]
   const peak=k=>6+((k+id)*31%9)*(pine?16:desert?4:8)
   quad(rim(j,-ground),rim(j+1,-ground),rim(j+1,peak(j+1)),rim(j,peak(j)),pine?0x50687d:coast?0x758890:0xb8a979)
  }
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
  function rider(u,id,lane,fall,pose,x){
   const ref=path.at(u),pos=ref.pos,lean=path.bend(u)
   const tilt=fall?1.41:lean*Math.min(1.02,Math.abs(pose[3])*PI/180+.08)
   const slope=(path.at(u+.001).pos(0)[1]-path.at(u-.001).pos(0)[1])/(.002*path.spec.m)
   const local=(w,h,d)=>pos(lane+w*cos(tilt)+h*sin(tilt),Math.max(.018,h*cos(tilt)-w*sin(tilt)+.026)+d*slope,d)
   const color=[0xff7319,0x26b4ee,0xff3243,0xad64f1,0x8edf32,0xfcde43][id%6]
   const brake=pose[1]/100,gas=pose[2]/100
   const sway=lean*.23,raise=brake*.14-gas*.07,spin=u*path.spec.m/.33
   const shell=(origin,r,w,d,col,n=8,rings=5,helmet=false)=>{
     const pt=(j,q)=>{
       const phi=(q/rings-.5)*PI,t=j*turn/n
       return local(origin[0]+r*cos(phi)*cos(t),origin[1]+w*sin(phi),origin[2]+d*cos(phi)*sin(t))
     }
     for(let q=0;q<rings;q++)for(let j=0;j<n;j++)
       quad(pt(j,q),pt(j+1,q),pt(j+1,q+1),pt(j,q+1),helmet&&q===3&&j<n/2?0x0b243c:
         helmet&&q===4?color:helmet&&q===2?0xe4eeff:col,.53+q/rings*.46+.09*sin(j*turn/n))
   }
   const tube=(p,q,r,c)=>{
     const sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=v=>{const h=Math.hypot(...v)||1;return v.map(n=>n/h)}
     const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
     const f=norm(sub(q,p)),a=norm(cross(f,Math.abs(f[0])<.9?[1,0,0]:[0,1,0])),b=cross(f,a)
     const end=(p,j)=>local(...p.map((v,i)=>v+r*(a[i]*cos(j*turn/6)+b[i]*sin(j*turn/6))))
     for(let j=0;j<6;j++)quad(end(p,j),end(p,j+1),end(q,j+1),end(q,j),c,.69+.26*cos(j*turn/6))
   }
   const shade=x.wet?0x263645:0x282e38
   quad(pos(lane-.5,.015-slope,-1.08),pos(lane+.56,.015-slope,-1.08),pos(lane+.52,.015+slope,1.08),pos(lane-.46,.015+slope,1.08),shade)
   for(const offset of [-.72,.72]){
    const pt=(j,w,r)=>local(w,.33+r*sin(j*turn/12),offset+r*cos(j*turn/12))
    for(let j=0;j<12;j++){
     quad(pt(j,-.117,.33),pt(j,.117,.33),pt(j+1,.117,.33),pt(j+1,-.117,.33),0x11151e,.7+.3*sin(j))
     for(const k of [-.117,.117]){
       quad(pt(j,k,.32),pt(j+1,k,.32),pt(j+1,k,.21),pt(j,k,.21),0x1c202c)
       quad(pt(j,k,.21),pt(j+1,k,.21),pt(j+1,k,.18),pt(j,k,.18),color)
       if(j%3===0)quad(pt(j+spin,k,.21),pt(j+spin+.6,k,.21),pt(j+spin+.6,k,0),pt(j+spin,k,0),0xb2b5ba)
     }
    }
   }
   // Suspensión, basculante, cúpula y carenados.
   for(const k of [-1,1]){
    tube([k*.135,.33,.72],[k*.165,.87-brake*.06,.51],.037,0xdfa33a)
    tube([k*.14,.33,-.72],[k*.19,.45,-.03],.06,0x9ca5b7)
    tube([k*.245,.28,-.2],[k*.22,.57,-.85],.053,0x555d70)
    quad(local(k*.31,.31,.43),local(k*.26,.29,-.32),local(k*.27,.79,-.08),local(k*.34,.93,.62),color,k>0?.95:.82)
    quad(local(k*.32,.47,.45),local(k*.29,.44,-.17),local(k*.305,.57,-.12),local(k*.35,.72,.56),0xf9ebd9)
   }
   shell([0,.53,.13],.275,.29,.51,0x252b39)
   shell([0,.78,.08],.27,.18,.39,color)
   shell([0,.81-brake*.04,.64],.34,.17,.28,color)
   shell([0,.91-brake*.04,.57],.208,.18,.22,0x738a9f)
   box(local,0,.76,-.56,.18,.112,.35,color)
   box(local,0,.78,-.93,.105,.054,.03,brake>.32?0xff3316:0xaa2822)
   // El tronco pivota en la cadera. Rodilla, codo y casco salen por el interior.
   const hip=[sway*.56,.9,-.28],shoulder=[sway,1.11+raise,.07-.16*brake]
   tube(hip,shoulder,.183,0x191f2c)
   shell(hip,.215,.15,.23,0x242839)
   shell(shoulder,.25,.147,.21,color)
   shell([sway*.84,1.118+raise*.56,-.1],.154,.093,.23,0xeff4f5)
   for(const k of [-1,1]){
     const inside=Math.max(0,lean*k)
     const knee=[k*(.26+inside*.22)+sway*.34,.59+inside*.09,.03]
     const foot=[k*.234,.37,-.31],hand=[k*.245,.9-brake*.055,.43]
     const elbow=[k*(.31+inside*.05)+sway*.89,.93+raise-.055*inside,.15-brake*.07]
     tube([hip[0]+k*.1,hip[1],hip[2]],knee,.103,color)
     tube(knee,foot,.078,0x151d27)
     shell(knee,.09,.08,.105,0xe6edf2,6,3)
     tube(foot,[k*.23,.37,-.18],.07,color)
     tube([shoulder[0]+k*.17,shoulder[1],shoulder[2]],elbow,.073,color)
     tube(elbow,hand,.058,0xf2eeeb)
     shell(hand,.075,.066,.09,0x101829,6,3)
   }
   shell([sway*1.17,1.28+raise,.29-brake*.13],.177,.194,.205,0xf5f2eb,12,6,true)
  }
  signal.addEventListener('abort',()=>{gl.deleteBuffer(base);gl.deleteBuffer(dynamic);gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()})
  return function(x,mode,run,u,lean){
   const a=path.at(u),crash=!x.pos
   const pose=x.metric?roadSignals(path,u,x.metric,x.level??s.level):instruments(path,u,s.level,x.grip,x.wet)
   const tremor=x.reduced?0:(.008+pose[0]*.00003)*sin(u*1950)
   const offset=lean*.38
   const chase=x.reel?1.3:0
   const eye=a.pos(...[[0,0],[offset,1.43+tremor+pose[1]*.001,-.4],[0,1.08,-1.2],[offset*.25,.97+tremor,.44],
      [crash?4:-(3.4+chase),crash?2.45:1.55+chase*.2,crash?8:x.reel?-5.6:5.7],[0,50,-29]][mode])
   const look=mode===4?a.pos(crash?7:0,.74):path.at(u+(mode===2?-.005:.005)).pos(0,mode===5?0:1.04)
   const norm=v=>{const l=Math.hypot(...v);return v.map(n=>n/l)}
   const f=norm(look.map((n,i)=>n-eye[i])),r=norm([-f[2],0,f[0]]),v=[-f[1]*r[2],f[0]*r[2]-f[2]*r[0],f[1]*r[0]]
   const roll=mode<4&&!x.reduced?lean*.28:0
   function uniform(k,val){gl.uniform3fv(gl.getUniformLocation(program,k),val)}
   uniform('eye',eye);uniform('front',f);uniform('right',r.map((n,i)=>n*cos(roll)-v[i]*sin(roll)))
   uniform('up',v.map((n,i)=>n*cos(roll)+r[i]*sin(roll)))
   const light=x.light||0
   const sky=(x.rain?[[.46,.54,.64],[.55,.46,.51],[.08,.12,.23],[.48,.54,.65]]:
     [[.56,.75,.9],[.99,.63,.4],[.037,.078,.16],[.88,.75,.68]])[light]
   uniform('sky',sky)
   uniform('light',[[1,1,.97],[1.16,.83,.66],[.63,.69,.88],[.94,.87,.96]][light].map(n=>n*(x.rain?.83:1)))
   gl.uniform1f(gl.getUniformLocation(program,'rain'),Math.min(1,(x.metric?.[9]??(x.wet?55:0))/62))
   gl.clearColor(...sky,1)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);draw(base,count);verts.length=0
   if(mode>=4||crash)rider(u,0,crash?8:0,crash,pose,x)
   for(const id of x.order)if(id){
     const dt=x.gaps[0]-x.gaps[id],dist=dt/run.lapMs
     if(Math.abs(dist)*path.spec.m>(mode===5?125:190))continue
     const lane=x.reel?(x.reel.m[9]===0?1.6:-1.6):((id%2)?1:-1)*(1+id%4)+.48*sin(id+u*turn*4)
     const riderPose=instruments(path,u+dist,x.level??s.level,x.grip,x.wet)
     rider(u+dist,id,lane,false,riderPose,x)
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.DYNAMIC_DRAW)
   draw(dynamic,verts.length/6)
  }
 }
 function lens(c,x,at,visor){
   c.save()
   const light=x.light||0
   const haze=c.createLinearGradient(0,0,0,220)
   haze.addColorStop(0,x.rain?'#101b3577':['#31559299','#53254399','#020617c9','#36467199'][light])
   haze.addColorStop(.83,x.rain?'#b9d1ef26':['#ffe6b43a','#ffa84e63','#368fc21d','#fda2784c'][light])
   haze.addColorStop(1,'#fff0')
   c.fillStyle=haze;c.fillRect(0,0,840,220)
   if(!x.rain&&(light===1||light===3)){
     const x0=light===1?138:662,y0=light===1?105:140
     const flare=c.createRadialGradient(x0,y0,1,x0,y0,142)
     flare.addColorStop(0,'#fffbd9f9');flare.addColorStop(.081,'#fffeddba');flare.addColorStop(.09,'#ffb34160');flare.addColorStop(1,'#fd774300')
     c.fillStyle=flare;c.fillRect(0,0,840,420)
   }
   if(x.wet){
     const gloss=c.createLinearGradient(0,190,0,415)
     gloss.addColorStop(0,'#bfdbfe00');gloss.addColorStop(.58,'#bce3ff36');gloss.addColorStop(1,'#bfd6f000')
     c.fillStyle=gloss;c.fillRect(0,190,840,230)
   }
   if(visor){
     const edge=c.createRadialGradient(420,198,120,420,210,455)
     edge.addColorStop(0,'#09111f00');edge.addColorStop(.77,'#14223833');edge.addColorStop(1,'#02060da3')
     c.fillStyle=edge;c.fillRect(0,0,840,420)
     const dirt=Math.min(67,Math.floor(at*4))
     for(let i=0;i<dirt;i++){
       c.fillStyle=i%2?'#59321d38':'#1014264a'
       c.beginPath();c.ellipse(17+i*173%810,23+i*91%370,1+i%3,.9+i%2,.6,0,turn);c.fill()
     }
   }
   if(x.rain){
     const q=x.reduced?0:at
     if(!x.reduced)for(let k=0;k<76;k++){
       c.fillStyle='#e3f7ff81';c.fillRect((k*113+q*93)%840,(q*2410+k*107)%420,1,13)
     }
     if(visor)for(let k=0;k<28;k++){
       const t=k*133%840,h=442-((k*119+q*(18+k%7))%462),r=2+k%5
       c.beginPath();c.ellipse(t,h,r,r*1.35,.17,0,turn)
       c.fillStyle='#2841602d';c.fill();c.strokeStyle='#e4faff73';c.lineWidth=1;c.stroke()
       c.beginPath();c.arc(t-1,h-2,r*.46,3.8,5.55);c.strokeStyle='#fff9';c.stroke()
     }
   }
   c.restore()
 }
 // El visor de archivo interpola los tres pasos registrados. No participa en la clasificación.
 function replay(canvas,r,reel,signal){
   const path=circuit(r.circuit),c=canvas.getContext('2d'),m=reel.m,code=m[5]
   const glCanvas=document.createElement('canvas'),slow=Aventura.pref.quality===0
   glCanvas.width=840;glCanvas.height=420
   const draw=!slow&&scene(glCanvas,path,signal),lapMs=r.week?.best||r.week?.fpTime||92000
   const route=document.createElementNS('http://www.w3.org/2000/svg','path')
   route.setAttribute('d',Timing.paths[r.circuit])
   const length=route.getTotalLength(),line=new Path2D(Timing.paths[r.circuit])
   const start=(m[2]%3+.5)/3
   const center=Array.from({length:25},(_,j)=>start+(j-12)*.004).sort((a,b)=>Math.abs(path.bend(b))-Math.abs(path.bend(a)))[0]
   const ambience=Atmosphere.trackside(signal,r.level)
   return (q,playing=true)=>{
     const at=center+(q-.5)*.021,delta=Curvas.distance(m,q),fall=m[0]===2&&q>.86
     const gaps=[Math.max(0,delta)]
     if(code)gaps[code]=Math.max(0,-delta)
     const order=code?(delta>0?[code,0]:[0,code]):[0]
     const snap={at,metric:reel.metric,grip:reel.metric[7],rain:reel.rain,wet:!!m[8],light:reel.light,order,gaps,
       pos:fall?0:order.indexOf(0)+1,reduced:Aventura.still(),level:r.level,reel,done:fall||q>=1,paused:!playing}
     const pose=roadSignals(path,at,reel.metric,r.level)
     ambience(snap,pose,true)
     c.fillStyle='#0a1322';c.fillRect(0,0,840,420)
     if(draw){
        draw(snap,4,{lapMs},at,path.bend(at));c.drawImage(glCanvas,0,0)
        lens(c,snap,at,false)
     }
     // Modo de ahorro y miniatura de situación con separación ampliada.
     c.save()
     if(draw){c.translate(20,274);c.fillStyle='#081326b8';c.beginPath();c.roundRect(0,0,230,135,12);c.fill()}
     else{c.translate(74,38);c.scale(3.12,3.12)}
     c.translate(5,6)
     c.lineCap=c.lineJoin='round'
     c.strokeStyle='#69859b';c.lineWidth=7;c.stroke(line)
     c.strokeStyle='#29374b';c.lineWidth=5;c.stroke(line)
     const mark=(u,who)=>{
        const p=route.getPointAtLength(length*((u%1+1)%1))
        c.fillStyle=who?'#84cfff':'#ff812e';c.beginPath();c.arc(p.x,p.y+(who?2:-2),draw?4:3.1,0,turn);c.fill()
        c.strokeStyle='#171d2a';c.lineWidth=1;c.stroke()
     }
     if(code)mark(at+Math.min(.046,Math.max(-.046,delta/lapMs*8)),true)
     mark(at,false);c.restore()
     if(draw){c.fillStyle='#101828c7';c.fillRect(614,351,213,50);c.fillStyle='#fff';c.font='bold 21px Inter';c.fillText(fall?'CAÍDA':pose[0]+' km/h   ·   '+pose[4]+'ª',630,383)}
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
  function signals(x){
   if(!x.metric)return null
   const pose=roadSignals(path,x.at-x.gaps[0]/run.lapMs,x.metric,s.level)
   pose[0]=Math.round(pose[0]*Math.min(1,Math.max(0,x.at*4)))
   pose[4]=Math.min(6,1+Math.floor(pose[0]/(24+s.level*5)))
   return pose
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
   const u=at-x.gaps[0]/run.lapMs,lean=path.bend(u),[v,brake,gas]=signals(x)||instruments(path,u,s.level,x.grip,x.wet)
   const speed=x.metric?v:Math.round(v*Math.min(1,at*4)),gear=Math.min(6,1+Math.floor(speed/(24+s.level*5)))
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
   if(shot!==6)lens(c,x,at,shot===1||shot===3)
   instrument.textContent=(replay?'REPETICIÓN':names[shot])+' · '+(x.pos?'P'+x.pos+' · '+speed+' km/h · '+gear+'ª':'Caída')
  }
  return {paint,active:()=>mode!==0,signals}
 }
 function data(w){
  const r=s.history.findLast(r=>r.week===w),track=r?.circuit??(r?Timing.paths.findIndex((_,id)=>G.track({...s,round:id,season:1,visor:{from:1},tour:{rounds:22}})[0]===r.track):G.trackId(s))
  const laps=[]
  for(const e of w.log)for(let i=0;i<e.splits?.length;i+=3)if(i+3<=e.splits.length)laps.push({lap:e.lap+i/3,ms:e.splits.slice(i,i+3),ref:e.comparison?.slice(i,i+3),trace:e.trace?.slice(i,i+3),other:e.refTrace?.slice(i,i+3),grip:Math.round(e.grip+e.wear*(1-(i+3)/e.splits.length))})
  if(!laps.length)return modal('Telemetría','<p>Aún no hay una vuelta completa.</p>'+btn('g-garage','Abrir el box','secondary full'))
  const route=circuit(Math.max(0,track)),options=laps.map((l,i)=>'<option value="'+i+'">Vuelta '+l.lap+'</option>').join('')
  const measured=!!laps[0].trace,metrics=measured?['Velocidad · km/h','Freno · %','Acelerador · %','Inclinación · °','Marcha','Temperatura delantera · °C','Temperatura trasera · °C','Goma delantera · %','Goma trasera · %','Agua en pista · %','Agua en el carril · %']:['Velocidad · km/h','Freno · %','Acelerador · %','Inclinación · °','Marcha','Temperatura · °C','Desgaste · %']
  modal('Telemetría',`<p>${html(r?.track||G.track(s)[0])} · ${measured?'Datos por curva interpolados sobre el trazado':'Reconstrucción estimada a partir de los parciales'}</p><div class="gl-tabs"><select id="lap21">${options}</select><select id="ref21">${laps[0].ref?'<option value="-1">'+html(w.log[0].reference||'Compañero')+'</option>':''}${options}</select></div>
  <select id="metric21">${metrics.map(l=>'<option>'+l+'</option>').join('')}</select><div id="plot21"></div><input id="seek21" type="range" min="0" max="119" value="60" aria-label="Distancia"><div id="advice21"></div>`+btn('g-garage','Ajustar la moto','primary full')+btn('continue','Continuar','secondary full'),'Berto · Comparar vueltas')
  $('lap21').selectedIndex=laps.length-1
  function plot(){
   const a=laps[+$('lap21').value],b=laps[+$('ref21').value]||{...a,ms:a.ref,trace:a.other},idx=$('metric21').selectedIndex
   const curves=[a,b].map((l,j)=>Array.from({length:120},(_,i)=>{
    const ratio=a.ms[Math.floor(i/40)]/l.ms[Math.floor(i/40)],u=i/120
    if(l.trace)return roadSignals(route,u,l.trace[Math.floor(i/40)],r?.level??s.level)[idx]
    const v=instruments(route,u,r?.level??s.level,Math.min(100,l.grip+(1-u)*3),w.forecast?.wet,(ratio-1)*.12+(l.lap%3)*.0004)
    v[0]*=ratio
    return Math.round(v[idx])
   }))
   const hi=Math.max(...curves.flat()),lo=Math.min(...curves.flat()),k=+$('seek21').value
   const dif=a.ms.map((ms,j)=>ms-b.ms[j]),j=dif.indexOf(Math.max(...dif))
   $('plot21').innerHTML=`<svg viewBox="0 0 480 160" width="100%"><path d="M160 0V160M320 0V160M${k*4} 0V160" stroke="#8293ac"/>${curves.map((v,i)=>`<polyline fill="none" stroke="${i?'#4ed5cf':'#f77b31'}" stroke-width="2.6" points="${v.map((x,j)=>j*4+','+(149-139*(x-lo)/(hi-lo||1))).join(' ')}"/>`).join('')}</svg>`+Aventura.row(Math.round(route.spec.m*k/120)+' m','Tú '+curves[0][k]+' / Ref. '+curves[1][k])
   $('advice21').innerHTML=dif.map((d,i)=>Aventura.row('S'+(i+1)+(measured?' · '+Asfalto.zone(track,i).name:''),(d>0?'+':'')+(d/1000).toFixed(3)+' s')).join('')+'<p>Berto · '+(dif[j]>0?'Pierdes más en S'+(j+1)+'. Revisa '+(measured?['el apoyo delantero','la entrada y el chasis','la salida y la tracción'][Asfalto.zone(track,j).kind]:['la salida y el motor','la entrada y el chasis','la frenada'][j])+' en la próxima tanda.':'No cedes tiempo por sector. Conserva este reglaje.')+'</p>'
  }
  for(const id of ['seek21','metric21','lap21','ref21'])$(id).oninput=plot
  plot()
 }
 return {director,data,replay}
})()
