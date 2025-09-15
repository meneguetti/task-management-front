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
      <div className="modal-header">
        <span className="modal-title">Create Task</span>
        <span className="close-modal" onClick={onClose}>x</span>
      </div>     
      <div className="modal-content">
        <label>Title</label>
        <input value={title} onChange={e=>setTitle(e.target.value)} />
        <label>Description</label>
        <textarea value={description} onChange={e=>setDescription(e.target.value)} />
        <label>Status</label>
        <select value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="backlog">Backlog</option>
          <option value="todo">Todo</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <label>Priority</label>
        <select value={priority} onChange={e=>setPriority(e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <label>Due Date</label>
        <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} />

        <div className="modal-actions">
          <button onClick={submit}>Create</button>
        </div>
      </div>
    </div>
  )
}
