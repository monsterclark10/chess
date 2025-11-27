"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { MessageCircle, Settings, User } from "lucide-react"
import type { Message } from "../lib/types"
import { sendAnalysisToGemini, sendChat } from "../lib/api"
import type { UserProfile } from "../lib/types"
import { stockfishService } from "../lib/stockfish"

interface CognitiveInterfaceProps {
  fen: string
  userProfile?: UserProfile
  onProfileUpdate?: (newProfile: UserProfile) => void
  isThinking: boolean
  setIsThinking: (isThinking: boolean) => void
}

export const CognitiveInterface: React.FC<CognitiveInterfaceProps> = ({
  fen,
  userProfile,
  onProfileUpdate,
  isThinking: isLoading,
  setIsThinking: setIsLoading,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "opponent",
      content: "Welcome to Trinity. I am ready to analyze your position. Make your move.",
      timestamp: Date.now(),
    },
  ])
  const [chatInput, setChatInput] = useState("")
  const [depth, setDepth] = useState(15)
  const [multiPV, setMultiPV] = useState(1)
  const [newGoalInput, setNewGoalInput] = useState("")
  const [showTechnicalSettings, setShowTechnicalSettings] = useState(false)
  const [showProfileSettings, setShowProfileSettings] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendChat = async () => {
    if (!chatInput.trim() || isLoading) return

    const userMessage: Message = {
      role: "user",
      content: chatInput,
      timestamp: Date.now(),
    }

    setMessages((prev) => [...prev, userMessage])
    setChatInput("")
    setIsLoading(true)

    try {
      const response = await sendChat({ text: chatInput, fen, userProfile })

      const opponentMessage: Message = {
        role: "opponent",
        content: response.content,
        timestamp: Date.now(),
      }

      const coachMessage: Message = {
        role: "coach",
        content: response.insight,
        timestamp: Date.now() + 1,
      }

      setMessages((prev) => [...prev, opponentMessage, coachMessage])
    } catch (err) {
      const errorMessage: Message = {
        role: "opponent",
        content: `Error: ${err instanceof Error ? err.message : "Unknown error"}`,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleRequestAnalysis = async () => {
    if (isLoading) return;

    setIsLoading(true);
    setMessages((prev) => [
      ...prev,
      {
        role: "opponent",
        content: "Running local Stockfish analysis...",
        timestamp: Date.now(),
      },
    ]);

    try {
      // 1. Get analysis from the local Stockfish engine.
      const { bestMove, score } = await stockfishService.getBestMove(fen, depth);

      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        if (lastMessage.role === "opponent") {
          lastMessage.content = `Stockfish suggests: ${bestMove} (Score: ${score}). Now getting Gemini analysis...`;
        }
        return newMessages;
      });

      // 2. Send the analysis to the Gemini backend for psychological insights.
      const geminiResponse = await sendAnalysisToGemini({
        fen,
        userProfile,
        bestMove,
        score,
      });

      // 3. Update the UI with the multi-layered response.
      const messagesToAdd: Message[] = [];

      if (geminiResponse.insight) {
        messagesToAdd.push({
          role: "coach",
          content: geminiResponse.insight,
          timestamp: Date.now() + 1,
        });
      }
      
      if (geminiResponse.errorAnalysis) {
        messagesToAdd.push({
          role: "psychology",
          content: geminiResponse.errorAnalysis,
          timestamp: Date.now() + 2,
        });
      }

      setMessages((prev) => {
        const newMessages = [...prev];
        const lastMessage = newMessages[newMessages.length - 1];
        if (lastMessage.role === "opponent") {
          lastMessage.content = geminiResponse.content;
        }
        return [...newMessages, ...messagesToAdd];
      });

    } catch (err) {
      const errorMessage: Message = {
        role: "opponent",
        content: `Error during analysis: ${err instanceof Error ? err.message : "Unknown error"}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if(lastMessage.role === 'opponent') {
              // Replace the "Running analysis..." message with the error.
              lastMessage.content = errorMessage.content;
              return newMessages;
          }
          return [...prev, errorMessage];
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-lg overflow-hidden shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <h2 className="text-lg font-bold text-slate-100">TRINITY ENGINE</h2>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setShowTechnicalSettings(!showTechnicalSettings)}
            className="p-2 hover:bg-slate-800 rounded transition-colors"
            title="Technical Settings"
          >
            <Settings className="w-4 h-4 text-slate-400" />
          </button>
          <button
            onClick={() => setShowProfileSettings(!showProfileSettings)}
            className="p-2 hover:bg-slate-800 rounded transition-colors"
            title="Profile Settings"
          >
            <User className="w-4 h-4 text-slate-400" />
          </button>
        </div>
      </div>

      {showTechnicalSettings && (
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-400">Depth: {depth}</label>
            <input
              type="range"
              min="1"
              max="20"
              value={depth}
              onChange={(e) => setDepth(Number(e.target.value))}
              className="w-full h-1 bg-slate-700 rounded cursor-pointer"
            />
          </div>
        </div>
      )}

      {showProfileSettings && (
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-900 space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-400">Goals</label>
              <div className="mt-2 flex gap-2 flex-wrap">
                {(userProfile?.goals ?? []).map((g, i) => (
                  <div key={i} className="bg-indigo-700 text-white px-2 py-1 rounded-full flex items-center gap-2 text-xs">
                    <span>{g}</span>
                    <button
                      aria-label={`Remove goal ${g}`}
                      className="px-1 rounded hover:bg-indigo-600"
                      onClick={() => {
                        const updatedGoals = (userProfile?.goals ?? []).filter((_, idx) => idx !== i)
                        const newProfile = { ...(userProfile ?? { name: "Player", goals: [], tendencies: [] }), goals: updatedGoals }
                        onProfileUpdate?.(newProfile)
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  value={newGoalInput}
                  onChange={(e) => setNewGoalInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault()
                      const trimmed = newGoalInput.trim()
                      if (!trimmed) return
                      const updatedGoals = [...(userProfile?.goals ?? []), trimmed]
                      const newProfile = { ...(userProfile ?? { name: "Player", goals: [], tendencies: [] }), goals: updatedGoals }
                      onProfileUpdate?.(newProfile)
                      setNewGoalInput("")
                    }
                  }}
                  placeholder="Add a new goal and press Enter"
                  className="flex-1 bg-slate-800 text-slate-100 rounded px-3 py-2 text-sm border border-slate-700"
                />
                <button
                  onClick={() => {
                    const trimmed = newGoalInput.trim()
                    if (!trimmed) return
                    const updatedGoals = [...(userProfile?.goals ?? []), trimmed]
                    const newProfile = { ...(userProfile ?? { name: "Player", goals: [], tendencies: [] }), goals: updatedGoals }
                    onProfileUpdate?.(newProfile)
                    setNewGoalInput("")
                  }}
                  className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400">Detected Tendencies (read-only)</label>
              <div className="mt-1 text-xs text-slate-400">
                {userProfile?.tendencies && userProfile.tendencies.length > 0 ? (
                  <div className="flex gap-2 flex-wrap">
                    {userProfile.tendencies.map((t, i) => (
                      <div key={i} className="px-2 py-1 bg-amber-800 text-amber-100 rounded-full text-xs">{t}</div>
                    ))}
                  </div>
                ) : (
                  <span>No tendencies detected yet</span>
                )}
              </div>
            </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "user" && (
              <div className="max-w-xs bg-indigo-600 text-white rounded-lg px-3 py-2 text-sm">{msg.content}</div>
            )}
            {msg.role === "opponent" && (
              <div className="max-w-xs bg-slate-800 text-slate-100 rounded-lg px-3 py-2 text-sm border border-slate-700">
                {msg.content}
              </div>
            )}
            {msg.role === "coach" && (
              <div className="max-w-xs bg-emerald-950 text-emerald-100 rounded-lg px-3 py-2 text-sm border border-emerald-900">
                <span className="font-semibold text-xs text-emerald-300">Coach:</span> {msg.content}
              </div>
            )}
            {msg.role === "psychology" && (
              <div className="max-w-xs bg-amber-950 text-amber-100 rounded-lg px-3 py-2 text-sm border border-amber-900">
                <span className="font-semibold text-xs text-amber-400">Psychology:</span> {msg.content}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSendChat()
              }
            }}
            placeholder="Chat with Trinity..."
            disabled={isLoading}
            className="flex-1 bg-slate-800 text-slate-100 placeholder-slate-500 rounded px-3 py-2 text-sm border border-slate-700 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          />
          <button
            onClick={handleSendChat}
            disabled={isLoading || !chatInput.trim()}
            className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 text-white rounded text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={handleRequestAnalysis}
          disabled={isLoading}
          className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 text-white rounded font-semibold text-sm transition-colors"
        >
          {isLoading ? "Trinity is thinking..." : "Request Analysis"}
        </button>
      </div>
    </div>
  )
}
