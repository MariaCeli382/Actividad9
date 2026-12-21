import {useEffect,useState,useCallback} from 'react'
import * as api from './services/api'
import Navigation from './components/Navigation'
import Dashboard from './components/Dashboard'
import RescueForm from './components/RescueForm'
import CaseList from './components/CaseList'
import Login from './components/Login'
const route=()=>['dashboard','registro','casos'].includes(location.hash.slice(1))?location.hash.slice(1):'dashboard'
export default function App(){
 const [session,setSession]=useState(null),[page,setPage]=useState(route),[record,setRecord]=useState(null),[cases,setCases]=useState([]),[loading,setLoading]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState(null)
 const token=session?.token
 const navigate=(p)=>{setPage(p);location.hash=p;setRecord(null);setNotice(null)}
 const error=(e)=>{if(e.status===401&&token){setSession(null);setCases([])}setNotice({type:'error',text:e.status===401&&token?'La sesión finalizó. Inicia sesión de nuevo.':e.message})}
 const refresh=useCallback(async(signal)=>{if(!token)return;setLoading(true);try{setCases(await api.list(token,signal))}catch(e){if(e.name!=='AbortError'){if(e.status===401){setSession(null);setCases([])}setNotice({type:'error',text:e.message})}}finally{if(!signal?.aborted)setLoading(false)}},[token])
 useEffect(()=>{const ctrl=new AbortController();refresh(ctrl.signal);return()=>ctrl.abort()},[refresh])
 useEffect(()=>{const handler=()=>{setPage(route());if(route()!=='registro')setRecord(null)};window.addEventListener('hashchange',handler);return()=>window.removeEventListener('hashchange',handler)},[])
 const perform=async(fn)=>{setBusy(true);setNotice(null);try{await fn()}catch(e){error(e)}finally{setBusy(false)}}
 const signIn=(u,p)=>perform(async()=>{const data=await api.login(u,p);navigate('dashboard');setSession({user:u,token:data.token})})
 const signOut=()=>perform(async()=>{try{await api.logout(token)}finally{setSession(null);setCases([]);navigate('dashboard')}})
 const edit=id=>perform(async()=>{const current=await api.find(token,id);navigate('registro');setRecord(current)})
 const save=data=>perform(async()=>{if(record)await api.update(token,record.id,data);else await api.create(token,data);await refresh();navigate('casos');setNotice({type:'success',text:record?'Rescate actualizado correctamente.':'Rescate registrado correctamente.'})})
 const remove=r=>{if(window.confirm('¿Eliminar el rescate "'+r.titulo+'"? Esta acción no se puede deshacer.'))perform(async()=>{await api.remove(token,r.id);await refresh();setNotice({type:'success',text:'Rescate eliminado correctamente.'})})}
 if(!session)return <Login onLogin={signIn} busy={busy} error={notice?.text}/>
 return <div className="layout"><Navigation page={page} onNavigate={navigate} onLogout={signOut} user={session.user} busy={busy}/><main className="main"><div className="topbar"><span>Huella / {page==='casos'?'Casos':page==='registro'?'Registro':'Dashboard'}</span><span className="session-indicator">• Sesión activa</span></div>{notice&&<div className={'notice '+notice.type} role={notice.type==='error'?'alert':'status'}>{notice.text}<button aria-label="Cerrar mensaje" onClick={()=>setNotice(null)}>×</button></div>}
 {page==='dashboard'?<Dashboard cases={cases} loading={loading} onNew={()=>navigate('registro')} onList={()=>navigate('casos')}/>:page==='registro'?<RescueForm key={record?.id||'new'} record={record} onSave={save} onCancel={()=>navigate('casos')} busy={busy}/>:<CaseList cases={cases} loading={loading} busy={busy} onEdit={edit} onDelete={remove} onNew={()=>navigate('registro')} onRefresh={()=>refresh()}/>}<footer>Huella · Proyecto académico de Desarrollo de Sistemas Informáticos</footer></main></div>
}
