import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import type { Board, Card } from "../types";
import * as api from "../api/client";
import { KanbanColumn } from "./KanbanColumn";
import { AddListForm } from "./AddListForm";
import { FloatingActionMenu } from "./motion/FloatingActionMenu";
import { springs, flipIn } from "@/lib/animations";
import { LayoutList, ClipboardList, Home } from "lucide-react";

interface Props {
  board: Board;
  onRefresh: () => void;
}

export function BoardView({ board, onRefresh }: Props) {
  const [draggedCard, setDraggedCard] = useState<Card | null>(null);
  const [listFormOpen, setListFormOpen] = useState(false);

  const handleAddList = async (name: string) => {
    await api.createList(board.id, name);
    onRefresh();
  };

  const handleDeleteList = async (listId: number) => {
    await api.deleteList(listId);
    onRefresh();
  };

  const handleAddCard = async (
    listId: number,
    title: string,
    desc: string,
    color: string,
    priority: string,
    dueDate: string,
    assignee: string
  ) => {
    await api.createCard(listId, title, desc, color, priority, dueDate, assignee);
    onRefresh();
  };

  const handleUpdateCard = async (cardId: number, data: Partial<Card>) => {
    await api.updateCard(cardId, data);
    onRefresh();
  };

  const handleDeleteCard = async (cardId: number) => {
    await api.deleteCard(cardId);
    onRefresh();
  };

  const handleMoveCard = useCallback(
    async (cardId: number, targetListId: number, position: number) => {
      await api.moveCard(cardId, targetListId, position);
      onRefresh();
    },
    [onRefresh]
  );

  const handleDragStart = (card: Card) => {
    setDraggedCard(card);
  };

  const handleDragEnd = () => {
    setDraggedCard(null);
  };

  const sortedLists = [...board.lists].sort((a, b) => a.position - b.position);

  const fabActions = [
    {
      icon: <ClipboardList className="w-5 h-5" />,
      label: "添加任务",
      onClick: () => {
        const firstColumn = document.querySelector(".column-add-card-btn") as HTMLElement;
        firstColumn?.click();
      },
    },
    {
      icon: <LayoutList className="w-5 h-5" />,
      label: "添加列表",
      onClick: () => setListFormOpen(true),
    },
    {
      icon: <Home className="w-5 h-5" />,
      label: "返回看板列表",
      onClick: () => window.location.reload(),
    },
  ];

  return (
    <div className="relative">
      {/* Board stats */}
      <motion.div
        className="mb-6 flex items-center gap-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={springs.gentle}
      >
        <div className="glass rounded-2xl px-4 py-2 text-sm text-text-muted">
          {sortedLists.length} 个列表
        </div>
        <div className="glass rounded-2xl px-4 py-2 text-sm text-text-muted">
          {sortedLists.reduce((s, l) => s + l.cards.length, 0)} 个任务
        </div>
      </motion.div>

      {/* Columns with 3D perspective */}
      <div
        className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin"
        style={{ perspective: 1200 }}
      >
        {sortedLists.map((list, index) => (
          <motion.div
            key={list.id}
            className="snap-start"
            variants={flipIn}
            initial="hidden"
            animate="show"
            transition={{ ...springs.gentle, delay: index * 0.1 }}
          >
            <KanbanColumn
              list={list}
              columnIndex={index}
              draggedCard={draggedCard}
              onAddCard={handleAddCard}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onDeleteList={handleDeleteList}
              onMoveCard={handleMoveCard}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            />
          </motion.div>
        ))}

        <motion.div
          className="snap-start flex-shrink-0"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...springs.gentle, delay: sortedLists.length * 0.1 }}
        >
          <AddListForm onAdd={handleAddList} forceOpen={listFormOpen} onOpenChange={setListFormOpen} />
        </motion.div>
      </div>

      <FloatingActionMenu actions={fabActions} />
    </div>
  );
}
