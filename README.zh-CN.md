<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=zh"><img src="./docs/assets/selfemo-brew-tap.svg" width="112" height="112" alt="SELFEMO"></a>
</p>

<h1 align="center">SELFEMO Homebrew Tap</h1>

<p align="center">
  SELFEMO 官方软件源，供 macOS 和 Linux 用户安装、更新桌面应用。<br>
  <a href="./README.md">English</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <a href="https://brew.sh/zh-cn/"><img src="https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew" alt="Homebrew selfemo/tap"></a>
  <a href="https://github.com/SELFEMO/homebrew-tap/actions/workflows/check-catalog.yml"><img src="https://github.com/SELFEMO/homebrew-tap/actions/workflows/check-catalog.yml/badge.svg?branch=main" alt="双语目录检查"></a>
  <a href="https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml"><img src="https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml/badge.svg?branch=main" alt="展厅部署"></a>
</p>

<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=zh#software"><strong>软件展厅与下载</strong></a> ·
  <a href="#start">安装</a> · <a href="#updates">更新</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/wiki/Home-zh-CN">使用文档</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/issues">问题反馈</a>
</p>

<a name="start"></a>

## 通过 Homebrew 安装

先[安装 Homebrew](https://brew.sh/zh-cn/)，按提示配置终端环境。在表中找到自己的系统和处理器，查看对应配方后，复制完整命令执行。Homebrew 会按需注册 `selfemo/tap`。

<!-- catalog:start -->
| 软件 | 系统 · 处理器 | 配方 | 安装命令 |
| --- | --- | --- | --- |
| [ClipAnchor](https://github.com/SELFEMO/ClipAnchor) | macOS · Apple Silicon / Intel | [Cask](./Casks/clipanchor.rb) | `brew install --cask selfemo/tap/clipanchor` |
| [ClipAnchor](https://github.com/SELFEMO/ClipAnchor) | Linux · ARM64 / x86_64 | [Formula](./Formula/clipanchor.rb) | `brew install --formula selfemo/tap/clipanchor` |
| [Privacy Watermark Codec](https://github.com/SELFEMO/privacy_watermark_codec) | macOS · Apple Silicon / Intel | [Cask](./Casks/privacy-watermark-codec.rb) | `brew install --cask selfemo/tap/privacy-watermark-codec` |
| [Privacy Watermark Codec](https://github.com/SELFEMO/privacy_watermark_codec) | Linux · ARM64 / x86_64 | [Cask](./Casks/privacy-watermark-codec.rb) | `brew install --cask selfemo/tap/privacy-watermark-codec` |
<!-- catalog:end -->

**使用 Windows 或需要其他安装包？** 打开[软件展厅](https://selfemo.github.io/homebrew-tap/?lang=zh#software)，按系统和架构筛选。Windows 用户可直接下载 x64 或 ARM64 安装包。对于已接入 Homebrew 的平台，下载区会匹配该架构的配方版本。ClipAnchor 的 Intel Mac 版本仍待实机验证。

- **macOS** — 在“应用程序”中打开软件。首次启动遇到提示时，请查看 [macOS 使用指南](https://github.com/SELFEMO/homebrew-tap/wiki/macOS-Guide-zh-CN)。
- **Linux** — 在图形会话的终端中运行 `clipanchor` 或 `privacy-watermark-codec`。两者都需要 GTK 3 和 WebKitGTK 4.1，ClipAnchor 还需要 Ayatana AppIndicator。详见 [Linux 使用指南](https://github.com/SELFEMO/homebrew-tap/wiki/Linux-Guide-zh-CN)。

### 为什么要保留完整命令

这是 [SELFEMO](https://github.com/SELFEMO) 维护的第三方 Homebrew 软件源。ClipAnchor 在 macOS 使用 Cask，在 Linux 使用同名的 Formula。Privacy Watermark Codec 在两个系统上都使用 Cask。请保留命令中的配方类型，Homebrew 会自动选择适合当前处理器的安装包。

Homebrew 6 默认要求[显式信任第三方来源](https://docs.brew.sh/Tap-Trust)。用完整名称安装只会信任选中的软件。若要单独注册软件源，执行 `brew tap selfemo/tap`。用 `brew trust` 查看已授予的信任。

<a name="updates"></a>

## 更新与卸载

先运行 `brew update` 刷新配方，再沿用安装时的类型和完整名称。管理 Privacy Watermark Codec 时，两个系统都使用表中的 Cask 命令，将 `clipanchor` 换成 `privacy-watermark-codec`。

| 操作 | ClipAnchor · macOS | ClipAnchor · Linux |
| --- | --- | --- |
| 查看信息 | `brew info --cask selfemo/tap/clipanchor` | `brew info --formula selfemo/tap/clipanchor` |
| 升级 | `brew upgrade --cask selfemo/tap/clipanchor` | `brew upgrade --formula selfemo/tap/clipanchor` |
| 卸载 | `brew uninstall --cask selfemo/tap/clipanchor` | `brew uninstall --formula selfemo/tap/clipanchor` |

> [!WARNING]
> 单独执行 `brew upgrade` 可能升级所有符合条件的软件。卸载 Cask 时添加 `--zap` 可能删除用户数据。[从 ClipAnchor 旧源迁移](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration-zh-CN)前请先备份。

## 软件目录如何更新

1. 应用项目在 GitHub 发布正式版。上游工作流核对发布标签和安装包摘要后，更新对应的 [Cask](./Casks/) 或 [Formula](./Formula/)。
2. [Deploy Pages](./.github/workflows/deploy-pages.yml) 静态读取配方，按系统和架构核对同版本发布资产，全程不执行配方中的 Ruby 代码。缺少必要安装包或摘要不匹配时，展厅保留上一次成功部署的内容。
3. 维护者手工更新两份 README 的目录表。[双语目录检查](./.github/workflows/check-catalog.yml) 独立报告差异，不阻塞展厅部署。本地预览请用 Node.js 24 执行 `node scripts/build-pages.mjs --offline`，再打开 [docs/index.html](./docs/index.html)。离线模式会核对目录表并保留发布页链接，不查询下载清单。

[发布与维护](https://github.com/SELFEMO/homebrew-tap/wiki/Publishing-and-Maintenance-zh-CN) · [故障排查](https://github.com/SELFEMO/homebrew-tap/wiki/Troubleshooting-zh-CN) · [反馈安装问题](https://github.com/SELFEMO/homebrew-tap/issues)

若校验失败，请停止安装，反馈时附上软件名、系统、处理器架构和错误提示。应用功能问题请点击表中的软件名前往对应项目反馈。

## 许可证

本仓库采用 [MIT 许可证](./LICENSE)。各软件遵循各自项目的许可证。
