cask "clipanchor" do
  version "1.0.2"
  sha256 "52508b612ffe9fb84ab22712e7072408f292086312ad02a192554dd1d78b9723"

  url "https://github.com/SELFEMO/ClipAnchor/releases/download/release-v1.0.2/ClipAnchor_macOS_arm64.dmg"
  name "ClipAnchor"
  desc "Portable clipboard pinning tool"
  homepage "https://selfemo.github.io/ClipAnchor/"

  depends_on arch: :arm64
  depends_on :macos

  app "ClipAnchor.app"

  zap trash: [
    "~/Library/Application Support/ClipAnchor",
    "~/Library/LaunchAgents/com.clipanchor.desktop.plist",
  ]
end
