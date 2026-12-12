<h1 align="center">SELFEMO Homebrew Tap</h1>

<p align="center">Install SELFEMO’s open-source apps and developer tools on macOS and Linux.</p>

<p align="center"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=en">Website</a> ·
  <a href="#start">Quick start</a> ·
  <a href="#catalog">Software catalog</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/wiki/Home">Documentation</a> ·
  <a href="#support">Support</a>
</p>

<!-- TAP-BADGES:START -->

[![Homebrew](https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew)](https://brew.sh/) [![macOS](https://img.shields.io/badge/macOS-24465C?style=flat-square)](#macos) [![Linux](https://img.shields.io/badge/Linux-24465C?style=flat-square)](#linux) [![Software 2](https://img.shields.io/badge/Software-2-087E78?style=flat-square)](#catalog) [![Casks 2](https://img.shields.io/badge/Casks-2-087E78?style=flat-square)](#catalog) [![Formulae 1](https://img.shields.io/badge/Formulae-1-087E78?style=flat-square)](#catalog)

<!-- TAP-BADGES:END -->

Each project publishes its installers on GitHub Releases. This tap stores the Homebrew recipes and SHA-256 checksums. Select your platform in the catalog to jump to the install command.

<a name="start"></a>

## Quick start

Install [Homebrew](https://brew.sh/), follow its shell setup instructions and check `brew --version`. You can use the fully qualified commands below directly. To register this tap separately, run

```sh
brew tap selfemo/tap
```

Homebrew 6 requires [explicit trust](https://docs.brew.sh/Tap-Trust) by default. Review the recipe via its type link before installing. A fully qualified install trusts only that item. To use short names, grant `brew trust --cask ITEM` or `brew trust --formula ITEM` first. `brew trust selfemo/tap` also covers all future recipes and commands in this tap.

<a name="catalog"></a>

## Software catalog

Versions reflect the recipes in this tap. Each platform has its own entry.

<!-- SOFTWARE-LIST:START -->

| Software | Tap version | Platform & CPU | Type |
| --- | --- | --- | --- |
| [ClipAnchor](https://github.com/SELFEMO/ClipAnchor) | 1.0.2 | [macOS · Apple Silicon](#install-cask-clipanchor) | [Cask](Casks/clipanchor.rb) |
|  | 1.0.2 | [Linux · x86_64](#install-formula-clipanchor) | [Formula](Formula/clipanchor.rb) |
| [Privacy Watermark Codec](https://github.com/SELFEMO/privacy_watermark_codec) | 1.0.3 | [macOS · Apple Silicon / Intel](#install-cask-privacy-watermark-codec) | [Cask](Casks/privacy-watermark-codec.rb) |

<!-- SOFTWARE-LIST:END -->

## macOS

In **Apple menu → About This Mac**, look for **Chip** (Apple Silicon) or **Processor** (Intel). Choose a matching build. [Homebrew’s own system requirements](https://docs.brew.sh/Installation) also apply.

<!-- MACOS-INSTALL:START -->

<a name="install-cask-clipanchor"></a>

### ClipAnchor

**Apple Silicon** · [Project](https://github.com/SELFEMO/ClipAnchor) · [Homepage](https://selfemo.github.io/ClipAnchor/)

Portable clipboard pinning tool

```sh
brew install --cask selfemo/tap/clipanchor
```

<a name="install-cask-privacy-watermark-codec"></a>

### Privacy Watermark Codec

**Apple Silicon / Intel** · [Project](https://github.com/SELFEMO/privacy_watermark_codec)

Embed and extract encrypted watermarks in images and videos

```sh
brew install --cask selfemo/tap/privacy-watermark-codec
```

<!-- MACOS-INSTALL:END -->

Open the app from Applications. macOS may block unsigned or unnotarized apps. Verify the source and follow [Apple’s guidance](https://support.apple.com/en-us/102445). [macOS guide](https://github.com/SELFEMO/homebrew-tap/wiki/macOS-Guide)

## Linux

Follow [Homebrew on Linux](https://docs.brew.sh/Homebrew-on-Linux) to set up your shell. Check the CPU with `uname -m`. Desktop apps need a graphical session.

<!-- LINUX-INSTALL:START -->

<a name="install-formula-clipanchor"></a>

### ClipAnchor

**x86_64** · [Project](https://github.com/SELFEMO/ClipAnchor) · [Homepage](https://selfemo.github.io/ClipAnchor/)

Portable clipboard pinning tool

```sh
brew install selfemo/tap/clipanchor
```

Install GTK 3, WebKitGTK 4.1 and Ayatana AppIndicator, then run `clipanchor` in a desktop terminal.

<!-- LINUX-INSTALL:END -->

See the [Linux guide](https://github.com/SELFEMO/homebrew-tap/wiki/Linux-Guide) for runtime libraries, launchers and data locations.

## Command reference

Replace `TYPE` with `--cask` or `--formula`, `ITEM` with the full name from the install command, and `TERM` with a search term.

| Task | Command |
| --- | --- |
| Register | `brew tap selfemo/tap` |
| List taps | `brew tap` |
| Refresh Homebrew and taps | `brew update` |
| Search | `brew search TERM` |
| List installed packages | `brew list` |
| Show details | `brew info TYPE ITEM` |
| Check updates | `brew outdated TYPE ITEM` |
| Upgrade | `brew upgrade TYPE ITEM` |
| Reinstall | `brew reinstall TYPE ITEM` |
| Uninstall | `brew uninstall TYPE ITEM` |
| Remove tap | `brew untap selfemo/tap` |

> [!WARNING]
> `brew upgrade` without a target can upgrade all eligible packages. `brew uninstall --cask --zap ITEM` can remove preferences, user data and shared files. Back up before cleaning up.

## FAQ

<details>
<summary>Package missing or untrusted?</summary>

Run `brew update`, check the full name against the catalog and review `brew trust`. Registering a tap alone does not grant trust.

</details>

<details>
<summary>App won’t open or a library is missing?</summary>

Check the architecture and macOS security message. On Linux, inspect `brew info --formula ITEM` for runtime requirements.

</details>

<details>
<summary>Newer release, different in-app version or checksum mismatch?</summary>

The upstream workflow must publish a recipe before Homebrew sees a release. In-app updates may leave Homebrew’s record unchanged. If SHA-256 verification fails, stop and report the asset and recipe.

</details>

<details>
<summary>Moving from selfemo/clipanchor?</summary>

Confirm the new package is available for your platform, quit ClipAnchor and back up its data. Follow the [migration guide](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration) without `--zap`.

</details>

## Documentation

[Wiki](https://github.com/SELFEMO/homebrew-tap/wiki/Home) · [Getting started](https://github.com/SELFEMO/homebrew-tap/wiki/Getting-Started) · [Updates and migration](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration) · [Troubleshooting](https://github.com/SELFEMO/homebrew-tap/wiki/Troubleshooting)

## Publishing and maintenance

[![Update README](https://github.com/SELFEMO/homebrew-tap/actions/workflows/update-readme.yml/badge.svg?branch=main)](https://github.com/SELFEMO/homebrew-tap/actions/workflows/update-readme.yml)

Each app’s release workflow verifies asset digests and pushes recipes to `Casks/` or `Formula/`. The tap regenerates both catalogs on push. Include the version, description, homepage, URL, checksum and platform restrictions in each recipe. [Publishing guide](https://github.com/SELFEMO/homebrew-tap/wiki/Publishing-and-Maintenance)

Regenerate both READMEs locally with Node.js 24 from the repository root.

```sh
node scripts/update-readme.mjs
```

<a name="support"></a>

## Support

Report installation, checksum and distribution problems in [Tap Issues](https://github.com/SELFEMO/homebrew-tap/issues). For app features or bugs, follow the project link in the catalog.

## License

This tap is licensed under [MIT](./LICENSE). Each application retains its upstream license.
