"use client"

import type React from "react"
import { useState, useEffect } from "react"

export type AnalysisStyle = "calm" | "tactical" | "aggressive" | "punishing-impulsivity"

interface ControlsPanelProps {
  fen: string
  onFenChange: (fen: string) => void
  onAnalyze: (style: AnalysisStyle, depth: number, multipv: number) => void
  isLoading?: boolean
  onCancel?: () => void
  latency?: number
}

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  fen,
  onFenChange,
  onAnalyze,
  isLoading = false,
  onCancel,
  latency,
}) => {
  const [style, setStyle] = useState<AnalysisStyle>("calm")
  const [depth, setDepth] = useState(10)
  const [multipv, setMultipv] = useState(1)

  useEffect(() => {
    // Persist preferences
    localStorage.setItem("chess-style", style)
    localStorage.setItem("chess-depth", depth.toString())
    localStorage.setItem("chess-multipv", multipv.toString())
  }, [style, depth, multipv])

  useEffect(() => {
    // Load persisted preferences on mount
    const savedStyle = localStorage.getItem("chess-style") as AnalysisStyle | null
    const savedDepth = localStorage.getItem("chess-depth")
    const savedMultipv = localStorage.getItem("chess-multipv")

    if (savedStyle) setStyle(savedStyle)
    if (savedDepth) setDepth(Number.parseInt(savedDepth, 10))
    if (savedMultipv) setMultipv(Number.parseInt(savedMultipv, 10))
  }, [])

  const handleAnalyze = () => {
    onAnalyze(style, depth, multipv)
  }

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md h-full">
      <h2 className="text-xl font-bold text-gray-900">Analysis</h2>

      <div className="flex flex-col gap-2">
        <label htmlFor="fen-input" className="text-sm font-semibold text-gray-700">
          FEN Position
        </label>
        <textarea
          id="fen-input"
          value={fen}
          onChange={(e) => onFenChange(e.target.value)}
          className="p-2 text-sm border border-gray-300 rounded font-mono bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
          disabled={isLoading}
          placeholder="Paste FEN here..."
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="style-select" className="text-sm font-semibold text-gray-700">
          Analysis Style
        </label>
        <select
          id="style-select"
          value={style}
          onChange={(e) => setStyle(e.target.value as AnalysisStyle)}
          disabled={isLoading}
          className="p-2 border border-gray-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="calm">Calm</option>
          <option value="tactical">Tactical</option>
          <option value="aggressive">Aggressive</option>
          <option value="punishing-impulsivity">Punishing Impulsivity</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <label htmlFor="depth-slider" className="text-sm font-semibold text-gray-700">
            Depth
          </label>
          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{depth}</span>
        </div>
        <input
          id="depth-slider"
          type="range"
          min="1"
          max="20"
          value={depth}
          onChange={(e) => setDepth(Number.parseInt(e.target.value, 10))}
          disabled={isLoading}
          className="w-full cursor-pointer"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <label htmlFor="multipv-slider" className="text-sm font-semibold text-gray-700">
            MultiPV
          </label>
          <span className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">{multipv}</span>
        </div>
        <input
          id="multipv-slider"
          type="range"
          min="1"
          max="3"
          value={multipv}
          onChange={(e) => setMultipv(Number.parseInt(e.target.value, 10))}
          disabled={isLoading}
          className="w-full cursor-pointer"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700 disabled:bg-gray-400"
          aria-label="Analyze position"
        >
          {isLoading ? "Analyzing..." : "Analyze"}
        </button>
        {isLoading && (
          <button
            onClick={onCancel}
            className="px-4 py-2 bg-red-600 text-white font-semibold rounded hover:bg-red-700"
            aria-label="Cancel analysis"
          >
            Cancel
          </button>
        )}
      </div>

      {latency !== undefined && <div className="text-xs text-gray-600 text-center">Response time: {latency}ms</div>}
    </div>
  )
}
