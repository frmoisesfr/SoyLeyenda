// node tools/local.cjs <carpeta nueva>
const fs=require('node:fs'),path=require('node:path')
if(!process.argv[2])throw Error('Indica una carpeta nueva para la edición local')
const dest=path.resolve(process.argv[2])
process.chdir(path.join(__dirname,'..'))
fs.mkdirSync(dest)
// Si hay una edición anterior idéntica, clonar sus bloques donde el sistema lo permita.
// Cada carpeta funciona por sí sola. Nunca se crean enlaces a otra entrega.
const source=process.argv.find(arg=>arg.startsWith('--reutilizar='))?.slice(13)
function write(file,data){
  const to=path.join(dest,file)
  if(source&&file.startsWith('assets/voces/')){
    const prior=path.join(source,file)
    if(fs.existsSync(prior)&&fs.readFileSync(prior,'utf8')===data){
      fs.copyFileSync(prior,to,fs.constants.COPYFILE_FICLONE)
      return
    }
  }
  fs.writeFileSync(to,data)
}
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
  if(process.argv.includes('--ligera')&&name.endsWith('.mp4')){
    require('node:child_process').execFileSync('ffmpeg',['-v','error','-i',file,'-vf','scale=640:640:force_original_aspect_ratio=decrease:force_divisible_by=2','-crf','30','-preset','veryfast','-threads','2','-c:a','aac','-b:a','80k','-movflags','+faststart',path.join(dest,file)])
  }else fs.copyFileSync(file,path.join(dest,file),fs.constants.COPYFILE_FICLONE)
}
for(const name of fs.readdirSync('assets/voces')){
  if(!/^[0-9a-f]{8}\.mp3$/.test(name))continue
  const file='assets/voces/'+name
  write(file+'.js',"document.currentScript.take='"+base64(file)+"'\n")
}
write('LEEME.txt',`Soy Leyenda · 0.23 · El siguiente paso

Extrae la carpeta completa y abre index.html con un navegador moderno.
No muevas los archivos por separado. Todo el juego funciona sin Internet.

Desde la edición 0.22, exporta cada historia antes de cambiar de carpeta.
Se conserva la ronda en curso. Historia retoma la escena pendiente.
En Ajustes puedes cambiar entre Narrativa, Inmersiva y Simulación.

Continúa en el mismo navegador, perfil y carpeta. Evita la navegación privada.
En Ajustes → Partidas locales puedes guardar un archivo JSON. Hazlo antes de
actualizar, cambiar de equipo, mover la carpeta o borrar datos del navegador.
Para recuperarlo pulsa Importar partida en la bienvenida o en Partidas locales.
Hay diez ranuras. Importar o reiniciar sustituye
esa carrera previa confirmación. Conserva tus copias en un lugar privado.
`)
