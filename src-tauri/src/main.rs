#![windows_subsystem = "windows"]

mod commands;
mod db;
mod models;

use std::sync::Mutex;
use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&app_dir)?;
            let db_path = app_dir.join("kanban.db");
            let conn = db::init(db_path)?;
            app.manage(Mutex::new(conn));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::list_boards,
            commands::get_board,
            commands::create_board,
            commands::update_board,
            commands::delete_board,
            commands::create_list,
            commands::update_list,
            commands::delete_list,
            commands::create_card,
            commands::update_card,
            commands::delete_card,
            commands::move_card,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
