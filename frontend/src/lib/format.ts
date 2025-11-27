export function formatScore(score: number): string {
  if (Math.abs(score) >= 10000) {
    const mateIn = Math.ceil(Math.abs(score) / 100)
    return score > 0 ? `Mate +${mateIn}` : `Mate -${mateIn}`
  }
  return `${score > 0 ? "+" : ""}${(score / 100).toFixed(2)}`
}

export function getLANNotation(move: string): string {
  // move is already in LAN format from backend (e.g., "e2e4")
  return move
}

export function getSANNotation(move: string): string {
  // Basic conversion - backend should provide this
  // For now, return the LAN move as-is
  return move
}

export function getEvaluationColor(score: number): string {
  if (score > 300) return "text-green-600"
  if (score > 50) return "text-green-500"
  if (score < -300) return "text-red-600"
  if (score < -50) return "text-red-500"
  return "text-gray-600"
}

export function getEvaluationBarColor(score: number): string {
  if (score > 300) return "bg-green-600"
  if (score > 50) return "bg-green-500"
  if (score < -300) return "bg-red-600"
  if (score < -50) return "bg-red-500"
  return "bg-gray-400"
}

export function calculateBarWidth(score: number): number {
  // Map score to 0-100 where 0 = -500 cp, 100 = +500 cp
  const normalized = Math.max(-500, Math.min(500, score))
  return ((normalized + 500) / 1000) * 100
}
