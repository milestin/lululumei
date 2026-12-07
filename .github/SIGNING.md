# Windows 代码签名

Windows 主程序和安装包使用同一份 Lulu and Lumei 自签名 Authenticode 证书，并加上可信时间戳。Windows 默认可能仍提示发布者不受信任。发行附件中的 `LuluLumei_windows-signing.cer` 是用于核对发布身份的公开证书。

证书 SHA-256 指纹为 `ED8477D24DDD32E097EC5C393796B2764E3AA8B1BBAD398ABA7ED5FDA9499076`。

从 GitHub Actions 手动运行 **Build signed Windows installer**。流程复用仓库 Actions Secrets 中的 `WINDOWS_SIGNING_PFX_BASE64` 和 `WINDOWS_SIGNING_PFX_PASSWORD`，并校验指纹、签名和时间戳。待构建成功后，从 `lululumei-signed-windows-x64` 产物下载安装包、公开证书和校验文件，可以添加到对应的 GitHub Release 草稿。
