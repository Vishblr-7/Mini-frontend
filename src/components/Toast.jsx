import React, { useEffect } from 'react'

export default function Toast({ visible, message, type = 'info', onClose, duration = 3500 }) {
  useEffect(() => {
    if (!visible) return
    const t = setTimeout(() => onClose && onClose(), duration)
    return () => clearTimeout(t)
  }, [visible, duration, onClose])

  if (!visible) return null
  const bg = type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-green-600' : 'bg-slate-900'
  return (
    <div className={`fixed bottom-6 right-6 ${bg} text-white px-4 py-2 rounded-md shadow-lg z-50`}>
      {message}
    </div>
  )
}
