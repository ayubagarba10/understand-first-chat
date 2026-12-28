"use server"

import { getChatResponse, generateQuiz, generateSummary } from "@/services/gemini"
import type { Message, Question, Difficulty } from "@/types"

export async function getChatResponseAction(transcript: Message[], systemInstruction: string): Promise<string> {
  return await getChatResponse(transcript, systemInstruction)
}

export async function generateQuizAction(
  topic: string,
  transcript: Message[],
  numQuestions: number,
  difficulty: Difficulty,
): Promise<Question[]> {
  return await generateQuiz(topic, transcript, numQuestions, difficulty)
}

export async function generateSummaryAction(topic: string, transcript: Message[]): Promise<string> {
  return await generateSummary(topic, transcript)
}
