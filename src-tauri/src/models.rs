use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct Board {
    pub id: i64,
    pub name: String,
    pub emoji: String,
    pub description: String,
    pub theme_color: String,
    pub created_at: String,
    pub lists: Vec<List>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct List {
    pub id: i64,
    pub name: String,
    pub board_id: i64,
    pub position: i64,
    pub created_at: String,
    pub cards: Vec<Card>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Card {
    pub id: i64,
    pub title: String,
    pub description: String,
    pub color: String,
    pub list_id: i64,
    pub position: i64,
    pub created_at: String,
    pub priority: String,
    pub due_date: String,
    pub assignee: String,
    pub comments_count: i64,
    pub attachments_count: i64,
}
