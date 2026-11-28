#!/usr/bin/env bash

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if [[ $# -ne 1 ]]; then
    echo "Usage: ./scripts/apply-figma-update.sh /path/to/figma-export"
    exit 1
fi

FIGMA_DIR="$(realpath "$1")"

if [[ ! -f "$FIGMA_DIR/src/App.tsx" ]]; then
    echo "Error: Could not find src/App.tsx in the Figma export."
    exit 1
fi

if [[ ! -f "$FIGMA_DIR/src/index.css" ]]; then
    echo "Error: Could not find src/index.css in the Figma export."
    exit 1
fi

BACKUP_DIR="$HOME/memento-backups/$(date +%Y%m%d-%H%M%S)"

mkdir -p "$BACKUP_DIR"

echo "Backing up current frontend..."
cp -a "$PROJECT_ROOT/src" "$BACKUP_DIR/"

if [[ -d "$PROJECT_ROOT/public" ]]; then
    cp -a "$PROJECT_ROOT/public" "$BACKUP_DIR/"
fi

echo "Applying Figma frontend changes..."

rsync -av "$FIGMA_DIR/src/" "$PROJECT_ROOT/src/"

if [[ -d "$FIGMA_DIR/public" ]]; then
    rsync -av "$FIGMA_DIR/public/" "$PROJECT_ROOT/public/"
fi

echo ""
echo "Figma update applied successfully!"
echo "Backup location: $BACKUP_DIR"
echo ""
echo "Next steps:"
echo "  cd ~/memento"
echo "  npx tsc --noEmit"
echo "  npm run build"
