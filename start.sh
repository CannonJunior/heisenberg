#!/bin/bash
# Heisenberg - Start Script
# Kills any existing process on port 3556 and launches the dev server

PORT=3556
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$SCRIPT_DIR"

# Check for existing process on port
PID=$(lsof -ti :$PORT 2>/dev/null)

if [ -n "$PID" ]; then
    echo "Killing existing process on port $PORT (PID: $PID)"
    kill -9 $PID 2>/dev/null
    sleep 1
fi

# Generate source tree for settings panel
echo "Generating source tree..."
python3 scripts/generate-source-tree.py

# Launch the application
echo "Starting Heisenberg on port $PORT..."
npm run dev
