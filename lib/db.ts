"use server"

import { createClient } from "@/lib/supabase/server"
import type { Session, Quiz, Settings, Difficulty } from "@/types"
import { logger } from "@/utils/logger"
import { DEFAULT_SETTINGS } from "@/constants"

// Sessions
export async function getSessions(userId: string): Promise<Session[]> {
  const supabase = await createClient()

  logger.info("Fetching sessions", "DB", { userId })

  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("user_id", userId)
    .order("last_activity_at", { ascending: false })

  if (error) {
    logger.error("Failed to fetch sessions", "DB", error)
    throw new Error("Failed to load sessions")
  }

  // Transform from snake_case DB to camelCase app format
  return (
    data?.map((row) => ({
      sessionId: row.session_id,
      userId: row.user_id,
      topic: row.topic,
      createdAt: row.created_at,
      lastActivityAt: row.last_activity_at,
      status: row.status,
      transcript: row.transcript || [],
      aiSummary: row.ai_summary || "",
    })) || []
  )
}

export async function saveSession(session: Session): Promise<void> {
  const supabase = await createClient()

  logger.info("Saving session", "DB", { sessionId: session.sessionId })

  const { error } = await supabase.from("sessions").upsert(
    {
      session_id: session.sessionId,
      user_id: session.userId,
      topic: session.topic,
      created_at: session.createdAt,
      last_activity_at: session.lastActivityAt,
      status: session.status,
      transcript: session.transcript,
      ai_summary: session.aiSummary,
    },
    { onConflict: "session_id" },
  )

  if (error) {
    logger.error("Failed to save session", "DB", error)
    throw new Error("Failed to save session")
  }
}

export async function deleteSession(sessionId: string, userId: string): Promise<void> {
  const supabase = await createClient()

  logger.info("Deleting session", "DB", { sessionId })

  // Delete associated quizzes first
  await supabase.from("quizzes").delete().eq("session_id", sessionId).eq("user_id", userId)

  // Delete session
  const { error } = await supabase.from("sessions").delete().eq("session_id", sessionId).eq("user_id", userId)

  if (error) {
    logger.error("Failed to delete session", "DB", error)
    throw new Error("Failed to delete session")
  }
}

// Quizzes
export async function getQuizzes(userId: string): Promise<Quiz[]> {
  const supabase = await createClient()

  logger.info("Fetching quizzes", "DB", { userId })

  const { data, error } = await supabase
    .from("quizzes")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) {
    logger.error("Failed to fetch quizzes", "DB", error)
    throw new Error("Failed to load quizzes")
  }

  return (
    data?.map((row) => ({
      quizId: row.quiz_id,
      sessionId: row.session_id,
      status: row.status,
      config: row.config,
      questions: row.questions || [],
      score: row.score,
      createdAt: row.created_at,
      passedAt: row.passed_at,
    })) || []
  )
}

export async function saveQuiz(quiz: Quiz, userId: string): Promise<void> {
  const supabase = await createClient()

  logger.info("Saving quiz", "DB", { quizId: quiz.quizId })

  const { error } = await supabase.from("quizzes").upsert(
    {
      quiz_id: quiz.quizId,
      session_id: quiz.sessionId,
      user_id: userId,
      status: quiz.status,
      config: quiz.config,
      questions: quiz.questions,
      score: quiz.score,
      created_at: quiz.createdAt,
      passed_at: quiz.passedAt,
    },
    { onConflict: "quiz_id" },
  )

  if (error) {
    logger.error("Failed to save quiz", "DB", error)
    throw new Error("Failed to save quiz")
  }
}

// Settings
export async function getSettings(userId: string): Promise<Settings> {
  const supabase = await createClient()

  logger.info("Fetching settings", "DB", { userId })

  const { data, error } = await supabase.from("settings").select("*").eq("user_id", userId).single()

  if (error && error.code !== "PGRST116") {
    // PGRST116 = no rows returned
    logger.error("Failed to fetch settings", "DB", error)
  }

  if (!data) {
    // Return default settings if none exist
    return {
      userId,
      strictModeDefault: DEFAULT_SETTINGS.strictModeDefault,
      quizLengthDefault: DEFAULT_SETTINGS.quizLengthDefault,
      timerDefault: DEFAULT_SETTINGS.timerDefault,
      difficultyDefault: DEFAULT_SETTINGS.difficultyDefault as Difficulty,
      triggerThreshold: DEFAULT_SETTINGS.triggerThreshold,
      debugMode: false,
    }
  }

  return {
    userId: data.user_id,
    strictModeDefault: data.strict_mode_default,
    quizLengthDefault: data.quiz_length_default,
    timerDefault: data.timer_default,
    difficultyDefault: data.difficulty_default as Difficulty,
    triggerThreshold: data.trigger_threshold,
    debugMode: data.debug_mode,
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  const supabase = await createClient()

  logger.info("Saving settings", "DB", { userId: settings.userId })

  const { error } = await supabase.from("settings").upsert({
    user_id: settings.userId,
    strict_mode_default: settings.strictModeDefault,
    quiz_length_default: settings.quizLengthDefault,
    timer_default: settings.timerDefault,
    difficulty_default: settings.difficultyDefault,
    trigger_threshold: settings.triggerThreshold,
    debug_mode: settings.debugMode,
  })

  if (error) {
    logger.error("Failed to save settings", "DB", error)
    throw new Error("Failed to save settings")
  }
}

// Get user profile
export async function getUserProfile(userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single()

  if (error) {
    logger.error("Failed to fetch profile", "DB", error)
    return null
  }

  return data
}
