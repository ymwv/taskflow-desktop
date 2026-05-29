import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { KanbanList, Card } from "../types";
import { LIST_THEMES } from "../types";
import { KanbanCard } from "./KanbanCard";
import { CardFormModal } from "./CardFormModal";
import { springs } from "@/lib/animations";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  list: KanbanList;
  columnIndex: number;
  draggedCard: Card | null;
  onAddCard: (
    listId: number,
    title: string,
    desc: string,
    color: string,
    priority: string,
    dueDate: string,
    assignee: string
  ) => void;
  onUpdateCard: (cardId: number, data: Partial<Card>) => void;
  onDeleteCard: (cardId: number) => void;
  onDeleteList: (listId: number) => void;
  onMoveCard: (cardId: number, targetListId: number, position: number) => void;
  onDragStart: (card: Card) => void;
  onDragEnd: () => void;
}

export function KanbanColumn({
  list,
  columnIndex,
  draggedCard,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onDeleteList,
  onMoveCard,
  onDragStart,
  onDragEnd,
}: Props) {
  const [showCardModal, setShowCardModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [isOver, setIsOver] = useState(false);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const theme = LIST_THEMES[columnIndex % 3] || LIST_THEMES[0];

  const calculateDropPosition = (e: React.DragEvent): number => {
    const cardElements = dropRef.current?.querySelectorAll(".kanban-card");
    let position = list.cards.length;

    if (cardElements) {
      for (let i = 0; i < cardElements.length; i++) {
        const rect = cardElements[i].getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (e.clientY < midY) {
          position = i;
          break;
        }
      }
    }
    return position;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setIsOver(true);

    if (draggedCard) {
      const pos = calculateDropPosition(e);
      // Don't show placeholder at the exact same position when dragging within same list
      if (
        draggedCard.list_id === list.id &&
        (draggedCard.position === pos || draggedCard.position === pos - 1)
      ) {
        setDropIndex(null);
      } else {
        setDropIndex(pos);
      }
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    const rect = dropRef.current?.getBoundingClientRect();
    if (rect) {
      const { clientX, clientY } = e;
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        setIsOver(false);
        setDropIndex(null);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    setDropIndex(null);
    if (!draggedCard) return;

    const position = calculateDropPosition(e);

    if (draggedCard.list_id === list.id && draggedCard.position === position) {
      onDragEnd();
      return;
    }

    onMoveCard(draggedCard.id, list.id, position);
    onDragEnd();
  };

  const sortedCards = [...list.cards].sort((a, b) => a.position - b.position);
  const isEmpty = sortedCards.length === 0;

  return (
    <div
      ref={dropRef}
      className="w-[300px] flex-shrink-0 rounded-3xl border border-white/30 backdrop-blur-md overflow-hidden transition-all"
      style={{
        backgroundColor: theme.bg + "cc",
        borderColor: isOver ? theme.accent + "80" : theme.accent + "20",
        boxShadow: isOver
          ? `0 0 0 2px ${theme.accent}40, 0 8px 32px rgba(0,0,0,0.08)`
          : "0 4px 20px rgba(0,0,0,0.04)",
        transform: isOver ? "scale(1.02)" : "scale(1)",
      }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Column Header */}
      <div
        className="flex items-center justify-between px-4 py-3 backdrop-blur-sm"
        style={{ backgroundColor: theme.headerBg + "aa" }}
      >
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-text">{list.name}</h3>
          <motion.span
            className="text-xs text-text-muted bg-white/50 px-2 py-0.5 rounded-full"
            key={list.cards.length}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            transition={springs.snappy}
          >
            {list.cards.length}
          </motion.span>
        </div>
        <div className="flex items-center gap-1">
          <motion.button
            className="column-add-card-btn p-1.5 rounded-full text-text-muted hover:text-text hover:bg-white/40 transition-colors"
            onClick={() => {
              setModalMode("create");
              setEditingCard(null);
              setShowCardModal(true);
            }}
            title="添加任务"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Plus className="w-4 h-4" />
          </motion.button>
          <motion.button
            className="p-1.5 rounded-full text-text-muted hover:text-red-500 hover:bg-red-50 transition-colors"
            onClick={() => onDeleteList(list.id)}
            title="删除列表"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </motion.button>
        </div>
      </div>

      {/* Cards */}
      <div className="p-3 space-y-2.5 min-h-[100px]">
        <AnimatePresence mode="popLayout">
          {sortedCards.map((card, idx) => (
            <div key={card.id} className="space-y-2.5">
              {/* Drop placeholder before this card */}
              {dropIndex === idx && (
                <motion.div
                  className="h-14 rounded-2xl border-2 border-dashed flex items-center justify-center"
                  style={{
                    borderColor: theme.accent + "70",
                    backgroundColor: theme.accent + "15",
                  }}
                  initial={{ opacity: 0, scale: 0.9, height: 0 }}
                  animate={{ opacity: 1, scale: 1, height: 56 }}
                  exit={{ opacity: 0, scale: 0.9, height: 0 }}
                  transition={springs.snappy}
                >
                  <div
                    className="w-8 h-1 rounded-full"
                    style={{ backgroundColor: theme.accent + "50" }}
                  />
                </motion.div>
              )}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ ...springs.gentle, delay: idx * 0.05 }}
              >
                <KanbanCard
                  card={card}
                  onDragStart={onDragStart}
                  onDelete={onDeleteCard}
                  onEdit={(c) => {
                    setModalMode("edit");
                    setEditingCard(c);
                    setShowCardModal(true);
                  }}
                />
              </motion.div>
            </div>
          ))}

          {/* Drop placeholder at the end */}
          {dropIndex === sortedCards.length && sortedCards.length > 0 && (
            <motion.div
              className="h-14 rounded-2xl border-2 border-dashed flex items-center justify-center"
              style={{
                borderColor: theme.accent + "70",
                backgroundColor: theme.accent + "15",
              }}
              initial={{ opacity: 0, scale: 0.9, height: 0 }}
              animate={{ opacity: 1, scale: 1, height: 56 }}
              exit={{ opacity: 0, scale: 0.9, height: 0 }}
              transition={springs.snappy}
            >
              <div
                className="w-8 h-1 rounded-full"
                style={{ backgroundColor: theme.accent + "50" }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {isEmpty && !dropIndex && (
          <motion.div
            className="flex flex-col items-center justify-center py-8 text-text-light"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="w-10 h-10 rounded-full bg-white/40 flex items-center justify-center mb-2 text-lg">
              +
            </div>
            <p className="text-xs">拖拽任务到这里</p>
          </motion.div>
        )}

        {/* Empty column placeholder during drag */}
        {isEmpty && dropIndex !== null && (
          <motion.div
            className="h-20 rounded-2xl border-2 border-dashed flex items-center justify-center"
            style={{
              borderColor: theme.accent + "70",
              backgroundColor: theme.accent + "15",
            }}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={springs.snappy}
          >
            <span className="text-xs text-text-muted">放到这里</span>
          </motion.div>
        )}
      </div>

      {/* Add card button */}
      <motion.button
        className="w-full flex items-center justify-center gap-2 py-3 text-sm text-text-muted hover:text-text hover:bg-white/30 transition-colors border-t border-white/20"
        onClick={() => {
          setModalMode("create");
          setEditingCard(null);
          setShowCardModal(true);
        }}
        whileHover={{ backgroundColor: "rgba(255,255,255,0.4)" }}
        whileTap={{ scale: 0.98 }}
      >
        <Plus className="w-4 h-4" />
        添加任务
      </motion.button>

      {/* Card Form Modal */}
      {showCardModal && (
        <CardFormModal
          mode={modalMode}
          card={editingCard ?? undefined}
          onAdd={(
            title,
            desc,
            cardColor,
            cardPriority,
            dueDate,
            cardAssignee
          ) => {
            onAddCard(
              list.id,
              title,
              desc,
              cardColor,
              cardPriority,
              dueDate,
              cardAssignee
            );
            setShowCardModal(false);
            setEditingCard(null);
          }}
          onUpdate={(cardId, data) => {
            onUpdateCard(cardId, data);
            setShowCardModal(false);
            setEditingCard(null);
          }}
          onCancel={() => {
            setShowCardModal(false);
            setEditingCard(null);
          }}
        />
      )}
    </div>
  );
}
