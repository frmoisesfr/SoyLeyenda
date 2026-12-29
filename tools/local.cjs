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
  if(process.argv.includes('--ligera')&&name.endsWith('.mp4')){
    require('node:child_process').execFileSync('ffmpeg',['-v','error','-i',file,'-vf','scale=640:640:force_original_aspect_ratio=decrease:force_divisible_by=2','-crf','30','-preset','veryfast','-threads','2','-c:a','aac','-b:a','80k','-movflags','+faststart',path.join(dest,file)])
  }else fs.copyFileSync(file,path.join(dest,file))
}
for(const name of fs.readdirSync('assets/voces')){
  if(!/^[0-9a-f]{8}\.mp3$/.test(name))continue
  const file='assets/voces/'+name
  write(file+'.js',"document.currentScript.take='"+base64(file)+"'\n")
}
write('LEEME.txt',`Soy Leyenda · 0.22.3 · La memoria del asfalto

Extrae la carpeta completa y abre index.html con un navegador moderno.
No muevas los archivos por separado. Todo el juego funciona sin Internet.

Desde la edición 0.21, exporta cada historia antes de cambiar de carpeta.
La ronda en curso conserva sus reglas. La siguiente incorpora las novedades.
En Ajustes puedes cambiar entre Narrativa, Inmersiva y Simulación.

Continúa en el mismo navegador, perfil y carpeta. Evita la navegación privada.
En Ajustes → Partidas y reinicio → Mi partida puedes guardar un archivo JSON. Hazlo antes de
actualizar, cambiar de equipo, mover la carpeta o borrar datos del navegador.
Para recuperarlo pulsa Importar partida en la bienvenida o en Mi partida.
Hay diez ranuras. Importar o reiniciar sustituye
esa carrera previa confirmación. Conserva tus copias en un lugar privado.
`)
