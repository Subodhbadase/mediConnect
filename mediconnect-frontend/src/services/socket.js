import { io } from 'socket.io-client'

let socket = null

export const initSocket = (token) => {
  // If already connected, return existing socket
  if (socket && socket.connected) return socket

  // Disconnect old socket if exists
  if (socket) {
    socket.disconnect()
    socket = null
  }

  socket = io('/', {
    auth: { token },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    timeout: 10000,
  })

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id)
  })

  socket.on('disconnect', (reason) => {
    // These are normal — do not log as errors
    if (reason === 'io server disconnect' || reason === 'transport close') {
      return
    }
    console.log('Socket disconnected:', reason)
  })

  socket.on('connect_error', (err) => {
    // Only log if it's not a normal connection refused
    if (!err.message.includes('xhr poll error')) {
      console.log('Socket connection issue:', err.message)
    }
  })

  return socket
}

export const getSocket  = ()  => socket
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}