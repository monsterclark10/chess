"use client"

import type React from "react"
import { useState, useEffect } from "react"

export interface HistoryEntry {
  id: string
  fen: string
  timestamp: number
  style: string
}

interface HistoryPanelProps {
  onLoadPosition: (fen: string) => void
  currentFen: string
}

const MAX_HISTORY = 100

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ onLoadPosition, currentFen }) => {
  const [history, setHistory] = useState<HistoryEntry[]>([])

  useEffect(() => {
    // Load history from localStorage
    const saved = localStorage.getItem("chess-history")
    if (saved) {
      try {
        setHistory(JSON.parse(saved))
      } catch {
        setHistory([])
      }
    }
  }, [])

  useEffect(() => {
    // Add current FEN to history
    const newEntry: HistoryEntry = {
      id: Date.now().toString(),
      fen: currentFen,
      timestamp: Date.now(),
      style: "position",
    }

    setHistory((prev) => {
      const filtered = prev.filter((e) => e.fen !== currentFen)
      const updated = [newEntry, ...filtered].slice(0, MAX_HISTORY)
      localStorage.setItem("chess-history", JSON.stringify(updated))
      return updated
    })
  }, [currentFen])

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem("chess-history")
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
  }

  return (
    <div className="flex flex-col gap-2 p-4 bg-white rounded-lg shadow-md h-full">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold text-gray-700">History</h3>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="text-xs text-red-600 hover:text-red-800 font-semibold"
            aria-label="Clear history"
          >
            Clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto space-y-1">
        {history.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-4">No history yet</p>
        ) : (
          history.map((entry) => (
            <button
              key={entry.id}
              onClick={() => onLoadPosition(entry.fen)}
              className="w-full text-left px-2 py-2 text-xs rounded bg-gray-50 hover:bg-blue-100 border border-gray-200 transition-colors truncate"
              title={entry.fen}
            >
              <div className="font-mono text-gray-900 truncate">{entry.fen}</div>
              <div className="text-gray-500 text-xs">{formatDate(entry.timestamp)}</div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
