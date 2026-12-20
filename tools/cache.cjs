// Actualizar al cambiar cualquier recurso de la versión instalable.
const fs=require('node:fs'),crypto=require('node:crypto')
process.chdir(require('node:path').join(__dirname,'..'))
const files=['index.html','marca.svg','juego.webmanifest',...Array.from(fs.readFileSync('index.html','utf8').matchAll(/(?:src|href)="([\w.-]+)"/g),m=>m[1]),
 ...fs.readdirSync('assets').filter(x=>/\.(?:png|webp|mp4|m4a|woff2|svg|jpg)$/.test(x)).map(x=>'assets/'+x),
 ...fs.readdirSync('assets/voces').filter(x=>/^[a-f0-9]{8}\.mp3$/.test(x)).map(x=>'assets/voces/'+x)]
const hash=crypto.createHash('sha256')
for(const x of files)hash.update(x).update(fs.readFileSync(x))
fs.writeFileSync('archivos.js','const build="'+hash.digest('hex').slice(0,12)+'",files='+JSON.stringify(files)+'\n')
console.log(files.length+' archivos')
