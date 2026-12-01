#!/usr/bin/env bash
set -euo pipefail

receipt=${1:?Pass the output path for the browser receipt.}
: "${STUDIO_PLAYWRIGHT_MODULE:?Point to the installed playwright-core package.}"
export COMPOSE_HTTP_PORT=${IMPACT_CI_PORT:-18450}
export STUDIO_BASE_URL="http://127.0.0.1:$COMPOSE_HTTP_PORT"

# Each run gets a new project name and database volume.
project="impact-nexus-ci-$(python3 -c 'import secrets; print(secrets.token_hex(6))')"
env_file=$(mktemp)
compose=(docker compose --project-name "$project" --env-file "$env_file")

cleanup() {
    status=$?
    trap - EXIT
    if ((status != 0)); then
        "${compose[@]}" ps --all || true
    fi
    "${compose[@]}" down || true
    rm -f -- "$env_file"
    exit "$status"
}
trap cleanup EXIT

python3 - > "$env_file" <<'PY'
import base64
import secrets

print("COMPOSE_APP_KEY=base64:" + base64.b64encode(secrets.token_bytes(32)).decode())
for name in ("POSTGRES_ADMIN_PASSWORD", "NEXUS_DB_MIGRATOR_PASSWORD",
             "NEXUS_DB_APP_PASSWORD", "NEXUS_ENGINE_TOKEN"):
    print(f"{name}={secrets.token_urlsafe(36)}")
PY

"${compose[@]}" config --quiet
"${compose[@]}" up --build -d
curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 1 \
    --max-time 5 "$STUDIO_BASE_URL/login" > /dev/null
mkdir -p "$(dirname "$receipt")"
node tests/browser/impact-studio.cjs | tee "$receipt"
