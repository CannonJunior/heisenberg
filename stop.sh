#!/bin/bash
# Heisenberg - Stop Script
# Stops all Heisenberg services

echo "Stopping Heisenberg services..."

# Kill by saved PIDs
if [ -f /tmp/heisenberg-frontend.pid ]; then
    kill -9 $(cat /tmp/heisenberg-frontend.pid) 2>/dev/null && echo "  Stopped frontend server"
    rm -f /tmp/heisenberg-frontend.pid
fi

if [ -f /tmp/heisenberg-backend.pid ]; then
    kill -9 $(cat /tmp/heisenberg-backend.pid) 2>/dev/null && echo "  Stopped backend server"
    rm -f /tmp/heisenberg-backend.pid
fi

echo "Done."
