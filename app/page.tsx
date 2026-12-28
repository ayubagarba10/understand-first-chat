"use client"

import { useState, useEffect } from "react"
import { Layout } from "@/components/Layout"
import { Sidebar } from "@/components/Sidebar"
import { ChatPanel } from "@/components/ChatPanel"
import { TrackerPanel } from "@/components/TrackerPanel"
import { QuizModal } from "@/components/QuizModal"
import { SessionHistory } from "@/components/SessionHistory"
import { SettingsPage } from "@/components/SettingsPage"
import { AuthScreen } from "@/components/AuthScreen"
import { DeleteConfirmationModal } from "@/components/DeleteConfirmationModal"
import { FullPageLoader } from "@/components/LoadingSpinner"
import { ErrorDisplay } from "@/components/ErrorDisplay"
import { type Session, type Quiz, QuizStatus, type Message, type Settings, type Question } from "@/types"
import { getChatResponseAction, generateQuizAction, generateSummaryAction } from "./actions"
import { getUser } from "@/lib/auth"
import {
  getSessions,
  saveSession,
  deleteSession,
  getQuizzes,
  saveQuiz,
  getSettings,
  saveSettings,
  getUserProfile,
} from "@/lib/db"
import { logger } from "@/utils/logger"
import { useRouter } from "next/navigation"

