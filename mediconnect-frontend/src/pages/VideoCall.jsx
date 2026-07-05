import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getSocket } from '../services/socket'
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, MessageSquare, Users, Copy, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
}

export default function VideoCallPage() {
  const { roomId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const socket = getSocket()

  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const peerRef = useRef(null)
  const localStreamRef = useRef(null)

  const [status, setStatus] = useState('connecting') // connecting | waiting | connected | ended
  const [muted, setMuted] = useState(false)
  const [videoOff, setVideoOff] = useState(false)
  const [duration, setDuration] = useState(0)
  const [remoteUser, setRemoteUser] = useState(null)
  const [showChat, setShowChat] = useState(false)
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [copied, setCopied] = useState(false)
  const durationRef = useRef(null)

  const startTimer = useCallback(() => {
    durationRef.current = setInterval(() => setDuration(d => d + 1), 1000)
  }, [])

  const formatDuration = (sec) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  }

  const createPeer = useCallback(() => {
    const peer = new RTCPeerConnection(ICE_SERVERS)

    peer.onicecandidate = (e) => {
      if (e.candidate) {
        socket?.emit('video:ice-candidate', { roomId, candidate: e.candidate })
      }
    }

    peer.ontrack = (e) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = e.streams[0]
      }
      setStatus('connected')
      startTimer()
    }

    peer.onconnectionstatechange = () => {
      if (peer.connectionState === 'disconnected' || peer.connectionState === 'failed') {
        setStatus('ended')
        toast.error('Connection lost')
      }
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        peer.addTrack(track, localStreamRef.current)
      })
    }

    peerRef.current = peer
    return peer
  }, [roomId, socket, startTimer])

  useEffect(() => {
    let mounted = true

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        localStreamRef.current = stream
        if (localVideoRef.current) localVideoRef.current.srcObject = stream

        if (socket) {
          socket.emit('video:join-room', { roomId })

          socket.on('video:user-connected', async ({ userId }) => {
            if (!mounted) return
            setRemoteUser(userId)
            setStatus('waiting')
            const peer = createPeer()
            const offer = await peer.createOffer()
            await peer.setLocalDescription(offer)
            socket.emit('video:offer', { roomId, offer })
          })

          socket.on('video:offer', async ({ offer }) => {
            if (!mounted) return
            const peer = createPeer()
            await peer.setRemoteDescription(new RTCSessionDescription(offer))
            const answer = await peer.createAnswer()
            await peer.setLocalDescription(answer)
            socket.emit('video:answer', { roomId, answer })
          })

          socket.on('video:answer', async ({ answer }) => {
            if (peerRef.current && mounted) {
              await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer))
            }
          })

          socket.on('video:ice-candidate', async ({ candidate }) => {
            if (peerRef.current && mounted) {
              await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate))
            }
          })

          socket.on('video:user-disconnected', () => {
            if (!mounted) return
            setStatus('ended')
            if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null
            clearInterval(durationRef.current)
            toast('The other participant left the call')
          })
        }

        setStatus('waiting')
      } catch (err) {
        toast.error('Camera/microphone access denied. Please check permissions.')
        setStatus('ended')
      }
    }

    init()

    return () => {
      mounted = false
      localStreamRef.current?.getTracks().forEach(t => t.stop())
      peerRef.current?.close()
      socket?.emit('video:leave', { roomId })
      socket?.off('video:user-connected')
      socket?.off('video:offer')
      socket?.off('video:answer')
      socket?.off('video:ice-candidate')
      socket?.off('video:user-disconnected')
      clearInterval(durationRef.current)
    }
  }, [roomId])

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(t => { t.enabled = muted })
      setMuted(m => !m)
      socket?.emit('video:toggle-audio', { roomId, muted: !muted })
    }
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(t => { t.enabled = videoOff })
      setVideoOff(v => !v)
      socket?.emit('video:toggle-video', { roomId, disabled: !videoOff })
    }
  }

  const endCall = () => {
    socket?.emit('video:leave', { roomId })
    localStreamRef.current?.getTracks().forEach(t => t.stop())
    peerRef.current?.close()
    clearInterval(durationRef.current)
    navigate(-1)
    toast.success('Call ended')
  }

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const sendChatMessage = () => {
    if (!chatInput.trim()) return
    const msg = { from: user?.firstName, message: chatInput, time: new Date().toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' }) }
    setChatMessages(p => [...p, msg])
    setChatInput('')
  }

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col z-[200]">
      {/* Status Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
          <span className="text-white text-sm font-medium">
            {status === 'waiting' ? 'Waiting for participant...' : status === 'connected' ? 'Connected' : status === 'ended' ? 'Call Ended' : 'Connecting...'}
          </span>
          {status === 'connected' && (
            <span className="text-teal-400 text-sm font-mono">{formatDuration(duration)}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={copyRoomId} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs rounded-lg transition-colors">
            {copied ? <CheckCircle size={12} /> : <Copy size={12} />}
            {copied ? 'Copied!' : 'Room ID'}
          </button>
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 relative overflow-hidden bg-slate-950">
        {/* Remote Video */}
        <video ref={remoteVideoRef} autoPlay playsInline
          className="absolute inset-0 w-full h-full object-cover"
          style={{ display: status === 'connected' ? 'block' : 'none' }} />

        {/* Waiting state */}
        {status !== 'connected' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-4 animate-pulse">
                <Users size={36} className="text-slate-500" />
              </div>
              <p className="text-white text-lg font-medium mb-2">
                {status === 'waiting' ? 'Waiting for others to join...' : 'Connecting...'}
              </p>
              <p className="text-slate-400 text-sm">Share the room ID with your participant</p>
              <button onClick={copyRoomId} className="mt-4 px-4 py-2 bg-teal-600 text-white text-sm rounded-xl hover:bg-teal-700 transition-colors">
                <Copy size={14} className="inline mr-1.5" />Copy Room Link
              </button>
            </div>
          </div>
        )}

        {/* Local Video PiP */}
        <div className="absolute bottom-4 right-4 w-36 h-24 sm:w-48 sm:h-32 rounded-xl overflow-hidden shadow-2xl border-2 border-slate-700 bg-slate-800">
          <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
          {videoOff && (
            <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">
              <VideoOff size={20} className="text-slate-400" />
            </div>
          )}
          <div className="absolute bottom-1 left-2 text-[10px] text-white font-medium">You</div>
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-slate-900/95 backdrop-blur-sm border-l border-slate-700 flex flex-col animate-slide-in-right">
            <div className="px-4 py-3 border-b border-slate-700">
              <h3 className="text-sm font-semibold text-white">Chat</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-3">
              {chatMessages.length === 0 && (
                <p className="text-slate-500 text-xs text-center py-6">No messages yet</p>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.from === user?.firstName ? 'items-end' : 'items-start'}`}>
                  <div className={`px-3 py-2 rounded-xl text-sm max-w-[85%] ${msg.from === user?.firstName ? 'bg-teal-600 text-white' : 'bg-slate-700 text-slate-200'}`}>
                    <p>{msg.message}</p>
                    <p className="text-[10px] opacity-60 mt-0.5">{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-slate-700 flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendChatMessage()}
                placeholder="Message..." className="flex-1 bg-slate-800 text-white text-sm rounded-xl px-3 py-2 border border-slate-600 focus:outline-none focus:border-teal-500" />
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-3 py-5 bg-slate-900/80 backdrop-blur-sm">
        <button onClick={toggleMute}
          className={`w-13 h-13 rounded-full flex items-center justify-center p-3.5 transition-all ${muted ? 'bg-rose-500 hover:bg-rose-600' : 'bg-slate-700 hover:bg-slate-600'}`}
          title={muted ? 'Unmute' : 'Mute'}>
          {muted ? <MicOff size={20} className="text-white" /> : <Mic size={20} className="text-white" />}
        </button>

        <button onClick={toggleVideo}
          className={`w-13 h-13 rounded-full flex items-center justify-center p-3.5 transition-all ${videoOff ? 'bg-rose-500 hover:bg-rose-600' : 'bg-slate-700 hover:bg-slate-600'}`}
          title={videoOff ? 'Start video' : 'Stop video'}>
          {videoOff ? <VideoOff size={20} className="text-white" /> : <Video size={20} className="text-white" />}
        </button>

        <button onClick={endCall}
          className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center shadow-lg transition-all scale-110 hover:scale-100">
          <PhoneOff size={24} className="text-white" />
        </button>

        <button onClick={() => setShowChat(s => !s)}
          className={`w-13 h-13 rounded-full flex items-center justify-center p-3.5 transition-all ${showChat ? 'bg-teal-600' : 'bg-slate-700 hover:bg-slate-600'}`}>
          <MessageSquare size={20} className="text-white" />
        </button>

        <button className="w-13 h-13 rounded-full flex items-center justify-center p-3.5 bg-slate-700 hover:bg-slate-600 transition-all"
          title="Screen share (coming soon)" disabled>
          <Monitor size={20} className="text-slate-400" />
        </button>
      </div>
    </div>
  )
}
