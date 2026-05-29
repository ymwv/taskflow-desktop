import { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Board } from "./types";
import * as api from "./api/client";
import { BoardSelector } from "./components/BoardSelector";
import type { BoardSelectorHandle } from "./components/BoardSelector";
import { BoardView } from "./components/BoardView";
import { MouseGlowBackground } from "./components/motion/MouseGlowBackground";
import { GlassNavbar } from "./components/motion/GlassNavbar";

export default function App() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [activeBoard, setActiveBoard] = useState<Board | null>(null);
  const [loading, setLoading] = useState(true);
  const boardSelectorRef = useRef<BoardSelectorHandle>(null);

  const loadBoards = useCallback(async () => {
    const data = await api.getBoards();
    setBoards(data);
    setLoading(false);
  }, []);

  const loadBoard = useCallback(async (id: number) => {
    const data = await api.getBoard(id);
    setActiveBoard(data);
  }, []);

  useEffect(() => {
    loadBoards();
  }, [loadBoards]);

  useEffect(() => {
    if (activeBoard) loadBoard(activeBoard.id);
  }, [activeBoard?.id]);

  const handleCreateBoard = async (
    name: string,
    emoji: string,
    description: string,
    themeColor: string
  ) => {
    const board = await api.createBoard(name, emoji, description, themeColor);
    setBoards((prev) => [...prev, board]);
    setActiveBoard(board);
  };

  const handleEditBoard = async (
    id: number,
    name: string,
    description: string,
    themeColor: string
  ) => {
    const updated = await api.updateBoard(id, { name, description, themeColor });
    setBoards((prev) => prev.map((b) => (b.id === id ? updated : b)));
    if (activeBoard?.id === id) setActiveBoard(updated);
  };

  const handleDeleteBoard = async (id: number) => {
    await api.deleteBoard(id);
    setBoards((prev) => prev.filter((b) => b.id !== id));
    if (activeBoard?.id === id) setActiveBoard(null);
  };

  const handleRefresh = () => {
    if (activeBoard) loadBoard(activeBoard.id);
    loadBoards();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <motion.img
          src="/logo.svg"
          alt="logo"
          className="w-16 h-16"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.p
          className="text-text-muted text-sm"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          Loading your board...
        </motion.p>
      </div>
    );
  }

  return (
    <>
      <MouseGlowBackground />
      <GlassNavbar
        activeBoard={
          activeBoard
            ? { name: activeBoard.name, emoji: activeBoard.emoji }
            : null
        }
        onBack={() => setActiveBoard(null)}
        onNewBoard={() => boardSelectorRef.current?.openModal()}
      />

      <main className="min-h-screen pt-24 pb-8 px-4 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {!activeBoard ? (
            <motion.div
              key="selector"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              <BoardSelector
                ref={boardSelectorRef}
                boards={boards}
                onSelect={setActiveBoard}
                onCreate={handleCreateBoard}
                onEdit={handleEditBoard}
                onDelete={handleDeleteBoard}
              />
            </motion.div>
          ) : (
            <motion.div
              key="boardview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              <BoardView board={activeBoard} onRefresh={handleRefresh} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
