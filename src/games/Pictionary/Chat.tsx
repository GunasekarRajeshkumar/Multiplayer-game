import { useState, useRef, useEffect } from 'react'
import './Chat.css'

interface Message {
  id: string
  userId: string
  userName: string
  text: string
  timestamp: number
  isCorrect: boolean
}

interface ChatProps {
  messages: Message[]
  onSendMessage: (text: string) => void
  disabled: boolean
}

const Chat = ({ messages, onSendMessage, disabled }: ChatProps) => {
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !disabled) {
      onSendMessage(input)
      setInput('')
    }
  }

  return (
    <div className="chat-container">
      <h3>💬 Chat</h3>
      <div className="chat-messages">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`chat-message ${msg.isCorrect ? 'correct' : ''} ${msg.userName === 'You' ? 'own' : ''}`}
          >
            <div className="message-header">
              <span className="message-user">{msg.userName}</span>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </span>
            </div>
            <div className="message-text">{msg.text}</div>
            {msg.isCorrect && (
              <div className="correct-badge">✓ Correct!</div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={disabled ? "You're drawing!" : "Type your guess..."}
          disabled={disabled}
        />
        <button type="submit" className="chat-send" disabled={disabled || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}

export default Chat