export default function Home() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"chat" | "history" | "settings">("chat")
  const [user, setUser] = useState<{ id: string; displayName: string; email: string } | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [isOnline, setIsOnline] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [sessions, setSessions] = useState<Session[]>([])
  const [currentSession, setCurrentSession] = useState<Session | null>(null)
  const [quizStatus, setQuizStatus] = useState<QuizStatus>(QuizStatus.NONE)
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null)
  const [isThinking, setIsThinking] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isTrackerOpen, setIsTrackerOpen] = useState(false)
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null)

  const [settings, setSettings] = useState<Settings | null>(null)
  const [streak] = useState(1)
  const [lastScore, setLastScore] = useState<number | null>(null)

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true)
      logger.info("Connection restored", "NETWORK")
    }
    const handleOffline = () => {
      setIsOnline(false)
      logger.warn("Connection lost", "NETWORK")
    }

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoadError(null)
        const currentUser = await getUser()
        if (currentUser) {
          const profile = await getUserProfile(currentUser.id)
          setUser({
            id: currentUser.id,
            displayName: profile?.display_name || currentUser.email?.split("@")[0] || "User",
            email: currentUser.email || "",
          })
          await loadUserData(currentUser.id)
        }
      } catch (err) {
        logger.error("Auth check failed", "AUTH", err)
        setLoadError("Failed to verify authentication. Please try refreshing the page.")
        setUser(null)
      } finally {
        setIsAuthLoading(false)
      }
    }
    checkAuth()
  }, [])

  const loadUserData = async (userId: string) => {
    setIsSyncing(true)
    try {
      logger.info("Loading user data", "DATA_SYNC", { userId })

      const [cloudSessions, cloudSettings] = await Promise.all([getSessions(userId), getSettings(userId)])

      setSessions(cloudSessions)
      setSettings(cloudSettings)

      if (cloudSessions.length > 0) {
        const latest = cloudSessions.sort((a, b) => b.lastActivityAt - a.lastActivityAt)[0]
        handleSelectSession(latest.sessionId, cloudSessions)
      } else {
        handleNewTopic()
      }

      logger.info("User data loaded", "DATA_SYNC", { sessionCount: cloudSessions.length })
    } catch (err) {
      logger.error("Data sync failed", "DATA_SYNC", err)
      if (!isOnline) {
        setLoadError("You're offline. Some features may be limited.")
      } else {
        setLoadError("Failed to load your data. Some features may not work correctly.")
      }
    } finally {
      setIsSyncing(false)
    }
  }

  const handleAuthSuccess = async () => {
    setIsAuthLoading(true)
    setLoadError(null)
    try {
      const currentUser = await getUser()
      if (currentUser) {
        const profile = await getUserProfile(currentUser.id)
        setUser({
          id: currentUser.id,
          displayName: profile?.display_name || currentUser.email?.split("@")[0] || "User",
          email: currentUser.email || "",
        })
        await loadUserData(currentUser.id)
      }
    } catch (err) {
      logger.error("Post-auth data load failed", "AUTH", err)
      setLoadError("Failed to load your data. Please try refreshing.")
    } finally {
      setIsAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      const { signOut } = await import("@/lib/auth")
      await signOut()
    } catch (err) {
      logger.error("Logout failed", "AUTH", err)
    }

    setUser(null)
    setSessions([])
    setCurrentSession(null)
    setSettings(null)
    setCurrentQuiz(null)
    setQuizStatus(QuizStatus.NONE)
    setLastScore(null)
    setActiveTab("chat")
    setIsSidebarOpen(false)
    setIsTrackerOpen(false)

    router.push("/")
  }

  const handleNewTopic = () => {
    if (!user) return
    const topicName = prompt("What do you want to learn today?") || "New Concept"

    const newSession: Session = {
      sessionId: "session-" + Date.now(),
      userId: user.id,
      topic: topicName,
      createdAt: Date.now(),
      lastActivityAt: Date.now(),
      status: "active",
      transcript: [],
      aiSummary: "",
    }

    setSessions((prev) => [...prev, newSession])
    saveSession(newSession).catch((err) => {
      logger.error("Failed to save new session", "DB", err)
      setLoadError("Failed to create new session. Your work may not be saved.")
    })
    handleSelectSession(newSession.sessionId, [...sessions, newSession])
    setActiveTab("chat")
    setIsSidebarOpen(false)
  }

  const handleSelectSession = async (sessionId: string, sessionsList?: Session[]) => {
    const targetList = sessionsList || sessions
    const session = targetList.find((s) => s.sessionId === sessionId)
    if (!session || !user) return

    setCurrentSession(session)
    setQuizStatus(QuizStatus.NONE)
    setCurrentQuiz(null)
    setLastScore(null)

    try {
      const quizzes = await getQuizzes(user.id)
      const sessionQuizzes = quizzes.filter((q) => q.sessionId === sessionId)
      const pending = sessionQuizzes.find((q) => q.status === QuizStatus.PENDING)

      if (pending) {
        setQuizStatus(QuizStatus.PENDING)
        setCurrentQuiz(pending)
      } else {
        const passed = sessionQuizzes.filter((q) => q.status === QuizStatus.PASSED)
        if (passed.length > 0) {
          setLastScore(passed[passed.length - 1].score)
          setQuizStatus(QuizStatus.PASSED)
        }
      }
    } catch (err) {
      logger.error("Failed to load session quizzes", "DB", err)
    }

    setIsSidebarOpen(false)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingSessionId || !user) return

    const targetId = deletingSessionId
    try {
      await deleteSession(targetId, user.id)

      const updatedSessions = sessions.filter((s) => s.sessionId !== targetId)
      setSessions(updatedSessions)
      setDeletingSessionId(null)

      if (currentSession?.sessionId === targetId) {
        if (updatedSessions.length > 0) {
          const nextSession = updatedSessions.sort((a, b) => b.lastActivityAt - a.lastActivityAt)[0]
          handleSelectSession(nextSession.sessionId, updatedSessions)
        } else {
          setCurrentSession(null)
          handleNewTopic()
        }
      }
    } catch (err) {
      logger.error("Failed to delete session", "DB", err)
      setLoadError("Failed to delete session. Please try again.")
    }
  }

  const handleSendMessage = async (text: string) => {
    if (!user || !currentSession || !settings) return

    if (!isOnline) {
      setLoadError("You're offline. Please check your connection and try again.")
      return
    }

    setLoadError(null)

    const newUserMsg: Message = { role: "user", text, timestamp: Date.now() }
    const updatedTranscript = [...currentSession.transcript, newUserMsg]

    const updatedSession = {
      ...currentSession,
      transcript: updatedTranscript,
      lastActivityAt: Date.now(),
    }

    setCurrentSession(updatedSession)
    setIsThinking(true)
    setIsSyncing(true)

    try {
      const systemPrompt = `You are a patient tutor for: "${currentSession.topic}". Help the user understand deeply. Suggest a quiz once they show good understanding.`
      const aiResponse = await getChatResponseAction(updatedTranscript, systemPrompt)
      const newAiMsg: Message = { role: "model", text: aiResponse, timestamp: Date.now() }

      const finalTranscript = [...updatedTranscript, newAiMsg]
      const summary = await generateSummaryAction(currentSession.topic, finalTranscript)

      const finalSession = {
        ...updatedSession,
        transcript: finalTranscript,
        aiSummary: summary,
        lastActivityAt: Date.now(),
      }

      setCurrentSession(finalSession)
      await saveSession(finalSession)
      setSessions((prev) => prev.map((s) => (s.sessionId === finalSession.sessionId ? finalSession : s)))

      const messageCount = finalTranscript.filter((m) => m.role === "user").length
      if (messageCount % settings.triggerThreshold === 0) {
        triggerQuiz(finalSession)
      }
    } catch (err) {
      logger.error("Chat error", "CHAT", err)
      setLoadError("Failed to send message. The AI may be unavailable. Please try again.")
    } finally {
      setIsThinking(false)
      setIsSyncing(false)
    }
  }

  const triggerQuiz = async (session: Session | null) => {
    if (!session || !settings || !user) return
    if (quizStatus === QuizStatus.PENDING) return

    setIsThinking(true)
    try {
      const questions = await generateQuizAction(
        session.topic,
        session.transcript,
        settings.quizLengthDefault,
        settings.difficultyDefault,
      )
      const newQuiz: Quiz = {
        quizId: "quiz-" + Date.now(),
        sessionId: session.sessionId,
        status: QuizStatus.PENDING,
        config: {
          numQuestions: settings.quizLengthDefault,
          timer: settings.timerDefault,
          difficulty: settings.difficultyDefault,
          strictMode: settings.strictModeDefault,
        },
        questions,
        score: 0,
        createdAt: Date.now(),
      }
      setCurrentQuiz(newQuiz)
      setQuizStatus(QuizStatus.PENDING)
      await saveQuiz(newQuiz, user.id)
    } catch (err) {
      logger.error("Quiz generation failed", "QUIZ", err)
      setLoadError("Failed to generate quiz. The AI may be unavailable.")
    } finally {
      setIsThinking(false)
    }
  }

  const handleQuizFinish = async (score: number, wrongAnswers: Question[]) => {
    if (!currentQuiz || !currentSession || !user) return
    try {
      const updatedQuiz: Quiz = { ...currentQuiz, status: QuizStatus.PASSED, score, passedAt: Date.now() }
      setQuizStatus(QuizStatus.PASSED)
      setLastScore(score)
      await saveQuiz(updatedQuiz, user.id)
      if ((window as any).confetti) (window as any).confetti({ particleCount: 150, spread: 70 })
      setCurrentQuiz(null)
    } catch (err) {
      logger.error("Failed to save quiz results", "QUIZ", err)
      setLoadError("Quiz completed, but failed to save results.")
    }
  }

  const handleSaveSettings = async (newSettings: Settings) => {
    if (!user) return
    try {
      await saveSettings(newSettings)
      setSettings(newSettings)
      logger.info("Settings saved", "SETTINGS")
    } catch (err) {
      logger.error("Failed to save settings", "SETTINGS", err)
      setLoadError("Failed to save settings. Please try again.")
    }
  }

  if (isAuthLoading) {
    if (loadError) {
      return (
        <div className="h-screen flex items-center justify-center bg-slate-50 p-4">
          <div className="max-w-md w-full">
            <ErrorDisplay
              title="Failed to Load"
              message={loadError}
              onRetry={() => window.location.reload()}
              variant="modal"
            />
          </div>
        </div>
      )
    }
    return <FullPageLoader message="Loading your learning journey..." />
  }

  if (!user) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />
  }

  const deletingSession = sessions.find((s) => s.sessionId === deletingSessionId)

  return (
    <div className="flex h-screen overflow-hidden animate-in fade-in duration-500">
      <Sidebar
        sessions={sessions}
        activeSessionId={currentSession?.sessionId || null}
        onSelectSession={(id) => handleSelectSession(id)}
        onDeleteSession={(id) => setDeletingSessionId(id)}
        onNewTopic={handleNewTopic}
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Layout
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={{ userId: user.id, displayName: user.displayName, email: user.email, createdAt: Date.now() }}
          onLogout={handleLogout}
          onToggleSidebar={() => setIsSidebarOpen(true)}
        >
          {isSyncing && (
            <div className="absolute top-2 right-4 flex items-center gap-2 bg-white/80 backdrop-blur shadow-sm border border-slate-100 px-3 py-1 rounded-full z-50 animate-in fade-in slide-in-from-top-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Syncing to cloud</span>
            </div>
          )}
          {!isOnline && (
            <div className="absolute top-2 right-4 flex items-center gap-2 bg-amber-50/90 backdrop-blur shadow-sm border border-amber-200 px-3 py-1 rounded-full z-50 animate-in fade-in slide-in-from-top-1">
              <div className="w-2 h-2 bg-amber-500 rounded-full"></div>
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-tight">Offline Mode</span>
            </div>
          )}

          {loadError && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50">
              <ErrorDisplay
                message={loadError}
                onDismiss={() => setLoadError(null)}
                onRetry={() => {
                  setLoadError(null)
                  if (user) loadUserData(user.id)
                }}
                variant="banner"
              />
            </div>
          )}

          {activeTab === "chat" && currentSession && (
            <div className="flex h-full relative">
              <div className="flex-1 min-w-0">
                <ChatPanel
                  topicName={currentSession.topic}
                  messages={currentSession.transcript}
                  onSendMessage={handleSendMessage}
                  isThinking={isThinking}
                  quizStatus={quizStatus}
                  strictMode={settings?.strictModeDefault ?? true}
                  onStartQuiz={() => triggerQuiz(currentSession)}
                  onOpenSidebar={() => setIsTrackerOpen(true)}
                />
              </div>
              <div
                className={`
                fixed top-0 right-0 h-full z-30 transition-transform duration-300 transform md:relative md:translate-x-0 md:z-0
                ${isTrackerOpen ? "translate-x-0 w-80" : "translate-x-full md:w-80 w-0"}
              `}
              >
                <TrackerPanel
                  session={currentSession}
                  quizStatus={quizStatus}
                  isThinking={isThinking}
                  strictMode={settings?.strictModeDefault ?? true}
                  setStrictMode={(val) => settings && setSettings({ ...settings, strictModeDefault: val })}
                  onStartQuiz={() => triggerQuiz(currentSession)}
                  onReviewWrongAnswers={() => alert("Feature coming soon!")}
                  onExportCSV={() => {}}
                  streak={streak}
                  lastScore={lastScore}
                  onClose={() => setIsTrackerOpen(false)}
                />
              </div>
            </div>
          )}

          {activeTab === "history" && <SessionHistory sessions={sessions} quizzes={[]} onExport={() => {}} />}

          {activeTab === "settings" && settings && (
            <SettingsPage settings={settings} onSave={handleSaveSettings} onReset={handleLogout} />
          )}

          {currentQuiz && quizStatus === QuizStatus.PENDING && (
            <QuizModal quiz={currentQuiz} onFinish={handleQuizFinish} timerDuration={settings?.timerDefault ?? 30} />
          )}
        </Layout>
      </div>

      {deletingSession && (
        <DeleteConfirmationModal
          topicName={deletingSession.topic}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingSessionId(null)}
        />
      )}
    </div>
  )
}
