import { TodoService } from "../src/services/todoService";
import { TodoRepository } from "../src/repositories/todoRepository";
import { Todo } from "../src/models/todo";

class InMemoryRepo implements TodoRepository {
  private store = new Map<string, Todo>();

  async list(): Promise<Todo[]> {
    return Array.from(this.store.values());
  }

  async getById(id: string): Promise<Todo | null> {
    return this.store.get(id) ?? null;
  }

  async save(todo: Todo): Promise<void> {
    this.store.set(todo.id, todo);
  }

  async delete(id: string): Promise<boolean> {
    return this.store.delete(id);
  }
}

describe("TodoService (unit)", () => {
  test("create sets defaults and trims title", async () => {
    const service = new TodoService(new InMemoryRepo());

    const todo = await service.create({ title: "  Test  " });

    expect(todo.title).toBe("Test");
    expect(todo.isCompleted).toBe(false);
    expect(todo.createdAt).toBeTruthy();
    expect(todo.id).toBeTruthy();
  });

  test("get throws NotFoundError for missing todo", async () => {
    const service = new TodoService(new InMemoryRepo());

    await expect(service.get("missing-id")).rejects.toThrow("Todo not found");
  });

  test("update modifies allowed fields (title, description, dueDate)", async () => {
    const service = new TodoService(new InMemoryRepo());

    const created = await service.create({
      title: "Original",
      description: "Desc",
      dueDate: "2026-01-20"
    });

    const updated = await service.update(created.id, {
      title: "  Updated  ",
      description: "  New desc  ",
      dueDate: "2026-02-01"
    });

    expect(updated.id).toBe(created.id);
    expect(updated.createdAt).toBe(created.createdAt); // createdAt should not change
    expect(updated.title).toBe("Updated");
    expect(updated.description).toBe("New desc");
    expect(updated.dueDate).toBe("2026-02-01");
  });

  test("setCompleted toggles completion status", async () => {
    const service = new TodoService(new InMemoryRepo());

    const created = await service.create({ title: "Toggle me" });
    expect(created.isCompleted).toBe(false);

    const completed = await service.setCompleted(created.id, true);
    expect(completed.isCompleted).toBe(true);

    const incomplete = await service.setCompleted(created.id, false);
    expect(incomplete.isCompleted).toBe(false);
  });

  test("remove throws NotFoundError when deleting missing todo", async () => {
    const service = new TodoService(new InMemoryRepo());

    await expect(service.remove("missing-id")).rejects.toThrow("Todo not found");
  });
});
