#!/bin/bash
# Heisenberg - Start Script
# Launches backend API and frontend dev server

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

FRONTEND_PORT=3556
BACKEND_PORT=8001

echo "========================================"
echo "  Heisenberg - Starting Services"
echo "========================================"
echo ""

# Kill existing processes by saved PIDs (not by port, to avoid killing browsers)
echo "Stopping existing services..."

if [ -f /tmp/heisenberg-frontend.pid ]; then
    kill -9 $(cat /tmp/heisenberg-frontend.pid) 2>/dev/null && echo "  Stopped frontend server"
    rm -f /tmp/heisenberg-frontend.pid
fi

if [ -f /tmp/heisenberg-backend.pid ]; then
    kill -9 $(cat /tmp/heisenberg-backend.pid) 2>/dev/null && echo "  Stopped backend server"
    rm -f /tmp/heisenberg-backend.pid
fi

sleep 1
echo "  Done."
echo ""

# Create/activate virtual environment if needed
if [ ! -d "backend/.venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv backend/.venv
fi

source backend/.venv/bin/activate

# Install backend dependencies
echo "Installing backend dependencies..."
pip install -q -r backend/requirements.txt

# Initialize and seed database
echo "Initializing database..."
python database/seed_data/earnings_seed.py

# Generate source tree for settings panel
echo "Generating source tree..."
python3 scripts/generate-source-tree.py

echo ""

# Start backend server in background
echo "Starting backend API on port $BACKEND_PORT..."
cd backend
uvicorn main:app --host 0.0.0.0 --port $BACKEND_PORT > /tmp/heisenberg-backend.log 2>&1 &
BACKEND_PID=$!
cd ..
echo "  PID: $BACKEND_PID"

# Wait for backend to be ready
sleep 2
if curl -s http://localhost:$BACKEND_PORT/health > /dev/null 2>&1; then
    echo "  Status: Online"
else
    echo "  Status: Starting..."
fi

echo ""

# Start frontend in background
echo "Starting frontend on port $FRONTEND_PORT..."
npm run dev > /tmp/heisenberg-frontend.log 2>&1 &
FRONTEND_PID=$!
echo "  PID: $FRONTEND_PID"

sleep 2
echo "  Status: Running"

echo ""
echo "========================================"
echo "  Services Started"
echo "========================================"
echo ""
echo "  Web UI:      http://localhost:$FRONTEND_PORT"
echo "  Backend API: http://localhost:$BACKEND_PORT"
echo ""
echo "  Logs:"
echo "    Frontend: /tmp/heisenberg-frontend.log"
echo "    Backend:  /tmp/heisenberg-backend.log"
echo ""
echo "  To stop: ./stop.sh or kill PIDs $FRONTEND_PID $BACKEND_PID"
echo ""

# Save PIDs for stop script
echo "$FRONTEND_PID" > /tmp/heisenberg-frontend.pid
echo "$BACKEND_PID" > /tmp/heisenberg-backend.pid

# Option to run in foreground (wait for Ctrl+C)
if [ "$1" = "--foreground" ] || [ "$1" = "-f" ]; then
    echo "Running in foreground. Press Ctrl+C to stop."
    echo ""

    cleanup() {
        echo ""
        echo "Shutting down..."
        kill $FRONTEND_PID 2>/dev/null
        kill $BACKEND_PID 2>/dev/null
        rm -f /tmp/heisenberg-*.pid
        echo "Done."
        exit 0
    }

    trap cleanup SIGINT SIGTERM
    wait
fi
