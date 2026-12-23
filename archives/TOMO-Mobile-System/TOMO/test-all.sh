#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
npm test
for phase in a b c d e-final; do node "test-${phase}.cjs"; done
