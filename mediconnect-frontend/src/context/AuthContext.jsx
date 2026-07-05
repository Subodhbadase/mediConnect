import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user,        setUser]        = useState(null)
  const [loading,     setLoading]     = useState(true)
  const [initialized, setInitialized] = useState(false)

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('accessToken')

    if (!token) {
      setLoading(false)
      setInitialized(true)
      return
    }

    try {
      const { data } = await api.get('/auth/me')
      console.log('Loaded user from token:', data.user?.role) // debug
      setUser(data.user)
    } catch (err) {
      console.log('Token invalid, clearing storage')
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      setUser(null)
    } finally {
      setLoading(false)
      setInitialized(true)
    }
  }, [])

  useEffect(() => { loadUser() }, [loadUser])

  const login = async (credentials) => {
    const { data } = await api.post('/auth/login', {
      email:    credentials.email.toLowerCase().trim(),
      password: credentials.password,
    })

    console.log('Login response:', data.user?.role) // debug

    localStorage.setItem('accessToken',  data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    setUser(data.user)
    return data.user
  }

  const register = async (formData) => {
    const { data } = await api.post('/auth/register', formData)
    localStorage.setItem('accessToken',  data.accessToken)
    localStorage.setItem('refreshToken', data.refreshToken)
    setUser(data.user)
    return data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout', {
        refreshToken: localStorage.getItem('refreshToken'),
      })
    } catch {}
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    setUser(null)
    toast.success('Logged out successfully')
  }

  const updateUser = (updates) => {
    setUser(prev => ({ ...prev, ...updates }))
  }

  return (
    <AuthContext.Provider value={{
      user, loading, initialized,
      login, register, logout, updateUser, loadUser,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}