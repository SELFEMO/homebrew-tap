cask "privacy-watermark-codec" do
  arch arm: "arm64", intel: "x64"

  version "2.0.2"
  sha256 arm:          "7f99de7c04202529e70569f0f3131adac1e353f39a14ad936fc86baa3477b575",
         intel:        "c397bc8f36c46d87475c3110672efb24799a1c4f1cec1fce29454de56f314f28",
         arm64_linux:  "14fc97af68a91cf23c151b6df5fef4318e65732312d0410e68dd4c05d4fe6dfd",
         x86_64_linux: "a6c244821f373329adc05873801b8f0f9c82bf952d021a7587905073f3a33736"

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
