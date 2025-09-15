import React from 'react'

export default function Notification({ text, background }){
  return (
    <div id="notification" style={{ display: 'block', background, color: '#fff' }} className="notification">
      {text}
    </div>
  )
}