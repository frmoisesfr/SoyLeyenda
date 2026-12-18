// Desde SoyLeyenda con Playwright, Chrome y FFmpeg. Se puede indicar un solo corto como argumento.
const render=require('./intro.cjs')
const seconds=6,fps=24,rate=48000
const films=['amanecer','parrilla','llave','podio','despedida','dieciseis','veintidos','treinta']
function score(id){
  const buf=Buffer.alloc(seconds*rate*4),wave=x=>Math.sin(2*Math.PI*x)
  const themes=[[196,294,370,440,587],[110,110,165,220,330],[220,330,294,247,165],[262,330,392,523,659],[294,220,196,165,147],[165,247,330,370,494],[220,277,330,440,554],[196,247,392,330,294]]
  let seed=31,lo=0,phase=0
  for(let i=0;i<seconds*rate;i++){
    const t=i/rate,noise=(seed=seed*16807%2147483647)/1073741824-1
    lo+=.08*(noise-lo)
    let v=.065*wave(themes[id][0]*.5*t)
    themes[id].forEach((hz,n)=>{
      const x=t-[.06,.81,1.56,2.85,3.61][n]
      if(x>=0)v+=Math.min(1,x*55)*Math.exp(-1.22*x)*.18*(wave(hz*x)+.65*wave(hz*x*1.004)+.27*wave(hz*x*2.005))
    })
    if(id===1){
      phase+=(84+48*Math.sin(5*t)**2+Math.min(160,Math.max(0,t-2.85)*95))/rate
      v+=.09*wave(phase)+.055*wave(2*phase)+.05*wave(.5*phase)+lo*.28
      if(t<2.5)v+=.14*wave(735*t)*Math.exp(-17*(t%.5))
    }
    if(id===0||id>=4)v+=.19*lo+.19*noise*Math.exp(-75*(t%.5))
    if(id===2)for(const start of [2.83,3.27,3.55,3.72]){
      const x=t-start
      if(x>=0)v+=Math.exp(-19*x)*(.16*noise+.15*wave(1370*x)+.09*wave(2350*x))
    }
    if(id===3)v+=.58*lo*(.75+.25*wave(.43*t))+.24*noise*Math.exp(-42*(t%.29))
    v+=lo*.8*Math.exp(-Math.abs(t-2.85)*5)
    buf.writeFloatLE(Math.tanh(v)*.84*Math.min(1,t*10,(seconds-t)*1.3),i*4)
  }
  return buf
}

