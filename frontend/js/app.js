/*
 * ============================================================================
 * TODO APPLICATION - FRONTEND JAVASCRIPT
 * ============================================================================
 * 
 * This file contains all the JavaScript logic for the Todo application.
 * It handles:
 * - Communication with the backend API
 * - User interface updates
 * - Event handling (clicks, form submissions, etc.)
 * - State management (keeping track of todos)
 * 
 * LEARNING OBJECTIVES:
 * - Understand how to make API calls with fetch()
 * - Learn about async/await for handling asynchronous operations
 * - See how to manipulate the DOM (Document Object Model)
 * - Understand error handling in JavaScript
 * - Learn about modern ES6+ JavaScript features
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

/*
 * API_BASE_URL: The base URL for our backend API
 * 
 * WHY: We store this in a constant so we can easily change it if needed
 * (e.g., when deploying to production with a different URL)
 * 
 * The backend API is running on localhost:8000, and all API endpoints
 * start with /api (e.g., /api/todos, /api/health)
 */
const API_BASE_URL = 'http://localhost:8000/api';

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

/*
 * STATE: Variables that hold the current state of our application
 * 
 * WHY: We need to keep track of data that changes over time. Instead of
 * constantly querying the DOM or the server, we store data in memory.
 * 
 * todos: Array that holds all our todo items
 * currentFilter: String that tracks which filter is active ('all', 'active', or 'completed')
 */
let todos = [];           // Starts as empty array, will be filled when we load todos from API
let currentFilter = 'all'; // Default filter shows all todos

// ============================================================================
// DOM ELEMENT REFERENCES
// ============================================================================

/*
 * DOM ELEMENTS: References to HTML elements we'll interact with
 * 
 * WHY: Instead of searching for elements every time we need them (slow),
 * we find them once at the start and store references to them.
 * 
 * document.getElementById() finds an element by its ID attribute
 * document.querySelectorAll() finds all elements matching a CSS selector
 * 
 * These references let us:
 * - Read values from inputs
 * - Update text content
 * - Add/remove CSS classes
 * - Attach event listeners
 */
const todoForm = document.getElementById('todoForm');
const todoTitleInput = document.getElementById('todoTitle');
const todoDescriptionInput = document.getElementById('todoDescription');
const todoList = document.getElementById('todoList');
const emptyState = document.getElementById('emptyState');
const totalCountEl = document.getElementById('totalCount');
const activeCountEl = document.getElementById('activeCount');
const completedCountEl = document.getElementById('completedCount');
const filterButtons = document.querySelectorAll('.filter-btn');
const toast = document.getElementById('toast');
const loadingSpinner = document.getElementById('loadingSpinner');

// ============================================================================
// API FUNCTIONS
// ============================================================================

/*
 * API OBJECT: Contains all functions that communicate with the backend
 * 
 * WHY: Grouping related functions in an object keeps code organized and
 * makes it clear which functions talk to the server.
 * 
 * ASYNC/AWAIT EXPLAINED:
 * - API calls take time (network requests aren't instant)
 * - 'async' marks a function as asynchronous (it will wait for things)
 * - 'await' pauses execution until a promise resolves (like waiting for a response)
 * - This makes asynchronous code look and behave like synchronous code
 * 
 * FETCH API EXPLAINED:
 * - fetch() is the modern way to make HTTP requests in JavaScript
 * - It returns a Promise that resolves to a Response object
 * - We use await to wait for the response
 * - Then we use .json() to parse the response body as JSON
 */
