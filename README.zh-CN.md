<h1 align="center">SELFEMO Homebrew Tap</h1>

<p align="center">通过 Homebrew 在 macOS 和 Linux 上安装 SELFEMO 的开源应用与开发工具。</p>

<p align="center"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=zh">软件官网</a> ·
  <a href="#start">快速开始</a> ·
  <a href="#catalog">软件目录</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/wiki/Home-zh-CN">完整文档</a> ·
  <a href="#support">问题反馈</a>
</p>

<!-- TAP-BADGES:START -->

[![Homebrew](https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew)](https://brew.sh/) [![macOS](https://img.shields.io/badge/macOS-24465C?style=flat-square)](#macos) [![Linux](https://img.shields.io/badge/Linux-24465C?style=flat-square)](#linux) [![Software 2](https://img.shields.io/badge/Software-2-087E78?style=flat-square)](#catalog) [![Casks 2](https://img.shields.io/badge/Casks-2-087E78?style=flat-square)](#catalog) [![Formulae 1](https://img.shields.io/badge/Formulae-1-087E78?style=flat-square)](#catalog)

<!-- TAP-BADGES:END -->

各项目在 GitHub Releases 发布安装包。本仓库提供 Homebrew 安装配方和 SHA-256 校验值。点击目录中的平台即可跳到对应的安装命令。

<a name="start"></a>

## 快速开始

安装 [Homebrew](https://brew.sh/zh-cn/)，按终端提示配置环境，用 `brew --version` 确认安装。下方的完整名称安装命令可以直接运行。如需单独注册本仓库，请执行

```sh
brew tap selfemo/tap
```

Homebrew 6 默认要求[显式信任第三方来源](https://docs.brew.sh/Tap-Trust)。安装前可点击目录中的类型查看配方。使用完整名称安装仅信任对应条目。使用短名称前可通过 `brew trust --cask ITEM` 或 `brew trust --formula ITEM` 单独授权。`brew trust selfemo/tap` 的范围包括此仓库现有和未来的所有配方及命令。

<a name="catalog"></a>

## 软件目录

版本以本仓库配方为准。同一软件的不同平台分别列出。

<!-- SOFTWARE-LIST:START -->

| 软件 | Homebrew 版本 | 平台与架构 | 类型 |
| --- | --- | --- | --- |
| [ClipAnchor](https://github.com/SELFEMO/ClipAnchor) | 1.0.2 | [macOS · Apple Silicon](#install-cask-clipanchor) | [Cask](Casks/clipanchor.rb) |
|  | 1.0.2 | [Linux · x86_64](#install-formula-clipanchor) | [Formula](Formula/clipanchor.rb) |
| [Privacy Watermark Codec](https://github.com/SELFEMO/privacy_watermark_codec) | 1.0.3 | [macOS · Apple Silicon / Intel](#install-cask-privacy-watermark-codec) | [Cask](Casks/privacy-watermark-codec.rb) |

<!-- SOFTWARE-LIST:END -->

## macOS

打开 **苹果菜单 → 关于本机**，查看“芯片”（Apple Silicon）或“处理器”（Intel）。请选择对应架构，同时核对 [Homebrew 系统要求](https://docs.brew.sh/Installation)。

<!-- MACOS-INSTALL:START -->

<a name="install-cask-clipanchor"></a>

### ClipAnchor

**Apple Silicon** · [项目](https://github.com/SELFEMO/ClipAnchor) · [主页](https://selfemo.github.io/ClipAnchor/)

将剪贴板内容置顶，方便随时查看。

```sh
brew install --cask selfemo/tap/clipanchor
```

<a name="install-cask-privacy-watermark-codec"></a>

### Privacy Watermark Codec

**Apple Silicon / Intel** · [项目](https://github.com/SELFEMO/privacy_watermark_codec)

在图片和视频中嵌入或提取加密水印。

```sh
brew install --cask selfemo/tap/privacy-watermark-codec
```

<!-- MACOS-INSTALL:END -->

安装后从“应用程序”打开。未签名或未公证的应用可能受到首次启动限制。请核实来源并参照 [Apple 官方说明](https://support.apple.com/zh-cn/102445)。[macOS 使用指南](https://github.com/SELFEMO/homebrew-tap/wiki/macOS-Guide-zh-CN)

## Linux

按照 [Linux 版 Homebrew 指南](https://docs.brew.sh/Homebrew-on-Linux) 配置终端，用 `uname -m` 查看架构。桌面应用需要图形会话。

<!-- LINUX-INSTALL:START -->

<a name="install-formula-clipanchor"></a>

### ClipAnchor

**x86_64** · [项目](https://github.com/SELFEMO/ClipAnchor) · [主页](https://selfemo.github.io/ClipAnchor/)

将剪贴板内容置顶，方便随时查看。

```sh
brew install selfemo/tap/clipanchor
```

请先安装 GTK 3、WebKitGTK 4.1 和 Ayatana AppIndicator，再在桌面终端运行 `clipanchor`。

<!-- LINUX-INSTALL:END -->

启动方式、运行库、桌面入口及数据目录见 [Linux 使用指南](https://github.com/SELFEMO/homebrew-tap/wiki/Linux-Guide-zh-CN)。

## 常用命令速查

将 `TYPE` 换成 `--cask` 或 `--formula`，`ITEM` 换成安装命令里的完整软件名，`TERM` 换成搜索关键词。

| 操作 | 命令 |
| --- | --- |
| 注册 | `brew tap selfemo/tap` |
| 查看已注册源 | `brew tap` |
| 更新 Homebrew 与软件索引 | `brew update` |
| 搜索 | `brew search TERM` |
| 查看已安装软件 | `brew list` |
| 查看信息 | `brew info TYPE ITEM` |
| 检查更新 | `brew outdated TYPE ITEM` |
| 升级指定软件 | `brew upgrade TYPE ITEM` |
| 重新安装 | `brew reinstall TYPE ITEM` |
| 卸载 | `brew uninstall TYPE ITEM` |
| 移除软件源 | `brew untap selfemo/tap` |

> [!WARNING]
> 不指定软件的 `brew upgrade` 可能升级所有符合条件的软件。`brew uninstall --cask --zap ITEM` 可能删除偏好设置、用户数据和共享文件。清理前请备份。

## 常见问题

<details>
<summary>找不到软件或提示未信任？</summary>

执行 `brew update`，对照目录核实完整名称，再用 `brew trust` 查看授权。注册 Tap 不会自动授予信任。

</details>

<details>
<summary>应用打不开或缺少运行库？</summary>

检查芯片架构和 macOS 安全提示。Linux 用户可用 `brew info --formula ITEM` 查看运行依赖。

</details>

<details>
<summary>上游版本更新、应用内版本不同或校验失败？</summary>

上游工作流更新配方后，Homebrew 才能识别新版本。应用内更新可能不会同步 Homebrew 记录。SHA-256 校验失败时请停止安装并反馈资产及配方信息。

</details>

<details>
<summary>如何从 selfemo/clipanchor 迁移？</summary>

先确认新来源已支持你的平台，完全退出 ClipAnchor 并备份数据，再按[迁移指南](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration-zh-CN)操作。不要使用 `--zap`。

</details>

## 完整文档

[文档首页](https://github.com/SELFEMO/homebrew-tap/wiki/Home-zh-CN) · [入门](https://github.com/SELFEMO/homebrew-tap/wiki/Getting-Started-zh-CN) · [更新与迁移](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration-zh-CN) · [故障排查](https://github.com/SELFEMO/homebrew-tap/wiki/Troubleshooting-zh-CN)

## 发布与维护

[![Update README](https://github.com/SELFEMO/homebrew-tap/actions/workflows/update-readme.yml/badge.svg?branch=main)](https://github.com/SELFEMO/homebrew-tap/actions/workflows/update-readme.yml)

各应用的发布工作流校验资产摘要，将配方推送至 `Casks/` 或 `Formula/`，触发双语目录更新。新配方应提供版本、简介、主页、下载地址、校验值及平台限制。详见[发布与维护](https://github.com/SELFEMO/homebrew-tap/wiki/Publishing-and-Maintenance-zh-CN)。

在仓库根目录使用 Node.js 24 离线生成两份 README。

```sh
node scripts/update-readme.mjs
```

<a name="support"></a>

## 问题反馈

安装、校验及分发问题请提交至 [Tap Issues](https://github.com/SELFEMO/homebrew-tap/issues)。应用功能问题请通过目录中的项目链接前往对应源码仓库反馈。

## 许可证

本仓库采用 [MIT 许可证](./LICENSE)。各软件遵循各自上游许可证。