async function setup({id,vertical,stage}){
  const cv=document.createElement('canvas'),c=cv.getContext('2d',{alpha:false})
  const W=cv.width=vertical?720:1280,H=cv.height=vertical?1280:720,X=W/2
  const files=['memoria','box','taller','duelo','vida','garaje','victoria','rival','familia','boxedad']
  const imgs=await Promise.all(files.map(async (file,i)=>{const img=new Image();img.src='assets/'+file+(i>=5?'.webp':'.png');await img.decode();return img}))
  document.fonts.add(await new FontFace('Race','url(assets/barlow.woff2)',{style:'italic',weight:'800'}).load())
  const dark='#080c16',gold='#ffae52',ivory='#fff2d6',clamp=x=>Math.min(1,Math.max(0,x)),tau=2*Math.PI
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
  function shade(x,y,dx,dy,...colors){
    const g=c.createLinearGradient(x,y,x+dx,y+dy)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function light(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    rect(x-r,y-r,r*2,r*2,g)
  }
  function title(text,y,size,col){
    c.fillStyle=col;c.font='italic 800 '+size+'px Race';c.textAlign='center'
    c.fillText(text,X,y,vertical?504:1060)
  }
  function art(file,tile,center,y=0,height=H){
    const img=imgs[file],n=file===2?1:2,w=img.width/n,h=img.height/n
    const scale=Math.max(W/(w-8),height/(h-8)),sw=W/scale,sh=height/scale
    const x=Math.max(4,Math.min(w-4-sw,w*center-sw/2))
    c.drawImage(img,w*(tile%2)+x,h*(tile>>1)+(h-sh)/2,sw,sh,0,y,W,height)
    rect(0,y,W,height,shade(0,y,0,height,'#06091570','#00000000','#00000000','#070913bb'))
  }
  // Vista de la recta desde el casco. La cámara acelera al apagarse el semáforo.
  function launch(u){
    const d=4*u*u,h=H*.39
    rect(0,0,W,h,shade(0,0,0,h,'#233052','#e7844c','#ffe8a6'))
    light(X+87,h-33,205,'#ffffcecc');dot(X+87,h-33,31,ivory)
    rect(0,h,W,H-h,shade(0,h,0,H-h,'#9b6150','#372c39',dark))
    for(let i=360;i>0;i--){
      const k=i+Math.floor(d),z=i+1.6-d%1,p=650/z,y=h+p*1.4,dy=2+910/(z-1)-910/z
      for(const side of [-1,1]){
        const x=X+side*6*p
        rect(x,y,side*W,dy,k%6<3?'#fb6738':ivory)
        rect(x+side*p*.55,y,side*W,dy,'#292231')
        rect(x-side*p*.14,y,side*p*.08,dy,ivory)
        if(k%10===0){
          rect(x,y,side*.12*p,-p*6,dark);rect(x,y-p*6,-side*1.7*p,p*.23,ivory)
          rect(X+side*2*p,y,side*1.25*p,.15*dy,ivory)
        }
      }
    }
    for(let j=0;j<57;j++){
      c.save();c.translate(X,H*.87);c.rotate((j-28)*.047)
      rect(-3,-206,6,j%4?16:27,j>u*18?'#a1a1b580':j>40?gold:ivory);c.restore()
    }
    title(String(Math.round(u*28.8)),H*.828,86,ivory);title('KM/H',H*.86,23,gold)
  }
  function key(u){
    // La llave cae sobre el banco, rebota y queda en reposo.
    const a=clamp(u/.45),b=clamp((u-.45)/.27),f=clamp((u-.72)/.17)
    const lift=480*(1-a*a)+216*b*(1-b)+62*f*(1-f)
    c.save();c.translate(X,H*.415)
    c.rotate(-.16)
    for(let j=-12;j<=12;j++){
      rect(-900,92*j,1800,90,shade(0,j*92,0,90,'#341d1a','#5a3020','#41211c'))
      for(let k=0;k<57;k++)rect(-880+((j*683+k*157)**2%1570),j*92+k*17%90,50+k*37%320,1,'#ed91561c')
    }
    light(-125,0,596,'#ffb35761')
    c.translate(-30,60)
    c.shadowColor='#08040ac0';c.shadowBlur=10+lift*.12;c.shadowOffsetY=lift+15
    c.translate(0,-lift);c.rotate(-.53-lift*.004)
    for(let j=7;j>=0;j--){
      c.save();c.translate(0,j)
      const g=j?'#865021':shade(-182,-64,340,122,'#d38329','#fff4ba','#ce8228','#ffda7c','#ad661d')
      rect(-57,-18,235,36,g);rect(92,14,24,29,g);rect(147,14,31,40,g)
      c.beginPath();c.arc(-104,0,72,0,tau);c.arc(-104,0,41,0,tau,true);c.fillStyle=g;c.fill('evenodd')
      c.restore();c.shadowColor='transparent'
    }
    rect(-29,-10,195,5,'#73370e')
    light(-117,-55,74,'#fffcd0ce')
    c.restore()
  }
  function watch(t){
    c.save();c.translate(X,H*.408);c.rotate(-.17)
    const rim=shade(-180,-170,340,303,'#5e3d26','#ffebc1','#733e1b','#ffca78','#302637')
    rect(-25,-229,50,53,rim);dot(0,0,201,rim);dot(0,0,191,dark);dot(0,0,181,rim)
    dot(0,0,176,shade(0,-180,0,360,'#323246','#0c101c','#302233'))
    for(let i=0;i<60;i++){
      c.save();c.rotate(i*tau/60)
      rect(-1.5,-166,3,i%5?11:23,i%5?ivory:gold);c.restore()
    }
    c.fillStyle=ivory;c.textAlign='center';c.font='italic 800 43px Race'
    c.fillText('60',0,-93);c.fillText('15',115,15);c.fillText('45',-115,15);c.fillText('30',0,125)
    c.rotate((t-1.6)*tau/8);rect(-3,-159,6,194,'#ff6626');dot(0,0,14,gold);dot(0,0,7,dark)
    c.restore();light(X-100+t*65,H*.408-135,147,'#ffd88e4a')
  }
  const lines=[
    [['ANTES DE DORMIR','PONGO LA ALARMA.'],['VALENCIA','MI PRIMER VIERNES.']],
    [['EN LA PARRILLA','AGUANTO EL AIRE.'],['','']],
    [['PAPÁ ME ESPERA','FUERA DEL BOX.'],['LLEVA ALGO','EN EL BOLSILLO.']],
    [['MI PRIMER PODIO.','BUSCO A LOS MÍOS.'],['ESTE PODIO','TAMBIÉN ES SUYO.']],
    [['SE VACÍA','EL CIRCUITO.'],['PAPÁ Y YO.','COMO AL PRINCIPIO.']],
    [['PAPÁ ME ENSEÑÓ','A ESCUCHAR.'],['HASTA A QUIEN','QUIERO GANAR.']],
    [['EN CASA,','EL CAFÉ SE ENFRÍA.'],['EN EL BOX,','NOS DAN LAS TANTAS.']],
    [['BERTO YA SABE','LO QUE VOY A DECIR.'],['PAPÁ LO SABE','DESDE HACE AÑOS.']]
  ]
  window.frame=t=>{
    const u=t-2.85,part=+(u>=0),time=part?u:t
    rect(0,0,W,H,dark)
    if(id===0){
      if(!part){art(0,3,.48);rect(0,0,W,H,'#0a0a15a8');watch(t)}
      else{art(0,0,.4,0,vertical?930:H);light(X+90,290,300+90*u,'#ffb76788')}
    }else if(id===1){
      if(!part){
        art(1,2,.56,vertical?225:0,vertical?700:H)
        rect(0,0,W,vertical?270:156,dark)
        for(let i=0;i<5;i++){
          const x=X+103*(i-2),y=vertical?215:85,on=t>=.5*i
          dot(x,y,41,on?'#fa371a':'#3e252a')
          if(on){light(x,y,91,'#ff1a01cb');dot(x,y,28,'#ff6243')}
        }
      }else launch(u)
    }else if(id===2){
      if(!part)art(2,0,.61,vertical?180:0,vertical?681:H)
      else key(u)
    }else if(id===3){
      if(!part)art(6,stage,.46,vertical?148:0,vertical?637:H)
      else art(8,stage,.51,vertical?242:0,vertical?364:H)
      for(let j=1;j<190;j++){
        const z=1+j%6*.31
        c.save();c.translate((j*577+50*Math.sin(j+t*2)+50)%(W+60)-30,(j*199+t*151*z)%(H+60)-30)
        c.rotate(j*.19+t*z);rect(0,0,z*7,z*4*Math.cos(j+t*4),[gold,'#e25325',ivory][j%3]);c.restore()
      }
    }else if(id===4){
      if(!part)art(4,3,.41,0,vertical?947:H)
      else art(5,3,.50,vertical?200:0,vertical?515:H)
      light(X+115,H*.33+time*29,381,'#ff853073')
      rect(0,0,W,H,'rgba(9,8,19,'+(.09+.25*clamp(time/3))+')')
    }else{
      // El contador de años gira entre las dos viñetas como un odómetro.
      const year=[16,22,30][id-5],index=id-4
      const file=[[5,7],[8,9],[9,5]][id-5][part]
      art(file,index,.5,vertical?235:0,vertical?(file===8?344:478):H)
      light(X-320+time*173,H*.25,259,'#ffb35a45')
      const y=vertical?742:90
      rect(X-141,y-52,282,99,'#0b101cee')
      rect(X-141,y-52,7,99,'#ff7128')
      c.save()
      c.beginPath();c.rect(X-125,y-44,103,88);c.clip()
      c.translate(-74,0)
      const value=part?year:year-2*(1-clamp(t/1.36))**2
      for(let n=year-2;n<=year;n++)title(String(n),y+26+(n-value)*88,79,ivory)
      c.restore()
      c.save();c.translate(55,0);title('AÑOS',y+15,45,gold);c.restore()
      for(let k=0;k<37;k++){
        const d=(k+time*7)%37
        rect(X+(d-18)*15,y+57,3,k%5?7:15,d<18?gold:'#83848e')
      }
    }
    if(id!==3&&!(id===1&&part))for(let j=1;j<87;j++){
      const x=(j*337+t*(13+j%18))%W,y=(j*503+H-t*(14+j%24))%H
      dot(x,y,.5+(j%8)*.25,'#ffc47187')
    }
    if(id!==1||!part){
      rect(0,H*.5,W,H*.5,shade(0,H*.5,0,H*.5,'#070a1300','#070a13c9',dark))
      c.save();c.globalAlpha=clamp(time*4)
      const [a,b]=lines[id][part],y=H*(vertical?.727:.74)+22*(1-c.globalAlpha)**2
      title(a,y,vertical?54:51,gold);title(b,y+78,vertical?69:78,ivory)
      rect(X-60*clamp(time*2),y+105,120*clamp(time*2),4,'#ff6b22')
      c.restore()
    }
    c.globalAlpha=1-clamp(Math.min(t*4,Math.abs(u)*7,(6-t)*2.6))
    rect(0,0,W,H,dark);c.globalAlpha=1
    return cv.toDataURL('image/jpeg',.94).split(',')[1]
  }
}

async function main(){
  for(const [id,file] of films.entries()){
    if(process.argv.length>2&&!process.argv.slice(2).includes(file))continue
    for(const stage of id===3?[0,1,2,3]:[0]){
      for(const vertical of [false,true])await render({setup,settings:{id,vertical,stage},score:()=>score(id),
        outputFile:'assets/'+file+(stage||'')+(vertical?'-vertical':'')+'.mp4',seconds,fps,rate})
    }
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
