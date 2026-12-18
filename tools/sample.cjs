// La misma pregunta del padre vuelve veinticuatro años después.
const D=require('../dialogues.js'),Cast=require('../voices.js')
const {execFileSync}=require('node:child_process')
const files=[],filters=[]
for(const [age,i] of [[12,0],[36,51]]){
 const [who,a,b,c]=D.scenes[i]
 for(const [actor,line] of [[who,a],['Yo',b],[who,c]]){
   const {rate,warmth}=Cast.delivery(actor,age)
   const k=filters.length
   files.push('-i',Cast.key(actor,line,age).file)
   const pause=k===2?1.2:Cast.pause(actor,line)/1000
   filters.push('['+k+':a]asetrate='+Math.round(24000*rate)+',aresample=24000,bass=g='+warmth+':f=310,apad=pad_dur='+pause+'[v'+k+']')
 }
}
const graph=filters.join(';')+';[v0][v1][v2][v3][v4][v5]concat=n=6:v=0:a=1[out]'
execFileSync('ffmpeg',['-v','error','-y',...files,'-filter_complex',graph,'-map','[out]','-b:a','96k','doblaje-0.16.mp3'])
