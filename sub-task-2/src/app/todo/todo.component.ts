import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService } from './services/todo.service';
import { ITodo } from './models/todo.interface';

@Component({
    selector: 'app-todo.component',
    templateUrl: './todo.component.html',
    styleUrl: './todo.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class TodoComponent implements OnInt{

    newTodoTitle = '';
    filter: 'all' | 'active' | 'completed' = 'all';

    // Expose the service's signal to the template
    readonly todos = this.todoService.todos;

    constructor(private todoService: TodoService) {}

    ngOnInit(): void {
        this.todoService.loadTodos();
    }

    // Computed values for filtered todos
    get filteredTodos(): ITodo[] {
        const todos = this.todos();

        switch (this.filter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            default:
                return todos;
        }
    }

    get activeCount(): number {
        return this.todos().filter(todo => !todo.completed).length;
    }

    get completedCount(): number {
        return this.todos().filter(todo => todo.completed).length;
    }

    addTodo(): void {
        if (this.newTodoTitle.trim()) {
            const newTodo: ITodo = {
                id: Math.max(...this.todos().map(t => t.id), 0) + 1, // Simple ID generation
                title: this.newTodoTitle,
                completed: false,
                createdDate: new Date() // Current date for new todos
            };
            this.todoService.addTodo(newTodo);
            this.newTodoTitle = '';
        }
    }

    toggleTodo(id: number): void {
        const todo = this.todos().find(t => t.id === id);
        if (todo) {
            this.todoService.updateTodo(id, { completed: !todo.completed });
        }
    }

    deleteTodo(id: number): void {
        this.todoService.deleteTodo(id);
    }

    setFilter(filter: 'all' | 'active' | 'completed'): void {
        this.filter = filter;
    }
}
