cask "privacy-watermark-codec" do
  arch arm: "arm64", intel: "x64"

  version "1.0.3"
  sha256 :no_check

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
      move "usr/lib/Privacy Watermark Codec/vendor", "usr/bin/vendor"
      inreplace desktop, "/usr/bin/privacy-watermark-codec", '"{{staged_path}}/usr/bin/privacy-watermark-codec"'
      inreplace desktop, "Icon=com.privacywatermark.codec", "Icon={{staged_path}}/#{icon}"
    end

    binary "usr/bin/privacy-watermark-codec"
    artifact desktop, target: data_home/"applications/com.privacywatermark.codec.desktop"

    caveats "Privacy Watermark Codec requires the distribution's GTK 3 and WebKitGTK 4.1 runtime libraries."
  end
end
