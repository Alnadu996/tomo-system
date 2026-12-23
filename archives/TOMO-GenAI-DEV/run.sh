#!/bin/bash
set -eu
cd "$(dirname "$0")"
export TOMO_USER_DIR=$(mktemp -d)
source local-env.sh
node build.mjs
n8n --version
n8n import:workflow --input="$PWD/TOMO-Qwen.json"
node journey.mjs
