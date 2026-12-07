fn main() {
    println!("cargo:rerun-if-changed=icons/icon.ico");
    println!("cargo:rerun-if-changed=icons/icon.png");
    println!("cargo:rerun-if-changed=icons/yier-tray.png");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("macos") {
        println!("cargo:rerun-if-changed=src/macos_overlay.m");
        cc::Build::new()
            .file("src/macos_overlay.m")
            .flag("-fobjc-arc")
            .compile("macos_overlay");
        println!("cargo:rustc-link-lib=framework=AppKit");
    }
    tauri_build::build();
}
