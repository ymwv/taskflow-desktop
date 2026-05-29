import { useState, useMemo, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Board } from "../types";
import { BOARD_THEME_COLORS } from "../types";
import { TiltCard } from "./motion/TiltCard";
import { SpringModal } from "./motion/SpringModal";
import { staggerContainer, fadeInUpItem, springs } from "@/lib/animations";
import {
  LayoutGrid,
  Search,
  Plus,
  MoreHorizontal,
  Trash2,
  Calendar,
  Palette,
  Pencil,
} from "lucide-react";

const THEME_COLORS = [
  { key: "pink", color: "#f4b9d2" },
  { key: "blue", color: "#a3c9e2" },
  { key: "green", color: "#b8e0d2" },
  { key: "purple", color: "#d4c4e0" },
  { key: "yellow", color: "#fce7ae" },
];

interface Props {
  boards: Board[];
  onSelect: (b: Board) => void;
  onCreate: (
    name: string,
    emoji: string,
    description: string,
    themeColor: string
  ) => void;
  onEdit: (
    id: number,
    name: string,
    description: string,
    themeColor: string
  ) => void;
  onDelete: (id: number) => void;
}

function formatRelativeDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "今天";
  if (days === 1) return "昨天";
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export interface BoardSelectorHandle {
  openModal: () => void;
}