const api = {
    /**
     * FETCH ALL TODOS
     * 
     * PURPOSE: Get all todos from the backend database
     * 
     * HOW IT WORKS:
     * 1. Make a GET request to /api/todos
     * 2. Wait for the response (await)
     * 3. Check if response is ok (status 200-299)
     * 4. If not ok, throw an error
     * 5. Parse the JSON response body
     * 6. Return the array of todos
     * 
     * ERROR HANDLING:
     * - If response.ok is false, we throw an error
     * - The error will be caught by the try/catch block where this function is called
     */
    async fetchTodos() {
        // Make GET request to fetch all todos
        const response = await fetch(`${API_BASE_URL}/todos`);
        
        // Check if request was successful (status code 200-299)
        if (!response.ok) throw new Error('Failed to fetch todos');
        
        // Parse JSON response and return it
        // await is needed because .json() is also asynchronous
        return await response.json();
    },

    /**
     * CREATE NEW TODO
     * 
     * PURPOSE: Send a new todo to the backend to be saved in the database
     * 
     * PARAMETERS:
     * @param {string} title - The todo title (required)
     * @param {string} description - The todo description (optional)
     * 
     * HOW IT WORKS:
     * 1. Make a POST request to /api/todos
     * 2. Include the todo data in the request body as JSON
     * 3. Set Content-Type header to tell server we're sending JSON
     * 4. Wait for response
     * 5. Check if successful
     * 6. Return the created todo (with ID assigned by server)
     * 
     * WHY POST:
     * - POST is the HTTP method for creating new resources
     * - GET is for reading, POST for creating, PUT for updating, DELETE for deleting
     */
    async createTodo(title, description) {
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST',  // HTTP method for creating resources
            headers: { 
                'Content-Type': 'application/json'  // Tell server we're sending JSON
            },
            body: JSON.stringify({ title, description })  // Convert JS object to JSON string
        });
        
        if (!response.ok) throw new Error('Failed to create todo');
        return await response.json();
    },

    /**
     * UPDATE EXISTING TODO
     * 
     * PURPOSE: Update a todo's properties (title, description, or completed status)
     * 
     * PARAMETERS:
     * @param {number} id - The ID of the todo to update
     * @param {object} updates - Object containing fields to update
     * 
     * HOW IT WORKS:
     * 1. Make a PUT request to /api/todos/{id}
     * 2. Send only the fields that need to be updated
     * 3. Server will merge these updates with existing todo
     * 4. Return the updated todo
     * 
     * WHY PUT:
     * - PUT is the HTTP method for updating existing resources
     * - We send the ID in the URL to specify which todo to update
     */
    async updateTodo(id, updates) {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'PUT',  // HTTP method for updating resources
            headers: { 
                'Content-Type': 'application/json' 
            },
            body: JSON.stringify(updates)  // Only send fields that changed
        });
        
        if (!response.ok) throw new Error('Failed to update todo');
        return await response.json();
    },

    /**
     * DELETE TODO
     * 
     * PURPOSE: Remove a todo from the database
     * 
     * PARAMETERS:
     * @param {number} id - The ID of the todo to delete
     * 
     * HOW IT WORKS:
     * 1. Make a DELETE request to /api/todos/{id}
     * 2. No body needed (we're just deleting)
     * 3. Server removes the todo from database
     * 4. Return success message
     * 
     * WHY DELETE:
     * - DELETE is the HTTP method for removing resources
     * - The ID in the URL tells the server which todo to delete
     */
    async deleteTodo(id) {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'DELETE'  // HTTP method for deleting resources
        });
        
        if (!response.ok) throw new Error('Failed to delete todo');
        return await response.json();
    }
};

// ============================================================================
// UI HELPER FUNCTIONS
// ============================================================================

/*
 * UI FUNCTIONS: Functions that update the user interface
 * 
 * WHY: Separating UI logic from business logic makes code easier to:
 * - Understand (each function has one clear purpose)
 * - Test (we can test UI updates separately from API calls)
 * - Maintain (changes to UI don't affect API logic and vice versa)
 */

/**
 * SHOW LOADING SPINNER
 * 
 * PURPOSE: Display a loading spinner to indicate something is happening
 * 
 * WHY: Users need visual feedback when waiting for API responses.
 * Without this, the app would feel unresponsive.
 * 
 * HOW: Add the 'show' CSS class, which changes display from none to flex
 */
function showLoading() {
    loadingSpinner.classList.add('active');
}

/**
 * HIDE LOADING SPINNER
 *
 * PURPOSE: Remove the loading spinner when operation is complete
 *
 * HOW: Remove the 'active' CSS class, hiding the spinner
 */
function hideLoading() {
    loadingSpinner.classList.remove('active');
}

