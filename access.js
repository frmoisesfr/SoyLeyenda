// Aviso de la edición estática durante el acceso privado al servidor.
if(document.documentElement.dataset.online!=='true'){
  const notice='El servidor está en acceso privado. Por ahora solo puede entrar el propietario. Puedes seguir jugando como invitado.'
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-do]')?.dataset.do!=='world')return
    event.stopPropagation()
    modal('Clasificación online',`<p>${notice}</p>${btn('account','Cuenta online','primary full')}${btn('daily','Reto diario individual','secondary full')}`,'Soy Leyenda')
  },true)
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-do]')?.dataset.do!=='account')return
    const note=document.createElement('p')
    note.className='cloud-card'
    note.textContent=notice
    document.getElementById('modal-title')?.after(note)
  })
}
