use rusqlite::{Connection, Result};
use std::path::Path;

pub fn init<P: AsRef<Path>>(db_path: P) -> Result<Connection> {
    let conn = Connection::open(db_path)?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS boards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            emoji TEXT DEFAULT '☁️',
            description TEXT DEFAULT '',
            theme_color TEXT DEFAULT 'pink',
            created_at TEXT DEFAULT (datetime('now'))
        )",
        [],
    )?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS lists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            board_id INTEGER NOT NULL,
            position INTEGER DEFAULT 0,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
        )",
        [],
    )?;

    conn.execute(
        "CREATE TABLE IF NOT EXISTS cards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            color TEXT DEFAULT 'default',
            list_id INTEGER NOT NULL,
            position INTEGER DEFAULT 0,
            created_at TEXT DEFAULT (datetime('now')),
            priority TEXT DEFAULT 'medium',
            due_date TEXT DEFAULT '',
            assignee TEXT DEFAULT '',
            comments_count INTEGER DEFAULT 0,
            attachments_count INTEGER DEFAULT 0,
            FOREIGN KEY (list_id) REFERENCES lists(id) ON DELETE CASCADE
        )",
        [],
    )?;

    Ok(conn)
}
