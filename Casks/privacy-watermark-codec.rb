cask "privacy-watermark-codec" do
  arch arm: "arm64", intel: "x64"

  version "1.0.1"
  sha256 arm:   "422c4bc78772699705b5978cbae3e2cce6a78634744c8cbaf467635092e1d551",
         intel: "c472bed04defad5f6f5df1554fe28812f7d055eb9e2ab9e1429fba1272a9179e"

  url "https://github.com/SELFEMO/privacy_watermark_codec/releases/download/release-v#{version}/privacy-watermark-codec-macos-#{arch}.dmg"
  name "Privacy Watermark Codec"
  desc "Embed and extract encrypted watermarks in images and videos"
  homepage "https://github.com/SELFEMO/privacy_watermark_codec"

  app "Privacy Watermark Codec.app"
end