/**
 * SHOW TOAST NOTIFICATION (Carbon Design System)
 *
 * PURPOSE: Display a temporary message to the user using Carbon styling
 *
 * PARAMETERS:
 * @param {string} message - The message to display
 * @param {string} type - The type of message ('success' or 'error')
 *
 * HOW IT WORKS:
 * 1. Create a toast notification element with Carbon classes
 * 2. Add appropriate icon based on type
 * 3. Append to toast container
 * 4. After 3 seconds, remove the toast with animation
 *
 * WHY: Toast notifications provide non-intrusive feedback without
 * blocking the user interface (unlike alert())
 */
function showToast(message, type = 'success') {
    const toastEl = document.createElement('div');
    toastEl.className = `toast ${type}`;
    
    const icon = type === 'success' ? '✓' : '✕';
    toastEl.innerHTML = `
        <span style="font-weight: bold; margin-right: 0.5rem;">${icon}</span>
        <span>${message}</span>
    `;
    
    toast.appendChild(toastEl);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toastEl.style.opacity = '0';
        toastEl.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (toastEl.parentNode) {
                toastEl.parentNode.removeChild(toastEl);
            }
        }, 300);
    }, 3000);
}

/**
 * FORMAT DATE FOR DISPLAY
 * 
 * PURPOSE: Convert ISO date string to human-readable relative time
 * 
 * PARAMETERS:
 * @param {string} dateString - ISO 8601 date string from server
 * 
 * RETURNS: Human-readable string like "2 hours ago" or "Just now"
 * 
 * HOW IT WORKS:
 * 1. Parse the date string into a Date object
 * 2. Calculate difference between now and the date
 * 3. Convert to appropriate unit (minutes, hours, days)
 * 4. Return formatted string
 * 
 * WHY: "2 hours ago" is more intuitive than "2026-06-09T10:15:33Z"
 */
function formatDate(dateString) {
    const date = new Date(dateString);  // Parse ISO string to Date object
    const now = new Date();              // Get current time
    
    // Calculate time difference in milliseconds
    const diffMs = now - date;
    
    // Convert to different units
    const diffMins = Math.floor(diffMs / 60000);      // 60000ms = 1 minute
    const diffHours = Math.floor(diffMs / 3600000);   // 3600000ms = 1 hour
    const diffDays = Math.floor(diffMs / 86400000);   // 86400000ms = 1 day

    // Return appropriate format based on how long ago
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    // For older dates, show actual date
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
}

/**
 * UPDATE STATISTICS
 * 
 * PURPOSE: Update the count displays (total, active, completed)
 * 
 * HOW IT WORKS:
 * 1. Count total todos (length of array)
 * 2. Count active todos (filter where completed is false)
 * 3. Count completed todos (filter where completed is true)
 * 4. Update the text content of each stat element
 * 
 * WHY FILTER:
 * - Array.filter() creates a new array with elements that pass a test
 * - We test if todo.completed is false (active) or true (completed)
 * - The length of the filtered array is our count
 */
function updateStats() {
    const total = todos.length;
    const active = todos.filter(todo => !todo.completed).length;  // ! means "not"
    const completed = todos.filter(todo => todo.completed).length;

    // Update the text content of each stat display
    totalCountEl.textContent = total;
    activeCountEl.textContent = active;
    completedCountEl.textContent = completed;
}

/**
 * GET FILTERED TODOS
 * 
 * PURPOSE: Return only the todos that match the current filter
 * 
 * RETURNS: Array of todos based on currentFilter value
 * 
 * HOW IT WORKS:
 * - Use a switch statement to check currentFilter
 * - Return appropriate filtered array
 * - If 'all', return everything
 * - If 'active', return only incomplete todos
 * - If 'completed', return only completed todos
 * 
 * WHY: This allows users to focus on specific subsets of their todos
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:  // 'all' or any other value
            return todos;
    }
}

/**
 * CREATE TODO ELEMENT
 * 
 * PURPOSE: Generate HTML for a single todo item
 * 
 * PARAMETERS:
 * @param {object} todo - Todo object from the server
 * 
 * RETURNS: DOM element (div) containing the todo's HTML
 * 
 * HOW IT WORKS:
 * 1. Create a new div element
 * 2. Set its CSS classes (for styling)
 * 3. Set a data attribute with the todo's ID (for later reference)
 * 4. Generate HTML string with todo's data
 * 5. Set the div's innerHTML to our generated HTML
 * 6. Return the complete element
 * 
 * WHY TEMPLATE LITERALS:
 * - Template literals (backticks `) allow multi-line strings
 * - ${expression} inserts JavaScript values into the string
 * - This is cleaner than string concatenation with +
 * 
 * SECURITY NOTE:
 * - We use escapeHtml() to prevent XSS attacks
 * - Never insert user input directly into HTML without escaping!
 */
