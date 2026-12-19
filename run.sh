#!/bin/bash
# FilterPanel, http://localhost:3001
# To start it with the catalog and Breakdown: ../test-datasets/run.sh all
cd "$(dirname "$0")" || exit 1

# Install exactly what package-lock.json pins, when it has changed.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  npm ci || exit 1
fi

exec npm run dev -- -p 3001
