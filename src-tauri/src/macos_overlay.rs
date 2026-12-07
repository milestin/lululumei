extern "C" {
    fn keep_pet_visible_when_inactive(window: *mut std::ffi::c_void);
    fn show_pet_without_focus(window: *mut std::ffi::c_void);
}

pub fn configure_overlay(overlay: &tauri::WebviewWindow) {
    if let Ok(window) = overlay.ns_window() {
        unsafe { keep_pet_visible_when_inactive(window) };
    }
}

pub fn show(pet: &tauri::WebviewWindow) -> tauri::Result<()> {
    let window = pet.ns_window()? as usize;
    pet.run_on_main_thread(move || unsafe { show_pet_without_focus(window as *mut _) })
}
