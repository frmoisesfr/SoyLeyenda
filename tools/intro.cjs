// Desde SoyLeyenda, con Playwright, Chrome y FFmpeg disponibles: node tools/intro.cjs
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const vertical=process.argv.includes('--vertical')
const outputFile=vertical?'assets/intro-vertical.mp4':'assets/intro.mp4'
const seconds=14,fps=30,rate=48000

function score(){
  const output=Buffer.alloc(seconds*rate*4),wave=x=>Math.sin(2*Math.PI*x)
  let seed=123,phase=0,air=0
  for(let i=0;i<seconds*rate;i++){
    const t=i/rate
    seed=seed*16807%2147483647
    const noise=seed/1073741824-1
    air+=.1*(noise-air)
    let v=0
    // Piano de taller, pulsos de graves y acordes de llegada.
    for(const [at,n] of [[0,146.83],[.58,220],[1.16,293.66],[1.74,349.23],[2.32,440],[3,196],[4,220],[5,146.83],[6,220],[7,293.66],[8,233.08],[9,261.63],[10,349.23],[10.5,440],[11,146.83],[11.03,220],[11.06,293.66],[11.09,440],[11.5,587.33]]){
      const x=t-at
      if(x>=0&&x<3)v+=.14*Math.min(1,x*130)*Math.exp(-1.6*x)*(wave(n*x)+.42*wave(n*x*1.003)+.24*wave(n*x*2.01))
    }
    for(const at of [0,2.9,5,5.75,6,6.5,7,7.75,8,8.5,9,9.5,10,11]){
      const x=t-at
      if(x>=0&&x<1.6)v+=.56*Math.exp(-5*x)*wave(48*x+2*(1-Math.exp(-35*x)))+.25*noise*Math.exp(-48*x)
    }
    if(t>=3&&t<4.75){const x=(t-3)%.35;v+=.15*wave(660*x)*Math.exp(-21*x)}
    const x=t-5,rev=x<0?66+38*Math.sin(6*x)**2:125+100*(1-Math.exp(-2*x))+76*(x%1)
    phase+=rev/rate
    const motor=Math.max(0,Math.min(1,(t-2.6)/1.4,(11-t)/.8))
    v+=motor*(.108*wave(phase)+.055*wave(2.01*phase)+.075*wave(.5*phase)+.05*wave(3*phase)+air*.29)
    for(const at of [3,5,7,8,9,10,11])v+=air*.75*Math.exp(-Math.abs(t-at)*6)
    v+=.14*wave(73.415*t)*Math.min(1,t,Math.max(0,14-t))
    output.writeFloatLE(Math.tanh(v)*.9*Math.min(1,t*20,(14-t)*1.3),i*4)
  }
  return output
}

