#!/bin/bash
set -eu
cd "$(dirname "$0")"
export TOMO_USER_DIR=$(mktemp -d)
source local-env.sh
mkdir -p worker
bash scripts/build.sh
n8n --version
sed "s/mode:'offline'/mode:'isolated-local'/" TOMO-Rider-DEV.json >"$TOMO_USER_DIR/connected.json"
n8n import:workflow --input="$TOMO_USER_DIR/connected.json" 
node test-rider.mjs
