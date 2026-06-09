import pytest
import json
from app import app, db
from models import Todo


@pytest.fixture
def client():
    """Create a test client for the Flask application."""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client
        with app.app_context():
            db.drop_all()


@pytest.fixture
def sample_todo(client):
    """Create a sample todo for testing."""
    with app.app_context():
        todo = Todo(
            title="Test Todo",
            description="Test Description",
            completed=False
        )
        db.session.add(todo)
        db.session.commit()
        todo_id = todo.id
    return todo_id


class TestHealthEndpoint:
    """Test cases for health check endpoint."""
    
    def test_health_check(self, client):
        """Test health check endpoint returns 200."""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'
        assert 'message' in data


class TestGetTodos:
    """Test cases for GET /api/todos endpoint."""
    
    def test_get_empty_todos(self, client):
        """Test getting todos when database is empty."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_get_todos_with_data(self, client, sample_todo):
        """Test getting todos when database has data."""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 1
        assert data[0]['title'] == "Test Todo"
        assert data[0]['description'] == "Test Description"
        assert data[0]['completed'] is False
        assert 'id' in data[0]
        assert 'created_at' in data[0]
    
    def test_get_multiple_todos(self, client):
        """Test getting multiple todos."""
        with app.app_context():
            todo1 = Todo(title="Todo 1", description="Desc 1")
            todo2 = Todo(title="Todo 2", description="Desc 2")
            todo3 = Todo(title="Todo 3", completed=True)
            db.session.add_all([todo1, todo2, todo3])
            db.session.commit()
        
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert len(data) == 3


class TestGetSingleTodo:
    """Test cases for GET /api/todos/<id> endpoint."""
    
    def test_get_existing_todo(self, client, sample_todo):
        """Test getting a single existing todo."""
        response = client.get(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['id'] == sample_todo
        assert data['title'] == "Test Todo"
        assert data['description'] == "Test Description"
        assert data['completed'] is False
    
    def test_get_nonexistent_todo(self, client):
        """Test getting a todo that doesn't exist."""
        response = client.get('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'


class TestCreateTodo:
    """Test cases for POST /api/todos endpoint."""
    
    def test_create_todo_with_title_only(self, client):
        """Test creating a todo with only title."""
        payload = {'title': 'New Todo'}
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Todo'
        assert data['description'] is None
        assert data['completed'] is False
        assert 'id' in data
        assert 'created_at' in data
    
    def test_create_todo_with_title_and_description(self, client):
        """Test creating a todo with title and description."""
        payload = {
            'title': 'New Todo',
            'description': 'Todo description'
        }
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'New Todo'
        assert data['description'] == 'Todo description'
        assert data['completed'] is False
    
    def test_create_todo_without_title(self, client):
        """Test creating a todo without title returns 400."""
        payload = {'description': 'Only description'}
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title is required' in data['error']
    
    def test_create_todo_with_empty_title(self, client):
        """Test creating a todo with empty title returns 400."""
        payload = {'title': '   '}
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title cannot be empty' in data['error']
    
    def test_create_todo_with_no_data(self, client):
        """Test creating a todo with no JSON data returns 400."""
        response = client.post(
            '/api/todos',
            data='',
            content_type='application/json'
        )
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_create_todo_trims_whitespace(self, client):
        """Test that title and description are trimmed."""
        payload = {
            'title': '  Trimmed Title  ',
            'description': '  Trimmed Description  '
        }
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['title'] == 'Trimmed Title'
        assert data['description'] == 'Trimmed Description'
    
    def test_create_todo_with_empty_description(self, client):
        """Test that empty description is stored as None."""
        payload = {
            'title': 'Todo',
            'description': '   '
        }
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['description'] is None


class TestUpdateTodo:
    """Test cases for PUT /api/todos/<id> endpoint."""
    
    def test_update_todo_title(self, client, sample_todo):
        """Test updating todo title."""
        payload = {'title': 'Updated Title'}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Updated Title'
        assert data['description'] == 'Test Description'
        assert data['completed'] is False
    
    def test_update_todo_description(self, client, sample_todo):
        """Test updating todo description."""
        payload = {'description': 'Updated Description'}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Test Todo'
        assert data['description'] == 'Updated Description'
    
    def test_update_todo_completed(self, client, sample_todo):
        """Test updating todo completed status."""
        payload = {'completed': True}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['completed'] is True
    
    def test_update_todo_multiple_fields(self, client, sample_todo):
        """Test updating multiple fields at once."""
        payload = {
            'title': 'New Title',
            'description': 'New Description',
            'completed': True
        }
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'New Title'
        assert data['description'] == 'New Description'
        assert data['completed'] is True
    
    def test_update_nonexistent_todo(self, client):
        """Test updating a todo that doesn't exist."""
        payload = {'title': 'Updated'}
        response = client.put(
            '/api/todos/9999',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_update_todo_with_empty_title(self, client, sample_todo):
        """Test updating with empty title returns 400."""
        payload = {'title': '   '}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title cannot be empty' in data['error']
    
    def test_update_todo_with_invalid_completed(self, client, sample_todo):
        """Test updating with non-boolean completed returns 400."""
        payload = {'completed': 'yes'}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Completed must be a boolean' in data['error']
    
    def test_update_todo_with_no_data(self, client, sample_todo):
        """Test updating with no data returns 400."""
        response = client.put(
            f'/api/todos/{sample_todo}',
            data='',
            content_type='application/json'
        )
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_update_todo_trims_whitespace(self, client, sample_todo):
        """Test that updated values are trimmed."""
        payload = {
            'title': '  Trimmed  ',
            'description': '  Also Trimmed  '
        }
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['title'] == 'Trimmed'
        assert data['description'] == 'Also Trimmed'
    
    def test_update_todo_clear_description(self, client, sample_todo):
        """Test clearing description by setting to empty string."""
        payload = {'description': ''}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['description'] is None


class TestDeleteTodo:
    """Test cases for DELETE /api/todos/<id> endpoint."""
    
    def test_delete_existing_todo(self, client, sample_todo):
        """Test deleting an existing todo."""
        response = client.delete(f'/api/todos/{sample_todo}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert 'message' in data
        assert 'deleted' in data['message'].lower()
        
        # Verify todo is actually deleted
        get_response = client.get(f'/api/todos/{sample_todo}')
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_todo(self, client):
        """Test deleting a todo that doesn't exist."""
        response = client.delete('/api/todos/9999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data
        assert data['error'] == 'Todo not found'
    
    def test_delete_todo_removes_from_list(self, client):
        """Test that deleted todo is removed from list."""
        # Create multiple todos
        with app.app_context():
            todo1 = Todo(title="Todo 1")
            todo2 = Todo(title="Todo 2")
            todo3 = Todo(title="Todo 3")
            db.session.add_all([todo1, todo2, todo3])
            db.session.commit()
            todo2_id = todo2.id
        
        # Delete middle todo
        response = client.delete(f'/api/todos/{todo2_id}')
        assert response.status_code == 200
        
        # Verify only 2 todos remain
        get_response = client.get('/api/todos')
        data = json.loads(get_response.data)
        assert len(data) == 2
        assert all(todo['id'] != todo2_id for todo in data)


class TestTodoModel:
    """Test cases for Todo model methods."""
    
    def test_todo_to_dict(self, client, sample_todo):
        """Test Todo.to_dict() method."""
        with app.app_context():
            todo = Todo.query.get(sample_todo)
            todo_dict = todo.to_dict()
            
            assert isinstance(todo_dict, dict)
            assert 'id' in todo_dict
            assert 'title' in todo_dict
            assert 'description' in todo_dict
            assert 'completed' in todo_dict
            assert 'created_at' in todo_dict
            assert todo_dict['created_at'].endswith('Z')
    
    def test_todo_repr(self, client, sample_todo):
        """Test Todo.__repr__() method."""
        with app.app_context():
            todo = Todo.query.get(sample_todo)
            repr_str = repr(todo)
            
            assert 'Todo' in repr_str
            assert str(sample_todo) in repr_str
            assert 'Test Todo' in repr_str


class TestErrorHandlers:
    """Test cases for error handlers."""
    
    def test_404_error_handler(self, client):
        """Test 404 error handler."""
        response = client.get('/api/nonexistent')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert 'error' in data


class TestCORS:
    """Test cases for CORS configuration."""
    
    def test_cors_headers_present(self, client):
        """Test that CORS headers are present in response."""
        response = client.get('/api/todos')
        assert 'Access-Control-Allow-Origin' in response.headers


class TestDatabaseInit:
    """Test cases for database initialization."""
    
    def test_database_initialization(self):
        """Test that database initializes correctly."""
        from flask import Flask
        from database import init_db, db
        
        test_app = Flask(__name__)
        test_app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
        test_app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
        
        init_db(test_app)
        
        with test_app.app_context():
            # Verify tables exist
            from sqlalchemy import inspect
            inspector = inspect(db.engine)
            tables = inspector.get_table_names()
            assert 'todos' in tables


class TestExceptionHandling:
    """Test cases for exception handling in endpoints."""
    
    def test_create_todo_database_error(self, client, monkeypatch):
        """Test create todo handles database errors."""
        def mock_commit():
            raise Exception("Database error")
        
        monkeypatch.setattr('app.db.session.commit', mock_commit)
        
        payload = {'title': 'Test'}
        response = client.post(
            '/api/todos',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_update_todo_database_error(self, client, sample_todo, monkeypatch):
        """Test update todo handles database errors."""
        def mock_commit():
            raise Exception("Database error")
        
        monkeypatch.setattr('app.db.session.commit', mock_commit)
        
        payload = {'title': 'Updated'}
        response = client.put(
            f'/api/todos/{sample_todo}',
            data=json.dumps(payload),
            content_type='application/json'
        )
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
    
    def test_delete_todo_database_error(self, client, sample_todo, monkeypatch):
        """Test delete todo handles database errors."""
        def mock_commit():
            raise Exception("Database error")
        
        monkeypatch.setattr('app.db.session.commit', mock_commit)
        
        response = client.delete(f'/api/todos/{sample_todo}')
        assert response.status_code == 500
        data = json.loads(response.data)
        assert 'error' in data
    


if __name__ == '__main__':
    pytest.main([__file__, '-v', '--cov=app', '--cov=models', '--cov=database', '--cov-report=term-missing'])

# Made with Bob
