import {useState} from 'react'
import {Brand} from './Navigation'
export default function Login({onLogin,busy,error}){
 const [user,setUser]=useState(''),[pass,setPass]=useState('')
 return <div className="login"><section className="login-intro"><Brand/><div><p className="eyebrow">SISTEMA DE CONTROL DE RESCATES</p><h1>Una segunda oportunidad para cada huella.</h1><p>Organiza los casos de rescate, su tratamiento y sus procesos de adopción desde un solo lugar.</p></div><small>Proyecto académico · Universidad Técnica de Manabí</small></section><main className="login-main"><form className="login-card" onSubmit={e=>{e.preventDefault();onLogin(user.trim(),pass)}}><h2>Iniciar sesión</h2><p>Ingresa las credenciales de administración.</p>{error&&<div className="notice error" role="alert">{error}</div>}<label>Usuario<input required autoComplete="username" value={user} onChange={e=>setUser(e.target.value)}/></label><label>Contraseña<input required type="password" autoComplete="current-password" value={pass} onChange={e=>setPass(e.target.value)}/></label><button className="primary" disabled={busy}>{busy?'Ingresando…':'Ingresar'}</button></form></main></div>
}
