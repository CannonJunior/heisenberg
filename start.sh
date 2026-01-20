#!/bin/bash
# Heisenberg - Start Script
# Launches backend API and frontend dev server

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

FRONTEND_PORT=3556
BACKEND_PORT=8001

# Kill existing processes on ports
for PORT in $FRONTEND_PORT $BACKEND_PORT; do
    PID=$(lsof -ti :$PORT 2>/dev/null)
    if [ -n "$PID" ]; then
        echo "Killing existing process on port $PORT (PID: $PID)"
        kill -9 $PID 2>/dev/null
        sleep 1
    fi
done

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

# Start backend server in background
echo "Starting backend API on port $BACKEND_PORT..."
cd backend
uvicorn main:app --host 0.0.0.0 --port $BACKEND_PORT &
BACKEND_PID=$!
cd ..

# Wait for backend to be ready
echo "Waiting for backend to start..."
sleep 2

# Start frontend
echo "Starting frontend on port $FRONTEND_PORT..."
npm run dev