async function setup(vertical){
  const cv=document.createElement('canvas'),c=cv.getContext('2d',{alpha:false})
  cv.width=vertical?720:1280;cv.height=vertical?1280:720
  const files=['assets/taller.png','assets/box.png','assets/duelo.png','assets/pista.png','marca.svg','assets/rival.webp','assets/victoria.webp','assets/garaje.webp']
  const imgs=await Promise.all(files.map(async file=>{const img=new Image();img.src=file;await img.decode();return img}))
  const font=new FontFace('Race','url(assets/barlow.woff2)',{style:'italic',weight:'800'})
  document.fonts.add(await font.load())
  const orange='#ff7629',white='#fffcf2',dark='#070a10',clamp=x=>Math.min(1,Math.max(0,x))
  function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function grad(y,dy,...colors){
    const g=c.createLinearGradient(0,y,0,y+dy)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function text(str,x,y,size,color=white){
    c.fillStyle=color;c.textAlign='center';c.font='italic 800 '+size+'px Race';c.fillText(str,x,y)
  }
  function plate(id,tile,x=.5){
    const img=imgs[id],n=tile==null?1:2,w=img.width/n,h=img.height/n,sw=(h-5)*1280/640
    c.drawImage(img,(tile%2||0)*w+(w-sw)*x,(tile>=2?h:0)+2,sw,h-5,0,40,1280,640)
    rect(0,40,1280,640,grad(40,640,'#05081355','#05081300','#05081300','#0508139c'))
  }
  function line(str,u){
    rect(0,375,1280,305,grad(375,305,'#03060a00','#03060ada'))
    c.save();c.globalAlpha=clamp(u*4)
    text(str,640,588+26*(1-clamp(u*4))**3,62)
    rect(640-63*clamp(u*2),610,126*clamp(u*2),5,orange);c.restore()
  }
  // Pista proyectada desde la moto. Las marcas pasan a intervalos de distancia.
  function straight(t){
    const d=24*t+12*t*t
    c.save();c.translate(640,307);c.rotate(-.16*Math.sin(t*1.7));c.translate(-640,-307)
    rect(-200,-150,1700,460,grad(-120,430,'#09162d','#57384e','#f36236','#ffcc7b'))
    dot(735,272,49,'#fff6bb')
    rect(-200,307,1700,630,grad(307,540,'#914641','#282435','#080d18'))
    for(let i=0;i<160;i++)rect(i*11-200,307,12,-10-55*Math.sin(i*.72)**4,'#291e32')
    for(let i=400;i>=1;i--){
      const z=4+i*.7-d%.7,p=530/z,y=307+1.6*p,h=1.6*530/(z-.7)+308-y
      const center=640+Math.sin(z*.019+t)*Math.min(1,z/60)*125
      const k=i+Math.floor(d/.7)
      for(const side of [-1,1]){
        const x=center+side*p*6.4
        rect(x,y,side*1000,h,k%6<3?'#ae3820':'#ede7cf')
        rect(x+side*p*.7,y,side*1000,h,'#101520')
        rect(x-side*p*.19,y,side*p*.17,h,'#fff9d8')
        if(k%12<5)rect(center+side*p*1.9,y,p*.08,h,'#ffd688')
        if(k%20===0){
          const a=center+side*p*8
          rect(a,y,side*p*.13,-7*p,'#131827')
          rect(a,y-7*p,-side*p*2.4,p*.48,white)
          rect(a,y-p*2,-side*p*.18,p*1.8,orange)
        }
      }
    }
    c.restore()
    rect(0,380,1280,340,grad(380,340,'#05071100','#040710dd'))
    const speed=Math.floor(72+31*d**.45)
    for(let j=0;j<68;j++){
      c.save();c.translate(640,743);c.rotate((j-34)*.036)
      rect(-3,-243,6,j%4?17:28,j>51+t%1*13?'#596070':j>50?orange:white);c.restore()
    }
    text(speed,640,610,99);text('KM/H',640,642,26,orange)
  }
  // Versión vertical. Reservamos los laterales y el pie para pantallas altas y controles.
  function crop(id,tile,center,y,height,zoom=1){
    const img=imgs[id],n=tile==null?1:2,w=img.width/n,h=img.height/n
    const sh=(h-6)/zoom,sw=sh*720/height
    const left=Math.max(3,Math.min(w-sw-3,w*center-sw/2))
    c.drawImage(img,(tile%2||0)*w+left,(tile>=2?h:0)+(h-sh)/2,sw,sh,0,y,720,height)
  }
  function portrait(id,tile,center,y,h,zoom){
    c.save()
    c.filter='blur(36px)'
    crop(id,tile,center,-80,1440)
    c.restore()
    rect(0,0,720,1280,grad(0,1280,'#050813aa','#05081344',dark))
    crop(id,tile,center,y,h,zoom)
    rect(0,y,720,h,grad(y,h,'#0508138c','#05081300','#05081300','#050813ed'))
    rect(0,y+h,720,1280-y-h,dark)
    rect(0,y-6,720,6,orange)
  }
  function lights(t){
    rect(345,56,590,154,'#0c1018')
    for(let j=0;j<5;j++){
      const on=t>=3+j*.35
      c.shadowBlur=on?32:0;c.shadowColor='#ff2400'
      dot(416+112*j,134,42,on?'#fa2712':'#331f25')
      dot(416+112*j,134,32,on?'#ff5337':'#241b23')
    }
    c.shadowBlur=0
  }
  function verticalFrame(t){
    if(t<3){
      portrait(0,null,.462,236,487,1+.014*t)
      c.drawImage(imgs[4],290,91,140,90)
      const u=clamp((t-.12)*3)
      c.globalAlpha=u
      text('PAPÁ Y YO',360,800+30*(1-u),78)
      text('TENÍAMOS',360,893+30*(1-u),110)
      text('UNA MOTO.',360,988+30*(1-u),110,orange)
      c.globalAlpha=1
    }else if(t<5){
      portrait(1,2,.556,136,905,1+.02*(t-3))
      c.save();c.translate(360,244);c.scale(.88,.88);c.translate(-640,-134)
      lights(t);c.restore()
      text('Y UN SUEÑO.',360,983,100)
      rect(286,1015,148,6,orange)
    }else if(t<7){
      // La proyección conserva sus proporciones y el cuadro queda por encima de la barra.
      c.save();c.translate(360,486);c.scale(1.48,1.48);c.translate(-640,-307)
      straight(t-5)
      c.restore()
      rect(0,1000,720,280,grad(1000,280,'#070a1000',dark,dark))
    }else if(t<11){
      const k=Math.floor(t)-7,u=t%1
      // Tres viñetas con cortes diagonales. El plano central cambia al ritmo del motor.
      crop(1,[1,3,2,0][k],.5,0,380)
      crop(1,[3,1,0,2][k],.5,882,398)
      rect(0,0,720,1280,grad(0,1280,'#03061266','#050813aa','#040610de'))
      c.save()
      c.transform(1,-.12,0,1,0,48)
      rect(0,275,720,730,dark)
      rect(0,280,720,7,orange)
      rect(0,993,720,6,orange)
      if(k===1)crop(2,1,.38,292,696,1+.055*u)
      else crop([5,2,6,7][k],[1,1,2,3][k],k===2?.44:.5,292,696)
      c.restore()
    }else{
      portrait(3,null,.736,0,897,1.07-.02*(t-11))
      rect(0,430,720,485,grad(430,485,'#05081300',dark))
      const x=360-650*(1-clamp((t-11)*3))**4
      c.drawImage(imgs[4],x-101,559,202,130)
      text('SOY',x,787,125)
      text('LEYENDA',x,925,147,orange)
      if(t>11.45)text('AHORA TE TOCA A TI.',x,996,43)
    }
  }
  window.frame=t=>{
    rect(0,0,cv.width,cv.height,dark)
    if(vertical)verticalFrame(t)
    else if(t<3){
      plate(0,null,.48);line('PAPÁ Y YO TENÍAMOS UNA MOTO.',t-.12)
    }else if(t<5){
      plate(1,2,.61)
      lights(t);line('Y UN SUEÑO.',t-3)
    }else if(t<7)straight(t-5)
    else if(t<8)plate(5,1,.5)
    else if(t<9)plate(2,1,.4)
    else if(t<10)plate(6,2,.4)
    else if(t<11)plate(7,3,.5)
    else{
      plate(3,null,.87)
      const g=c.createLinearGradient(0,0,1280,0);g.addColorStop(0,'#070917f5');g.addColorStop(.55,'#0709139c');g.addColorStop(1,'#07091308')
      rect(0,0,1280,720,g)
      const x=402-660*(1-clamp((t-11)*3))**4
      c.drawImage(imgs[4],x-100,123,200,129)
      text('SOY',x,344,114);text('LEYENDA',x,470,153,orange)
      if(t>11.45)text('AHORA TE TOCA A TI.',x,535,38)
    }
    for(let i=0;i<94;i++){
      const rain=t>=8&&t<9,fast=t>=5&&t<10
      const x=((i*487+t*(fast?-1250:55)+20000)%(cv.width+170))-50,y=(i*397+t*(rain?1900:-37)+4000)%cv.height
      c.save();c.translate(x,y);c.rotate(rain?-1.03:fast?-.12:-.61)
      rect(0,0,fast?i%50+12:i%6+1,1+i%2,rain?'#daecff66':'#ffb759a1');c.restore()
    }
    for(const at of [3,5,7,8,9,10,11]){
      const x=cv.width/2+(t-at)*9300
      if(Math.abs(x-cv.width/2)>1450)continue
      c.save();c.translate(x,cv.height/2);if(vertical)c.scale(1,1.65);c.transform(1,0,-.43,1,0,0)
      rect(-415,-420,830,840,dark);rect(-390,-420,22,840,white);rect(225,-420,165,840,orange)
      c.restore()
    }
    if(!vertical){rect(0,0,1280,40,dark);rect(0,680,1280,40,dark)}
    c.globalAlpha=1-clamp(Math.min(t*3,(14-t)*2));rect(0,0,cv.width,cv.height,dark);c.globalAlpha=1
    return cv.toDataURL('image/jpeg',.94).split(',')[1]
  }
}

async function render({setup,settings,outputFile,score,seconds,fps,rate}){
  const b=await chromium.launch({channel:'chrome',headless:true})
  let proc
  try{
    const p=await b.newPage()
    await p.route('http://render.local/**',route=>{
      const asset=new URL(route.request().url()).pathname.slice(1)
      if(!asset)return route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'})
      if(!/^(assets\/[a-z.0-9]+|marca\.svg)$/.test(asset))return route.abort()
      return route.fulfill({path:path.resolve(asset)})
    })
    await p.goto('http://render.local/')
    await p.evaluate(setup,settings)
    proc=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-i','pipe:0','-f','f32le','-ar',String(rate),'-ac','1','-i','pipe:3','-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-movflags','+faststart',outputFile],{stdio:['pipe','ignore','inherit','pipe']})
    const done=once(proc,'exit')
    proc.stdio[3].end(score())
    for(let n=0;n<fps*seconds;n++){
      const buf=Buffer.from(await p.evaluate(t=>window.frame(t),n/fps),'base64')
      if(!proc.stdin.write(buf))await once(proc.stdin,'drain')
    }
    proc.stdin.end()
    if((await done)[0])throw Error('FFmpeg')
    console.log(outputFile,fs.statSync(outputFile).size,'bytes')
  }finally{if(proc && proc.exitCode===null)proc.kill();await b.close()}
}
module.exports=render
if(require.main===module)render({setup,settings:vertical,outputFile,score,seconds,fps,rate}).catch(e=>{console.error(e);process.exitCode=1})
