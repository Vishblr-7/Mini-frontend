import React from 'react'
import { Navigate } from 'react-router-dom'

const isAuthenticated = () => {
  try {
    return !!localStorage.getItem('user')
  } catch (e) {
    return false
  }
}

const ProtectedRoute = ({ children }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return children
}

export default ProtectedRoute
