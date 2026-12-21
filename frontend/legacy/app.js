const $=id=>document.getElementById(id);
let token='', editing=null;
const msg=text=>$('mensaje').textContent=text;
async function api(url,method='GET',body){
  const headers={'Content-Type':'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  const res=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
  const data=await res.json();
  if(!res.ok){if(res.status===401&&token)showLogin();throw Error(data.error||'Error HTTP '+res.status);}
  return data;
}
function showLogin(){token='';$('login').hidden=false;$('gestion').hidden=true;$('salir').hidden=true;$('lista').replaceChildren();reset();}
function reset(){editing=null;$('rescateForm').reset();$('formTitle').textContent='Registrar rescate';}
function btn(text,cls,action){const b=document.createElement('button');b.textContent=text;b.className=cls;b.addEventListener('click',action);return b;}
async function list(){
  const data=await api('/rescates');
  $('lista').replaceChildren();
  if(!data.length){$('lista').textContent='No hay casos registrados.';return;}
  data.forEach(r=>{
    const a=document.createElement('article');a.className='record';
    const title=document.createElement('h3');title.textContent='#'+r.id+' · '+r.titulo;
    const details=document.createElement('p');details.textContent=r.categoria+' · '+r.urgencia+' · '+r.estado+'\n'+r.descripcion;
    const actions=document.createElement('div');actions.className='actions';
    actions.append(btn('Editar','secondary',async()=>{try{const item=await api('/rescates/'+r.id);editing=item.id;for(const key of ['titulo','descripcion','categoria','urgencia','estado'])$('rescateForm').elements[key].value=item[key];$('formTitle').textContent='Editar rescate #'+item.id;$('rescateForm').scrollIntoView({behavior:'smooth'});}catch(e){msg(e.message);}}),btn('Eliminar','danger',async()=>{if(!confirm('¿Eliminar el rescate #'+r.id+'?'))return;try{await api('/rescates/'+r.id,'DELETE');reset();await list();msg('Rescate eliminado.');}catch(e){msg(e.message);}}));
    a.append(title,details,actions);$('lista').append(a);
  });
}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();try{const data=await api('/auth/login','POST',Object.fromEntries(new FormData(e.target)));token=data.token;e.target.reset();$('login').hidden=true;$('gestion').hidden=false;$('salir').hidden=false;await list();msg('Sesión iniciada.');}catch(err){msg(err.message);}});
$('rescateForm').addEventListener('submit',async e=>{e.preventDefault();try{const data=Object.fromEntries(new FormData(e.target));const id=editing;await api(id?'/rescates/'+id:'/rescates',id?'PUT':'POST',data);reset();await list();msg(id?'Caso actualizado.':'Caso registrado.');}catch(err){msg(err.message);}});
$('actualizar').addEventListener('click',()=>list().catch(e=>msg(e.message)));
$('cancelar').addEventListener('click',reset);
$('salir').addEventListener('click',async()=>{try{await api('/auth/logout','POST');}catch(e){msg(e.message);}finally{showLogin();}});
api('/health').then(r=>$('conexion').textContent=r.base_de_datos).catch(e=>$('conexion').textContent=e.message);
