export interface Card {
  id: number;
  title: string;
  description: string;
  color: string;
  list_id: number;
  position: number;
  created_at: string;
  priority: string;
  due_date: string;
  assignee: string;
  comments_count: number;
  attachments_count: number;
}

export interface KanbanList {
  id: number;
  name: string;
  board_id: number;
  position: number;
  created_at: string;
  cards: Card[];
}

export interface Board {
  id: number;
  name: string;
  emoji: string;
  description: string;
  theme_color: string;
  created_at: string;
  lists: KanbanList[];
}

export const CARD_COLORS: Record<string, { bg: string; border: string; label: string }> = {
  default: { bg: "#fff", border: "#e8d5e0", label: "🤍" },
  pink:    { bg: "#fce4ec", border: "#f8bbd0", label: "💗" },
  peach:   { bg: "#fff3e0", border: "#ffccbc", label: "🍑" },
  lemon:   { bg: "#fffde7", border: "#fff9c4", label: "🍋" },
  mint:    { bg: "#e8f5e9", border: "#c8e6c9", label: "🌿" },
  sky:     { bg: "#e3f2fd", border: "#bbdefb", label: "☁️" },
  lavender:{ bg: "#ede7f6", border: "#d1c4e9", label: "💜" },
  coral:   { bg: "#fbe9e7", border: "#ffccbc", label: "🪸" },
};

export const PRIORITY_CONFIG: Record<string, { label: string; bg: string; color: string }> = {
  high:   { label: "高优先级", bg: "#fce4ec", color: "#e91e63" },
  medium: { label: "中优先级", bg: "#fff8e1", color: "#f9a825" },
  low:    { label: "低优先级", bg: "#e8f5e9", color: "#4caf50" },
};

export const LIST_THEMES: Record<number, { bg: string; headerBg: string; accent: string }> = {
  0: { bg: "#fdf2f4", headerBg: "#fce4ec", accent: "#f4a4b4" },
  1: { bg: "#f0f7fb", headerBg: "#e3f2fd", accent: "#a8d0e6" },
  2: { bg: "#f2f8f4", headerBg: "#e8f5e9", accent: "#b4dcc4" },
};

export const BOARD_THEME_COLORS: Record<string, { gradient: string; dot: string }> = {
  pink: { gradient: "linear-gradient(135deg, #f4b9d2 0%, #d4c4e0 100%)", dot: "#f4b9d2" },
  blue: { gradient: "linear-gradient(135deg, #a3c9e2 0%, #b8e0d2 100%)", dot: "#a3c9e2" },
  green: { gradient: "linear-gradient(135deg, #b8e0d2 0%, #a3c9e2 100%)", dot: "#b8e0d2" },
  purple: { gradient: "linear-gradient(135deg, #d4c4e0 0%, #a3c9e2 100%)", dot: "#d4c4e0" },
  yellow: { gradient: "linear-gradient(135deg, #fce7ae 0%, #f4b9d2 100%)", dot: "#fce7ae" },
};