export const BoardSelector = forwardRef<BoardSelectorHandle, Props>(function BoardSelector(
  { boards, onSelect, onCreate, onEdit, onDelete },
  ref
) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [themeColor, setThemeColor] = useState("pink");
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Editing state
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);

  const filteredBoards = useMemo(() => {
    if (!search.trim()) return boards;
    const q = search.toLowerCase();
    return boards.filter((b) => b.name.toLowerCase().includes(q));
  }, [boards, search]);

  const totalCards = useMemo(
    () =>
      boards.reduce(
        (sum, b) => sum + b.lists.reduce((s, l) => s + l.cards.length, 0),
        0
      ),
    [boards]
  );

  const isEditMode = editingBoard !== null;

  const resetForm = () => {
    setName("");
    setDescription("");
    setThemeColor("pink");
  };

  const openCreateModal = () => {
    setEditingBoard(null);
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (board: Board) => {
    setEditingBoard(board);
    setName(board.name);
    setDescription(board.description);
    setThemeColor(board.theme_color);
    setShowModal(true);
  };

  const handleConfirm = () => {
    if (!name.trim()) return;
    if (isEditMode && editingBoard) {
      onEdit(editingBoard.id, name.trim(), description.trim(), themeColor);
    } else {
      onCreate(name.trim(), "☁️", description.trim(), themeColor);
    }
    resetForm();
    setEditingBoard(null);
    setShowModal(false);
  };

  const handleCloseModal = () => {
    resetForm();
    setEditingBoard(null);
    setShowModal(false);
  };

  const handleDeleteFromModal = () => {
    if (!editingBoard) return;
    if (confirm("确定要删除这个看板吗？此操作不可撤销。")) {
      onDelete(editingBoard.id);
      resetForm();
      setEditingBoard(null);
      setShowModal(false);
    }
  };

  useImperativeHandle(ref, () => ({ openModal: openCreateModal }));

  // Close dropdown menu when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    }
    if (menuOpenId !== null) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [menuOpenId]);

  return (
    <motion.div
      className="max-w-6xl mx-auto"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.div variants={fadeInUpItem} className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-2xl glass flex items-center justify-center">
            <LayoutGrid className="w-6 h-6 text-pink" />
          </div>
          <div>
            <h2
              className="text-2xl font-bold text-text"
              style={{ fontFamily: "var(--font-title)" }}
            >
              我的看板
            </h2>
            <p className="text-text-muted text-sm">管理你的所有项目和任务</p>
          </div>
        </div>
      </motion.div>

      {/* Toolbar */}
      <motion.div
        variants={fadeInUpItem}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-light" />
          <input
            placeholder="搜索看板..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-2xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all"
          />
        </div>
        <motion.button
          className="flex items-center justify-center gap-2 h-11 px-5 rounded-2xl bg-linear-to-r from-pink to-purple text-white text-sm font-medium shadow-md shadow-pink/20"
          onClick={openCreateModal}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus className="w-4 h-4" />
          新建看板
        </motion.button>
      </motion.div>

      {/* Stats */}
      <motion.div
        variants={fadeInUpItem}
        className="flex gap-6 mb-8"
      >
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-pink" />
          <span className="text-sm text-text-muted">
            {boards.length} 个看板
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue" />
          <span className="text-sm text-text-muted">{totalCards} 个任务</span>
        </div>
      </motion.div>

      {/* Board Grid */}
      <motion.div
        variants={fadeInUpItem}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {/* Board cards */}
        {filteredBoards.map((board) => {
          const theme =
            BOARD_THEME_COLORS[board.theme_color] || BOARD_THEME_COLORS.pink;
          const cardCount = board.lists.reduce(
            (s, l) => s + l.cards.length,
            0
          );
          return (
            <TiltCard
              key={board.id}
              className="cursor-pointer"
              glowColor={theme.dot + "20"}
            >
              <motion.div
                className="h-full rounded-3xl bg-white/60 backdrop-blur-md border border-white/40 shadow-card overflow-hidden transition-shadow hover:shadow-card-hover"
                onClick={() => onSelect(board)}
                whileHover={{ y: -6 }}
                transition={springs.gentle}
              >
                {/* Header gradient */}
                <div
                  className="relative h-20 p-4 flex items-start justify-between"
                  style={{ background: theme.gradient }}
                >
                  <span className="text-2xl">✨</span>
                  <motion.button
                    className="p-1.5 rounded-full bg-white/30 hover:bg-white/50 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpenId(menuOpenId === board.id ? null : board.id);
                    }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <MoreHorizontal className="w-4 h-4 text-white" />
                  </motion.button>

                  <AnimatePresence>
                    {menuOpenId === board.id && (
                      <motion.div
                        ref={menuRef}
                        className="absolute top-10 right-4 z-10 rounded-2xl glass-strong shadow-lg p-1 min-w-30"
                        initial={{ opacity: 0, scale: 0.9, y: -5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -5 }}
                        transition={springs.snappy}
                      >
                        <button
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-text hover:bg-white/60 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setMenuOpenId(null);
                            openEditModal(board);
                          }}
                        >
                          <Pencil className="w-4 h-4" />
                          编辑看板
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Body */}
                <div className="p-4">
                  <h3 className="font-semibold text-text mb-1">{board.name}</h3>
                  <p className="text-sm text-text-muted mb-4 line-clamp-2">
                    {board.description || "管理我的个人开发项目和创意想法"}
                  </p>
                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <LayoutGrid className="w-3.5 h-3.5" />
                        {board.lists.length} 列表
                      </span>
                      <span className="flex items-center gap-1">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: theme.dot }}
                        />
                        {cardCount} 任务
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-3 text-xs text-text-light">
                    <Calendar className="w-3.5 h-3.5" />
                    更新于 {formatDateTime(board.created_at)}
                  </div>
                </div>
              </motion.div>
            </TiltCard>
          );
        })}
      </motion.div>

      {/* Create / Edit Board Modal */}
      <SpringModal
        isOpen={showModal}
        onClose={handleCloseModal}
        title={isEditMode ? "编辑看板" : "新建看板"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">
              看板名称
            </label>
            <input
              className="w-full h-11 px-4 rounded-2xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all"
              placeholder="输入看板名称..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-text mb-1.5">
              描述（可选）
            </label>
            <textarea
              className="w-full px-4 py-3 rounded-2xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all resize-none"
              placeholder="添加看板描述..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-text mb-2">
              <Palette className="w-4 h-4" />
              主题颜色
            </label>
            <div className="flex gap-3">
              {THEME_COLORS.map((t) => (
                <motion.button
                  key={t.key}
                  className={`w-8 h-8 rounded-full border-2 transition-shadow ${
                    themeColor === t.key
                      ? "border-text shadow-md"
                      : "border-transparent"
                  }`}
                  style={{ background: t.color }}
                  onClick={() => setThemeColor(t.key)}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.9 }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-between items-center mt-6">
          {isEditMode && (
            <motion.button
              className="flex items-center gap-1.5 px-4 h-10 rounded-full text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
              onClick={handleDeleteFromModal}
              whileTap={{ scale: 0.95 }}
            >
              <Trash2 className="w-4 h-4" />
              删除看板
            </motion.button>
          )}
          <div className="flex gap-3 ml-auto">
            <motion.button
              className="px-5 h-10 rounded-full text-sm font-medium text-text-muted hover:bg-white/40 transition-colors"
              onClick={handleCloseModal}
              whileTap={{ scale: 0.95 }}
            >
              取消
            </motion.button>
            <motion.button
              className="px-5 h-10 rounded-full text-sm font-medium text-white bg-linear-to-r from-pink to-purple shadow-md disabled:opacity-50"
              onClick={handleConfirm}
              disabled={!name.trim()}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {isEditMode ? "保存" : "创建看板"}
            </motion.button>
          </div>
        </div>
      </SpringModal>
    </motion.div>
  );
});
