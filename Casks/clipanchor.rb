cask "clipanchor" do
  arch arm: "arm64", intel: "x64"

  version "2.1.1"
  sha256 arm:   "f0ce586dc09c1b83e56289af609e3443ecd4d42cb85670059a0a73d0b6cba196",
         intel: "c2ad11ef1196404e4571f9f8aa55f8db34b3000fa87cb505c2b04e7fc4f45b12"

  url "https://github.com/SELFEMO/ClipAnchor/releases/download/release-v2.1.1/ClipAnchor_macOS_#{arch}.dmg"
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
