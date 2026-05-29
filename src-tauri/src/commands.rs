use crate::models::{Board, Card, List};
use rusqlite::{params, Connection, Result};
use serde_json::Value;
use std::sync::Mutex;
use tauri::State;

type DbState<'a> = State<'a, Mutex<Connection>>;

// ==================== Helpers ====================

fn row_to_board(row: &rusqlite::Row) -> Result<Board> {
    Ok(Board {
        id: row.get(0)?,
        name: row.get(1)?,
        emoji: row.get(2)?,
        description: row.get(3)?,
        theme_color: row.get(4)?,
        created_at: row.get(5)?,
        lists: Vec::new(),
    })
}

fn row_to_list(row: &rusqlite::Row) -> Result<List> {
    Ok(List {
        id: row.get(0)?,
        name: row.get(1)?,
        board_id: row.get(2)?,
        position: row.get(3)?,
        created_at: row.get(4)?,
        cards: Vec::new(),
    })
}

fn row_to_card(row: &rusqlite::Row) -> Result<Card> {
    Ok(Card {
        id: row.get(0)?,
        title: row.get(1)?,
        description: row.get(2)?,
        color: row.get(3)?,
        list_id: row.get(4)?,
        position: row.get(5)?,
        created_at: row.get(6)?,
        priority: row.get(7)?,
        due_date: row.get(8)?,
        assignee: row.get(9)?,
        comments_count: row.get(10)?,
        attachments_count: row.get(11)?,
    })
}

fn load_boards(conn: &Connection) -> Result<Vec<Board>> {
    let mut stmt = conn.prepare("SELECT id, name, emoji, description, theme_color, created_at FROM boards ORDER BY id DESC")?;
    let boards: Vec<Board> = stmt
        .query_map([], row_to_board)?
        .collect::<Result<Vec<_>>>()?;
    Ok(boards)
}

fn load_lists_for_board(conn: &Connection, board_id: i64) -> Result<Vec<List>> {
    let mut stmt = conn.prepare("SELECT id, name, board_id, position, created_at FROM lists WHERE board_id = ?1 ORDER BY position")?;
    let lists: Vec<List> = stmt
        .query_map([board_id], row_to_list)?
        .collect::<Result<Vec<_>>>()?;
    Ok(lists)
}

fn load_cards_for_list(conn: &Connection, list_id: i64) -> Result<Vec<Card>> {
    let mut stmt = conn.prepare("SELECT id, title, description, color, list_id, position, created_at, priority, due_date, assignee, comments_count, attachments_count FROM cards WHERE list_id = ?1 ORDER BY position")?;
    let cards: Vec<Card> = stmt
        .query_map([list_id], row_to_card)?
        .collect::<Result<Vec<_>>>()?;
    Ok(cards)
}

fn hydrate_board(conn: &Connection, board: &mut Board) -> Result<()> {
    board.lists = load_lists_for_board(conn, board.id)?;
    for list in &mut board.lists {
        list.cards = load_cards_for_list(conn, list.id)?;
    }
    Ok(())
}

// ==================== Boards ====================

#[tauri::command]
pub fn list_boards(state: DbState) -> Result<Vec<Board>, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    load_boards(&conn).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn get_board(id: i64, state: DbState) -> Result<Board, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    let mut board = conn
        .query_row(
            "SELECT id, name, emoji, description, theme_color, created_at FROM boards WHERE id = ?1",
            [id],
            row_to_board,
        )
        .map_err(|e| e.to_string())?;
    hydrate_board(&conn, &mut board).map_err(|e| e.to_string())?;
    Ok(board)
}

#[tauri::command]
pub fn create_board(
    name: String,
    emoji: String,
    description: String,
    theme_color: String,
    state: DbState,
) -> Result<Board, String> {
    let mut conn = state.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    tx.execute(
        "INSERT INTO boards (name, emoji, description, theme_color) VALUES (?1, ?2, ?3, ?4)",
        params![name, emoji, description, theme_color],
    )
    .map_err(|e| e.to_string())?;

    let board_id = tx.last_insert_rowid();

    for (i, list_name) in ["待办 ✏️", "进行中 🚧", "已完成 ✨"].iter().enumerate() {
        tx.execute(
            "INSERT INTO lists (name, board_id, position) VALUES (?1, ?2, ?3)",
            params![list_name, board_id, i as i64],
        )
        .map_err(|e| e.to_string())?;
    }

    tx.commit().map_err(|e| e.to_string())?;

    let mut board = conn
        .query_row(
            "SELECT id, name, emoji, description, theme_color, created_at FROM boards WHERE id = ?1",
            [board_id],
            row_to_board,
        )
        .map_err(|e| e.to_string())?;
    hydrate_board(&conn, &mut board).map_err(|e| e.to_string())?;
    Ok(board)
}

