cask "clipanchor" do
  arch arm: "arm64", intel: "x64"

  version "2.0.1"
  sha256 arm:   "abfc9bc7039cf98ec1fa83969bb9b920c116c1ce7157cbbda8937dceb721c8f1",
         intel: "99d9b7880f2f0e518952de8a201ada76f824357414ab8cec7010a09790ce763b"

  url "https://github.com/SELFEMO/ClipAnchor/releases/download/release-v2.0.1/ClipAnchor_macOS_#{arch}.dmg"
  name "ClipAnchor"
  desc "Portable clipboard pinning tool"
  homepage "https://selfemo.github.io/ClipAnchor/"

  depends_on :macos

  app "ClipAnchor.app"

  zap trash: [
    "~/Library/Application Support/ClipAnchor",
    "~/Library/LaunchAgents/com.clipanchor.desktop.plist",
  ]
end
