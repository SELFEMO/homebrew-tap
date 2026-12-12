cask "privacy-watermark-codec" do
  arch arm: "arm64", intel: "x64"

  version "1.0.2"
  sha256 arm:   "9a997f03b0de37129177f2f3e6605c9bdbcf3cf61db69f6f154498ee473fffbc",
         intel: "37b463bbe99defba98bc9a96adc20805c63a0698e934046fba11fa55d14fb377"

  url "https://github.com/SELFEMO/privacy_watermark_codec/releases/download/release-v#{version}/privacy-watermark-codec-macos-#{arch}.dmg"
  name "Privacy Watermark Codec"
  desc "Embed and extract encrypted watermarks in images and videos"
  homepage "https://github.com/SELFEMO/privacy_watermark_codec"

  app "Privacy Watermark Codec.app"
end
