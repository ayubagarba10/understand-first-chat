"use client"

import type React from "react"

import { useState } from "react"
import { COACH_AVATAR } from "@/constants"
import type { User } from "@/types"

interface LayoutProps {
  children: React.ReactNode
  activeTab: "chat" | "history" | "settings"
  setActiveTab: (tab: "chat" | "history" | "settings") => void
  user: User | null
  onLogout: () => void
  onToggleSidebar?: () => void
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  activeTab,
  setActiveTab,
  user,
  onLogout,
  onToggleSidebar,
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleLogoutClick = () => {
    setShowUserMenu(false)
    onLogout()
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-2.5 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2 md:gap-3">
          <button onClick={onToggleSidebar} className="lg:hidden p-1.5 rounded-lg bg-slate-50 text-slate-600 mr-1">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-xl md:text-2xl shadow-sm">
            {COACH_AVATAR}
          </div>
          <div className="hidden sm:block">
            <h1 className="font-bold text-slate-800 text-base md:text-lg leading-tight">Understand-First</h1>
            <p className="text-[10px] text-slate-500 font-medium">Multi-Device Cloud Sync</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
          {(["chat", "history", "settings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 md:px-4 py-1.5 text-xs md:text-sm font-medium rounded-md transition-all ${
                activeTab === tab ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>

        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 hover:bg-slate-50 p-1 rounded-xl transition-colors"
          >
            {user && (
              <div className="hidden lg:flex flex-col items-end mr-2 text-right">
                <span className="text-sm font-semibold text-slate-700">{user.displayName}</span>
                <span className="text-[10px] text-slate-400 font-medium">{user.email}</span>
              </div>
            )}
            <div className="w-9 h-9 rounded-full bg-indigo-600 border-2 border-white shadow-sm flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-white uppercase">{user?.displayName.charAt(0) || "U"}</span>
            </div>
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-30 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-50 lg:hidden">
                  <p className="text-xs font-bold text-slate-700 truncate">{user?.displayName}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={handleLogoutClick}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Log Out
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <main className="flex-1 bg-slate-50 overflow-hidden relative">{children}</main>
    </div>
  )
}
