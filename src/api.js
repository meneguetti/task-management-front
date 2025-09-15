const API_BASE = import.meta.env.VITE_API_BASE; 

export const headers = {
  'Content-Type': 'application/json',
  Accept: 'application/json'
}

export async function fetchTasks(url = '/api/v1/tasks'){
  const res = await fetch(`${url}`, { headers })
  if(!res.ok) throw res
  return res.json()
}

export async function createTaskApi(payload){
  const res = await fetch(`${API_BASE}/api/v1/tasks`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  })
  return res.json()
}

export async function updateTaskApi(id, payload){
  const res = await fetch(`${API_BASE}/api/v1/tasks/${id}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify(payload)
  })
  return res
}

export async function deleteTaskApi(id){
  const res = await fetch(`${API_BASE}/api/v1/tasks/${id}`, {
    method: 'DELETE',
    headers
  })
  return res
}