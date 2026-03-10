// Todo Application - Vanilla JavaScript

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.apiUrl = 'https://jsonplaceholder.typicode.com/todos?_limit=20';

        // DOM Elements
        this.todoList = document.getElementById('todoList');
        this.newTodoInput = document.getElementById('newTodoInput');
        this.addButton = document.getElementById('addTodoBtn');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.allCount = document.getElementById('allCount');
        this.activeCount = document.getElementById('activeCount');
        this.completedCount = document.getElementById('completedCount');
        this.itemsLeft = document.getElementById('itemsLeft');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.todoFooter = document.getElementById('todoFooter');

        // Initialize
        this.init();
    }

    // Initialize the app
    async init() {
        this.bindEvents();
        await this.fetchTodos();
    }

    // Bind event listeners
    bindEvents() {
        // Add todo
        this.addButton.addEventListener('click', () => this.addTodo());
        this.newTodoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // Filter buttons
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.closest('.filter-btn').dataset.filter);
            });
        });

        // Clear completed
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
    }

    // Fetch todos from API
    async fetchTodos() {
        this.showLoading();

        try {
            const response = await fetch(this.apiUrl);
            if (!response.ok) throw new Error('Failed to fetch todos');

            const data = await response.json();
            this.todos = this.addRandomCreationDates(data);
            this.render();
        } catch (error) {
            console.error('Error fetching todos:', error);
            this.showError('Failed to load todos. Please refresh the page.');
        }
    }

    // Add random creation dates between Jan 1, 2024 and Jul 1, 2024
    addRandomCreationDates(todos) {
        const startDate = new Date('2024-01-01').getTime();
        const endDate = new Date('2024-07-01').getTime();

        return todos.map(todo => ({
            ...todo,
            createdDate: new Date(startDate + Math.random() * (endDate - startDate))
        }));
    }

    // Add new todo
    addTodo() {
        const title = this.newTodoInput.value.trim();
        if (!title) return;

        const newTodo = {
            id: Date.now(),
            title: title,
            completed: false,
            createdDate: new Date()
        };

        this.todos.unshift(newTodo);
        this.newTodoInput.value = '';
        this.render();
    }

    // Toggle todo completion
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.render();
        }
    }

    // Delete todo
    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.render();
    }

    // Set current filter
    setFilter(filter) {
        this.currentFilter = filter;

        // Update active button state
        this.filterButtons.forEach(btn => {
            const isActive = btn.dataset.filter === filter;
            btn.classList.toggle('active', isActive);
        });

        this.render();
    }

    // Clear completed todos
    clearCompleted() {
        this.todos = this.todos.filter(todo => !todo.completed);
        this.render();
    }

    // Get filtered todos based on current filter
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    // Update counts
    updateCounts() {
        const total = this.todos.length;
        const active = this.todos.filter(t => !t.completed).length;
        const completed = this.todos.filter(t => t.completed).length;

        this.allCount.textContent = `(${total})`;
        this.activeCount.textContent = `(${active})`;
        this.completedCount.textContent = `(${completed})`;
        this.itemsLeft.textContent = `${active} item${active !== 1 ? 's' : ''} left`;

        // Show/hide clear completed button
        this.clearCompletedBtn.style.display = completed > 0 ? 'block' : 'none';
    }

    // Format date
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    // Render todo list
    render() {
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            this.renderEmptyState();
        } else {
            this.renderTodoList(filteredTodos);
        }

        this.updateCounts();
    }

    // Render todo items
    renderTodoList(todos) {
        const todoItems = todos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                <input 
                    type="checkbox" 
                    class="todo-checkbox" 
                    ${todo.completed ? 'checked' : ''}
                >
                <div class="todo-content">
                    <span class="todo-title">${this.escapeHtml(todo.title)}</span>
                    <span class="todo-date">${this.formatDate(todo.createdDate)}</span>
                </div>
                <button class="delete-btn" title="Delete task">×</button>
            </div>
        `).join('');

        this.todoList.innerHTML = todoItems;
        this.attachTodoEvents();
    }

    // Render empty state
    renderEmptyState() {
        this.todoList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <h3>No tasks found</h3>
                <p>${this.currentFilter === 'all' ? 'Add a new task to get started' :
            this.currentFilter === 'active' ? 'No active tasks' :
                'No completed tasks'}</p>
            </div>
        `;
    }

    // Show loading state
    showLoading() {
        this.todoList.innerHTML = `
            <div class="loading">
                <div class="empty-icon">⏳</div>
                <p>Loading todos...</p>
            </div>
        `;
    }

    // Show error state
    showError(message) {
        this.todoList.innerHTML = `
            <div class="error">
                <div class="empty-icon">❌</div>
                <h3>Error</h3>
                <p>${message}</p>
            </div>
        `;
    }

    // Attach events to todo items
    attachTodoEvents() {
        const todoItems = this.todoList.querySelectorAll('.todo-item');

        todoItems.forEach(item => {
            const id = parseInt(item.dataset.id);
            const checkbox = item.querySelector('.todo-checkbox');
            const deleteBtn = item.querySelector('.delete-btn');

            // Toggle event
            checkbox.addEventListener('change', () => {
                this.toggleTodo(id);
            });

            // Delete event
            deleteBtn.addEventListener('click', () => {
                this.deleteTodo(id);
            });
        });
    }

    // Escape HTML to prevent XSS
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});