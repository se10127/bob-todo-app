# Todo App - Flask Backend

A RESTful API backend for the Todo application built with Flask and SQLite.

## Features

- RESTful API with CRUD operations
- SQLite database with SQLAlchemy ORM
- CORS enabled for frontend communication
- Input validation and error handling
- JSON request/response format

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## Setup Instructions

### 1. Create Virtual Environment

```bash
# Navigate to the backend directory
cd todo-app/backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run the Application

```bash
python app.py
```

The server will start on `http://localhost:5000`

You should see:
```
Database initialized successfully!
 * Running on http://0.0.0.0:5000
```

## API Endpoints

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/todos` | Get all todos | None | Array of todo objects |
| GET | `/todos/<id>` | Get single todo | None | Todo object |
| POST | `/todos` | Create new todo | `{title, description?}` | Created todo object |
| PUT | `/todos/<id>` | Update todo | `{title?, description?, completed?}` | Updated todo object |
| DELETE | `/todos/<id>` | Delete todo | None | Success message |
| GET | `/health` | Health check | None | Status message |

## API Examples

### Create a Todo

```bash
curl -X POST http://localhost:5000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'
```

### Get All Todos

```bash
curl http://localhost:5000/api/todos
```

### Update a Todo

```bash
curl -X PUT http://localhost:5000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### Delete a Todo

```bash
curl -X DELETE http://localhost:5000/api/todos/1
```

## Database

- **Type**: SQLite
- **Location**: `instance/todos.db`
- **Auto-created**: Database and tables are created automatically on first run

## Project Structure

```
backend/
├── app.py              # Main Flask application
├── models.py           # SQLAlchemy Todo model
├── database.py         # Database initialization
├── requirements.txt    # Python dependencies
├── instance/
│   └── todos.db       # SQLite database (auto-generated)
└── README.md          # This file
```

## Development

### Debug Mode

The application runs in debug mode by default, which provides:
- Auto-reload on code changes
- Detailed error messages
- Interactive debugger

### Database Reset

To reset the database, simply delete the `instance/todos.db` file and restart the application.

## Error Handling

The API returns appropriate HTTP status codes:
- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid input
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

Error responses include a JSON object with an `error` field:
```json
{
  "error": "Error message here"
}
```

## CORS Configuration

CORS is enabled for all origins to allow frontend communication during development. For production, configure specific allowed origins in `app.py`.

## Troubleshooting

### Port Already in Use

If port 5000 is already in use, modify the port in `app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=5001)
```

### Database Locked

If you get a "database is locked" error, ensure no other process is accessing the database file.

## Next Steps

After setting up the backend:
1. Test the API endpoints using curl or Postman
2. Set up the frontend application
3. Connect frontend to backend API