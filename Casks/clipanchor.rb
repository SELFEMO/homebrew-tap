cask "clipanchor" do
  arch arm: "arm64", intel: "x64"

  version "2.1.0"
  sha256 arm:   "4590670c768653beaef9c98a3b0906fea7a6b590f7e6de2d8cd9f4106ff18597",
         intel: "82c2c3763b2f5cc1f351d69defc67046028721a3eea493de5ab37f55c3fe4ef9"

  url "https://github.com/SELFEMO/ClipAnchor/releases/download/release-v2.1.0/ClipAnchor_macOS_#{arch}.dmg"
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