function createTodoElement(todo) {
    // Create a new div element
    const todoItem = document.createElement('div');
    
    // Set CSS classes (completed class is conditional)
    todoItem.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    // Store todo ID in data attribute for easy access later
    todoItem.dataset.id = todo.id;

    // Generate HTML using template literal with Carbon Design classes
    todoItem.innerHTML = `
        <div class="todo-header-row">
            <div class="todo-checkbox ${todo.completed ? 'checked' : ''}"
                 onclick="toggleTodo(${todo.id})">
            </div>
            <div class="todo-content">
                <div class="todo-title">${escapeHtml(todo.title)}</div>
                ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
            </div>
        </div>
        <div class="todo-meta">
            <span class="todo-date">${formatDate(todo.created_at)}</span>
            <div class="todo-actions">
                <button class="action-btn btn-edit" onclick="editTodo(${todo.id})">
                    Edit
                </button>
                <button class="action-btn btn-delete" onclick="deleteTodoById(${todo.id})">
                    Delete
                </button>
            </div>
        </div>
    `;

    return todoItem;
}

/**
 * ESCAPE HTML
 * 
 * PURPOSE: Prevent XSS (Cross-Site Scripting) attacks
 * 
 * PARAMETERS:
 * @param {string} text - User-provided text that might contain HTML
 * 
 * RETURNS: Safe text with HTML characters escaped
 * 
 * HOW IT WORKS:
 * 1. Create a temporary div element
 * 2. Set its textContent (this automatically escapes HTML)
 * 3. Return the innerHTML (which is now safe)
 * 
 * WHY THIS IS IMPORTANT:
 * - If a user enters "<script>alert('hacked')</script>" as a todo title
 * - Without escaping, this would execute as JavaScript
 * - With escaping, it displays as plain text
 * 
 * SECURITY: Always escape user input before inserting into HTML!
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;  // textContent automatically escapes HTML
    return div.innerHTML;     // innerHTML gives us the escaped version
}

/**
 * RENDER TODOS
 * 
 * PURPOSE: Update the UI to display the current list of todos
 * 
 * HOW IT WORKS:
 * 1. Get filtered todos based on current filter
 * 2. Clear the existing todo list
 * 3. If no todos, show empty state
 * 4. If todos exist, create and append elements for each
 * 5. Update statistics
 * 
 * WHY CLEAR FIRST:
 * - We could try to update existing elements, but it's complex
 * - Clearing and re-rendering is simpler and fast enough
 * - Modern browsers are very efficient at DOM manipulation
 * 
 * DOM MANIPULATION:
 * - innerHTML = '' clears all child elements
 * - appendChild() adds an element as a child
 * - classList.add/remove() shows/hides elements
 */
