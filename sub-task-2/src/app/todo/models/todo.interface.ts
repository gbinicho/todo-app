import { ITodoBase } from './todo-base.interface';


export interface ITodo extends ITodoBase {
    createdDate: Date;
}
