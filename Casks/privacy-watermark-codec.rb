cask "privacy-watermark-codec" do
  arch arm: "arm64", intel: "x64"

  version "1.0.3"
  sha256 arm:   "b20f7bc7d7e9d3e31c6a2220678f22a0ad4020fb2aa4a24f4ba1312510e999c2",
         intel: "c116e7887d846e43ebe201ae5ec92c775a2ad0744cc86c6eac6b538eb563b5c9"

  url "https://github.com/SELFEMO/privacy_watermark_codec/releases/download/release-v#{version}/privacy-watermark-codec-macos-#{arch}.dmg"
  name "Privacy Watermark Codec"
  desc "Embed and extract encrypted watermarks in images and videos"
  homepage "https://github.com/SELFEMO/privacy_watermark_codec"

  app "Privacy Watermark Codec.app"
end
