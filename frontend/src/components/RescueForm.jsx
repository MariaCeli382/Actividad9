import {useState} from 'react'
const initial={titulo:'',descripcion:'',categoria:'Perro',urgencia:'Media',estado:'Rescatado'}
const options={categoria:['Perro','Gato','Silvestre'],urgencia:['Alta','Media','Baja'],estado:['Rescatado','En Tratamiento','En Adopción','Adoptado']}
export default function RescueForm({record,onSave,onCancel,busy}){
 const [form,setForm]=useState(()=>record?Object.fromEntries(Object.keys(initial).map(k=>[k,record[k]])):initial)
 const change=e=>setForm(prev=>({...prev,[e.target.name]:e.target.value}))
 return <><div className="intro"><div><p className="eyebrow">EXPEDIENTES</p><h1>{record?'Editar rescate #'+record.id:'Registrar rescate'}</h1><p>Completa los datos del animal y su situación actual.</p></div></div>
 <form className="panel form" onSubmit={e=>{e.preventDefault();onSave({...form,titulo:form.titulo.trim(),descripcion:form.descripcion.trim()})}}>
 <label>Título del caso<input required name="titulo" maxLength={120} value={form.titulo} onChange={change} placeholder="Ej. Cachorro encontrado en Puyo"/></label>
 <label>Descripción<textarea required name="descripcion" maxLength={2000} rows={5} value={form.descripcion} onChange={change} placeholder="Describe el caso y la condición del animal."/></label>
 <div className="fields">{Object.entries(options).map(([field,vals])=><label key={field}>{({categoria:'Categoría',urgencia:'Urgencia',estado:'Estado'})[field]}<select name={field} value={form[field]} onChange={change}>{vals.map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
 <div className="form-actions"><button type="button" className="secondary" onClick={onCancel} disabled={busy}>Cancelar</button><button className="primary" disabled={busy}>{busy?'Guardando…':record?'Guardar cambios':'Guardar rescate'}</button></div></form></>
}
