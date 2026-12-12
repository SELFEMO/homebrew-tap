# SELFEMO Homebrew Tap 接入必读

供接入或维护 `selfemo/tap` 的应用项目和 Codex 使用。以下是目标规范，旧配方可能尚未符合。只处理当前项目已有的功能和实际支持的平台。

**流程**　应用构建 → 签名与最终安装包验收 → GitHub Release → 上游 Actions 校验资产并推送配方 → `SELFEMO/homebrew-tap@main` → Deploy Pages 刷新展厅。用户用 `brew update` 刷新索引，按类型用 `brew upgrade --cask selfemo/tap/<token>` 或 `--formula` 升级。

## 1. 先调查，再实施

遵守当前项目的 `AGENTS.md`。只读核对版本来源、构建入口、签名、安装包、更新器、安装脚本、配方和工作流。列出与本规范的差异、最小改动、文档影响和验收命令，待用户批准再改。保留已有修改，未经授权不改其他仓库、不提交、推送、发布或触发远端任务。

## 2. 构建与发布

- 以项目版本源为准。正式标签用 `release-vX.Y.Z`，预发布用 `pre-release-vX.Y.Z`。沿用已确认的重建规则，禁止同标签替换已发布资产。
- 保留稳定文件名，明确系统、CPU 和格式，如 `<app>-macos-arm64.dmg`。先建草稿，上传全部目标资产，确认状态为 `uploaded` 且摘要有效，再发布正式版。

## 3. macOS 应用签名与隔离（发布前必查）

**先区分四件事。** SHA-256 比对下载文件与发布资产。Ad-hoc 签名可检查签名后包内代码与资源是否改变，不能证明发布者身份。Developer ID 用于验证开发者身份，公证是 Apple 的独立检查。开源项目同样受 Gatekeeper 检查，签名验证通过不保证首次启动免提示。

### 在应用仓库完成签名

1. 已有有效 Developer ID 签名和公证流程的项目继续保留。暂时无法公证时，优先使用框架原生的免费 Ad-hoc 签名。[Tauri](https://v2.tauri.app/distribute/sign/macos/#ad-hoc-signing) 支持时将 `bundle.macOS.signingIdentity` 设为 `"-"`，无需付费证书或 Apple 凭据。
2. 先放好资源和辅助程序。按[由内向外的顺序](https://developer.apple.com/library/archive/technotes/tn2206/_index.html)处理实际存在的 FFmpeg、dylib、Framework、Helper、XPC 等嵌套代码，最后签完整 `.app`。保留 Bundle ID 和必要的 entitlements。框架已处理的步骤不重复执行，禁止用 `--deep --force` 一次性重签整个包。
3. 签后不得再改 `Info.plist`、可执行文件或资源。需要修改时回到签名前步骤重新构建。禁止把签名修复留给 Cask 的安装钩子或用户。

### 验收实际交付物

每个发布架构都要检查打包前的完整 `.app`，再挂载最终 DMG，检查镜像内的 `.app`。若发布 ZIP，检查解压后的副本。将路径换成各阶段的真实应用路径。

```sh
codesign -dv --verbose=4 "/path/to/App.app"
codesign --verify --deep --strict --verbose=2 "/path/to/App.app"
```

第一条只展示签名信息。仅看到 `Signature=adhoc` 不能判定成功。若同时看到 `linker-signed`、`Info.plist=not bound`、`Sealed Resources=none`，重点排查是否只签了主程序。第二条递归验证包和嵌套代码，**非零退出即停止发布该产物**。例如 `code has no resources but signature indicates they must be present` 属于签名验证失败，不能按普通未公证提示处理。

### 保留隔离，按提示处理

检查打包脚本、Cask、安装器、首次启动逻辑和双语文档。保留 `com.apple.quarantine` 下载来源标记。禁止自动删除该属性、要求用户用 `sudo xattr` 清除隔离、关闭 Gatekeeper 或跳过下载校验。即使隔离属性不存在，签名仍可能无效。

| macOS 提示 | 处理方式 |
| --- | --- |
| 无法验证开发者或未公证 | 如实说明签名状态。仅在来源可信、摘要和包签名均通过且系统提供该选项时，按 [Apple 指引](https://support.apple.com/zh-cn/102445)在“系统设置 → 隐私与安全性”中对该应用选择“仍要打开”。 |
| 已损坏，建议移到废纸篓 | 停止启动。核对下载来源、架构和摘要，对比镜像内与安装后副本的签名，检查嵌套程序及签后改动。若原包验证失败，修复上游构建并发布新版本。 |
| 将损坏电脑或检测到恶意软件 | 停止使用并报告，禁止引导放行。 |

## 4. 统一校验

- 通过 GitHub Releases API 按事件 Release ID 或指定标签取资产，禁止用 `latest` 代替目标版本。精确匹配文件名和架构，读取 `asset.digest`，要求 `sha256:` 后有 64 位十六进制字符。配方写入去掉前缀的摘要，禁止 `sha256 :no_check`。
- 不生成、不要求上传独立 `SHA256SUMS` 或 `.sha256`。同步迁移已有应用内更新器和 Windows 安装脚本，下载后计算文件摘要并比对，缺失或不符就停止自动安装。保留框架数字签名验证。Homebrew 管理的安装优先通过 brew 升级，避免混装。

## 5. 上游同步配方

- 监听 `release.published`，跳过草稿和预发布，核对正式标签与源码版本。支持在默认分支通过 `workflow_dispatch` 输入 `release_tag` 补同步，使用当前同步逻辑和目标标签的源码版本。补传资产不会重放发布事件。
- 应用仓库维护 `Casks/<token>.rb` 或 `Formula/<token>.rb`。同一软件沿用同一小写 token。明确名称、简介、主页、版本、含真实标签的下载 URL、系统及架构限制。每个安装包独立校验，组合配方所需资产齐备才更新。缺包保留原配方，不回退版本。升级和普通卸载保留用户数据。
- 当前仓库令牌只读。跨仓库用仅对目标 Tap 有 Contents 读写权限的 `HOMEBREW_TAP_TOKEN`，不暴露凭据。仅暂存本应用配方，无变化不提交，冲突时基于最新 `main` 重算，禁止强推。

## 6. 交付验收

核对上游任务、Tap 配方和[软件展厅](https://selfemo.github.io/homebrew-tap/?lang=zh#software)。展厅静态解析 Ruby，按配方标签查询同版资产。区分 Homebrew 可安装平台与 Release 可下载平台。仅补传资产时可手动运行 Tap 的 Deploy Pages。README 和 Wiki 人工维护。

只执行获批的精准验证，区分离线检查、真实签名、安装和线上发布结果。未验证项如实标注。
