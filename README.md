# 噜噜和噜妹桌宠

适用于 macOS 和 Windows 10/11 的透明桌宠。沿用 YIERBUBU 的动作和交互，根据参考图使用 GPT Image 2 生成噜噜和噜妹的素材。

在设置中切换噜噜和噜妹。两只桌宠都会伸爪按对应的键帽，按住头部可以揉头，拖动其他区域可以移动桌宠。右键打开快捷菜单，可调整缩放、置顶、按键投影和鼠标穿透。隐藏或开启穿透后，可用 macOS 程序坞图标或 Windows 托盘菜单恢复。macOS 若需要在其他应用获得焦点时同步键鼠，可在系统设置的「隐私与安全性 → 输入监控」中启用桌宠。

闲置时桌宠会喝热茶或奶茶、转椅摸鱼、看手机或趴桌睡觉。切换角色时两只会跳下椅子、击掌交班，接班角色再坐回工位。启动时会从键盘后探头，退出时会蹬开键盘离场。

## 开发与打包

使用 Node.js 22 和 Rust。Windows 本机打包还需要 Visual Studio C++ Build Tools 和 WebView2，macOS 本机打包需要 Xcode 命令行工具。

```sh
npm ci
npm run tauri:dev
npm run tauri:build
```

- macOS 在 `src-tauri/target/release/bundle/` 下生成 `macos/*.app` 和 `dmg/*.dmg`。
- Windows 在 `src-tauri/target/release/bundle/nsis/` 下生成安装程序。
- 可用 `npm run dev` 打开浏览器预览。浏览器预览使用窗口内输入。

项目代码采用 [MIT License](./LICENSE)。
