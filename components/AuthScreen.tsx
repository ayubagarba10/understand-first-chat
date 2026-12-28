"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { COACH_AVATAR } from "../constants"

interface AuthScreenProps {
  onAuthSuccess: () => void
}

interface PasswordInputProps {
  label: string
  value: string
  onChange: (val: string) => void
  placeholder: string
  required?: boolean
}

const PasswordInput: React.FC<PasswordInputProps> = ({ label, value, onChange, placeholder, required }) => {
  const [show, setShow] = useState(false)

  const handleShow = () => setShow(true)
  const handleHide = () => setShow(false)

  return (
    <div>
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">{label}</label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
          placeholder={placeholder}
        />
        <button
          type="button"
          onMouseDown={handleShow}
          onMouseUp={handleHide}
          onMouseLeave={handleHide}
          onTouchStart={handleShow}
          onTouchEnd={handleHide}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-indigo-600 transition-colors select-none outline-none focus:text-indigo-600"
        >
          {show ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [view, setView] = useState<"landing" | "login" | "signup">("landing")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [successMessage, setSuccessMessage] = useState("")
  const [showResendEmail, setShowResendEmail] = useState(false)
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState(true)

  useEffect(() => {
    const checkSupabaseConfig = () => {
      const hasUrl = !!process.env.NEXT_PUBLIC_SUPABASE_URL
      const hasKey = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      setIsSupabaseConfigured(hasUrl && hasKey)

      if (!hasUrl || !hasKey) {
        setError(
          "Supabase is not configured. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment variables in the Vars section.",
        )
      }
    }
    checkSupabaseConfig()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccessMessage("")
    setShowResendEmail(false)

    if (!isSupabaseConfigured) {
      setError(
        "Supabase is not configured. Please add your Supabase credentials to the environment variables in the Vars section.",
      )
      return
    }

    if (view === "signup" && password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setLoading(true)
    try {
      if (view === "login") {
        const { signIn } = await import("@/lib/auth")
        await signIn(email.trim(), password)
        onAuthSuccess()
      } else {
        const { signUp } = await import("@/lib/auth")
        const result = await signUp(name.trim(), email.trim(), password)
        if (result) {
          setSuccessMessage(
            "Account created successfully! Please check your email to confirm your account before signing in.",
          )
          setTimeout(() => {
            setView("login")
            setPassword("")
            setConfirmPassword("")
            setName("")
          }, 3000)
        }
      }
    } catch (err: any) {
      const errorMessage = err.message || "Authentication failed. Please check your connection."
      setError(errorMessage)
      if (errorMessage.includes("confirm your email") || errorMessage.includes("Email not confirmed")) {
        setShowResendEmail(true)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResendConfirmation = async () => {
    if (!email) {
      setError("Please enter your email address")
      return
    }

    setLoading(true)
    setError("")
    setSuccessMessage("")

    try {
      const { resendConfirmationEmail } = await import("@/lib/auth")
      await resendConfirmationEmail(email.trim())
      setSuccessMessage("Confirmation email sent! Please check your inbox.")
      setShowResendEmail(false)
    } catch (err: any) {
      setError(err.message || "Failed to resend confirmation email")
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!isSupabaseConfigured) {
      setError(
        "Supabase is not configured. Please add your Supabase credentials to the environment variables in the Vars section.",
      )
      return
    }

    setLoading(true)
    setError("")
    try {
      const { signInWithGoogle } = await import("@/lib/auth")
      await signInWithGoogle()
    } catch (err: any) {
      setError(err.message || "Google sign-in failed")
    } finally {
      setLoading(false)
    }
  }

  if (view === "landing") {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col">
        <nav className="p-6 flex items-center justify-between max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-2xl shadow-lg shadow-indigo-200">
              {COACH_AVATAR}
            </div>
            <span className="font-bold text-xl tracking-tight">Understand-First</span>
          </div>
          <button
            onClick={() => setView("login")}
            className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors px-4 py-2"
          >
            Sign In
          </button>
        </nav>

        <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-600 text-[10px] font-bold uppercase tracking-wider mb-6 animate-in fade-in slide-in-from-top-4 duration-500">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-pulse"></span>
            Cloud-Powered Learning
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 leading-tight tracking-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
            Master anything, <br />
            <span className="text-indigo-600">deeply and permanently.</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-2xl leading-relaxed animate-in fade-in duration-1000">
            The only AI tutor that stops the conversation to ensure you've truly mastered the concept. Your progress is
            synced across all your devices, ready whenever you are.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto animate-in zoom-in-95 duration-700 delay-300">
            <button
              onClick={() => setView("signup")}
              className="px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all"
            >
              Start Learning Now
            </button>
            <button
              onClick={() => setView("login")}
              className="px-10 py-4 bg-white border-2 border-slate-100 text-slate-700 rounded-2xl font-bold text-lg hover:bg-slate-50 active:scale-95 transition-all"
            >
              Sign In
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 text-left animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-500">
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-4">
                🛡️
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">Quiz-Gated Progress</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                No more skimming. Our AI requires knowledge verification before the lesson continues.
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-4">
                ☁️
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">Any Device Sync</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Dorm, library, or gym—your entire history and mastery tracking follows you everywhere.
              </p>
            </div>
            <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-2xl shadow-sm mb-4">
                📈
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">Spaced Repetition</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                AI automatically generates review cards for concepts you found challenging.
              </p>
            </div>
          </div>
        </main>

        <footer className="p-10 border-t border-slate-100 text-center text-xs text-slate-400 font-medium">
          © {new Date().getFullYear()} Understand-First Learning Systems. All data is encrypted and secure.
        </footer>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="p-8 text-center bg-indigo-600 relative overflow-hidden">
          <button
            onClick={() => {
              setView("landing")
              setError("")
              setSuccessMessage("")
              setShowResendEmail(false)
            }}
            className="absolute left-4 top-4 text-indigo-200 hover:text-white transition-colors p-2"
            title="Back to home"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>

          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-4xl shadow-inner mx-auto mb-4">
            {COACH_AVATAR}
          </div>
          <h1 className="text-2xl font-bold text-white">{view === "login" ? "Welcome Back" : "Create Account"}</h1>
          <p className="text-indigo-100 text-sm">
            {view === "login" ? "Continue your mastery journey." : "Join thousands of deep learners today."}
          </p>
        </div>

        <div className="p-8">
          <div className="flex bg-slate-100 p-1 rounded-xl mb-8">
            <button
              onClick={() => {
                setView("login")
                setError("")
                setSuccessMessage("")
                setShowResendEmail(false)
              }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${view === "login" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Log In
            </button>
            <button
              onClick={() => {
                setView("signup")
                setError("")
                setSuccessMessage("")
                setShowResendEmail(false)
              }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${view === "signup" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {successMessage && (
              <div className="bg-green-50 border border-green-100 text-green-700 text-xs p-3 rounded-xl font-medium animate-in slide-in-from-top-1 flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{successMessage}</span>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-100 text-red-600 text-xs p-3 rounded-xl font-medium animate-in slide-in-from-top-1">
                {error}
              </div>
            )}

            {showResendEmail && (
              <button
                type="button"
                onClick={handleResendConfirmation}
                disabled={loading}
                className="w-full py-2.5 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl font-semibold text-sm hover:bg-amber-100 active:scale-[0.98] transition-all disabled:opacity-50 animate-in slide-in-from-top-1"
              >
                Resend Confirmation Email
              </button>
            )}

            {!isSupabaseConfigured && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 animate-in fade-in">
                <div className="flex gap-3">
                  <div className="text-amber-500 mt-0.5">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-amber-900 text-sm mb-1">Setup Required</h3>
                    <p className="text-xs text-amber-700 leading-relaxed mb-2">
                      To enable authentication, please add your Supabase credentials:
                    </p>
                    <ul className="text-xs text-amber-700 space-y-1 list-disc list-inside">
                      <li>
                        Click <strong>Vars</strong> in the left sidebar
                      </li>
                      <li>
                        Add <code className="bg-amber-100 px-1 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_URL</code>
                      </li>
                      <li>
                        Add <code className="bg-amber-100 px-1 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {view === "signup" && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
                placeholder="you@example.com"
              />
            </div>

            <PasswordInput label="Password" value={password} onChange={setPassword} placeholder="••••••••" required />

            {view === "signup" && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <PasswordInput
                  label="Confirm Password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="••••••••"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isSupabaseConfigured}
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 mt-2"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Processing...</span>
                </div>
              ) : view === "login" ? (
                "Log In"
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase font-bold text-slate-400">
              <span className="bg-white px-2">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={!isSupabaseConfigured}
            className="w-full py-3.5 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-slate-50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    </div>
  )
}
