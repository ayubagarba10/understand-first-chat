"use client"

import type React from "react"
import { useState } from "react"
import { QuizStatus, type Session } from "../types"

interface TrackerPanelProps {
  session: Session | null
  quizStatus: QuizStatus
  isThinking: boolean
  strictMode: boolean
  setStrictMode: (val: boolean) => void
  onStartQuiz: () => void
  onReviewWrongAnswers: () => void
  onExportCSV: () => void
  streak: number
  lastScore: number | null
  onClose?: () => void
}

export const TrackerPanel: React.FC<TrackerPanelProps> = ({
  session,
  quizStatus,
  isThinking,
  strictMode,
  setStrictMode,
  onStartQuiz,
  onReviewWrongAnswers,
  onExportCSV,
  streak,
  lastScore,
  onClose,
}) => {
  const isGated = strictMode && quizStatus === QuizStatus.PENDING
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false)

  return (
    <div className="w-full h-full bg-slate-50 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar border-l border-slate-200 shadow-xl md:shadow-none">
      <div className="flex md:hidden justify-end mb-2">
        <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Topic Card */}
      <section className="relative z-30 bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Topic Summary</h3>
        {session ? (
          <div>
            <h4 className="font-bold text-slate-800 text-base md:text-lg mb-2 line-clamp-2">{session.topic}</h4>
            {isSummaryExpanded && (
              <div className="fixed inset-0 z-20" onClick={() => setIsSummaryExpanded(false)} />
            )}
            <button
              type="button"
              onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
              className="relative z-30 block w-full text-left"
            >
              <p
                className={`text-xs md:text-sm text-slate-600 leading-relaxed italic ${
                  isSummaryExpanded ? "" : "line-clamp-4"
                }`}
              >
                {session.aiSummary || "AI is generating a summary..."}
              </p>
              {session.aiSummary && (
                <span className="mt-1 inline-block text-[10px] font-semibold text-indigo-500">
                  {isSummaryExpanded ? "Tap to collapse" : "Tap to read more"}
                </span>
              )}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-400">Start learning to see a summary.</p>
        )}
      </section>

      {/* Progress Stats */}
      <section className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-center">
          <span className="text-xl md:text-2xl mb-1 block">🔥</span>
          <div className="text-lg md:text-xl font-bold text-slate-800">{streak}</div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Day Streak</div>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-center">
          <span className="text-xl md:text-2xl mb-1 block">🎯</span>
          <div className="text-lg md:text-xl font-bold text-slate-800">
            {lastScore !== null ? `${lastScore}%` : "--"}
          </div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Last Score</div>
        </div>
      </section>

      {/* Quiz Status */}
      <section className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Knowledge Check</h3>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
              isGated ? "bg-amber-100 text-amber-700 animate-pulse" : "bg-indigo-100 text-indigo-700"
            }`}
          >
            {isGated ? "Required" : "Ready"}
          </span>
        </div>

        <button
          onClick={onStartQuiz}
          disabled={!session || isThinking}
          className={`w-full py-2.5 rounded-xl font-bold text-sm transition-all mb-3 flex items-center justify-center gap-2 ${
            isThinking
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : isGated
                ? "bg-amber-500 text-white hover:bg-amber-600 shadow-md"
                : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md"
          }`}
        >
          {isThinking ? (
            <>
              <svg
                className="animate-spin h-4 w-4 text-slate-400"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Generating...
            </>
          ) : isGated ? (
            "Take Mandatory Quiz"
          ) : (
            "Request Quiz Now"
          )}
        </button>

        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
          <label className="text-xs font-semibold text-slate-600">Strict Mode</label>
          <button
            onClick={() => setStrictMode(!strictMode)}
            className={`w-10 h-5 rounded-full p-1 transition-colors ${strictMode ? "bg-indigo-600" : "bg-slate-300"}`}
          >
            <div
              className={`w-3 h-3 bg-white rounded-full transition-transform ${strictMode ? "translate-x-5" : ""}`}
            ></div>
          </button>
        </div>
      </section>

      {/* Utilities */}
      <section className="space-y-3 mt-auto pt-4">
        <button
          onClick={onReviewWrongAnswers}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-indigo-100 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-50 transition-colors"
        >
          Review Cards
        </button>
        <button
          onClick={onExportCSV}
          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors"
        >
          Export CSV
        </button>
      </section>
    </div>
  )
}
