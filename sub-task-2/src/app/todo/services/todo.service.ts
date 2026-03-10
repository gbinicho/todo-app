// todo.service.ts
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { TodoBaseService } from './todo-base.service';
import { ITodo } from '../models/todo.interface';
import { ITodoResponse } from '../models/todo-response.interface';

@Injectable({
    providedIn: 'root'
})
export class TodoService extends TodoBaseService {
    private readonly API_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=20';
    private todosSignal = signal<ITodo[]>([]);

    // Expose the signal as readonly
    readonly todos = this.todosSignal.asReadonly();

    constructor(private http: HttpClient) {
        super();
    }

    // Fetch todos from API and add random creation dates
    fetchTodos(): Observable<ITodo[]> {
        return this.http.get<ITodoResponse[]>(this.API_URL).pipe(
            map(todos => this.addRandomCreationDates(todos))
        );
    }

    // Helper method to add random creation dates between Jan 1, 2024 and Jul 1, 2024
    private addRandomCreationDates(todos: ITodoResponse[]): ITodo[] {
        const startDate = new Date('2024-01-01').getTime();
        const endDate = new Date('2024-07-01').getTime();

        return todos.map(todo => ({
            ...todo,
            createdDate: new Date(startDate + Math.random() * (endDate - startDate))
        }));
    }

    // Load todos and update the signal
    loadTodos(): void {
        this.fetchTodos().subscribe(todos => {
            this.setTodos(todos);
        });
    }

    // Implement abstract methods
    override setTodos(todos: ITodo[]): void {
        this.todosSignal.set(todos);
    }

    override addTodo(todo: ITodo): void {
        this.todosSignal.update(todos => [...todos, todo]);
    }

    override deleteTodo(id: number): void {
        this.todosSignal.update(todos => todos.filter(todo => todo.id !== id));
    }

    override updateTodo(id: number, changes: Partial<ITodo>): void {
        this.todosSignal.update(todos =>
            todos.map(todo => todo.id === id ? { ...todo, ...changes } : todo)
        );
    }
}
