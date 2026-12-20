cask "privacy-watermark-codec" do
  arch arm: "arm64", intel: "x64"

  version "2.0.1"
  sha256 arm:          "3b29428a30eb08d33ab66f2bed9a900d935633c2c2500b12b866fd84d11e28c4",
         intel:        "0d4efc3d7ddb38f842fceb73c961f944cccf2f9f4cc487e10fbcf099589372bc",
         arm64_linux:  "4d08b1b7031ffc310e18d5e1e8adb3472ffc912471fc046962a064d1fa8124b7",
         x86_64_linux: "a2d0cf3dd02197c0c2b1d8417db6475836ebbf0ad0f7a8a6e0f21ce018ade455"

  name "Privacy Watermark Codec"
  desc "Embed and extract encrypted watermarks in images and videos"
  homepage "https://github.com/SELFEMO/privacy_watermark_codec"

  on_macos do
    url "https://github.com/SELFEMO/privacy_watermark_codec/releases/download/release-v#{version}/privacy-watermark-codec-macos-#{arch}.dmg"
    app "Privacy Watermark Codec.app"
  end

  on_linux do
    url "https://github.com/SELFEMO/privacy_watermark_codec/releases/download/release-v#{version}/privacy-watermark-codec-linux-#{arch}.deb"
    container type: :naked

    desktop = "usr/share/applications/com.privacywatermark.codec.desktop"
    icon = "usr/share/icons/hicolor/512x512/apps/com.privacywatermark.codec.png"
    data_home = Pathname(ENV.fetch("HOMEBREW_XDG_DATA_HOME", "~/.local/share")).expand_path

    preflight_steps do
      package = "privacy-watermark-codec-linux-#{arch}.deb"
      run "ar", args: ["x", package, "data.tar.gz"], chdir: "."
      run "tar", args: ["xf", "data.tar.gz"], chdir: "."
      remove [package, "data.tar.gz"]
      inreplace desktop, "/usr/bin/privacy-watermark-codec", '"{{staged_path}}/usr/bin/privacy-watermark-codec"'
      inreplace desktop, "Icon=com.privacywatermark.codec", "Icon={{staged_path}}/#{icon}"
    end

    binary "usr/bin/privacy-watermark-codec"
    artifact desktop, target: data_home/"applications/com.privacywatermark.codec.desktop"

    caveats "Privacy Watermark Codec requires the distribution's GTK 3 and WebKitGTK 4.1 runtime libraries."
  end
end
