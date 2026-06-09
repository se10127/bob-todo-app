# Todo App - Frontend

A modern, responsive frontend for the Todo application built with vanilla JavaScript, HTML5, and CSS3.

## Features

- ✨ Clean, modern UI with gradient design
- 📱 Fully responsive (mobile, tablet, desktop)
- 🎨 Beautiful animations and transitions
- 📊 Real-time statistics (total, active, completed)
- 🔍 Filter todos by status (all, active, completed)
- ⌨️ Keyboard shortcuts for productivity
- 🔄 Auto-refresh every 30 seconds
- 🎯 Toast notifications for user feedback
- ⚡ Fast and lightweight (no frameworks)

## Project Structure

```
frontend/
├── index.html          # Main HTML file
├── css/
│   └── styles.css     # Responsive CSS styling
├── js/
│   └── app.js         # JavaScript application logic
└── README.md          # This file
```

## Setup & Usage

### 1. Start the Backend Server

First, ensure the Flask backend is running:

```bash
cd ../backend
source venv/bin/activate
python app.py
```

The backend should be running on `http://localhost:8000`

### 2. Serve the Frontend

You have several options to serve the frontend:

**Option A: Using Python's built-in server**
```bash
cd frontend
python3 -m http.server 3000
```

**Option B: Using Node.js http-server**
```bash
cd frontend
npx http-server -p 3000
```

**Option C: Using VS Code Live Server**
- Install the "Live Server" extension
- Right-click on `index.html`
- Select "Open with Live Server"

**Option D: Direct file access**
- Simply open `index.html` in your browser
- Note: Some features may not work due to CORS restrictions

### 3. Access the Application

Open your browser and navigate to:
- `http://localhost:3000` (if using a server)
- Or the URL provided by your chosen method

## Features Guide

### Adding Todos

1. Type your todo title in the input field
2. (Optional) Add a description in the textarea
3. Click "Add Todo" or press Enter
4. Use Ctrl+Enter to submit from the description field

### Managing Todos

- **Complete**: Click the checkbox to mark as complete/incomplete
- **Delete**: Click the "Delete" button and confirm
- **Filter**: Use the filter buttons to view all, active, or completed todos

### Keyboard Shortcuts

- `Ctrl/Cmd + K`: Focus on the input field
- `Ctrl + Enter`: Submit form (when in description field)
- `Enter`: Submit form (when in title field)

### Statistics

The stats section shows:
- **Total**: Total number of todos
- **Active**: Number of incomplete todos
- **Completed**: Number of completed todos

## API Configuration

The frontend connects to the backend API at `http://localhost:8000/api`

To change the API URL, edit the `API_BASE_URL` constant in `js/app.js`:

```javascript
const API_BASE_URL = 'http://localhost:8000/api';
```

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Responsive Breakpoints

- **Desktop**: > 768px
- **Tablet**: 481px - 768px
- **Mobile**: ≤ 480px

## Color Scheme

The app uses a modern color palette:
- **Primary**: Indigo (#6366f1)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)
- **Background**: White with gradient overlay

## Performance

- **Lightweight**: No external dependencies
- **Fast**: Vanilla JavaScript for optimal performance
- **Efficient**: Minimal DOM manipulation
- **Optimized**: CSS animations use GPU acceleration

## Customization

### Changing Colors

Edit the CSS variables in `css/styles.css`:

```css
:root {
    --primary-color: #6366f1;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* ... more variables */
}
```

### Modifying Layout

The layout uses CSS Grid and Flexbox for easy customization. Key sections:
- `.container`: Main container (max-width: 800px)
- `.stats-section`: Statistics grid
- `.todo-list`: Todo items container

### Adding Features

The modular JavaScript structure makes it easy to add features:
- API functions are in the `api` object
- UI functions are separate from business logic
- Event handlers are clearly defined

## Troubleshooting

### CORS Errors

If you see CORS errors:
1. Ensure the backend is running
2. Check that CORS is enabled in the Flask app
3. Use a proper HTTP server (not file://)

### Todos Not Loading

1. Check browser console for errors
2. Verify backend is running on port 8000
3. Test API directly: `curl http://localhost:8000/api/health`

### Styling Issues

1. Clear browser cache
2. Check that `styles.css` is loading
3. Verify file paths are correct

## Development

### File Organization

- **HTML**: Semantic markup with accessibility in mind
- **CSS**: BEM-like naming convention, mobile-first approach
- **JavaScript**: Modular structure with clear separation of concerns

### Code Style

- ES6+ JavaScript features
- Async/await for API calls
- Template literals for HTML generation
- Arrow functions for callbacks

## Future Enhancements

Potential features to add:
- [ ] Drag and drop reordering
- [ ] Due dates and reminders
- [ ] Categories/tags
- [ ] Search functionality
- [ ] Dark mode toggle
- [ ] Offline support with Service Workers
- [ ] Export/import todos
- [ ] Bulk actions

## License

This project is part of the Todo App tutorial.

## Support

For issues or questions:
1. Check the browser console for errors
2. Verify backend is running correctly
3. Review the API documentation in the backend README

---

Built with ❤️ using Vanilla JavaScript