#[tauri::command]
pub fn update_board(id: i64, data: Value, state: DbState) -> Result<Board, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;

    let mut sets = Vec::new();
    let mut values: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(v) = data.get("name").and_then(|v| v.as_str()) {
        sets.push("name = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("emoji").and_then(|v| v.as_str()) {
        sets.push("emoji = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("description").and_then(|v| v.as_str()) {
        sets.push("description = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("themeColor").and_then(|v| v.as_str()) {
        sets.push("theme_color = ?".to_string());
        values.push(Box::new(v.to_string()));
    }

    if !sets.is_empty() {
        let sql = format!("UPDATE boards SET {} WHERE id = ?", sets.join(", "));
        values.push(Box::new(id));
        let params_refs: Vec<&dyn rusqlite::ToSql> = values.iter().map(|b| b.as_ref()).collect();
        conn.execute(&sql, params_refs.as_slice()).map_err(|e| e.to_string())?;
    }

    let mut board = conn
        .query_row(
            "SELECT id, name, emoji, description, theme_color, created_at FROM boards WHERE id = ?1",
            [id],
            row_to_board,
        )
        .map_err(|e| e.to_string())?;
    hydrate_board(&conn, &mut board).map_err(|e| e.to_string())?;
    Ok(board)
}

#[tauri::command]
pub fn delete_board(id: i64, state: DbState) -> Result<(), String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM boards WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ==================== Lists ====================

#[tauri::command]
pub fn create_list(board_id: i64, name: String, state: DbState) -> Result<List, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    let count: i64 = conn
        .query_row(
            "SELECT COUNT(*) FROM lists WHERE board_id = ?1",
            [board_id],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO lists (name, board_id, position) VALUES (?1, ?2, ?3)",
        params![name, board_id, count],
    )
    .map_err(|e| e.to_string())?;

    let list_id = conn.last_insert_rowid();
    let list = conn
        .query_row(
            "SELECT id, name, board_id, position, created_at FROM lists WHERE id = ?1",
            [list_id],
            row_to_list,
        )
        .map_err(|e| e.to_string())?;
    Ok(list)
}

#[tauri::command]
pub fn update_list(id: i64, data: Value, state: DbState) -> Result<List, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;

    let mut sets = Vec::new();
    let mut values: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(v) = data.get("name").and_then(|v| v.as_str()) {
        sets.push("name = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("position").and_then(|v| v.as_i64()) {
        sets.push("position = ?".to_string());
        values.push(Box::new(v));
    }

    if !sets.is_empty() {
        let sql = format!("UPDATE lists SET {} WHERE id = ?", sets.join(", "));
        values.push(Box::new(id));
        let params_refs: Vec<&dyn rusqlite::ToSql> = values.iter().map(|b| b.as_ref()).collect();
        conn.execute(&sql, params_refs.as_slice()).map_err(|e| e.to_string())?;
    }

    let list = conn
        .query_row(
            "SELECT id, name, board_id, position, created_at FROM lists WHERE id = ?1",
            [id],
            row_to_list,
        )
        .map_err(|e| e.to_string())?;
    Ok(list)
}

#[tauri::command]
pub fn delete_list(id: i64, state: DbState) -> Result<(), String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM lists WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ==================== Cards ====================

#[tauri::command]
pub fn create_card(
    list_id: i64,
    title: String,
    description: String,
    color: String,
    priority: String,
    due_date: String,
    assignee: String,
    state: DbState,
) -> Result<Card, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    let count: i64 = conn
        .query_row(
            "SELECT COUNT(*) FROM cards WHERE list_id = ?1",
            [list_id],
            |row| row.get(0),
        )
        .map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO cards (title, description, color, list_id, position, priority, due_date, assignee) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
        params![title, description, color, list_id, count, priority, due_date, assignee],
    )
    .map_err(|e| e.to_string())?;

    let card_id = conn.last_insert_rowid();
    let card = conn
        .query_row(
            "SELECT id, title, description, color, list_id, position, created_at, priority, due_date, assignee, comments_count, attachments_count FROM cards WHERE id = ?1",
            [card_id],
            row_to_card,
        )
        .map_err(|e| e.to_string())?;
    Ok(card)
}

