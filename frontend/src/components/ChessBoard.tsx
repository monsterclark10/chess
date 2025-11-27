"use client"

import type React from "react"
import { Chessboard } from "react-chessboard"

interface ChessBoardProps {
  fen: string
  disabled?: boolean
  onDrop: (source: string, target: string) => boolean
}

export const ChessBoard: React.FC<ChessBoardProps> = ({ fen, onDrop, disabled = false }) => {
  return (
    <div className="chessboard-wrapper">
      <Chessboard position={fen} onPieceDrop={onDrop} arePiecesDraggable={!disabled} arePremovesAllowed={false} />
    </div>
  )
}
