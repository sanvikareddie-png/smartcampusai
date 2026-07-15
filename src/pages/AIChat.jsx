import React, { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { RxPaperPlane, RxChatBubble } from 'react-icons/rx'
import { FiCpu, FiInfo } from 'react-icons/fi'
import toast from 'react-hot-toast'

export default function AIChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! I am your Smart Campus AI Assistant. I can help you retrieve information about students, faculty office hours, attendance summaries, and latest announcements. How can I help you today?' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)

  const quickPrompts = [
    { text: "Show me student records", icon: "🎓" },
    { text: "List the computer science faculty", icon: "💻" },
    { text: "What is the attendance for Quantum Mechanics?", icon: "📊" },
    { text: "Are there any urgent announcements?", icon: "📢" }
  ]

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSendMessage = async (text) => {
    if (!text.trim()) return

    const userMessage = { role: 'user', content: text }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // Send chat payload to backend API endpoint
      const response = await axios.post('/api/chat', {
        messages: [...messages, userMessage]
      })

      setMessages(prev => [...prev, response.data])
    } catch (err) {
      console.error("Chat error:", err)
      toast.error("Failed to connect to the AI Assistant.")
      setMessages(prev => [
        ...prev, 
        { role: 'assistant', content: "Sorry, I'm having trouble connecting to the backend. Please ensure the server is running." }
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col gap-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-3">
            <FiCpu className="text-primary-500 animate-pulse" />
            <span>AI Chat Assistant</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Chat naturally with the campus database helper powered by Gemini / OpenAI.</p>
        </div>
      </div>

      {/* Main Chat Grid */}
      <div className="flex-1 glass-card rounded-2xl flex flex-col overflow-hidden border border-slate-100 dark:border-slate-800/80">
        
        {/* Banner/Info bar */}
        <div className="bg-slate-50/80 dark:bg-slate-900/40 px-5 py-3 border-b border-slate-100 dark:border-slate-800/60 flex items-center gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500">
          <FiInfo className="text-base text-primary-500" />
          <span>Note: If GEMINI_API_KEY or OPENAI_API_KEY environment variables are missing, the assistant uses a rules-based smart fallback mock engine.</span>
        </div>

        {/* Message Board */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 bg-white/40 dark:bg-slate-950/20">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user'
            return (
              <div 
                key={index}
                className={`flex gap-4 max-w-[80%] ${isUser ? 'self-end flex-row-reverse' : 'self-start'}`}
              >
                {/* Profile icon */}
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                  isUser 
                    ? 'bg-primary-500 text-white shadow-primary-500/20' 
                    : 'bg-gradient-to-tr from-secondary-500 to-accent-500 text-white shadow-secondary-500/20'
                }`}>
                  {isUser ? 'ME' : 'AI'}
                </div>

                {/* Message Bubble */}
                <div className={`p-4 rounded-2xl text-[14px] leading-relaxed shadow-sm font-medium border ${
                  isUser
                    ? 'bg-primary-500 text-white border-primary-500 rounded-tr-none'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-100 dark:border-slate-800/80 rounded-tl-none'
                }`}>
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
              </div>
            )
          })}

          {loading && (
            <div className="flex gap-4 max-w-[80%] self-start">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-secondary-500 to-accent-500 text-white flex items-center justify-center shadow-md animate-pulse">
                AI
              </div>
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-tl-none flex items-center gap-1.5 py-3">
                <span className="w-2.5 h-2.5 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce"></span>
                <span className="w-2.5 h-2.5 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                <span className="w-2.5 h-2.5 bg-slate-300 dark:bg-slate-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Suggested Prompts (renders if no active chat has begun or just as helper buttons) */}
        {messages.length === 1 && !loading && (
          <div className="p-5 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-900/10">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-1.5">
              <RxChatBubble />
              <span>Suggested Prompts</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {quickPrompts.map((p, i) => (
                <button
                  key={i}
                  onClick={() => handleSendMessage(p.text)}
                  className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800 hover:border-primary-400 dark:hover:border-primary-600 text-left bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-300 font-semibold text-xs transition-all duration-300 hover:shadow-sm"
                >
                  <span className="text-base">{p.icon}</span>
                  <span>{p.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input box */}
        <div className="p-4.5 border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 flex gap-3">
          <input
            type="text"
            placeholder="Type your campus query here... (e.g. 'Show attendance summary')"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
            disabled={loading}
            className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/40 dark:text-slate-100 disabled:opacity-60 transition-all"
          />
          <button
            onClick={() => handleSendMessage(input)}
            disabled={loading || !input.trim()}
            className="px-5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold shadow-lg shadow-primary-500/25 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0 shrink-0"
          >
            <RxPaperPlane className="text-base" />
          </button>
        </div>
      </div>
    </div>
  )
}
