#!/bin/sh
# Builds the downloads for the Prompter server:
#   downloads/Upstage-Prompter-Setup-<version>.exe   Windows installer (tray icon, shortcuts, start at sign-in)
#   downloads/Upstage-Prompter-Server-<version>.zip  Mac, Raspberry Pi, Linux, or Windows without installing
# Needs: Node.js and npm, Go, NSIS (makensis), ImageMagick, curl, zip.
set -eu
cd "$(dirname "$0")/.."
ROOT=$(pwd)
VERSION=$(node -p "require('./server/package.json').version")
NODE_VERSION=${NODE_VERSION:-v26.15.1}
WORK=${WORK:-$ROOT/.build}
OUT=$ROOT/downloads
mkdir -p "$WORK" "$OUT"

echo "== Server bundle"
(cd server && npm ci --no-audit --no-fund >/dev/null && npm run build >/dev/null)

echo "== App files"
APP="$WORK/stage/app"
rm -rf "$WORK/stage"; mkdir -p "$APP/server"
git ls-files -z -- index.html prompter.html remote.html manifest.webmanifest js assets vendor | (cd "$ROOT" && xargs -0 tar cf -) | tar xf - -C "$APP"
cp server/prompter-server.js "$APP/server/"
cp README.md UPSTAGE-PORTS.md "$APP/"

echo "== Tray app"
(cd installer/windows/tray && go run github.com/akavel/rsrc@v0.10.2 -arch amd64 -ico icon.ico -manifest app.manifest -o rsrc_windows_amd64.syso \
  && GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-H windowsgui -s -w" -o "$WORK/stage/UpstagePrompter.exe" .)

echo "== Node.js $NODE_VERSION for Windows"
mkdir -p "$WORK/node" "$WORK/stage/runtime"
NZ="node-$NODE_VERSION-win-x64"
if [ ! -f "$WORK/node/$NZ.zip" ]; then
  curl -sfL -o "$WORK/node/$NZ.zip" "https://nodejs.org/dist/$NODE_VERSION/$NZ.zip"
  curl -sfL -o "$WORK/node/SHASUMS256.txt" "https://nodejs.org/dist/$NODE_VERSION/SHASUMS256.txt"
fi
(cd "$WORK/node" && grep " $NZ.zip\$" SHASUMS256.txt | sha256sum -c - >/dev/null)
unzip -q -o -j "$WORK/node/$NZ.zip" "$NZ/node.exe" "$NZ/LICENSE" -d "$WORK/stage/runtime"
mv "$WORK/stage/runtime/LICENSE" "$WORK/stage/runtime/NODE-LICENSE.txt"

echo "== Windows installer"
makensis -V2 -DVERSION="$VERSION" -DSTAGE="$WORK/stage" -DOUTFILE="$OUT/Upstage-Prompter-Setup-$VERSION.exe" installer/windows/prompter.nsi

echo "== Server ZIP"
Z="$WORK/zip/upstage-prompter-server"
rm -rf "$WORK/zip"; mkdir -p "$Z"
cp -R "$APP/." "$Z/"
cp "Start Prompter Server.bat" "Start Prompter Server.command" "$Z/"
cp -P start-prompter.sh "$Z/"
rm -f "$OUT/Upstage-Prompter-Server-$VERSION.zip"
(cd "$WORK/zip" && zip -qry "$OUT/Upstage-Prompter-Server-$VERSION.zip" upstage-prompter-server)

(cd "$OUT" && sha256sum "Upstage-Prompter-Setup-$VERSION.exe" "Upstage-Prompter-Server-$VERSION.zip" > SHA256SUMS.txt)
ls -la "$OUT"
