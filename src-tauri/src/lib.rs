//! Sally's native side: a handful of file operations, nothing else.
//! Everything about writing lives in the web front end.

use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_window_state::StateFlags;

/// How many backups Sally keeps per file.
const MAX_BACKUPS: usize = 60;

fn err<E: std::fmt::Display>(e: E) -> String {
    e.to_string()
}

#[tauri::command]
fn read_text(path: String) -> Result<String, String> {
    let bytes = fs::read(&path).map_err(err)?;
    let text = String::from_utf8_lossy(&bytes).into_owned();
    // Strip a UTF-8 BOM if some other editor left one.
    Ok(text.strip_prefix('\u{feff}').map(str::to_owned).unwrap_or(text))
}

/// Writes atomically: a temporary file next to the target, then a rename,
/// so a crash mid-save never leaves a half-written manuscript.
#[tauri::command]
fn write_text(path: String, content: String) -> Result<(), String> {
    let target = PathBuf::from(&path);
    if let Some(dir) = target.parent() {
        fs::create_dir_all(dir).map_err(err)?;
    }
    let tmp = target.with_extension("sally-tmp");
    let attempt = (|| -> std::io::Result<()> {
        let mut f = fs::File::create(&tmp)?;
        f.write_all(content.as_bytes())?;
        f.sync_all()?;
        drop(f);
        fs::rename(&tmp, &target)
    })();
    if attempt.is_err() {
        // Some sync tools lock files and refuse renames: fall back to a direct write.
        let _ = fs::remove_file(&tmp);
        fs::write(&target, content.as_bytes()).map_err(err)?;
    }
    Ok(())
}

/// Writes a binary file (an export to Word).
#[tauri::command]
fn write_bytes(path: String, content: Vec<u8>) -> Result<(), String> {
    fs::write(&path, content).map_err(err)
}

#[tauri::command]
fn file_exists(path: String) -> bool {
    Path::new(&path).is_file()
}

/// The file Sally opens on its very first launch: Documents\Sally\<name>.md
/// ("Sans titre" or "Untitled", the front end picks the word).
#[tauri::command]
fn default_file(app: AppHandle, name: String) -> Result<String, String> {
    let docs = app.path().document_dir().map_err(err)?;
    let dir = docs.join("Sally");
    fs::create_dir_all(&dir).map_err(err)?;
    let file = dir.join(format!("{}.md", name.trim()));
    if !file.exists() {
        fs::write(&file, "").map_err(err)?;
    }
    Ok(file.to_string_lossy().into_owned())
}

/// The file in a command line ("Ouvrir avec Sally", double-click), if any.
fn file_arg(args: impl IntoIterator<Item = String>) -> Option<String> {
    args.into_iter()
        .skip(1)
        .find(|a| !a.starts_with('-') && Path::new(a).is_file())
}

#[tauri::command]
fn launch_file() -> Option<String> {
    file_arg(std::env::args())
}

/// Keeps a timestamped copy of the text in the app data folder.
#[tauri::command]
fn backup(app: AppHandle, path: String, content: String, stamp: String) -> Result<(), String> {
    if content.trim().is_empty() {
        return Ok(());
    }
    let stem = Path::new(&path)
        .file_stem()
        .map(|s| s.to_string_lossy().into_owned())
        .unwrap_or_else(|| "sans-titre".into());
    let safe: String = stem
        .chars()
        .map(|c| if c.is_alphanumeric() || c == ' ' || c == '-' || c == '_' { c } else { '_' })
        .collect();
    // A short hash of the full path keeps two "Chapitre.md" in different folders apart.
    let hash = path
        .bytes()
        .fold(1469598103934665603u64, |h, b| (h ^ b as u64).wrapping_mul(1099511628211));
    let dir = app
        .path()
        .app_data_dir()
        .map_err(err)?
        .join("backups")
        .join(format!("{}-{:08x}", safe.trim(), hash as u32));
    fs::create_dir_all(&dir).map_err(err)?;

    // The front end gives the local date and time ("2026-12-06 14-32-05"), so the
    // copies are easy to find by hand and sort by date.
    let name: String = stamp.chars().filter(|c| c.is_ascii_digit() || *c == '-' || *c == ' ').collect();
    let name = if name.trim().is_empty() {
        SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_secs()).unwrap_or(0).to_string()
    } else {
        name
    };
    fs::write(dir.join(format!("{name}.md")), content.as_bytes()).map_err(err)?;

    // Prune the oldest copies.
    let mut entries: Vec<PathBuf> = fs::read_dir(&dir)
        .map_err(err)?
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "md"))
        .collect();
    entries.sort();
    if entries.len() > MAX_BACKUPS {
        for old in &entries[..entries.len() - MAX_BACKUPS] {
            let _ = fs::remove_file(old);
        }
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // One Sally at a time: opening a file while she is running sends it to
        // the open window (two windows on one file would overwrite each other).
        .plugin(tauri_plugin_single_instance::init(|app, args, _cwd| {
            if let Some(w) = app.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.set_focus();
                if let Some(path) = file_arg(args) {
                    let _ = w.emit("open-file", path);
                }
            }
        }))
        // The window comes back where it was, at the size it was.
        // (Not its visibility: the front end shows it once the text is in.)
        .plugin(
            tauri_plugin_window_state::Builder::new()
                .with_state_flags(StateFlags::all() & !StateFlags::VISIBLE)
                .build(),
        )
        .plugin(tauri_plugin_dialog::init())
        // New versions download quietly and install when Sally closes.
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            read_text,
            write_text,
            write_bytes,
            file_exists,
            default_file,
            launch_file,
            backup
        ])
        .run(tauri::generate_context!())
        .expect("error while running Sally");
}
