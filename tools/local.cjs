// node tools/local.cjs <carpeta nueva>
const fs=require('node:fs'),path=require('node:path')
if(!process.argv[2])throw Error('Indica una carpeta nueva para la edición local')
const dest=path.resolve(process.argv[2])
process.chdir(path.join(__dirname,'..'))
fs.mkdirSync(dest)
const write=(file,data)=>fs.writeFileSync(path.join(dest,file),data)
const read=file=>fs.readFileSync(file,'utf8')
const base64=file=>fs.readFileSync(file,'base64')
const index=read('index.html')
write('index.html',index.replace('<html lang="es">','<html lang="es" data-takes>'))
for(const file of ['marca.svg',...Array.from(index.matchAll(/(?:src|href)="([\w.-]+)"/g),m=>m[1])]){
  // Las fuentes externas al documento pueden quedar bloqueadas en file:.
  write(file,read(file).replace(/url\((assets\/[\w-]+\.woff2)\)/g,(_,name)=>'url(data:font/woff2;base64,'+base64(name)+')'))
}
fs.mkdirSync(path.join(dest,'assets/voces'),{recursive:true})
for(const name of fs.readdirSync('assets')){
  if(!/^[\w.-]+\.(m4a|mp4|png|jpg|webp|svg|txt)$/.test(name))continue
  const file='assets/'+name
  fs.copyFileSync(file,path.join(dest,file))
}
for(const name of fs.readdirSync('assets/voces')){
  if(!/^[0-9a-f]{8}\.mp3$/.test(name))continue
  const file='assets/voces/'+name
  write(file+'.js',"document.currentScript.take='"+base64(file)+"'\n")
}
write('LEEME.txt',`Soy Leyenda · 0.18 · Campaña individual

Extrae la carpeta completa y abre index.html con un navegador moderno.
No muevas los archivos por separado. Todo el juego funciona sin Internet.

Continúa en el mismo navegador, perfil y carpeta. Evita la navegación privada.
En Ajustes → Mi partida puedes guardar un archivo JSON. Hazlo antes de
actualizar, cambiar de equipo, mover la carpeta o borrar datos del navegador.
Para recuperarlo pulsa Importar partida en la bienvenida o en Mi partida.
Cada instalación mantiene una sola carrera activa. Importar o reiniciar sustituye
esa carrera previa confirmación. Conserva tus copias en un lugar privado.
`)
