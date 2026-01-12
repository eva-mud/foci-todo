import { v4 as uuidv4 } from "uuid";
import { NotFoundError } from "../errors/httpErrors";
import { CreateTodoInput, Todo, UpdateTodoInput } from "../models/todo";
import { TodoRepository } from "../repositories/todoRepository";
export type TodoStatusFilter = "completed" | "incomplete" | "overdue";

export class TodoService {
  constructor(private readonly repo: TodoRepository) {}

  async create(input: CreateTodoInput): Promise<Todo> {
    const now = new Date().toISOString();
    const todo: Todo = {
      id: uuidv4(),
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      dueDate: input.dueDate ?? undefined,
      isCompleted: false,
      createdAt: now
    };
    await this.repo.save(todo);
    return todo;
  }

async list(status?: TodoStatusFilter): Promise<Todo[]> {
  const todos = await this.repo.list();
  if (!status) return todos;

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  switch (status) {
    case "completed":
      return todos.filter(t => t.isCompleted === true);
    case "incomplete":
      return todos.filter(t => t.isCompleted === false);
    case "overdue":
      return todos.filter(
        t =>
          t.isCompleted === false &&
          typeof t.dueDate === "string" &&
          t.dueDate < today
      );
    default:
      return todos;
  }
}

  async get(id: string): Promise<Todo> {
    const todo = await this.repo.getById(id);
    if (!todo) throw new NotFoundError("Todo not found");
    return todo;
  }

  async update(id: string, patch: UpdateTodoInput): Promise<Todo> {
    const todo = await this.get(id);

    if (patch.title !== undefined) todo.title = patch.title.trim();
    if (patch.description !== undefined) {
      const d = patch.description?.trim();
      todo.description = d && d.length > 0 ? d : undefined;
    }
    if (patch.dueDate !== undefined) {
      if (patch.dueDate === null) todo.dueDate = undefined;
      else todo.dueDate = patch.dueDate;
    }

    await this.repo.save(todo);
    return todo;
  }

  async setCompleted(id: string, completed: boolean): Promise<Todo> {
    const todo = await this.get(id);
    todo.isCompleted = completed;
    await this.repo.save(todo);
    return todo;
  }

  async remove(id: string): Promise<void> {
    const existed = await this.repo.delete(id);
    if (!existed) throw new NotFoundError("Todo not found");
  }
}
