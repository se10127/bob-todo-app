# 📝 Todo Application

A full-stack todo application with a Python Flask backend and vanilla JavaScript frontend. Features a modern, responsive UI with complete CRUD operations, real-time statistics, and comprehensive testing.

![Todo App](https://img.shields.io/badge/Status-Production%20Ready-success)
![Python](https://img.shields.io/badge/Python-3.8+-blue)
![Flask](https://img.shields.io/badge/Flask-3.0-green)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-yellow)
![Test Coverage](https://img.shields.io/badge/Coverage-91%25-brightgreen)

## ✨ Features

### Backend
- ✅ RESTful API with Flask
- ✅ SQLite database with SQLAlchemy ORM
- ✅ CORS enabled for frontend communication
- ✅ Comprehensive error handling
- ✅ Input validation and sanitization
- ✅ 91% test coverage with 34 unit tests

### Frontend
- ✅ Modern, responsive design
- ✅ Real-time statistics dashboard
- ✅ Filter todos by status (all, active, completed)
- ✅ Toast notifications
- ✅ Keyboard shortcuts
- ✅ Auto-refresh functionality
- ✅ Mobile-first responsive design

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser

### Installation

1. **Clone or download the project**
```bash
cd Desktop
# The todo-app folder should be here
```

2. **Set up the backend**
```bash
cd todo-app/backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On macOS/Linux
# venv\Scripts\activate   # On Windows

# Install dependencies
pip install -r requirements.txt
```

3. **Start the backend server**
```bash
python app.py
```

The backend will start on `http://localhost:8000`

4. **Serve the frontend** (in a new terminal)
```bash
cd todo-app/frontend

# Option 1: Python HTTP server
python3 -m http.server 3000

# Option 2: Node.js http-server
npx http-server -p 3000

# Option 3: Open index.html directly in browser
```

5. **Access the application**

Open your browser and navigate to:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000/api/health`

## 📁 Project Structure

```
todo-app/
├── backend/                    # Flask backend
│   ├── app.py                 # Main Flask application
│   ├── models.py              # Database models
│   ├── database.py            # Database initialization
│   ├── test_app.py            # Unit tests (34 tests)
│   ├── test_api.sh            # API testing script
│   ├── requirements.txt       # Python dependencies
│   ├── pytest.ini             # Pytest configuration
│   ├── .gitignore            # Git ignore rules
│   └── README.md             # Backend documentation
│
├── frontend/                   # JavaScript frontend
│   ├── index.html            # Main HTML file
│   ├── css/
│   │   └── styles.css        # Responsive styling
│   ├── js/
│   │   └── app.js            # Application logic
│   └── README.md             # Frontend documentation
│
├── todo-app-plan.md          # Project planning document
└── README.md                 # This file
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/todos` | Get all todos |
| GET | `/api/todos/<id>` | Get single todo |
| POST | `/api/todos` | Create new todo |
| PUT | `/api/todos/<id>` | Update todo |
| DELETE | `/api/todos/<id>` | Delete todo |

### Example API Calls

```bash
# Health check
curl http://localhost:8000/api/health

# Get all todos
curl http://localhost:8000/api/todos

# Create a todo
curl -X POST http://localhost:8000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'

# Update a todo
curl -X PUT http://localhost:8000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Delete a todo
curl -X DELETE http://localhost:8000/api/todos/1
```

## 🧪 Testing

### Run Backend Tests

```bash
cd backend
source venv/bin/activate
pytest
```

**Test Results:**
- ✅ 34 tests passing
- ✅ 91% code coverage
- ✅ All CRUD operations tested
- ✅ Error handling verified

### Test API with curl

```bash
cd backend
bash test_api.sh
```

## 🎨 Frontend Features

### User Interface
- Clean, modern design with gradient backgrounds
- Smooth animations and transitions
- Responsive layout (mobile, tablet, desktop)
- Toast notifications for user feedback
- Loading states and spinners

### Functionality
- Add todos with title and optional description
- Mark todos as complete/incomplete
- Delete todos with confirmation
- Filter by status (all, active, completed)
- Real-time statistics
- Auto-refresh every 30 seconds

### Keyboard Shortcuts
- `Ctrl/Cmd + K`: Focus on input field
- `Ctrl + Enter`: Submit form (from description)
- `Enter`: Submit form (from title)

## 🛠️ Technology Stack

### Backend
- **Framework**: Flask 3.0
- **Database**: SQLite 3
- **ORM**: SQLAlchemy 3.1
- **CORS**: Flask-CORS 4.0
- **Testing**: pytest 7.4, pytest-cov 4.1

### Frontend
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with Flexbox/Grid
- **JavaScript**: ES6+ vanilla JavaScript
- **No frameworks**: Lightweight and fast

## 📊 Database Schema

### Todos Table

| Column | Type | Constraints |
|--------|------|-------------|
| id | INTEGER | PRIMARY KEY, AUTOINCREMENT |
| title | VARCHAR(200) | NOT NULL |
| description | TEXT | NULLABLE |
| completed | BOOLEAN | DEFAULT FALSE |
| created_at | DATETIME | DEFAULT CURRENT_TIMESTAMP |

## 🔧 Configuration

### Backend Port

To change the backend port, edit `backend/app.py`:
```python
app.run(debug=True, host='0.0.0.0', port=8000)
```

### Frontend API URL

To change the API URL, edit `frontend/js/app.js`:
```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Desktop**: > 768px
- **Tablet**: 481px - 768px  
- **Mobile**: ≤ 480px

## 🐛 Troubleshooting

### Port 5000 Already in Use

On macOS, AirPlay Receiver uses port 5000. The app is configured to use port 8000 instead.

### CORS Errors

Ensure:
1. Backend is running
2. Frontend is served via HTTP (not file://)
3. CORS is enabled in Flask app

### Todos Not Loading

1. Check backend is running: `curl http://localhost:8000/api/health`
2. Check browser console for errors
3. Verify API URL in `frontend/js/app.js`

## 📈 Performance

- **Backend**: Fast response times with SQLite
- **Frontend**: Lightweight vanilla JavaScript
- **No dependencies**: Minimal bundle size
- **Optimized**: Efficient DOM manipulation

## 🔒 Security

Current implementation includes:
- Input validation and sanitization
- SQL injection prevention (SQLAlchemy ORM)
- XSS prevention (HTML escaping)
- CORS configuration

**Note**: This is a development/learning project. For production:
- Add authentication/authorization
- Use HTTPS
- Implement rate limiting
- Add environment-based configuration
- Use production WSGI server (gunicorn, uWSGI)

## 🚀 Deployment

### Backend Deployment

For production, use a WSGI server:

```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:8000 app:app
```

### Frontend Deployment

Deploy static files to:
- GitHub Pages
- Netlify
- Vercel
- AWS S3 + CloudFront
- Any static hosting service

## 📝 Future Enhancements

- [ ] User authentication and authorization
- [ ] Multiple todo lists/categories
- [ ] Due dates and reminders
- [ ] Priority levels
- [ ] Search functionality
- [ ] Dark mode
- [ ] Drag-and-drop reordering
- [ ] Data export/import
- [ ] Offline support (Service Workers)
- [ ] Real-time collaboration

## 📄 License

This project is created for educational purposes.

## 🤝 Contributing

This is a learning project, but suggestions and improvements are welcome!

## 📚 Documentation

- [Backend Documentation](backend/README.md)
- [Frontend Documentation](frontend/README.md)
- [Testing Documentation](backend/TESTING.md)
- [Project Plan](todo-app-plan.md)

## 🎯 Learning Outcomes

This project demonstrates:
- Full-stack development
- RESTful API design
- Database modeling
- Frontend-backend integration
- Testing and code coverage
- Responsive web design
- Modern JavaScript practices
- Git workflow

## 💡 Tips

1. **Development**: Use separate terminals for backend and frontend
2. **Testing**: Run tests before committing changes
3. **Debugging**: Check browser console and backend logs
4. **Performance**: Monitor network tab for API calls

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the documentation
3. Check browser console for errors
4. Verify backend logs

---

**Built with ❤️ using Flask and Vanilla JavaScript**

*A complete full-stack todo application for learning and productivity*