#[tauri::command]
pub fn update_card(id: i64, data: Value, state: DbState) -> Result<Card, String> {
    let conn = state.lock().map_err(|e| e.to_string())?;

    let mut sets = Vec::new();
    let mut values: Vec<Box<dyn rusqlite::ToSql>> = Vec::new();

    if let Some(v) = data.get("title").and_then(|v| v.as_str()) {
        sets.push("title = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("description").and_then(|v| v.as_str()) {
        sets.push("description = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("color").and_then(|v| v.as_str()) {
        sets.push("color = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("list_id").and_then(|v| v.as_i64()) {
        sets.push("list_id = ?".to_string());
        values.push(Box::new(v));
    }
    if let Some(v) = data.get("position").and_then(|v| v.as_i64()) {
        sets.push("position = ?".to_string());
        values.push(Box::new(v));
    }
    if let Some(v) = data.get("priority").and_then(|v| v.as_str()) {
        sets.push("priority = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("due_date").and_then(|v| v.as_str()) {
        sets.push("due_date = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("assignee").and_then(|v| v.as_str()) {
        sets.push("assignee = ?".to_string());
        values.push(Box::new(v.to_string()));
    }
    if let Some(v) = data.get("comments_count").and_then(|v| v.as_i64()) {
        sets.push("comments_count = ?".to_string());
        values.push(Box::new(v));
    }
    if let Some(v) = data.get("attachments_count").and_then(|v| v.as_i64()) {
        sets.push("attachments_count = ?".to_string());
        values.push(Box::new(v));
    }

    if !sets.is_empty() {
        let sql = format!("UPDATE cards SET {} WHERE id = ?", sets.join(", "));
        values.push(Box::new(id));
        let params_refs: Vec<&dyn rusqlite::ToSql> = values.iter().map(|b| b.as_ref()).collect();
        conn.execute(&sql, params_refs.as_slice()).map_err(|e| e.to_string())?;
    }

    let card = conn
        .query_row(
            "SELECT id, title, description, color, list_id, position, created_at, priority, due_date, assignee, comments_count, attachments_count FROM cards WHERE id = ?1",
            [id],
            row_to_card,
        )
        .map_err(|e| e.to_string())?;
    Ok(card)
}

#[tauri::command]
pub fn delete_card(id: i64, state: DbState) -> Result<(), String> {
    let conn = state.lock().map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM cards WHERE id = ?1", [id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn move_card(id: i64, target_list_id: i64, position: i64, state: DbState) -> Result<Card, String> {
    let mut conn = state.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    let old_list_id: i64 = tx
        .query_row("SELECT list_id FROM cards WHERE id = ?1", [id], |row| row.get(0))
        .map_err(|e| e.to_string())?;
    let old_position: i64 = tx
        .query_row("SELECT position FROM cards WHERE id = ?1", [id], |row| row.get(0))
        .map_err(|e| e.to_string())?;

    // Shift down in old list
    tx.execute(
        "UPDATE cards SET position = position - 1 WHERE list_id = ?1 AND position > ?2",
        params![old_list_id, old_position],
    )
    .map_err(|e| e.to_string())?;

    // Shift up in new list
    tx.execute(
        "UPDATE cards SET position = position + 1 WHERE list_id = ?1 AND position >= ?2",
        params![target_list_id, position],
    )
    .map_err(|e| e.to_string())?;

    // Move card
    tx.execute(
        "UPDATE cards SET list_id = ?1, position = ?2 WHERE id = ?3",
        params![target_list_id, position, id],
    )
    .map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;

    let card = conn
        .query_row(
            "SELECT id, title, description, color, list_id, position, created_at, priority, due_date, assignee, comments_count, attachments_count FROM cards WHERE id = ?1",
            [id],
            row_to_card,
        )
        .map_err(|e| e.to_string())?;
    Ok(card)
}
