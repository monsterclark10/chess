"use client"

import React, { useState, useCallback } from "react"
import type { UserProfile } from "./lib/types"
import { Chess } from "chess.js"
import { ChessBoard } from "./components/ChessBoard"
import { CognitiveInterface } from "./components/CognitiveInterface"

const STARTING_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"

export default function App() {
  const [fen, setFen] = useState(STARTING_FEN)
  const [isThinking, setIsThinking] = useState(false)

  // Ensure a fully-initialized profile exists before the first backend call
  // Use arrays for goals/tendencies so the UI can show/edit multiple tags
  const [profile, setProfile] = useState<UserProfile>({ name: "Player", goals: ["Play Accurately"], tendencies: [] })

  // Synchronous onDrop handler for basic move validation
  function onDrop(sourceSquare: string, targetSquare: string): boolean {
    const gameCopy = new Chess(fen)
    const moveSpec = { from: sourceSquare, to: targetSquare, promotion: "q" }
    
    try {
      const result = gameCopy.move(moveSpec)
      if (result === null) {
        return false // Illegal move
      }
    } catch (e) {
      return false // Illegal move
    }

    const newFen = gameCopy.fen()
    setFen(newFen)
    try {
      localStorage.setItem("chess-last-fen", newFen)
    } catch {}
    
    return true
  }

  // Load persisted FEN
  React.useEffect(() => {
    const savedFen = localStorage.getItem("chess-last-fen")
    if (savedFen) {
      try {
        new Chess(savedFen)
        setFen(savedFen)
      } catch {
        // Invalid, use default
      }
    }
  }, [])

  return (
    <div className="w-screen h-screen bg-slate-950 p-4">
      <div className="h-full flex flex-col gap-4 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-2">
          <h1 className="text-3xl font-bold text-slate-100">Cognitive Chess Trainer</h1>
          <p className="text-sm text-slate-400">AI-powered interactive chess analysis with Trinity Engine</p>
        </div>

        {/* Main Content: 65% board left, 35% cognitive interface right */}
        <div className="flex-1 flex gap-4 overflow-hidden">
          {/* Left: Chessboard (65%) */}
          <div className="w-8/12 overflow-auto">
            <ChessBoard fen={fen} onDrop={onDrop} disabled={isThinking} />
          </div>

          {/* Right: Cognitive Interface (35%) */}
          <div className="w-4/12 overflow-auto">
            <CognitiveInterface
              fen={fen}
              userProfile={profile}
              onProfileUpdate={setProfile}
              isThinking={isThinking}
              setIsThinking={setIsThinking}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
