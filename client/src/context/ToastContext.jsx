import React, { createContext, useContext, useState, useCallback } from 'react'

const ToastContext = createContext()

export function ToastProvider({ children }){
  const [toasts, setToasts] = useState([])

  const push = useCallback((toast) => {
    const id = Date.now().toString()
    setToasts(t => [...t, { id, ...toast }])
    if (toast.duration !== 0) {
      const dur = toast.duration || 4000
      setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), dur)
    }
  }, [])

  const remove = useCallback(id => setToasts(t => t.filter(x => x.id !== id)), [])

  return (
    <ToastContext.Provider value={{ toasts, push, remove }}>{children}</ToastContext.Provider>
  )
}

export const useToasts = () => useContext(ToastContext)

export default ToastContext
