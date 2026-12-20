// Bundle the existing game and the API as one Worker. GitHub serves the artwork.
import {readFile,mkdir,writeFile,cp} from 'node:fs/promises'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const out=resolve(process.argv[2]||'dist')
const read=file=>readFile(resolve(root,file),'utf8')
const files={}
for(const file of ['index.html','bonds.js','calls.js','calls.css','replies.js','voices.js','episodes.js','mobile.js','phone.js','phone.css','story.js','dialogues.js','narrator.js','story.css','welcome.js','welcome.css','app.js','engine.js','icons.js','atmosphere.js','weekend.js','live.js','timing.js','cloud.js','style.css','cinema.css','live.css','cloud.css','marca.svg','favicon.svg']){
  files[file]=await read(file)
}
files['index.html']=files['index.html'].replace('<html lang="es">','<html lang="es" data-online="true">')
const service=(await read('online/service.mjs')).replace("import {identity,authenticate} from './auth.mjs'",'')
  .replace("import Mobile from '../mobile.js'",'')
const source=[files['episodes.js'],files['story.js'],files['bonds.js'],files['engine.js'],files['mobile.js'],await read('online/auth.mjs'),service,
  'export default {fetch:service(Game,'+JSON.stringify(files)+')}'].join('\n')
await mkdir(resolve(out,'server'),{recursive:true})
await writeFile(resolve(out,'server/index.js'),source)
await cp(resolve(root,'online/drizzle'),resolve(out,'drizzle'),{recursive:true})
