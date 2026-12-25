<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=en"><img src="./docs/assets/selfemo-brew-tap.svg" width="112" height="112" alt="SELFEMO"></a>
</p>

<h1 align="center">SELFEMO Homebrew Tap</h1>

<p align="center">
  The official tap for SELFEMO desktop apps on macOS and Linux.<br>
  <strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://brew.sh/"><img src="https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew" alt="Homebrew selfemo/tap"></a>
  <a href="https://github.com/SELFEMO/homebrew-tap/actions/workflows/check-catalog.yml"><img src="https://github.com/SELFEMO/homebrew-tap/actions/workflows/check-catalog.yml/badge.svg?branch=main" alt="Check README catalogs"></a>
  <a href="https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml"><img src="https://github.com/SELFEMO/homebrew-tap/actions/workflows/deploy-pages.yml/badge.svg?branch=main" alt="Deploy Pages"></a>
</p>

<p align="center">
  <a href="https://selfemo.github.io/homebrew-tap/?lang=en#software"><strong>Software &amp; downloads</strong></a> ·
  <a href="#start">Install</a> · <a href="#updates">Update</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/wiki/Home">Wiki</a> ·
  <a href="https://github.com/SELFEMO/homebrew-tap/issues">Support</a>
</p>

<a name="start"></a>

## Install with Homebrew

[Install Homebrew](https://brew.sh/) and finish its shell setup. Find your system and processor below, review the linked recipe, then copy the entire command. Homebrew adds `selfemo/tap` as needed.

<!-- catalog:start -->
| Software | System · processor | Recipe | Install command |
| --- | --- | --- | --- |
| [ClipAnchor](https://github.com/SELFEMO/ClipAnchor) | macOS · Apple Silicon / Intel | [Cask](./Casks/clipanchor.rb) | `brew install --cask selfemo/tap/clipanchor` |
| [ClipAnchor](https://github.com/SELFEMO/ClipAnchor) | Linux · ARM64 / x86_64 | [Formula](./Formula/clipanchor.rb) | `brew install --formula selfemo/tap/clipanchor` |
| [Privacy Watermark Codec](https://github.com/SELFEMO/privacy_watermark_codec) | macOS · Apple Silicon / Intel | [Cask](./Casks/privacy-watermark-codec.rb) | `brew install --cask selfemo/tap/privacy-watermark-codec` |
| [Privacy Watermark Codec](https://github.com/SELFEMO/privacy_watermark_codec) | Linux · ARM64 / x86_64 | [Cask](./Casks/privacy-watermark-codec.rb) | `brew install --cask selfemo/tap/privacy-watermark-codec` |
<!-- catalog:end -->

**Windows or another build?** Choose your system and architecture in the [software catalog](https://selfemo.github.io/homebrew-tap/?lang=en#software). Windows users can download the x64 or ARM64 installer directly. For Homebrew targets, the download links match the version in the recipe for that processor. ClipAnchor on Intel Macs still awaits a hardware check.

- **macOS** — Open the app in Applications. See the [macOS guide](https://github.com/SELFEMO/homebrew-tap/wiki/macOS-Guide) for help with first launch.
- **Linux** — Run `clipanchor` or `privacy-watermark-codec` in a graphical session. Both need GTK 3 and WebKitGTK 4.1. ClipAnchor also needs Ayatana AppIndicator. See the [Linux guide](https://github.com/SELFEMO/homebrew-tap/wiki/Linux-Guide).

### Why the full command matters

[SELFEMO](https://github.com/SELFEMO) maintains this third-party tap. ClipAnchor uses a macOS Cask and a Linux Formula under the same name. Privacy Watermark Codec uses a Cask on both systems. Keep the recipe flag in the command. Homebrew selects the package for your processor automatically.

Homebrew 6 requires [explicit trust](https://docs.brew.sh/Tap-Trust) by default. Installing by full name trusts only the selected item. To register the tap separately, use `brew tap selfemo/tap`. Run `brew trust` to see your choices.

<a name="updates"></a>

## Update or remove an app

Run `brew update` to refresh the recipes. Use the same type and full name you installed with. To manage Privacy Watermark Codec on either system, use the Cask column and replace `clipanchor` with `privacy-watermark-codec`.

| Task | ClipAnchor on macOS | ClipAnchor on Linux |
| --- | --- | --- |
| Inspect | `brew info --cask selfemo/tap/clipanchor` | `brew info --formula selfemo/tap/clipanchor` |
| Upgrade | `brew upgrade --cask selfemo/tap/clipanchor` | `brew upgrade --formula selfemo/tap/clipanchor` |
| Uninstall | `brew uninstall --cask selfemo/tap/clipanchor` | `brew uninstall --formula selfemo/tap/clipanchor` |

> [!WARNING]
> A bare `brew upgrade` can update every eligible package. Adding `--zap` to a Cask uninstall can remove user data. Back up before [moving from the old ClipAnchor tap](https://github.com/SELFEMO/homebrew-tap/wiki/Updates-and-Migration).

## How the catalog stays current

1. Each project publishes a stable GitHub Release. Its workflow checks the release tag and asset digests, then updates its [Casks](./Casks/) or [Formulae](./Formula/).
2. [Deploy Pages](./.github/workflows/deploy-pages.yml) reads the recipes without running Ruby and checks the exact release assets against each target. If a required file is missing or a checksum differs, the previous website stays online.
3. Maintainers edit both README tables by hand. [Check README catalogs](./.github/workflows/check-catalog.yml) reports differences independently of deployment. For a local preview, run `node scripts/build-pages.mjs --offline` with Node.js 24 and open [docs/index.html](./docs/index.html). Offline mode checks the tables and links to releases without fetching the download list.

[Publishing guide](https://github.com/SELFEMO/homebrew-tap/wiki/Publishing-and-Maintenance) · [Troubleshooting](https://github.com/SELFEMO/homebrew-tap/wiki/Troubleshooting) · [Report an installation issue](https://github.com/SELFEMO/homebrew-tap/issues)

Stop if a checksum fails. Include the package name, system, processor and error in your report. For app bugs, follow the software links in the table to the upstream project.

## License

The tap uses the [MIT License](./LICENSE). Each application has its own license.
