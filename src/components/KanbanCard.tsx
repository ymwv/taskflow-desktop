import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Card } from "../types";
import { PRIORITY_CONFIG, CARD_COLORS } from "../types";
import { TiltCard } from "./motion/TiltCard";
import { SpringModal } from "./motion/SpringModal";
import { springs } from "@/lib/animations";
import {
  MessageSquare,
  Paperclip,
  Calendar,
  User,
  Trash2,
  Edit3,
  Flag,
} from "lucide-react";

interface Props {
  card: Card;
  onDragStart: (card: Card) => void;
  onDelete: (cardId: number) => void;
  onEdit: (card: Card) => void;
}

export function KanbanCard({ card, onDragStart, onDelete, onEdit }: Props) {
  const [showDetail, setShowDetail] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const priority = PRIORITY_CONFIG[card.priority] || PRIORITY_CONFIG.medium;
  const cardColor = CARD_COLORS[card.color] || CARD_COLORS.default;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };

  const formatCreatedDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  };

  const getAssigneeInitial = (name: string) => {
    if (!name) return "?";
    return name.charAt(0).toUpperCase();
  };

  return (
    <>
      <TiltCard
        className="kanban-card"
        tiltAmount={8}
        glowColor={cardColor.border + "20"}
        disabled={isDragging}
      >
        <motion.div
          className="rounded-2xl p-3.5 cursor-grab active:cursor-grabbing border transition-shadow"
          style={{
            backgroundColor: cardColor.bg,
            borderColor: cardColor.border + "60",
          }}
          draggable
          onDragStart={(e) => {
            setIsDragging(true);
            (e as any).dataTransfer.effectAllowed = "move";
            (e as any).dataTransfer.setData("text/plain", String(card.id));
            onDragStart(card);
          }}
          onDragEnd={() => {
            setIsDragging(false);
          }}
          onClick={() => setShowDetail(true)}
          whileHover={{
            y: -4,
            scale: 1.02,
            boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
          }}
          whileTap={{ scale: 0.98 }}
          animate={
            isDragging
              ? { scale: 0.95, opacity: 0.6 }
              : { scale: 1, opacity: 1 }
          }
          transition={springs.gentle}
        >
          <h4 className="text-sm font-medium text-text mb-1.5 leading-snug">
            {card.title}
          </h4>
          {card.description && (
            <p className="text-xs text-text-muted mb-2.5 line-clamp-2">
              {card.description}
            </p>
          )}

          <div className="flex items-end justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Priority badge */}
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium backdrop-blur-sm"
                style={{
                  backgroundColor: priority.bg + "cc",
                  color: priority.color,
                }}
              >
                <Flag className="w-3 h-3" />
                {priority.label}
              </span>

              {/* Stats */}
              {card.comments_count > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-text-muted">
                  <MessageSquare className="w-3 h-3" />
                  {card.comments_count}
                </span>
              )}
              {card.attachments_count > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-text-muted">
                  <Paperclip className="w-3 h-3" />
                  {card.attachments_count}
                </span>
              )}
              {card.due_date && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-text-muted">
                  <Calendar className="w-3 h-3" />
                  {formatDate(card.due_date)}
                </span>
              )}
            </div>

            {/* Assignee */}
            {card.assignee && (
              <div
                className="w-6 h-6 rounded-full bg-gradient-to-br from-pink to-purple text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white/50"
                title={`负责人: ${card.assignee}`}
              >
                {getAssigneeInitial(card.assignee)}
              </div>
            )}
          </div>
        </motion.div>
      </TiltCard>

      {/* Detail Modal - rendered outside TiltCard to avoid containing block issues */}
      <SpringModal
        isOpen={showDetail}
        onClose={() => setShowDetail(false)}
        title="任务详情"
      >
        <div className="space-y-4">
          <div>
            <h2
              className="text-xl font-bold text-text mb-2"
              style={{ fontFamily: "var(--font-title)" }}
            >
              {card.title}
            </h2>
            {card.description ? (
              <p className="text-sm text-text-muted leading-relaxed">
                {card.description}
              </p>
            ) : (
              <p className="text-sm text-text-light italic">暂无描述</p>
            )}
          </div>

          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: priority.bg + "cc",
              color: priority.color,
            }}
          >
            <Flag className="w-3.5 h-3.5" />
            {priority.label}
          </span>

          <div className="grid grid-cols-2 gap-3">
            {card.due_date && (
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/40 backdrop-blur-sm">
                <Calendar className="w-4 h-4 text-text-muted" />
                <div>
                  <p className="text-[10px] text-text-light">截止日期</p>
                  <p className="text-sm text-text">
                    {formatCreatedDate(card.due_date)}
                  </p>
                </div>
              </div>
            )}
            {card.assignee && (
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/40 backdrop-blur-sm">
                <User className="w-4 h-4 text-text-muted" />
                <div>
                  <p className="text-[10px] text-text-light">负责人</p>
                  <p className="text-sm text-text">{card.assignee}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/40 backdrop-blur-sm">
              <MessageSquare className="w-4 h-4 text-text-muted" />
              <div>
                <p className="text-[10px] text-text-light">评论</p>
                <p className="text-sm text-text">{card.comments_count} 条</p>
              </div>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/40 backdrop-blur-sm">
              <Paperclip className="w-4 h-4 text-text-muted" />
              <div>
                <p className="text-[10px] text-text-light">附件</p>
                <p className="text-sm text-text">
                  {card.attachments_count} 个
                </p>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-text-light pt-2">
            创建于 {formatCreatedDate(card.created_at)}
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <motion.button
            className="flex items-center gap-2 px-4 h-10 rounded-full text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
            onClick={() => {
              onDelete(card.id);
              setShowDetail(false);
            }}
            whileTap={{ scale: 0.95 }}
          >
            <Trash2 className="w-4 h-4" />
            删除
          </motion.button>
          <motion.button
            className="flex items-center gap-2 px-4 h-10 rounded-full text-sm font-medium text-white bg-gradient-to-r from-pink to-purple shadow-md"
            onClick={() => {
              setShowDetail(false);
              onEdit(card);
            }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Edit3 className="w-4 h-4" />
            编辑
          </motion.button>
        </div>
      </SpringModal>
    </>
  );
}
