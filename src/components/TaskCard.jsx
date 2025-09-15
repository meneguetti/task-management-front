import React from 'react'

export default function TaskCard({ task, onClick, priorities }){
  return (
    <div className="task" draggable onDragStart={(e)=>e.dataTransfer.setData('text', task.id)} onClick={onClick} data-id={task.id}>
      <div><strong>{task.title}</strong></div>
      <div>Priority: {priorities[task.priority]}</div>
      <div>Due: {task.due_date}</div>
    </div>
  )
}