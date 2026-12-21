const {test}=require('node:test');
const assert=require('node:assert/strict');
const {connect}=require('../src/config/db');
const {initAdmin}=require('../src/services/auth');
const {createApp}=require('../src/app');
const {mkdtemp,rm}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const path=require('node:path');
test('API REST PostgreSQL: CRUD, validación, autenticación y persistencia',async t=>{
  const dir=await mkdtemp(path.join(tmpdir(),'huella-test-'));
  let db=await connect({databaseUrl:'',dataDir:path.join(dir,'db')});
  let server;
  t.after(async()=>{if(server) await new Promise(r=>server.close(r));if(db) await db.close();await rm(dir,{recursive:true,force:true});});
  await initAdmin(db,'pruebas','UnaClaveDePrueba2026!');
  server=createApp(db).listen(0,'127.0.0.1');
  await new Promise(r=>server.once('listening',r));
  const base='http://127.0.0.1:'+server.address().port;
  let token,id;
  const payload={titulo:'Perro rescatado en Puyo',descripcion:'Caso ficticio de prueba.',categoria:'Perro',urgencia:'Alta',estado:'Rescatado'};
  async function req(method,url,body,auth=true){
    const headers={'Content-Type':'application/json'};
    if(auth && token)headers.Authorization='Bearer '+token;
    const r=await fetch(base+url,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    return {status:r.status,body:await r.json()};
  }
  await t.test('GET /health 200',async()=>assert.equal((await req('GET','/health')).status,200));
  await t.test('Acceso sin token 401',async()=>assert.equal((await req('GET','/rescates')).status,401));
  await t.test('Login incorrecto 401',async()=>assert.equal((await req('POST','/auth/login',{usuario:'pruebas',password:'incorrecta'})).status,401));
  await t.test('Login 200',async()=>{const r=await req('POST','/auth/login',{usuario:'pruebas',password:'UnaClaveDePrueba2026!'});assert.equal(r.status,200);token=r.body.token;assert.ok(token);});
  await t.test('POST /rescates 201',async()=>{const r=await req('POST','/rescates',payload);assert.equal(r.status,201);id=r.body.id;assert.equal(r.body.categoria,'Perro');});
  await t.test('GET /rescates 200',async()=>{const r=await req('GET','/rescates');assert.equal(r.status,200);assert.equal(r.body.length,1);});
  await t.test('GET /rescates/:id 200',async()=>{const r=await req('GET','/rescates/'+id);assert.equal(r.status,200);assert.equal(r.body.titulo,payload.titulo);});
  await t.test('PUT /rescates/:id 200',async()=>{const r=await req('PUT','/rescates/'+id,{estado:'En Tratamiento'});assert.equal(r.status,200);assert.equal(r.body.estado,'En Tratamiento');});
  await t.test('POST categoría inválida 400',async()=>assert.equal((await req('POST','/rescates',{...payload,categoria:'Otro'})).status,400));
  await t.test('PUT campo desconocido 400',async()=>assert.equal((await req('PUT','/rescates/'+id,{id:999})).status,400));
  await t.test('GET ID inválido 400',async()=>assert.equal((await req('GET','/rescates/abc')).status,400));
  await t.test('GET ID inexistente 404',async()=>assert.equal((await req('GET','/rescates/999')).status,404));
  await t.test('DELETE /rescates/:id 200',async()=>assert.equal((await req('DELETE','/rescates/'+id)).status,200));
  await t.test('GET después de DELETE 404',async()=>assert.equal((await req('GET','/rescates/'+id)).status,404));
  await t.test('Datos persistentes tras reiniciar la conexión',async()=>{
    const r=await req('POST','/rescates',payload);assert.equal(r.status,201);
    await new Promise(r=>server.close(r));server=null;
    await db.close();db=null;db=await connect({databaseUrl:'',dataDir:path.join(dir,'db')});
    const rows=(await db.query('SELECT * FROM rescates WHERE id=$1',[r.body.id])).rows;
    assert.equal(rows[0].titulo,payload.titulo);
  });
});
