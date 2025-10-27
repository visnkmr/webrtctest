'use client'

import { useState, useEffect, useRef } from 'react'
import Peer from 'simple-peer'
import QRCode from 'react-qr-code'

export default function Home() {
  const [mode, setMode] = useState<'select' | 'host' | 'join' | 'chat'>('select')
  const [signalData, setSignalData] = useState('')
  const [inputSignal, setInputSignal] = useState('')
  const [answerSignal, setAnswerSignal] = useState('')
  const [messages, setMessages] = useState<string[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const peerRef = useRef<Peer.Instance | null>(null)

  const startHost = () => {
    const peer = new Peer({ initiator: true, trickle: false })
    peerRef.current = peer

    peer.on('signal', (data) => {
      setSignalData(JSON.stringify(data))
    })

    peer.on('connect', () => {
      setMode('chat')
    })

    peer.on('data', (data) => {
      setMessages(prev => [...prev, data.toString()])
    })

    setMode('host')
  }

  const startJoin = () => {
    setMode('join')
  }

  const connect = () => {
    const peer = new Peer({ initiator: false, trickle: false })
    peerRef.current = peer

    peer.on('signal', (data) => {
      setSignalData(JSON.stringify(data))
    })

    peer.on('connect', () => {
      setMode('chat')
    })

    peer.on('data', (data) => {
      setMessages(prev => [...prev, data.toString()])
    })

    try {
      peer.signal(JSON.parse(inputSignal))
    } catch (e) {
      alert('Invalid signal data')
    }
  }

  const signalAnswer = () => {
    if (peerRef.current && answerSignal) {
      try {
        peerRef.current.signal(JSON.parse(answerSignal))
      } catch (e) {
        alert('Invalid answer signal')
      }
    }
  }

  const sendMessage = () => {
    if (peerRef.current && inputMessage) {
      peerRef.current.send(inputMessage)
      setMessages(prev => [...prev, `You: ${inputMessage}`])
      setInputMessage('')
    }
  }

  if (mode === 'select') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="bg-white dark:bg-black p-8 rounded shadow">
          <h1 className="text-2xl mb-4">WebRTC Messaging App</h1>
          <button onClick={startHost} className="bg-blue-500 text-white px-4 py-2 rounded mr-4">Host Session</button>
          <button onClick={startJoin} className="bg-green-500 text-white px-4 py-2 rounded">Join Session</button>
        </div>
      </div>
    )
  }

  if (mode === 'host') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="bg-white dark:bg-black p-8 rounded shadow max-w-md">
          <h1 className="text-xl mb-4">Hosting Session</h1>
          <p className="mb-4">Share this code with the other user:</p>
          {signalData && (
            <>
              <QRCode value={signalData} size={200} className="mb-4" />
              <textarea value={signalData} readOnly className="w-full h-32 border p-2 mb-4" />
            </>
          )}
          <p className="mb-4">Paste the answer code from the joining user:</p>
          <textarea
            value={answerSignal}
            onChange={(e) => setAnswerSignal(e.target.value)}
            placeholder="Paste answer code here"
            className="w-full h-32 border p-2 mb-4"
          />
          <button onClick={signalAnswer} className="bg-blue-500 text-white px-4 py-2 rounded">Connect</button>
        </div>
      </div>
    )
  }

  if (mode === 'join') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="bg-white dark:bg-black p-8 rounded shadow max-w-md">
          <h1 className="text-xl mb-4">Join Session</h1>
          <textarea
            value={inputSignal}
            onChange={(e) => setInputSignal(e.target.value)}
            placeholder="Paste the host's code here"
            className="w-full h-32 border p-2 mb-4"
          />
          <button onClick={connect} className="bg-blue-500 text-white px-4 py-2 rounded">Connect</button>
          {signalData && (
            <>
              <p className="mt-4">Send this back to the host:</p>
              <QRCode value={signalData} size={200} className="mb-4" />
              <textarea value={signalData} readOnly className="w-full h-32 border p-2" />
            </>
          )}
        </div>
      </div>
    )
  }

  if (mode === 'chat') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
        <div className="bg-white dark:bg-black p-8 rounded shadow max-w-md w-full">
          <h1 className="text-xl mb-4">Chat</h1>
          <div className="h-64 overflow-y-auto border p-2 mb-4">
            {messages.map((msg, i) => <div key={i}>{msg}</div>)}
          </div>
          <input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            className="w-full border p-2 mb-2"
            placeholder="Type a message..."
          />
          <button onClick={sendMessage} className="bg-blue-500 text-white px-4 py-2 rounded">Send</button>
        </div>
      </div>
    )
  }

  return null
}
