"use server"

import { createClient } from "@/lib/supabase/server"
import { createClient as createBrowserClient } from "@/lib/supabase/client"
import { logger } from "@/utils/logger"
import { redirect } from "next/navigation"

export async function signUp(displayName: string, email: string, password: string) {
  try {
    const supabase = await createClient()

    logger.info("Sign up attempt", "AUTH", { email })

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${process.env.NEXT_PUBLIC_APP_URL || ""}/app`,
        data: {
          display_name: displayName,
        },
      },
    })

    if (error) {
      logger.error("Sign up failed", "AUTH", error)
      throw new Error(error.message)
    }

    logger.info("Sign up successful", "AUTH", { userId: data.user?.id })
    return data
  } catch (error) {
    logger.error("Sign up error", "AUTH", error)
    throw error
  }
}

export async function signIn(email: string, password: string) {
  try {
    const supabase = await createClient()

    logger.info("Sign in attempt", "AUTH", { email })

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      if (error.message.includes("Email not confirmed") || error.message.includes("email_not_confirmed")) {
        logger.error("Sign in failed - email not confirmed", "AUTH", error)
        throw new Error(
          "Please confirm your email address before signing in. Check your inbox for the confirmation link.",
        )
      }
      logger.error("Sign in failed", "AUTH", error)
      throw new Error(error.message)
    }

    logger.info("Sign in successful", "AUTH", { userId: data.user?.id })
    return data
  } catch (error) {
    logger.error("Sign in error", "AUTH", error)
    throw error
  }
}

export async function signOut() {
  try {
    const supabase = await createClient()

    logger.info("Sign out attempt", "AUTH")

    const { error } = await supabase.auth.signOut()

    if (error) {
      logger.error("Sign out failed", "AUTH", error)
      throw new Error(error.message)
    }

    logger.info("Sign out successful", "AUTH")
    redirect("/")
  } catch (error) {
    logger.error("Sign out error", "AUTH", error)
    throw error
  }
}

export async function getUser() {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error) {
      // Only log if it's not just "no session" but an actual error
      if (error.message && !error.message.includes("session") && !error.message.includes("JWT")) {
        logger.error("Get user failed", "AUTH", error)
      }
      return null
    }

    return user
  } catch (error) {
    // If Supabase is not configured, silently return null (not an error state)
    const errorMessage = error instanceof Error ? error.message : String(error)
    if (errorMessage.includes("Supabase credentials not configured")) {
      // This is expected when Supabase isn't set up yet - don't log as error
      return null
    }

    // Only log unexpected errors
    logger.error("Get user error - Supabase may not be configured", "AUTH", error)
    return null
  }
}

// Client-side Google OAuth
export async function signInWithGoogle() {
  const supabase = createBrowserClient()

  if (!supabase) {
    throw new Error("Supabase is not configured. Please add your credentials to environment variables.")
  }

  logger.info("Google sign in attempt", "AUTH")

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${window.location.origin}/app`,
    },
  })

  if (error) {
    logger.error("Google sign in failed", "AUTH", error)
    throw new Error(error.message)
  }

  return data
}

export async function resendConfirmationEmail(email: string) {
  try {
    const supabase = await createClient()

    logger.info("Resend confirmation email attempt", "AUTH", { email })

    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    })

    if (error) {
      logger.error("Resend confirmation failed", "AUTH", error)
      throw new Error(error.message)
    }

    logger.info("Confirmation email resent", "AUTH", { email })
    return { success: true }
  } catch (error) {
    logger.error("Resend confirmation error", "AUTH", error)
    throw error
  }
}