function renderTodos() {
    const filteredTodos = getFilteredTodos();
    
    // Clear existing todos
    todoList.innerHTML = '';
    
    // Show empty state if no todos match filter
    if (filteredTodos.length === 0) {
        emptyState.classList.remove('hidden');
        todoList.classList.add('hidden');
    } else {
        // Hide empty state and show todo list
        emptyState.classList.add('hidden');
        todoList.classList.remove('hidden');
        
        // Create and append an element for each todo
        // forEach() runs a function for each item in the array
        filteredTodos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
    }
    
    // Update the statistics display
    updateStats();
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

/*
 * EVENT HANDLERS: Functions that respond to user actions
 * 
 * WHY ASYNC:
 * - These functions make API calls, which are asynchronous
 * - Using async/await makes the code easier to read and understand
 * - Without async/await, we'd need nested callbacks (callback hell)
 * 
 * ERROR HANDLING PATTERN:
 * - try/catch blocks handle errors gracefully
 * - try: attempt the operation
 * - catch: handle any errors that occur
 * - finally: run cleanup code (like hiding loading spinner)
 */

/**
 * LOAD TODOS FROM SERVER
 * 
 * PURPOSE: Fetch all todos from the backend and display them
 * 
 * HOW IT WORKS:
 * 1. Show loading spinner
 * 2. Call API to fetch todos
 * 3. Store todos in our state variable
 * 4. Render todos to the UI
 * 5. Hide loading spinner
 * 6. If error occurs, show error message
 * 
 * ERROR HANDLING:
 * - try block: attempt to load todos
 * - catch block: if anything goes wrong, show error toast
 * - finally block: always hide loading spinner (even if error occurred)
 * 
 * WHY FINALLY:
 * - finally runs whether try succeeds or catch runs
 * - Perfect for cleanup code like hiding spinners
 * - Ensures UI doesn't get stuck in loading state
 */
async function loadTodos() {
    try {
        showLoading();
        
        // Wait for API call to complete
        todos = await api.fetchTodos();
        
        // Update UI with fetched todos
        renderTodos();
    } catch (error) {
        // Log error for debugging
        console.error('Error loading todos:', error);
        
        // Show user-friendly error message
        showToast('Failed to load todos', 'error');
    } finally {
        // Always hide loading spinner, even if error occurred
        hideLoading();
    }
}

/**
 * HANDLE FORM SUBMISSION
 * 
 * PURPOSE: Create a new todo when user submits the form
 * 
 * PARAMETERS:
 * @param {Event} e - The form submit event
 * 
 * HOW IT WORKS:
 * 1. Prevent default form submission (which would reload page)
 * 2. Get and validate input values
 * 3. Call API to create todo
 * 4. Add new todo to our state
 * 5. Re-render UI
 * 6. Reset form and show success message
 * 
 * WHY e.preventDefault():
 * - By default, form submission reloads the page
 * - We want to handle it with JavaScript instead
 * - preventDefault() stops the default behavior
 * 
 * WHY .trim():
 * - Removes whitespace from start and end of string
 * - "  hello  ".trim() becomes "hello"
 * - Prevents todos with only spaces
 */
async function handleFormSubmit(e) {
    // Prevent default form submission (page reload)
    e.preventDefault();
    
    // Get input values and remove extra whitespace
    const title = todoTitleInput.value.trim();
    const description = todoDescriptionInput.value.trim();
    
    // Validate: title is required
    if (!title) {
        showToast('Please enter a title', 'error');
        return;  // Exit function early if validation fails
    }
    
    try {
        showLoading();
        
        // Create todo on server
        const newTodo = await api.createTodo(title, description);
        
        // Add to beginning of array (unshift adds to start, push adds to end)
        todos.unshift(newTodo);
        
        // Update UI
        renderTodos();
        
        // Reset form inputs
        todoForm.reset();
        
        // Focus back on title input for easy adding of next todo
        todoTitleInput.focus();
        
        // Show success message
        showToast('Todo added successfully!', 'success');
    } catch (error) {
        console.error('Error creating todo:', error);
        showToast('Failed to create todo', 'error');
    } finally {
        hideLoading();
    }
}

/**
 * TOGGLE TODO COMPLETION STATUS
 * 
 * PURPOSE: Mark a todo as complete or incomplete
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to toggle
 * 
 * HOW IT WORKS:
 * 1. Find the todo in our state array
 * 2. Call API to update with opposite completed status
 * 3. Update our state with the response
 * 4. Re-render UI
 * 5. Show appropriate success message
 * 
 * WHY FIND:
 * - Array.find() returns the first element that matches a condition
 * - We use it to locate the todo with the matching ID
 * - Returns undefined if not found
 * 
 * WHY FINDINDEX:
 * - Array.findIndex() returns the index of the matching element
 * - We need the index to update the correct element in the array
 * - Returns -1 if not found
 */
async function toggleTodo(id) {
    // Find the todo in our state
    const todo = todos.find(t => t.id === id);
    if (!todo) return;  // Exit if todo not found
    
    try {
        // Update on server with opposite completed status
        const updatedTodo = await api.updateTodo(id, { 
            completed: !todo.completed  // ! flips true to false or false to true
        });
        
        // Find index of todo in array
        const index = todos.findIndex(t => t.id === id);
        
        // Update our state with server response
        todos[index] = updatedTodo;
        
        // Update UI
        renderTodos();
        
        // Show appropriate message
        showToast(
            updatedTodo.completed ? 'Todo completed! 🎉' : 'Todo marked as active',
            'success'
        );
    } catch (error) {
        console.error('Error toggling todo:', error);
        showToast('Failed to update todo', 'error');
    }
}

/**
 * DELETE TODO
 * 
 * PURPOSE: Remove a todo from the database and UI
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to delete
 * 
 * HOW IT WORKS:
 * 1. Ask user to confirm deletion
 * 2. If confirmed, call API to delete
 * 3. Remove from our state array
 * 4. Re-render UI
 * 5. Show success message
 * 
 * WHY CONFIRM:
 * - Deletion is permanent
 * - confirm() shows a browser dialog with OK/Cancel
 * - Returns true if user clicks OK, false if Cancel
 * - Prevents accidental deletions
 * 
 * WHY FILTER:
 * - Array.filter() creates a new array excluding items that match
 * - We keep all todos except the one with the matching ID
 * - This effectively removes the todo from our state
 */
async function deleteTodoById(id) {
    // Ask user to confirm (returns true/false)
    if (!confirm('Are you sure you want to delete this todo?')) {
        return;  // Exit if user cancels
    }
    
    try {
        showLoading();
        
        // Delete on server
        await api.deleteTodo(id);
        
        // Remove from our state (keep all todos except this one)
        todos = todos.filter(t => t.id !== id);
        
        // Update UI
        renderTodos();
        
        showToast('Todo deleted successfully', 'success');
    } catch (error) {
        console.error('Error deleting todo:', error);
        showToast('Failed to delete todo', 'error');
    } finally {
        hideLoading();
    }
}
/**
 * EDIT TODO
 * 
 * PURPOSE: Enable inline editing of a todo's title and description
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo to edit
 * 
 * HOW IT WORKS:
 * 1. Find the todo in our state
 * 2. Find the todo element in the DOM
 * 3. Replace the display content with editable inputs
 * 4. Focus on the title input
 * 5. Add Save and Cancel buttons
 * 
 * WHY INLINE EDITING:
 * - Better user experience than a separate form
 * - User can see the context while editing
 * - Feels more natural and responsive
 */
async function editTodo(id) {
    // Find the todo in our state
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    // Find the todo element in the DOM
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    if (!todoElement) return;
    
    // Store original values in case user cancels
    const originalTitle = todo.title;
    const originalDescription = todo.description || '';
    
    // Replace content with editable inputs
    const todoContent = todoElement.querySelector('.todo-content');
    todoContent.innerHTML = `
        <input type="text" 
               class="edit-input edit-title" 
               value="${escapeHtml(originalTitle)}"
               placeholder="Todo title">
        <textarea class="edit-input edit-description" 
                  placeholder="Description (optional)">${escapeHtml(originalDescription)}</textarea>
        <div class="edit-actions">
            <button class="action-btn btn-save" onclick="saveTodoEdit(${id})">
                Save
            </button>
            <button class="action-btn btn-cancel" onclick="cancelTodoEdit(${id}, '${escapeHtml(originalTitle).replace(/'/g, "\\'")}', '${escapeHtml(originalDescription).replace(/'/g, "\\'")}')">
                Cancel
            </button>
        </div>
    `;
    
    // Add editing class for styling
    todoElement.classList.add('editing');
    
    // Focus on title input
    const titleInput = todoContent.querySelector('.edit-title');
    titleInput.focus();
    titleInput.select();
}

/**
 * SAVE TODO EDIT
 * 
 * PURPOSE: Save the edited todo to the server
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo being edited
 * 
 * HOW IT WORKS:
 * 1. Get the new values from inputs
 * 2. Validate the title
 * 3. Call API to update todo
 * 4. Update our state
 * 5. Re-render the UI
 */
async function saveTodoEdit(id) {
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    if (!todoElement) return;
    
    // Get new values from inputs
    const titleInput = todoElement.querySelector('.edit-title');
    const descriptionInput = todoElement.querySelector('.edit-description');
    
    const newTitle = titleInput.value.trim();
    const newDescription = descriptionInput.value.trim();
    
    // Validate title
    if (!newTitle) {
        showToast('Title cannot be empty', 'error');
        titleInput.focus();
        return;
    }
    
    try {
        showLoading();
        
        // Update on server
        const updatedTodo = await api.updateTodo(id, {
            title: newTitle,
            description: newDescription
        });
        
        // Update our state
        const index = todos.findIndex(t => t.id === id);
        todos[index] = updatedTodo;
        
        // Re-render UI
        renderTodos();
        
        showToast('Todo updated successfully!', 'success');
    } catch (error) {
        console.error('Error updating todo:', error);
        showToast('Failed to update todo', 'error');
    } finally {
        hideLoading();
    }
}

/**
 * CANCEL TODO EDIT
 * 
 * PURPOSE: Cancel editing and restore original content
 * 
 * PARAMETERS:
 * @param {number} id - The ID of the todo being edited
 * @param {string} originalTitle - The original title to restore
 * @param {string} originalDescription - The original description to restore
 * 
 * HOW IT WORKS:
 * 1. Simply re-render the todos
 * 2. This restores the original display
 */
function cancelTodoEdit(id, originalTitle, originalDescription) {
    // Just re-render to restore original state
    renderTodos();
}


/**
 * HANDLE FILTER CHANGE
 * 
 * PURPOSE: Update which todos are displayed based on filter selection
 * 
 * PARAMETERS:
 * @param {string} filter - The filter to apply ('all', 'active', or 'completed')
 * 
 * HOW IT WORKS:
 * 1. Update currentFilter variable
 * 2. Update button styles to show which is active
 * 3. Re-render todos (which will use the new filter)
 * 
 * WHY FOREACH:
 * - filterButtons is a NodeList (array-like) of all filter buttons
 * - forEach() runs a function for each button
 * - We check each button's data-filter attribute
 * - Add 'active' class to matching button, remove from others
 */
function handleFilterChange(filter) {
    // Update current filter
    currentFilter = filter;
    
    // Update button styles
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    // Re-render with new filter
    renderTodos();
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

/*
 * EVENT LISTENERS: Connect user actions to our handler functions
 * 
 * WHY NEEDED:
 * - JavaScript doesn't automatically know what to do when user clicks/types
 * - We must explicitly tell it: "when X happens, run function Y"
 * - addEventListener() sets up these connections
 * 
 * SYNTAX:
 * element.addEventListener('eventType', handlerFunction)
 * - eventType: 'click', 'submit', 'keydown', etc.
 * - handlerFunction: function to run when event occurs
 */

// Listen for form submission
todoForm.addEventListener('submit', handleFormSubmit);

// Listen for filter button clicks
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        handleFilterChange(btn.dataset.filter);
    });
});

