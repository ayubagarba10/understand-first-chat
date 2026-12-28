"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { type Message, QuizStatus } from "../types"
import { COACH_AVATAR, USER_AVATAR } from "../constants"

interface ChatPanelProps {
  messages: Message[]
  onSendMessage: (text: string) => void
  isThinking: boolean
  quizStatus: QuizStatus
  strictMode: boolean
  onStartQuiz: () => void
  onOpenSidebar: () => void
  topicName?: string
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  onSendMessage,
  isThinking,
  quizStatus,
  strictMode,
  onStartQuiz,
  onOpenSidebar,
  topicName,
}) => {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isThinking])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      const scrollHeight = textareaRef.current.scrollHeight
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`
    }
  }, [input])

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!input.trim() || isThinking || (strictMode && quizStatus === QuizStatus.PENDING)) return
    onSendMessage(input.trim())
    setInput("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const isGated = strictMode && quizStatus === QuizStatus.PENDING

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 shadow-sm overflow-hidden">
      {/* Topic Context Bar */}
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded shrink-0">TOPIC</span>
          <span className="text-xs font-semibold text-slate-700 truncate">{topicName || "Learning Discovery"}</span>
        </div>
        <button
          onClick={onOpenSidebar}
          className="text-[10px] md:text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-50 transition-colors"
        >
          Details
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="text-5xl mb-4">{COACH_AVATAR}</div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">What are we learning?</h2>
            <p className="text-slate-500 max-w-xs">
              Start a conversation or explain what you know about &ldquo;{topicName || "your topic"}&rdquo;
            </p>
          </div>
        )}

        {messages.map((m, idx) => (
          <div key={idx} className={`flex gap-2 md:gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shadow-sm flex-shrink-0 ${
                m.role === "model" ? "bg-indigo-100" : "bg-slate-100"
              }`}
            >
              {m.role === "model" ? COACH_AVATAR : USER_AVATAR}
            </div>
            <div
              className={`max-w-[90%] md:max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                m.role === "model"
                  ? "bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100"
                  : "bg-indigo-600 text-white rounded-tr-none"
              }`}
            >
              <div className="whitespace-pre-wrap">{m.text}</div>
            </div>
          </div>
        ))}
        {isThinking && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-sm shadow-sm flex-shrink-0">
              {COACH_AVATAR}
            </div>
            <div className="bg-slate-50 text-slate-400 rounded-2xl rounded-tl-none px-4 py-2.5 text-sm shadow-sm border border-slate-100 animate-pulse">
              Thinking...
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-3 md:p-4 border-t border-slate-100 bg-white relative">
        {isGated && (
          <div className="absolute inset-x-0 -top-12 px-4 py-2 bg-amber-50 border-t border-amber-100 text-amber-800 text-[10px] md:text-xs font-semibold flex items-center justify-between shadow-sm z-20">
            <span className="flex items-center gap-1.5 overflow-hidden">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0"></span>
              <span className="truncate font-bold">QUIZ REQUIRED: Complete to continue.</span>
            </span>
            <button
              onClick={onStartQuiz}
              className="bg-amber-600 text-white px-3 py-1 rounded-full text-[9px] md:text-[10px] hover:bg-amber-700 transition-colors uppercase tracking-wider font-bold shrink-0 ml-2"
            >
              Start Now
            </button>
          </div>
        )}

        <div className="flex items-end gap-2 bg-white border border-slate-200 rounded-2xl px-2 py-2 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isGated || isThinking}
            placeholder={isGated ? "Chat is locked..." : "Message tutor..."}
            className="flex-1 px-3 py-2 bg-transparent border-none resize-none text-sm focus:outline-none custom-scrollbar min-h-[40px] max-h-[200px]"
          />
          <button
            onClick={() => handleSubmit()}
            disabled={isGated || isThinking || !input.trim()}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 mb-0.5 ${
              isGated || isThinking || !input.trim()
                ? "bg-slate-100 text-slate-400"
                : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md active:scale-95"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="currentColor"
              className="w-5 h-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5"
              />
            </svg>
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-2 text-center">Press Enter to send, Shift + Enter for new line.</p>
      </div>
    </div>
  )
}
