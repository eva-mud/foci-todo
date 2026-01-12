import { promises as fs } from "fs";
import path from "path";
import { Todo } from "../models/todo";

export interface TodoRepository {
  list(): Promise<Todo[]>;
  getById(id: string): Promise<Todo | null>;
  save(todo: Todo): Promise<void>;          // upsert
  delete(id: string): Promise<boolean>;     // true if existed
}

export class FileTodoRepository implements TodoRepository {
  constructor(private readonly filePath: string) {}

  async list(): Promise<Todo[]> {
    return this.readAll();
  }

  async getById(id: string): Promise<Todo | null> {
    const todos = await this.readAll();
    return todos.find(t => t.id === id) ?? null;
  }

  async save(todo: Todo): Promise<void> {
    const todos = await this.readAll();
    const idx = todos.findIndex(t => t.id === todo.id);
    if (idx >= 0) todos[idx] = todo;
    else todos.push(todo);
    await this.writeAll(todos);
  }

  async delete(id: string): Promise<boolean> {
    const todos = await this.readAll();
    const next = todos.filter(t => t.id !== id);
    const existed = next.length !== todos.length;
    if (existed) await this.writeAll(next);
    return existed;
  }

  private async readAll(): Promise<Todo[]> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      let raw = await fs.readFile(this.filePath, "utf-8");
      // Remove UTF-8 BOM if present and trim whitespace
      raw = raw.replace(/^\uFEFF/, "").trim();
      // Remove null bytes (can appear due to encoding / file corruption)
      raw = raw.replace(/\u0000/g, "");
      
      if (raw.length === 0) return [];

      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed as Todo[];
    } catch (err: any) {
      if (err?.code === "ENOENT") return [];
      throw err;
    }
  }

  private async writeAll(todos: Todo[]): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    const tmpPath = this.filePath + ".tmp";
    const payload = JSON.stringify(todos, null, 2);
 
    await fs.writeFile(tmpPath, payload, "utf-8");
    await fs.rename(tmpPath, this.filePath);
  }
}