import React, { useEffect, useState } from 'react'
import { createTaskApi } from '../api'

export default function CreateTaskModal({ onClose, onCreate, notify }){
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('backlog')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')

  useEffect(()=>{
    function handler(e){
      setStatus(e.detail.status || 'backlog')
    }
    window.addEventListener('prefill-create-status', handler)
    return ()=> window.removeEventListener('prefill-create-status', handler)
  },[])

  async function submit(){
    const payload = { title, description, status, priority, due_date: dueDate }
    try{
      const json = await createTaskApi(payload)
      const created = json.data
      onCreate(created)
    }catch(e){
      console.error(e)
      notify('Error creating task', 'red')
    }
  }

  return (
    <div className="modal" onClick={(e)=>{ if(e.target.classList.contains('modal')) onClose() }}>
     <div className="modal-container">
      <div className="modal-header">
        <span className="modal-title">Create Task</span>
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
            <legend>Description</legend>
            <textarea value={description} onChange={e=>setDescription(e.target.value)} />
        </fieldset>
        <fieldset>
            <legend>Status</legend>
            <select value={status} onChange={e=>setStatus(e.target.value)}>
            <option value="backlog">Backlog</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
            </select>
        </fieldset>
        <fieldset>
        <legend>Priority</legend>
        <select value={priority} onChange={e=>setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        </fieldset>
        <fieldset>
            <legend>Due Date</legend>
            <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} />
        </fieldset>

        <div className="modal-actions">
          <button onClick={submit}>Create</button>
        </div>
      </div>
      </div> 
    </div>
  )
}
