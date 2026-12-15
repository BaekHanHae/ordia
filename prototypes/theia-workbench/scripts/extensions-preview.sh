#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"
runtime="$PWD/.extensions-preview"
if [[ "${1:-}" == --build ]]; then
  mkdir -p "$runtime"
  cp package.json package-lock.json esbuild.mjs "$runtime/"
  rsync -a --exclude lib --exclude node_modules ordia-theia/ "$runtime/ordia-theia/"
  (
    cd "$runtime"
    npm ci --ignore-scripts --no-audit --no-fund
    npm rebuild drivelist --no-audit --no-fund
    (cd ordia-theia && npm run build)
    ./node_modules/.bin/theia build --mode production --static-compression=false
  )
  exit
fi
[[ -f "$runtime/lib/backend/main.js" ]] || { echo 'Run scripts/extensions-preview.sh --build first.' >&2; exit 1; }
# Do not load anything from ~/.vscode or ~/.theia. User-installed extensions
# live only in the separate config directory; this server is loopback-only.
export ORDIA_PREVIEW_RUNTIME="$runtime"
export ORDIA_PREVIEW_PORT="${ORDIA_PREVIEW_PORT:-3139}"
export ORDIA_PREVIEW_CONFIG="${ORDIA_PREVIEW_CONFIG:-$runtime/user-config}"
exec ./start-preview.sh
