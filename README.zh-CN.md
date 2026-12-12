<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=zh"><img src="./docs/assets/selfemo-brew-tap.svg" width="160" height="160" alt="SELFEMO 软件展厅"></a>
</p>

<h1 align="center">SELFEMO Homebrew Tap</h1>

<p align="center">通过 Homebrew 在 macOS 和 Linux 上安装和更新 SELFEMO 的开源软件。</p>

<p align="center"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=zh#software">软件展厅</a> ·
  <a href="#start">快速开始</a> ·
  <a href="#updates">更新机制</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/wiki/Home-zh-CN">使用文档</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/issues">问题反馈</a>
</p>

[![Homebrew](https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew)](https://brew.sh/zh-cn/)
[![Deploy Pages](https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml/badge.svg?branch=main)](https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml)

## 工作原理

`selfemo/tap` 是我为个人开源项目维护的第三方 Homebrew 软件源。各项目在 [SELFEMO](https://github.com/SELFEMO) 名下独立发布软件，安装包存放在对应项目的 GitHub Releases 中。Homebrew 读取本仓库的配方，选择安装包、核对 SHA-256 校验值并完成安装。

**Cask** 描述打包应用的安装方式。**Formula** 定义具体的安装步骤，也可以解包预编译程序。通过 Homebrew 安装时，系统和处理器支持范围以配方为准。同一版本的发布页还可能提供其他平台的安装包。

<a name="start"></a>

## 快速开始

1. 安装 [Homebrew](https://brew.sh/zh-cn/)，按安装器提示配置终端环境，再用 `brew --version` 确认命令可用。
2. 打开[软件展厅](https://selfemo.github.io/homebrew-tap/?lang=zh#software)，在“通过 Homebrew 安装”下找到与操作系统、处理器匹配的命令。Windows 用户或未找到对应命令的用户可通过产品卡片前往 GitHub 发布页下载。
3. 查看对应的 [Cask](./Casks/) 或 [Formula](./Formula/)，确认来源后执行完整安装命令。Homebrew 会按需注册这个 Tap。

如需预先注册本仓库，可单独运行

```sh
brew tap selfemo/tap
```

### 信任与软件名称

配方可以执行 Ruby 代码，因此 Homebrew 6 默认要求[显式信任第三方来源](https://docs.brew.sh/Tap-Trust)。注册 Tap 不会自动授予信任。使用完整名称安装时，仅信任本次选择的软件。

将 `TOKEN` 替换为去掉 `.rb` 后缀的配方文件名，按配方类型选择命令。

| 类型 | 使用完整名称安装 | 使用短名称前单独授权 |
| --- | --- | --- |
| Cask | `brew install --cask selfemo/tap/TOKEN` | `brew trust --cask selfemo/tap/TOKEN` |
| Formula | `brew install --formula selfemo/tap/TOKEN` | `brew trust --formula selfemo/tap/TOKEN` |

用 `brew trust` 查看已授予的信任。仅当你愿意信任本仓库现有及未来的全部配方和外部命令时，才使用 `brew trust selfemo/tap`。

## 常用命令速查

将 `TYPE` 换成 `--cask` 或 `--formula`，`ITEM` 换成完整软件名 `selfemo/tap/TOKEN`，`TERM` 换成搜索关键词。

| 操作 | 命令 |
| --- | --- |
| 查看已注册的软件源 | `brew tap` |
| 更新 Homebrew 和本地配方索引 | `brew update` |
| 搜索软件 | `brew search TERM` |
| 查看已安装软件 | `brew list` |
| 查看软件信息 | `brew info TYPE ITEM` |
| 检查指定软件是否可升级 | `brew outdated TYPE ITEM` |
| 升级指定软件 | `brew upgrade TYPE ITEM` |
| 重新安装 | `brew reinstall TYPE ITEM` |
| 卸载软件 | `brew uninstall TYPE ITEM` |
| 移除不再使用的软件源 | `brew untap selfemo/tap` |

> [!WARNING]
> 不指定软件执行 `brew upgrade` 可能升级所有符合条件的软件。卸载 Cask 时添加 `--zap` 可能删除偏好设置、用户数据和共享文件，请先备份。

<a name="updates"></a>

## 更新机制

1. **应用发布**。各项目独立发布安装包，发布工作流核对资产摘要，再将相应配方推送至本仓库。
2. **本地升级**。配方进入 `main` 后，执行 `brew update` 刷新本地索引，再执行 `brew upgrade TYPE ITEM` 升级指定软件。通过应用内更新替换程序后，Homebrew 的版本记录可能仍保留旧值。
3. **展厅刷新**。[Deploy Pages](https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml) 读取配方，按配方对应的发布标签查询安装包并更新网站。网站部署与 Homebrew 分发相互独立。中英文 README 均由人工维护。

如果上游已发布新版本但本地仍无法升级，请先核对仓库中的配方版本。若 SHA-256 校验失败，请停止安装，并反馈涉及的安装包和配方。

## 仓库结构

| 路径 | 用途 |
| --- | --- |
| [Casks/](./Casks/) 和 [Formula/](./Formula/) | 存放各应用项目维护的安装配方 |
| [scripts/catalog.mjs](./scripts/catalog.mjs) | 静态读取配方信息，按软件归组，不执行 Ruby 代码 |
| [scripts/build-pages.mjs](./scripts/build-pages.mjs) | 结合配方与同版本发布资产生成网站数据 |
| [docs/](./docs/) | 双语软件展厅的 GitHub Pages 源码 |

## 文档与反馈

[快速入门](https://github.com/SELFEMO/homebrew-tap/wiki/Getting-Started-zh-CN) · [更新与迁移](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration-zh-CN) · [故障排查](https://github.com/SELFEMO/homebrew-tap/wiki/Troubleshooting-zh-CN) · [发布与维护](https://github.com/SELFEMO/homebrew-tap/wiki/Publishing-and-Maintenance-zh-CN)

配方、安装或校验问题请提交至 [Tap Issues](https://github.com/SELFEMO/homebrew-tap/issues)。应用功能问题和改进建议请通过[软件展厅](https://selfemo.github.io/homebrew-tap/?lang=zh#software)中的 GitHub 链接前往对应项目反馈。

## 许可证

本仓库采用 [MIT 许可证](./LICENSE)。各软件遵循各自项目的许可证。
