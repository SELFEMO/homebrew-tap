<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=en"><img src="./docs/assets/selfemo-brew-tap.svg" width="160" height="160" alt="SELFEMO Software"></a>
</p>

<h1 align="center">SELFEMO Homebrew Tap</h1>

<p align="center">Install and update SELFEMO’s open-source software on macOS and Linux.</p>

<p align="center"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=en#software">Browse software</a> ·
  <a href="#start">Quick start</a> ·
  <a href="#updates">How updates work</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/wiki/Home">Wiki</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/issues">Support</a>
</p>

[![Homebrew](https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew)](https://brew.sh/)
[![Deploy Pages](https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml/badge.svg?branch=main)](https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml)

## How this tap works

`selfemo/tap` is a third-party Homebrew repository maintained by [SELFEMO](https://github.com/SELFEMO) for my own open-source projects. Each project publishes its installers on GitHub Releases. This repository holds the recipes Homebrew uses to select an asset, verify its SHA-256 checksum and install the software.

A **Cask** describes how to install a packaged application. A **Formula** defines installation steps that can include unpacking a prebuilt binary. The recipe determines which systems and processors Homebrew can install on. The same release may offer other builds for direct download.

<a name="start"></a>

## Quick start

1. Install [Homebrew](https://brew.sh/) and complete the shell setup shown by the installer. Check that `brew --version` works.
2. [Browse software](https://selfemo.github.io/homebrew-tap/?lang=en#software) and find the **Install with Homebrew** command for your operating system and CPU. For Windows or another build without a matching command, follow the product’s GitHub Release link.
3. Review the corresponding [Cask](./Casks/) or [Formula](./Formula/) and run the full command. Homebrew adds the tap as needed.

To register this tap separately, run

```sh
brew tap selfemo/tap
```

### Trust and package names

Homebrew 6 requires [explicit trust](https://docs.brew.sh/Tap-Trust) by default because recipes can execute Ruby code. Registering a tap alone does not grant trust. Installing by full name trusts only the selected item.

Replace `TOKEN` with the recipe filename without `.rb`. Choose the command that matches the recipe type.

| Type | Install by full name | Grant individual trust before using a short name |
| --- | --- | --- |
| Cask | `brew install --cask selfemo/tap/TOKEN` | `brew trust --cask selfemo/tap/TOKEN` |
| Formula | `brew install --formula selfemo/tap/TOKEN` | `brew trust --formula selfemo/tap/TOKEN` |

Use `brew trust` to review your choices. Only use `brew trust selfemo/tap` if you accept every current and future recipe and external command in this tap.

## Command reference

Replace `TYPE` with `--cask` or `--formula`, `ITEM` with the full name `selfemo/tap/TOKEN`, and `TERM` with a search term.

| Task | Command |
| --- | --- |
| List taps | `brew tap` |
| Refresh Homebrew and tap definitions | `brew update` |
| Search packages | `brew search TERM` |
| List installed packages | `brew list` |
| Inspect a package | `brew info TYPE ITEM` |
| Check for an update | `brew outdated TYPE ITEM` |
| Upgrade one package | `brew upgrade TYPE ITEM` |
| Reinstall | `brew reinstall TYPE ITEM` |
| Uninstall | `brew uninstall TYPE ITEM` |
| Remove the tap once unused | `brew untap selfemo/tap` |

> [!WARNING]
> Running `brew upgrade` without a target can upgrade all eligible packages. Adding `--zap` to a Cask uninstall can delete preferences, user data and shared files. Back up first.

<a name="updates"></a>

## How updates work

1. **Application release.** Each project publishes its assets, checks their digests and pushes the corresponding recipes to this tap.
2. **Homebrew update.** Once a recipe reaches `main`, run `brew update` to refresh local definitions, then `brew upgrade TYPE ITEM` to upgrade the installed package. An in-app update may leave Homebrew’s version record unchanged.
3. **Website refresh.** [Deploy Pages](https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml) reads the recipes and looks up assets for their exact release tags. The website updates independently of Homebrew. Both READMEs are maintained by hand.

If a new release is missing, check the recipe version first. If a checksum fails, stop the installation and report the asset and recipe involved.

## Repository layout

| Path | Purpose |
| --- | --- |
| [Casks/](./Casks/) and [Formula/](./Formula/) | Installation recipes maintained by the application projects |
| [scripts/catalog.mjs](./scripts/catalog.mjs) | Reads and groups recipe metadata without executing Ruby |
| [scripts/build-pages.mjs](./scripts/build-pages.mjs) | Generates website data from recipes and release assets |
| [docs/](./docs/) | Bilingual GitHub Pages website |

## Documentation and support

[Getting started](https://github.com/SELFEMO/homebrew-tap/wiki/Getting-Started) · [Updates and migration](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration) · [Troubleshooting](https://github.com/SELFEMO/homebrew-tap/wiki/Troubleshooting) · [Publishing](https://github.com/SELFEMO/homebrew-tap/wiki/Publishing-and-Maintenance)

Report recipe, installation or checksum problems in [Tap Issues](https://github.com/SELFEMO/homebrew-tap/issues). For application bugs and feature requests, follow the GitHub link on the [software website](https://selfemo.github.io/homebrew-tap/?lang=en#software) to the project’s own repository.

## License

This tap uses the [MIT License](./LICENSE). Each application retains its own license.
