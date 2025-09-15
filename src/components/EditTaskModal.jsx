import React, { useState } from 'react'
import { updateTaskApi, deleteTaskApi } from '../api'
import { Trash } from "lucide-react";

export default function EditTaskModal({ task, onClose, onUpdate, onDelete, notify }){
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [status, setStatus] = useState(task.status)
  const [priority, setPriority] = useState(task.priority)
  const [dueDate, setDueDate] = useState(task.due_date)
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  async function handleBlur(field, value){
    try{
      await updateTaskApi(task.id, { [field]: value })
      // optimistic local update: construct updated task and notify parent
      const updated = { ...task, title, description, status, priority, due_date: dueDate }
      onUpdate(updated)
    }catch(e){
      console.error(e)
      notify('Error updating field', 'red')
    }
  }


  async function deleteTask(){
    try{
      const res = await deleteTaskApi(task.id)
      if(res.status === 404){
        alert('Task not found.')
      }else{
        onDelete(task.id)
      }
    }catch(e){
      console.error(e)
      notify('Error deleting task', 'red')
    }
  }

    function showEditTask() {
        return <>
              <div className="modal-header">
                <span className="modal-title">Edit Task #{task.id} <button
                        className="icon-button delete-icon"
                        onClick={() => setShowDeleteModal(true)}
                        title="Delete task"
                    >
                        <Trash size={18} />
                    </button></span>
                
                <div className="edit-modal-header-actions">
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
                    <input value={title} onChange={e=>setTitle(e.target.value)} onBlur={()=>handleBlur('title', title)} />
                </fieldset>
                <fieldset>
                    <legend>Description</legend>
                    <textarea value={description} onChange={e=>setDescription(e.target.value)} onBlur={()=>handleBlur('description', description)} />
                </fieldset>
                <fieldset>
                    <legend>Status</legend>
                    <select value={status} onChange={e=>setStatus(e.target.value)} onBlur={()=>handleBlur('status', status)}>
                        <option value="backlog">Backlog</option>
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="done">Done</option>
                    </select>
                </fieldset>
                <fieldset>
                    <legend>Priority</legend>
                    <select value={priority} onChange={e=>setPriority(e.target.value)} onBlur={()=>handleBlur('priority', priority)}>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                    </select>
                </fieldset>
                <fieldset>
                    <legend>Due Date</legend>
                    <input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)} onBlur={()=>handleBlur('due_date', dueDate)} />
                </fieldset>
            </div>
        </>
    }

    function showDeleteTaskModal() {
        return <>
            <div className="modal-header">
                <span className="modal-title">Confirm Delete Task #{task.id}</span>
                <button
                    className="icon-button close-icon"
                    onClick={() => setShowDeleteModal(false)}
                    title="Close"
                >
                    ✕
                </button>
            </div>
            <div className="modal-content">
                <div className="delete-modal-message">Are you sure you want to delete this task?</div>
                <div className="delete-modal-buttons">
                    <button className="delete-button" onClick={() => setShowDeleteModal(false)}>No</button>
                    <button className="delete-button" onClick={deleteTask}>Yes</button>
                </div>
            </div>   
        </>
    }

  return (
      <div className="modal" onClick={(e)=>{ if(e.target.classList.contains('modal')) onClose() }}>
        <div className="modal-container">
            { showDeleteModal ? showDeleteTaskModal() : showEditTask() }
        </div>
    </div>
  )
}