// Listen for Ctrl+Enter in description textarea to submit form
todoDescriptionInput.addEventListener('keydown', (e) => {
    // e.key is the key that was pressed
    // e.ctrlKey is true if Ctrl was held down
    if (e.key === 'Enter' && e.ctrlKey) {
        // Trigger form submission
        todoForm.dispatchEvent(new Event('submit'));
    }
});

// ============================================================================
// GLOBAL FUNCTIONS
// ============================================================================

/*
 * GLOBAL FUNCTIONS: Make functions available to inline onclick handlers
 * 
 * WHY NEEDED:
 * - Our HTML has onclick="toggleTodo(id)" and onclick="deleteTodoById(id)"
 * - These need to be global (attached to window object)
 * - Otherwise, HTML can't find them
 * 
 * ALTERNATIVE:
 * - We could use addEventListener instead of onclick in HTML
 * - But onclick is simpler for dynamically created elements
 */
window.toggleTodo = toggleTodo;
window.deleteTodoById = deleteTodoById;

// ============================================================================
// INITIALIZATION
// ============================================================================

/*
 * INITIALIZATION: Code that runs when the page loads
 * 
 * DOMContentLoaded EVENT:
 * - Fires when HTML is fully loaded and parsed
 * - Ensures all elements exist before we try to use them
 * - Similar to jQuery's $(document).ready()
 * 
 * WHY WAIT:
 * - If we run code before DOM is ready, elements might not exist yet
 * - This would cause errors when we try to access them
 */
