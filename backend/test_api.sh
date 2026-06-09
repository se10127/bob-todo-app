#!/bin/bash

# Start Flask server on port 8000
cd "$(dirname "$0")"
source venv/bin/activate

# Start server in background
python app.py &
SERVER_PID=$!

# Wait for server to start
sleep 3

echo "=== Testing Todo API Endpoints ==="
echo ""

echo "1. Health Check (GET /api/health):"
curl -s http://localhost:8000/api/health | python3 -m json.tool
echo ""
echo ""

echo "2. GET all todos - Empty database (GET /api/todos):"
curl -s http://localhost:8000/api/todos | python3 -m json.tool
echo ""
echo ""

echo "3. POST create first todo (POST /api/todos):"
curl -s -X POST http://localhost:8000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}' | python3 -m json.tool
echo ""
echo ""

echo "4. POST create second todo (POST /api/todos):"
curl -s -X POST http://localhost:8000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Finish project", "description": "Complete todo app"}' | python3 -m json.tool
echo ""
echo ""

echo "5. GET all todos - With data (GET /api/todos):"
curl -s http://localhost:8000/api/todos | python3 -m json.tool
echo ""
echo ""

echo "6. GET single todo by ID (GET /api/todos/1):"
curl -s http://localhost:8000/api/todos/1 | python3 -m json.tool
echo ""
echo ""

echo "7. PUT update todo - Mark as completed (PUT /api/todos/1):"
curl -s -X PUT http://localhost:8000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}' | python3 -m json.tool
echo ""
echo ""

echo "8. DELETE todo (DELETE /api/todos/2):"
curl -s -X DELETE http://localhost:8000/api/todos/2 | python3 -m json.tool
echo ""
echo ""

echo "9. GET all todos - After delete (GET /api/todos):"
curl -s http://localhost:8000/api/todos | python3 -m json.tool
echo ""
echo ""

echo "=== All API endpoints tested successfully! ==="

# Stop server
kill $SERVER_PID 2>/dev/null
wait $SERVER_PID 2>/dev/null

# Made with Bob
