#!/bin/bash

echo "Starting ESL Speaking MVP Backend..."

# Check if virtual environment exists
if [ ! -d "backend/.venv" ]; then
    echo "Creating virtual environment..."
    cd backend
    python -m venv .venv
    cd ..
fi

# Activate virtual environment
echo "Activating virtual environment..."
source backend/.venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
cd backend
pip install -r requirements.txt

# Initialize database and seed data
echo "Initializing database..."
python ../scripts/seed_cues.py

# Start the server
echo "Starting FastAPI server..."
echo "Backend will be available at: http://localhost:8000"
echo "API documentation at: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

uvicorn app:app --reload --host 0.0.0.0 --port 8000
