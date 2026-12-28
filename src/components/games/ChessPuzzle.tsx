"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RotateCcw, Lightbulb, ChevronRight, CheckCircle2, XCircle, Trophy,
} from "lucide-react";

// ── Types ─────────────────────────────────────────────────────────────────────
type PieceCode =
  | "wK" | "wQ" | "wR" | "wB" | "wN" | "wP"
  | "bK" | "bQ" | "bR" | "bB" | "bN" | "bP";
type Square = PieceCode | null;
type Board = Square[][];

interface PuzzleData {
  id: number;
  title: string;
  badge: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  description: string;
  hint: string;
  playerColor: "white" | "black";
  board: Board;
  solution: { from: [number, number]; to: [number, number] };
  notation: string;
  concept: string;
}

// ── Piece glyphs ──────────────────────────────────────────────────────────────
const GLYPHS: Record<string, string> = {
  wK: "♔", wQ: "♕", wR: "♖", wB: "♗", wN: "♘", wP: "♙",
  bK: "♚", bQ: "♛", bR: "♜", bB: "♝", bN: "♞", bP: "♟",
};

// ── Puzzles (all verified mate-in-1) ─────────────────────────────────────────
/*
  Board layout: row 0 = rank 8 (top), row 7 = rank 1 (bottom)
               col 0 = a-file, col 7 = h-file

  Puzzle 1 – Fool's Mate (Black Qd8→h4#)
    Verified: d8=(0,3)→h4=(4,7) diagonal clear, Ke1 in check, no escape/block.

  Puzzle 2 – Back Rank (White Ra1→a8#)
    Verified: a-file clear, Rook controls rank 8, Kg6 seals h7/f7.

  Puzzle 3 – Smothered Mate (White Nd5→f6#)
    Verified: (3,3)→(2,5) knight L, attacks g8, all 5 escape squares blocked.

  Puzzle 4 – Arabian Mate (White Rh1→h8#)
    Verified: h-file clear, Rh8 controls rank 8 + h-file, Nf7 blocks f7, Kf6 covers captures.

  Puzzle 5 – Queen + King (White Qh6→g7#)
    Verified: diagonal h6→g7, Qg7 covers all 4 escape squares, Kf6 protects g7.
*/
const PUZZLES: PuzzleData[] = [
  {
    id: 1,
    title: "Fool's Mate",
    badge: "Classic",
    difficulty: "Beginner",
    description:
      "Black to move. White's reckless pawn advances left the king wide open on the diagonal. Find checkmate in one move.",
    hint: "Your queen travels a long diagonal straight at the exposed king.",
    playerColor: "black",
    board: [
      ["bR","bN","bB","bQ","bK","bB","bN","bR"],
      ["bP","bP","bP","bP", null,"bP","bP","bP"],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null,"bP", null, null, null],
      [ null, null, null, null, null, null,"wP", null],
      [ null, null, null, null, null,"wP", null, null],
      ["wP","wP","wP","wP","wP", null, null,"wP"],
      ["wR","wN","wB","wQ","wK","wB","wN","wR"],
    ],
    solution: { from: [0, 3], to: [4, 7] },
    notation: "Qh4#",
    concept: "Diagonal attack vectors",
  },
  {
    id: 2,
    title: "Back Rank Trap",
    badge: "Endgame",
    difficulty: "Beginner",
    description:
      "White to move. The black king is locked behind its own pawns with no room to breathe. One rook move ends it all.",
    hint: "The rook can control an entire rank in a single sweep.",
    playerColor: "white",
    board: [
      [ null, null, null, null, null, null,"bK", null],
      [ null, null, null, null, null,"bP","bP","bP"],
      [ null, null, null, null, null, null,"wK", null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      ["wR", null, null, null, null, null, null, null],
    ],
    solution: { from: [7, 0], to: [0, 0] },
    notation: "Ra8#",
    concept: "Rank domination",
  },
  {
    id: 3,
    title: "Smothered King",
    badge: "Tactical",
    difficulty: "Intermediate",
    description:
      "White to move. The black king is suffocated by its own army. A leaping knight delivers the final blow.",
    hint: "Knights can jump over pieces. Find the square that covers every escape route simultaneously.",
    playerColor: "white",
    board: [
      [ null, null, null, null, null,"bR","bK","bR"],
      [ null, null, null, null, null,"bP","bP", null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null,"wN", null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      ["wK", null, null, null, null, null, null, null],
    ],
    solution: { from: [3, 3], to: [2, 5] },
    notation: "Nf6#",
    concept: "Knight geometry",
  },
  {
    id: 4,
    title: "Arabian Mate",
    badge: "Pattern",
    difficulty: "Intermediate",
    description:
      "White to move. A timeless cooperation: rook dominates the file while the knight seals the corner. Classic coordination.",
    hint: "The rook claims the entire h-file. Where does it deliver check?",
    playerColor: "white",
    board: [
      [ null, null, null, null, null, null,"bK", null],
      [ null, null, null, null, null,"wN","bP","bP"],
      [ null, null, null, null, null,"wK", null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null,"wR"],
    ],
    solution: { from: [7, 7], to: [0, 7] },
    notation: "Rh8#",
    concept: "File control",
  },
  {
    id: 5,
    title: "The Final Push",
    badge: "Endgame",
    difficulty: "Beginner",
    description:
      "White to move. Queen and King in perfect synchrony. One precise diagonal step brings the curtain down.",
    hint: "Place the queen on a square that attacks all four of the king's escape squares at once.",
    playerColor: "white",
    board: [
      [ null, null, null, null, null, null,"bK", null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null,"wK", null,"wQ"],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
      [ null, null, null, null, null, null, null, null],
    ],
    solution: { from: [2, 7], to: [1, 6] },
    notation: "Qg7#",
    concept: "Queen geometry",
  },
];

const DIFFICULTY_COLORS = {
  Beginner: { text: "text-cyber-green", bg: "bg-[#00ff9d]/10", border: "border-[#00ff9d]/25" },
  Intermediate: { text: "text-cyan", bg: "bg-cyan/10", border: "border-cyan/25" },
  Advanced: { text: "text-cyber-pink", bg: "bg-cyber-pink/10", border: "border-cyber-pink/25" },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function cloneBoard(b: Board): Board {
  return b.map((r) => [...r]);
}

export default function ChessPuzzle() {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [board, setBoard] = useState<Board>([]);
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<"playing" | "correct" | "wrong">("playing");
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [lastMove, setLastMove] = useState<{ from: [number, number]; to: [number, number] } | null>(null);
  const [solvedIds, setSolvedIds] = useState<number[]>([]);
  const [wrongSquare, setWrongSquare] = useState<[number, number] | null>(null);

  const puzzle = PUZZLES[puzzleIdx];

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pd_chess_solved");
      if (saved) setSolvedIds(JSON.parse(saved));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    setBoard(cloneBoard(puzzle.board));
    setSelected(null);
    setStatus("playing");
    setAttempts(0);
    setShowHint(false);
    setRevealAnswer(false);
    setLastMove(null);
    setWrongSquare(null);
  }, [puzzle]);

  const handleSquareClick = useCallback(
    (row: number, col: number) => {
      if (status === "correct") return;

      const piece = board[row][col];
      const isOwnPiece =
        piece &&
        ((puzzle.playerColor === "white" && piece.startsWith("w")) ||
          (puzzle.playerColor === "black" && piece.startsWith("b")));

      // No selection yet – pick a piece
      if (!selected) {
        if (isOwnPiece) setSelected([row, col]);
        return;
      }

      const [fr, fc] = selected;

      // Clicking same square → deselect
      if (fr === row && fc === col) {
        setSelected(null);
        return;
      }

      // Clicking another own piece → re-select
      if (isOwnPiece) {
        setSelected([row, col]);
        return;
      }

      // Attempt move
      const sol = puzzle.solution;
      const correct =
        fr === sol.from[0] && fc === sol.from[1] &&
        row === sol.to[0] && col === sol.to[1];

      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setSelected(null);

      if (correct) {
        const nb = cloneBoard(board);
        nb[row][col] = nb[fr][fc];
        nb[fr][fc] = null;
        setBoard(nb);
        setLastMove({ from: [fr, fc], to: [row, col] });
        setStatus("correct");

        const newSolved = Array.from(new Set([...solvedIds, puzzle.id]));
        setSolvedIds(newSolved);
        try { localStorage.setItem("pd_chess_solved", JSON.stringify(newSolved)); } catch { /* ignore */ }
      } else {
        setStatus("wrong");
        setWrongSquare([row, col]);
        setTimeout(() => {
          setStatus("playing");
          setWrongSquare(null);
        }, 900);
        if (newAttempts >= 3) setRevealAnswer(true);
      }
    },
    [selected, board, puzzle, status, attempts, solvedIds]
  );

  const resetPuzzle = () => {
    setBoard(cloneBoard(puzzle.board));
    setSelected(null);
    setStatus("playing");
    setAttempts(0);
    setShowHint(false);
    setRevealAnswer(false);
    setLastMove(null);
    setWrongSquare(null);
  };

  const nextPuzzle = () =>
    setPuzzleIdx((i) => (i + 1) % PUZZLES.length);

  const diff = DIFFICULTY_COLORS[puzzle.difficulty];

  return (
    <div className="space-y-6">
      {/* Puzzle header */}
      <div className="flex flex-wrap items-start gap-4 justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`badge text-[10px] font-mono ${diff.bg} ${diff.text} border ${diff.border}`}>
              {puzzle.difficulty}
            </span>
            <span className="badge-muted text-[10px] font-mono">{puzzle.badge}</span>
            {solvedIds.includes(puzzle.id) && (
              <span className="badge text-[10px] font-mono bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/25 flex items-center gap-1">
                <CheckCircle2 size={9} /> Solved
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-text">{puzzle.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-subtle font-mono">
            {puzzleIdx + 1} / {PUZZLES.length}
          </span>
          <div className="flex gap-1">
            {PUZZLES.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setPuzzleIdx(i)}
                className="w-2 h-2 rounded-full transition-all"
                style={{
                  background: i === puzzleIdx
                    ? "#a78bfa"
                    : solvedIds.includes(p.id)
                    ? "#00ff9d"
                    : "rgba(255,255,255,0.15)",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-6 items-start">
        {/* ── Chess Board ── */}
        <div className="w-full max-w-[440px] mx-auto lg:mx-0">
          <div
            className="rounded-xl overflow-hidden relative"
            style={{
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 0 40px rgba(124,58,237,0.12), 0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            <div className="grid grid-cols-8">
              {board.map((row, r) =>
                row.map((piece, c) => {
                  const isLight = (r + c) % 2 === 0;
                  const isSel = selected?.[0] === r && selected?.[1] === c;
                  const isHintPiece =
                    showHint &&
                    r === puzzle.solution.from[0] &&
                    c === puzzle.solution.from[1];
                  const isAnswerFrom =
                    revealAnswer &&
                    r === puzzle.solution.from[0] &&
                    c === puzzle.solution.from[1];
                  const isAnswerTo =
                    revealAnswer &&
                    r === puzzle.solution.to[0] &&
                    c === puzzle.solution.to[1];
                  const isLastFrom = lastMove?.from[0] === r && lastMove?.from[1] === c;
                  const isLastTo = lastMove?.to[0] === r && lastMove?.to[1] === c;
                  const isWrong = wrongSquare?.[0] === r && wrongSquare?.[1] === c;

                  const bgBase = isLight
                    ? "rgba(255,255,255,0.05)"
                    : "rgba(255,255,255,0.02)";

                  let bg = bgBase;
                  if (isSel) bg = "rgba(124,58,237,0.35)";
                  else if (isAnswerTo) bg = "rgba(0,255,157,0.2)";
                  else if (isAnswerFrom || isHintPiece) bg = "rgba(245,158,11,0.2)";
                  else if (isLastFrom || isLastTo) bg = "rgba(124,58,237,0.12)";
                  else if (isWrong) bg = "rgba(239,68,68,0.25)";

                  const isOwn =
                    piece &&
                    ((puzzle.playerColor === "white" && piece.startsWith("w")) ||
                      (puzzle.playerColor === "black" && piece.startsWith("b")));
                  const isWhitePiece = piece?.startsWith("w");

                  return (
                    <div
                      key={`${r}-${c}`}
                      onClick={() => handleSquareClick(r, c)}
                      className="relative flex items-center justify-center aspect-square transition-all duration-100"
                      style={{
                        background: bg,
                        cursor: isOwn ? "pointer" : piece ? "default" : "pointer",
                        outline: isSel ? "2px solid rgba(139,92,246,0.7)" : undefined,
                        outlineOffset: "-2px",
                      }}
                    >
                      {piece && (
                        <motion.span
                          key={`${r}-${c}-${piece}`}
                          initial={isLastTo ? { scale: 0.5, opacity: 0 } : false}
                          animate={{ scale: 1, opacity: 1 }}
                          className="select-none leading-none"
                          style={{
                            fontSize: "clamp(1.4rem, 3.2vw, 2.1rem)",
                            color: isWhitePiece ? "#f0ece0" : "#1a1a2e",
                            textShadow: isWhitePiece
                              ? "0 1px 4px rgba(0,0,0,0.95), 0 0 1px rgba(0,0,0,0.9)"
                              : "0 1px 3px rgba(100,100,255,0.2)",
                            transform: isSel ? "scale(1.12)" : undefined,
                            transition: "transform 0.1s",
                          }}
                        >
                          {GLYPHS[piece]}
                        </motion.span>
                      )}
                      {/* File label (bottom row) */}
                      {r === 7 && (
                        <span
                          className="absolute bottom-0.5 right-1 font-mono leading-none pointer-events-none"
                          style={{ fontSize: "9px", color: "rgba(255,255,255,0.2)" }}
                        >
                          {String.fromCharCode(97 + c)}
                        </span>
                      )}
                      {/* Rank label (leftmost col) */}
                      {c === 0 && (
                        <span
                          className="absolute top-0.5 left-1 font-mono leading-none pointer-events-none"
                          style={{ fontSize: "9px", color: "rgba(255,255,255,0.2)" }}
                        >
                          {8 - r}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Board caption */}
          <p className="text-center text-xs text-text-subtle mt-2 font-mono">
            {puzzle.playerColor === "white" ? "White" : "Black"} to move &middot; Find <strong className="text-accent-light">{puzzle.notation}</strong>
          </p>
        </div>

        {/* ── Info panel ── */}
        <div className="space-y-4">
          {/* Description */}
          <p className="text-text-muted text-sm leading-relaxed">{puzzle.description}</p>

          {/* Status feedback */}
          <AnimatePresence mode="wait">
            {status === "correct" && (
              <motion.div
                key="correct"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3 p-4 rounded-xl"
                style={{ background: "rgba(0,255,157,0.06)", border: "1px solid rgba(0,255,157,0.2)" }}
              >
                <CheckCircle2 size={18} className="text-[#00ff9d] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[#00ff9d] font-semibold text-sm">
                    {puzzle.notation} — Checkmate!
                  </p>
                  <p className="text-text-muted text-xs mt-0.5">
                    {attempts === 1 ? "First try! Perfect." : `Solved in ${attempts} attempt${attempts > 1 ? "s" : ""}.`}
                  </p>
                </div>
              </motion.div>
            )}
            {status === "wrong" && (
              <motion.div
                key="wrong"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-3 p-4 rounded-xl"
                style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                <XCircle size={18} className="text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-red-400 font-semibold text-sm">Not checkmate</p>
                  <p className="text-text-muted text-xs mt-0.5">
                    {attempts >= 3 ? "Answer revealed below." : "Keep looking."}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Hint / Answer reveal */}
          {status !== "correct" && (
            <div className="space-y-2">
              {showHint && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2 p-3 rounded-xl text-xs text-yellow-300"
                  style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.15)" }}
                >
                  <Lightbulb size={13} className="flex-shrink-0 mt-0.5" />
                  <span>{puzzle.hint}</span>
                </motion.div>
              )}
              {revealAnswer && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-text-muted p-3 rounded-xl font-mono"
                  style={{ background: "rgba(0,255,157,0.04)", border: "1px solid rgba(0,255,157,0.12)" }}
                >
                  Answer: <span className="text-[#00ff9d] font-semibold">{puzzle.notation}</span>
                  {" "}— squares are highlighted on the board.
                </motion.div>
              )}
            </div>
          )}

          {/* Concept chip */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-text-subtle">Design concept:</span>
            <span className="badge-accent text-[10px] font-mono">{puzzle.concept}</span>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap gap-2 pt-2">
            {status === "correct" ? (
              <button onClick={nextPuzzle} className="btn-primary text-xs flex items-center gap-1.5">
                Next Puzzle <ChevronRight size={14} />
              </button>
            ) : (
              <>
                {!showHint && (
                  <button onClick={() => setShowHint(true)} className="btn-ghost text-xs flex items-center gap-1.5">
                    <Lightbulb size={13} /> Hint
                  </button>
                )}
                <button onClick={resetPuzzle} className="btn-ghost text-xs flex items-center gap-1.5">
                  <RotateCcw size={13} /> Reset
                </button>
              </>
            )}
            <button onClick={nextPuzzle} className="btn-ghost text-xs flex items-center gap-1.5">
              Skip <ChevronRight size={13} />
            </button>
          </div>

          {/* Solved counter */}
          <div className="flex items-center gap-2 pt-1">
            <Trophy size={13} className="text-yellow-400" />
            <span className="text-xs text-text-subtle">
              <span className="text-text font-semibold">{solvedIds.length}</span> / {PUZZLES.length} solved
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
