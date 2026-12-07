# Code signing policy

Windows 发行版计划在 SignPath Foundation 批准后使用其项目证书。届时适用的署名为 “Free code signing provided by SignPath.io, certificate by SignPath Foundation”。

项目维护者负责提交和审查代码。外部贡献由维护者审查，每个正式签名请求都由项目维护者批准。维护入口见[源代码仓库](https://github.com/MilesTin/lululumei)。

桌宠在本机使用键鼠事件播放动画，应用代码没有记录或上传键鼠输入。Windows 安装时，如果系统缺少 WebView2，安装程序会从微软下载该运行组件。[Microsoft Edge 隐私声明](https://privacy.microsoft.com/privacystatement)

## GitHub Actions 接入

在项目审核通过后，把此仓库的 GitHub Actions 配置为 SignPath 的受信任构建来源。将以下值配置到仓库的 Actions 设置。

| 类型 | 名称 | 对应设置 |
| --- | --- | --- |
| Secret | `SIGNPATH_API_TOKEN` | 有权提交此项目签名请求的 SignPath API 令牌 |
| Variable | `SIGNPATH_ORGANIZATION_ID` | SignPath 组织 ID |
| Variable | `SIGNPATH_PROJECT_SLUG` | 项目 slug |
| Variable | `SIGNPATH_SIGNING_POLICY_SLUG` | 带人工批准的发行签名策略 slug |
| Variable | `SIGNPATH_APP_ARTIFACT_SLUG` | ZIP 中签署 `yierbubu.exe` 的产物配置 |
| Variable | `SIGNPATH_INSTALLER_ARTIFACT_SLUG` | ZIP 中签署 `setup.exe` 的产物配置 |

两个产物配置都应限制允许签名的文件，并按 SignPath 条款校验产品名称和版本。“Build signed Windows installer”在 `main` 上手动运行。先批准主程序签名，再批准安装包签名。下载最终的 `lululumei-signed-windows-x64` 产物，将其中的安装包和校验文件加到对应的 GitHub Release 草稿。发布说明应链接本页。

[SignPath GitHub Actions 文档](https://docs.signpath.io/trusted-build-systems/github) · [SignPath Foundation 条款](https://signpath.org/terms)
