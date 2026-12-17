// Servidor opcional para jugar y comparar planes diarios. Node 20+.
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const Game = require('./engine.js')
const publicFiles = new Set(['index.html','access.js','cloud.css','cloud.js','live.css','live.js','timing.js','marca.svg','favicon.svg','atmosphere.js','weekend.js','cinema.css','style.css','engine.js','icons.js','app.js',
  ...fs.readdirSync(path.join(__dirname,'assets')).map(f=>'assets/'+f)])
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript; charset=utf-8',
  '.woff2':'font/woff2','.txt':'text/plain','.svg':'image/svg+xml','.png':'image/png'}
function makeServer(){
  const plans = new Map()
  let day=''
  return http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' https://soy-leyenda-paddock.frmoisesfr-6401.chatgpt.site; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
    const url=req.url.split('?')[0]
    if(url!=='/api/reto'){
      const file=url==='/'?'index.html':url.slice(1)
      if(!publicFiles.has(file)||req.method!=='GET')return res.writeHead(404).end()
      res.setHeader('Content-Type',types[path.extname(file)])
      return fs.createReadStream(path.join(__dirname,file)).on('error',()=>res.destroy()).pipe(res)
    }
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','application/json; charset=utf-8')
    try{
      let submission=null
      if(req.method==='POST'){
        if(req.headers['content-type']!=='application/json')return res.writeHead(415).end()
        let raw=''
        for await(const part of req){
          raw+=part
          if(raw.length>256)return res.writeHead(413).end()
        }
        submission=JSON.parse(raw)
        if(typeof submission?.actions!=='string')throw Error()
      }else if(req.method!=='GET')return res.writeHead(405).end()
      const now=new Date().toISOString().slice(0,10)
      if(now!==day){plans.clear();day=now}
      let mine
      if(submission){
        if(submission.day!==day)throw Error()
        const {actions}=submission
        const score=Game.replay(day,actions)
        const id=createHash('sha256').update(day+actions).digest('hex').slice(0,8)
        mine={id,...score}
        plans.set(actions,mine)
      }
      const rows=[...plans.values()].sort((a,b)=>b.points-a.points||b.wins-a.wins||b.balance-a.balance)
      res.end(JSON.stringify({day,rows:rows.slice(0,10),place:mine?rows.indexOf(mine)+1:null,id:mine?.id}))
    }catch{res.writeHead(400).end('{}')}
  })
}
if(require.main===module){
  const host=process.env.HOST||'127.0.0.1'
  const port=Number(process.env.PORT||4187)
  makeServer().listen(port,host,()=>console.log('Soy Leyenda · http://'+host+':'+port))
}
module.exports=makeServer
