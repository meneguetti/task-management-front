import React, { useState } from 'react'

export default function FilterModal({ onClose, onApply }){
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState({})
  const [priority, setPriority] = useState({})
  const [dueFrom, setDueFrom] = useState('')
  const [dueTo, setDueTo] = useState('')
  const API_BASE = import.meta.env.VITE_API_BASE

  function toggle(obj, key){
    const copy = {...obj}
    if(copy[key]) delete copy[key]
    else copy[key] = true
    return copy
  }

  async function apply(){
    const params = new URLSearchParams()
    if(title) params.append('title', title)
    Object.keys(status).forEach(s => params.append('status[]', s))
    Object.keys(priority).forEach(p => params.append('priority[]', p))
    if(dueFrom) params.append('due_date_from', dueFrom)
    if(dueTo) params.append('due_date_to', dueTo)

    try{
      const res = await fetch(`${API_BASE}/api/v1/tasks?${params.toString()}`, { headers: { 'Content-Type': 'application/json', Accept: 'application/json' } })
      if(!res.ok) throw res
      const data = await res.json()
      onApply(data.data)
    }catch(e){
      console.error(e)
      alert('Failed to load filtered tasks.')
    }
  }

  return (
    <div className="modal" onClick={(e)=>{ if(e.target.classList.contains('modal')) onClose() }}>
      <div className="modal-container">
        <div className="modal-header">
            <span className="modal-title">Filter Tasks</span>
            <div className="modal-header-actions">
                <button
                    className="icon-button close-icon"
                    onClick={onClose}
                    title="Close"
                >
                    ✕
                </button>
            </div>
        </div>   
        <div className="modal-content">
            <fieldset>
                <legend>Title</legend>
                <input value={title} onChange={e=>setTitle(e.target.value)} />
            </fieldset>

            <fieldset>
                <legend>Status</legend>
                <label><input type="checkbox" onChange={()=>setStatus(s=>toggle(s,'backlog'))} /> Backlog</label>
                <label><input type="checkbox" onChange={()=>setStatus(s=>toggle(s,'todo'))} /> Todo</label>
                <label><input type="checkbox" onChange={()=>setStatus(s=>toggle(s,'in_progress'))} /> In Progress</label>
                <label><input type="checkbox" onChange={()=>setStatus(s=>toggle(s,'done'))} /> Done</label>
            </fieldset>

            <fieldset>
                <legend>Priority</legend>
                <label><input type="checkbox" onChange={()=>setPriority(p=>toggle(p,'low'))} /> Low</label>
                <label><input type="checkbox" onChange={()=>setPriority(p=>toggle(p,'medium'))} /> Medium</label>
                <label><input type="checkbox" onChange={()=>setPriority(p=>toggle(p,'high'))} /> High</label>
            </fieldset>

            <fieldset>
                <legend>Due From</legend>
                <input type="date" value={dueFrom} onChange={e=>setDueFrom(e.target.value)} />
            </fieldset>
            <fieldset>
                <legend>Due To</legend>
                <input type="date" value={dueTo} onChange={e=>setDueTo(e.target.value)} />
            </fieldset>

            <div className="modal-actions">
                <button onClick={apply}>Apply</button>
            </div>
        </div>
      </div>
    </div>
  )
}