import { invoke } from "@tauri-apps/api/core";
import type { Board, KanbanList, Card } from "../types";

// Boards
export const getBoards = () => invoke<Board[]>("list_boards");
export const getBoard = (id: number) => invoke<Board>("get_board", { id });
export const createBoard = (name: string, emoji: string, description: string, themeColor: string) =>
  invoke<Board>("create_board", { name, emoji, description, themeColor });
export const updateBoard = (id: number, data: { name?: string; emoji?: string; description?: string; themeColor?: string }) =>
  invoke<Board>("update_board", { id, data });
export const deleteBoard = (id: number) => invoke<void>("delete_board", { id });

// Lists
export const createList = (boardId: number, name: string) =>
  invoke<KanbanList>("create_list", { boardId, name });
export const updateList = (id: number, data: Partial<KanbanList>) =>
  invoke<KanbanList>("update_list", { id, ...data });
export const deleteList = (id: number) => invoke<void>("delete_list", { id });

// Cards
export const createCard = (listId: number, title: string, description: string, color: string, priority = "medium", due_date = "", assignee = "") =>
  invoke<Card>("create_card", { listId, title, description, color, priority, dueDate: due_date, assignee });
export const updateCard = (id: number, data: Partial<Card>) =>
  invoke<Card>("update_card", { id, ...data });
export const deleteCard = (id: number) => invoke<void>("delete_card", { id });
export const moveCard = (id: number, targetListId: number, position: number) =>
  invoke<Card>("move_card", { id, targetListId, position });