document.addEventListener('DOMContentLoaded', () => {
    // Load todos from server
    loadTodos();
    
    // Focus on title input for immediate typing
    todoTitleInput.focus();
});

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

/*
 * KEYBOARD SHORTCUTS: Enhance productivity with keyboard commands
 * 
 * WHY:
 * - Power users prefer keyboard over mouse
 * - Shortcuts make the app faster to use
 * - Common in productivity apps
 */
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to focus on input
    // e.metaKey is Cmd on Mac, e.ctrlKey is Ctrl on Windows/Linux
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();  // Prevent browser's default Ctrl+K behavior
        todoTitleInput.focus();
    }
});

// ============================================================================
// AUTO-REFRESH
// ============================================================================

/*
 * AUTO-REFRESH: Periodically reload todos from server
 * 
 * WHY:
 * - If multiple users are using the app, changes won't show automatically
 * - Auto-refresh keeps data synchronized
 * - 30 seconds is a good balance (not too frequent, not too slow)
 * 
 * setInterval():
 * - Runs a function repeatedly at specified interval
 * - First parameter: function to run
 * - Second parameter: delay in milliseconds (30000ms = 30 seconds)
 * - Returns an ID that can be used to stop it with clearInterval()
 */
setInterval(() => {
    loadTodos();
}, 30000);  // 30000 milliseconds = 30 seconds

