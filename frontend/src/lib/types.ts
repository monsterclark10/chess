export interface UserProfile {
  // Display name for the player
  name?: string

  // Goals represented as a list so they can be edited and shown as tags
  goals: string[]

  // Optional detected tendencies or notes (kept as list for richer analysis)
  tendencies?: string[]

  skillLevel?: "beginner" | "intermediate" | "advanced"
}

export interface Message {
  role: "user" | "opponent" | "coach" | "psychology"
  content: string
  timestamp: number
}

export interface MoveResponse {
  bestMove: string
  stockfishScore: number // e.g., +1.5

  // The Trinity Personality Output:
  content: string // The Opponent Voice (conversational, taunting)
  insight: string // The Coach/Analyst Voice (technical)
  errorAnalysis?: string // e.g. "Simulated Bias: Tunnel Vision"
  newTendency?: string // e.g. "Observed: Plays too fast"
}

export interface ChatRequest {
  text: string
  fen: string
  userProfile?: UserProfile
}

export interface ChatResponse {
  content: string
  insight: string
}
