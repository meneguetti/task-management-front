import React from 'react'
import TaskCard from './TaskCard'

export default function Column({ status, tasks, count, openCreate, onTaskClick, updateTaskStatus, priorities }){
  function handleDrop(e){
    e.preventDefault()
    const id = e.dataTransfer.getData('text')
    updateTaskStatus(id, status)
  }

  return (
    <div className={`column ${status}`}>
      <div className="droppable" onDragOver={(e)=>e.preventDefault()} onDrop={handleDrop}>
        <div className="column-header">
            <span className="column-title">{status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</span>
            <span className="column-count">{count}</span>
            <span className="add-task" onClick={openCreate}>+</span>
        </div>
        {tasks.map(t => (
          <TaskCard key={t.id} task={t} onClick={()=>onTaskClick(t)} priorities={priorities} />
        ))}
      </div>
    </div>
  )
}
