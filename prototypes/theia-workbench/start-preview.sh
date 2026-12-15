#!/usr/bin/env bash
# Use only synthetic workspace data; your existing Ordia data root stays untouched.
set -euo pipefail
cd "$(dirname "$0")"; base="$PWD"
export PATH="$HOME/.nvm/versions/node/v22.23.5/bin:$PATH"
export PYTHONPATH="${ORDIA_HOST_SOURCE:-$HOME/dev/ordia-gate0}" PYTHONDONTWRITEBYTECODE=1
root="$(mktemp -d /tmp/ordia-glass-preview-XXXXXX)"
mkdir -p "$root/workspace" "$root/data/projects/layout-demo/files"
echo "Ordia UI · synthetic workspace" > "$root/workspace/README.md"
port="${ORDIA_PREVIEW_PORT:-3138}"
runtime="${ORDIA_PREVIEW_RUNTIME:-$base}"
export THEIA_CONFIG_DIR="${ORDIA_PREVIEW_CONFIG:-$root/theia-config}"
mkdir -p "$THEIA_CONFIG_DIR"
export THEIA_DEFAULT_PLUGINS="local-dir:${ORDIA_PREVIEW_PLUGINS:-$root/empty-plugins}"
mkdir -p "${ORDIA_PREVIEW_PLUGINS:-$root/empty-plugins}"
export ORDIA_ENDPOINT_FILE="$root/data/host-endpoint.json"
python3 -m ordia.host --root "$root/data" >"$root/host.log" 2>&1 &
host_pid=$!
backend_pid=
cleanup() {
  if [[ -n "$backend_pid" ]]; then kill "$backend_pid" 2>/dev/null || true; fi
  kill "$host_pid" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP
for _ in {1..50}; do
  if [[ -f "$ORDIA_ENDPOINT_FILE" ]]; then break; fi
  if ! kill -0 "$host_pid" 2>/dev/null; then echo "Isolated host failed: $root/host.log" >&2; exit 1; fi
  sleep 0.1
done
[[ -f "$ORDIA_ENDPOINT_FILE" ]] || { echo "Host did not become ready" >&2; exit 1; }
node "$runtime/lib/backend/main.js" "$root/workspace" --hostname=127.0.0.1 --port="$port" &
backend_pid=$!
echo "Ordia isolated preview: http://127.0.0.1:$port/"
wait "$backend_pid"
