const base = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
export class ApiError extends Error { constructor(message, status) { super(message); this.status = status } }
export async function request(path, {method='GET', body, token, signal}={}) {
  const headers={Accept:'application/json'}
  if(body!==undefined) headers['Content-Type']='application/json'
  if(token) headers.Authorization='Bearer '+token
  let response
  try { response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal}) }
  catch(error){if(error.name==='AbortError') throw error; throw new ApiError('No se pudo conectar con la API. Compruebe la conexión.',0)}
  const data=await response.json().catch(()=>null)
  if(!response.ok) throw new ApiError(data?.error || 'Error HTTP '+response.status,response.status)
  if(data===null) throw new ApiError('Respuesta inesperada del servidor.',response.status)
  return data
}
export const login=(usuario,password)=>request('/auth/login',{method:'POST',body:{usuario,password}})
export const logout=token=>request('/auth/logout',{method:'POST',token})
export const list=(token,signal)=>request('/rescates',{token,signal})
export const find=(token,id)=>request('/rescates/'+id,{token})
export const create=(token,body)=>request('/rescates',{token,method:'POST',body})
export const update=(token,id,body)=>request('/rescates/'+id,{token,method:'PUT',body})
export const remove=(token,id)=>request('/rescates/'+id,{token,method:'DELETE'})
