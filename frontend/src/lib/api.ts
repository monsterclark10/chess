import type { ChatResponse, ChatRequest, UserProfile } from "./types"

const API_BASE_URL =
  (typeof window !== "undefined" ? process.env.NEXT_PUBLIC_API_BASE_URL : "") || "http://localhost:3001"

let abortController: AbortController | null = null

interface TrinityAnalysisRequest {
  fen: string;
  userProfile?: UserProfile;
  bestMove: string;
  score: number;
}

interface TrinityAnalysisResponse {
  content: string;
  insight: string;
  errorAnalysis: string;
}

function mockChatResponse(text: string): ChatResponse {
  return {
    content: `I hear you: "${text}". That's an interesting perspective. Let me analyze that for your next move.`,
    insight: "Technical note: Your position has a weak queenside pawn. Consider reinforcing it.",
  }
}

export async function getTrinityAnalysis(request: TrinityAnalysisRequest): Promise<TrinityAnalysisResponse> {
  if (abortController) {
    abortController.abort()
  }

  abortController = new AbortController()
  const startTime = performance.now()

  try {
    const response = await fetch(`${API_BASE_URL}/move`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
      signal: abortController.signal,
    })

    const endTime = performance.now()
    console.log(`[v0] Trinity API call took ${Math.round(endTime - startTime)}ms`)

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || "Trinity analysis failed")
    }

    return await response.json()
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Move cancelled")
    }
    throw err
  } finally {
    abortController = null
  }
}

export async function sendAnalysisToGemini(request: TrinityAnalysisRequest): Promise<TrinityAnalysisResponse> {
  if (abortController) {
    abortController.abort()
  }

  abortController = new AbortController()
  const startTime = performance.now()

  try {
    const response = await fetch(`${API_BASE_URL}/analyze-psychology`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
      signal: abortController.signal,
    })

    const endTime = performance.now()
    console.log(`[v0] Gemini Psychology API call took ${Math.round(endTime - startTime)}ms`)

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || "Gemini psychology analysis failed")
    }

    return await response.json()
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error("Move cancelled")
    }
    throw err
  } finally {
    abortController = null
  }
}


export async function sendChat(request: ChatRequest): Promise<ChatResponse> {
  if (abortController) {
    abortController.abort()
  }

  abortController = new AbortController()

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
      signal: abortController.signal,
    })

    if (!response.ok) {
      const data = await response.json()
      throw new Error(data.error || "Chat failed")
    }

    return await response.json()
  } catch (err) {
    // If backend is offline, use mock
    if (err instanceof Error && err.message.includes("Failed to fetch")) {
      console.log("[v0] Backend offline, using mock chat response")
      await new Promise((resolve) => setTimeout(resolve, 1000))
      return mockChatResponse(request.text)
    }
    throw err
  } finally {
    abortController = null
  }
}

export function cancelRequest(): void {
  if (abortController) {
    abortController.abort()
    abortController = null
  }
}
