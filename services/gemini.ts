// This file now runs only on the server
import { GoogleGenAI, Type } from "@google/genai"
import type { Message, Question, Difficulty } from "../types"

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" })

function isRetryableError(err: any): boolean {
  const status = err?.status ?? err?.error?.code
  const statusText = err?.error?.status
  return status === 503 || status === 429 || statusText === "UNAVAILABLE" || statusText === "RESOURCE_EXHAUSTED"
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3, baseDelayMs = 1000): Promise<T> {
  let lastError: any
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      return await fn()
    } catch (err) {
      lastError = err
      if (!isRetryableError(err) || attempt === retries - 1) {
        throw err
      }
      const delay = baseDelayMs * 2 ** attempt
      await new Promise((resolve) => setTimeout(resolve, delay))
    }
  }
  throw lastError
}

export async function getChatResponse(
  transcript: Message[],
  systemInstruction: string,
  onStream?: (text: string) => void,
) {
  const model = "gemini-3-flash-preview"

  const contents = transcript.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
  }))

  if (onStream) {
    const stream = await withRetry(() =>
      ai.models.generateContentStream({
        model,
        contents,
        config: { systemInstruction },
      }),
    )
    let fullText = ""
    for await (const chunk of stream) {
      const text = chunk.text || ""
      fullText += text
      onStream(text)
    }
    return fullText
  } else {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model,
        contents,
        config: { systemInstruction },
      }),
    )
    return response.text || ""
  }
}

export async function generateQuiz(
  topic: string,
  transcript: Message[],
  numQuestions: number,
  difficulty: Difficulty,
): Promise<Question[]> {
  const model = "gemini-3-flash-preview"

  const prompt = `Based on the following chat transcript about "${topic}", generate a ${difficulty} difficulty quiz with ${numQuestions} questions.
  Return the quiz as a JSON array of objects.
  Each object MUST have:
  - id: a unique string
  - text: the question text
  - choices: an array of exactly 4 strings
  - correctIndex: the index (0-3) of the correct answer
  - explanation: a short explanation of why it is correct.

  Transcript:
  ${transcript.map((m) => `${m.role}: ${m.text}`).join("\n")}
  `

  const response = await withRetry(() =>
    ai.models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              choices: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                minItems: 4,
                maxItems: 4,
              },
              correctIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
            },
            required: ["id", "text", "choices", "correctIndex", "explanation"],
          },
        },
      },
    }),
  )

  try {
    const data = JSON.parse(response.text || "[]")
    return data.map((q: any) => ({ ...q, attemptsCount: 0 }))
  } catch (err) {
    console.error("Failed to parse quiz JSON", err)
    throw new Error("Failed to generate quiz questions.")
  }
}

export async function generateSummary(topic: string, transcript: Message[]): Promise<string> {
  const prompt = `Summarize the key concepts learned so far about "${topic}" based on this chat. Keep it concise (2-3 sentences).
  Transcript:
  ${transcript.map((m) => `${m.role}: ${m.text}`).join("\n")}`

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    }),
  )

  return response.text || "Topic under discussion."
}
