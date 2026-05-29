import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import type { Card } from "../types";
import { CARD_COLORS, PRIORITY_CONFIG } from "../types";
import { SpringModal } from "./motion/SpringModal";
import { springs } from "@/lib/animations";
import { Calendar, User, Flag, Palette } from "lucide-react";

interface Props {
  mode: "create" | "edit";
  card?: Card;
  onAdd: (
    title: string,
    description: string,
    color: string,
    priority: string,
    dueDate: string,
    assignee: string
  ) => void;
  onUpdate: (id: number, data: Partial<Card>) => void;
  onCancel: () => void;
}

export function CardFormModal({ mode, card, onAdd, onUpdate, onCancel }: Props) {
  const [title, setTitle] = useState(card?.title ?? "");
  const [desc, setDesc] = useState(card?.description ?? "");
  const [color, setColor] = useState(card?.color ?? "default");
  const [priority, setPriority] = useState(card?.priority ?? "medium");
  const [dueDate, setDueDate] = useState(card?.due_date ?? "");
  const [assignee, setAssignee] = useState(card?.assignee ?? "");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  const handleSubmit = () => {
    if (!title.trim()) return;
    if (mode === "edit" && card) {
      onUpdate(card.id, {
        title: title.trim(),
        description: desc.trim(),
        color,
        priority,
        due_date: dueDate,
        assignee: assignee.trim(),
      });
    } else {
      onAdd(title.trim(), desc.trim(), color, priority, dueDate, assignee.trim());
    }
  };

  return (
    <SpringModal
      isOpen={true}
      onClose={onCancel}
      title={mode === "create" ? "添加任务" : "编辑任务"}
    >
      <div className="space-y-4">
        <div>
          <input
            className="w-full h-11 px-4 rounded-2xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all"
            placeholder="任务标题..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSubmit()}
            autoFocus
          />
        </div>

        <div>
          <textarea
            className="w-full px-4 py-3 rounded-2xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all resize-none"
            placeholder="描述（可选）..."
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
          />
        </div>

        {/* Priority picker */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-text mb-2">
            <Flag className="w-4 h-4" />
            优先级
          </label>
          <div className="flex gap-2">
            {Object.entries(PRIORITY_CONFIG).map(([key, val]) => (
              <motion.button
                key={key}
                className={`flex-1 h-9 rounded-xl text-xs font-medium transition-all border ${
                  priority === key
                    ? "border-transparent shadow-sm"
                    : "border-white/40 bg-white/30 text-text-muted hover:bg-white/50"
                }`}
                style={
                  priority === key
                    ? {
                        backgroundColor: val.bg + "cc",
                        color: val.color,
                      }
                    : {}
                }
                onClick={() => setPriority(key)}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
              >
                {val.label}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Due date & Assignee */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-text mb-1.5">
              <Calendar className="w-3.5 h-3.5" />
              截止日期
            </label>
            <input
              className="w-full h-10 px-3 rounded-xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 transition-all"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-sm font-medium text-text mb-1.5">
              <User className="w-3.5 h-3.5" />
              负责人
            </label>
            <input
              className="w-full h-10 px-3 rounded-xl border border-white/50 bg-white/50 text-text text-sm shadow-sm backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-pink/30 focus:bg-white/70 placeholder:text-text-light transition-all"
              placeholder="负责人名称"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </div>
        </div>

        {/* Color picker */}
        <div>
          <label className="flex items-center gap-2 text-sm font-medium text-text mb-2">
            <Palette className="w-4 h-4" />
            颜色
          </label>
          <div className="flex gap-2.5">
            {Object.entries(CARD_COLORS).map(([key, val]) => (
              <motion.button
                key={key}
                className={`w-8 h-8 rounded-full border-2 transition-shadow ${
                  color === key ? "border-text shadow-md" : "border-white/50"
                }`}
                style={{ backgroundColor: val.border }}
                onClick={() => setColor(key)}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                title={key}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <motion.button
          className="px-5 h-10 rounded-full text-sm font-medium text-text-muted hover:bg-white/40 transition-colors"
          onClick={onCancel}
          whileTap={{ scale: 0.95 }}
        >
          取消
        </motion.button>
        <motion.button
          className="px-5 h-10 rounded-full text-sm font-medium text-white bg-gradient-to-r from-pink to-purple shadow-md disabled:opacity-50"
          onClick={handleSubmit}
          disabled={!title.trim()}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          {mode === "create" ? "添加任务" : "保存"}
        </motion.button>
      </div>
    </SpringModal>
  );
}