// ============================================================================
// CONSOLE MESSAGES
// ============================================================================

/*
 * CONSOLE MESSAGES: Helpful information for developers
 * 
 * WHY:
 * - Confirms the app initialized successfully
 * - Reminds developers of available shortcuts
 * - Useful for debugging
 */
console.log('Todo App initialized! 🚀');
console.log('Keyboard shortcuts:');
console.log('  - Ctrl/Cmd + K: Focus on input');
console.log('  - Ctrl + Enter: Submit form (when in description)');

/*
 * ============================================================================
 * END OF FILE
 * ============================================================================
 * 
 * SUMMARY OF KEY CONCEPTS:
 * 
 * 1. ASYNC/AWAIT: Makes asynchronous code look synchronous
 *    - async marks a function as asynchronous
 *    - await pauses until a promise resolves
 *    - Much cleaner than callbacks or .then() chains
 * 
 * 2. FETCH API: Modern way to make HTTP requests
 *    - Returns promises
 *    - Supports all HTTP methods (GET, POST, PUT, DELETE)
 *    - Works with JSON easily
 * 
 * 3. ERROR HANDLING: try/catch/finally pattern
 *    - try: attempt operation
 *    - catch: handle errors
 *    - finally: cleanup (always runs)
 * 
 * 4. DOM MANIPULATION: Updating the user interface
 *    - querySelector/getElementById: find elements
 *    - innerHTML/textContent: change content
 *    - classList: add/remove CSS classes
 *    - addEventListener: respond to events
 * 
 * 5. STATE MANAGEMENT: Keeping track of data
 *    - Store data in variables (todos array)
 *    - Update state when data changes
 *    - Re-render UI when state changes
 * 
 * 6. SEPARATION OF CONCERNS: Organize code by purpose
 *    - API functions: talk to server
 *    - UI functions: update interface
 *    - Event handlers: respond to user actions
 *    - Each function has one clear job
 * 
 * LEARNING RESOURCES:
 * - MDN Web Docs: https://developer.mozilla.org
 * - JavaScript.info: https://javascript.info
 * - Fetch API: https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API
 * - Async/Await: https://javascript.info/async-await
 */

// Made with Bob
