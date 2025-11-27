"use client"

import type React from "react"
import type { AnalysisResponse } from "../lib/api"
import { formatScore, getEvaluationBarColor, calculateBarWidth } from "../lib/format"

interface AnalysisPanelProps {
  analysis: AnalysisResponse | null
  error: string | null
  onMoveClick?: (move: string) => void
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, error, onMoveClick }) => {
  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="font-semibold text-red-900 mb-2">Error</h3>
        <p className="text-sm text-red-800">{error}</p>
      </div>
    )
  }

  if (!analysis) {
    return (
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-gray-600 text-sm">
        No analysis yet. Click "Analyze" to get started.
      </div>
    )
  }

  const barWidth = calculateBarWidth(analysis.score)

  return (
    <div className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow-md">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Best Move</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold font-mono text-blue-600">{analysis.bestMove}</span>
          <span className="text-lg font-semibold text-gray-900">{formatScore(analysis.score)}</span>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Evaluation Bar</h3>
        <div className="w-full h-8 bg-gray-200 rounded overflow-hidden relative border border-gray-300">
          <div
            className={`h-full ${getEvaluationBarColor(analysis.score)} transition-all duration-300`}
            style={{ width: `${barWidth}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xs font-bold text-gray-900 drop-shadow">{formatScore(analysis.score)}</span>
          </div>
        </div>
      </div>

      {analysis.candidateMoves.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Candidate Moves</h3>
          <div className="flex flex-col gap-1 max-h-32 overflow-y-auto">
            {analysis.candidateMoves.map((candidate, idx) => (
              <button
                key={idx}
                onClick={() => onMoveClick?.(candidate.move)}
                className="text-left px-3 py-2 rounded bg-gray-50 hover:bg-blue-100 border border-gray-200 transition-colors"
              >
                <span className="font-mono font-semibold text-gray-900">{candidate.move}</span>
                <span className="float-right text-sm text-gray-700">{formatScore(candidate.score)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {analysis.explanation && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Explanation</h3>
          <p className="text-sm text-gray-700 leading-relaxed max-h-48 overflow-y-auto">{analysis.explanation}</p>
        </div>
      )}
    </div>
  )
}
