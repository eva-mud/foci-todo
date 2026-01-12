import path from "path";
import request from "supertest";
import { promises as fs } from "fs";

import { createApp } from "../src/app";
import { FileTodoRepository } from "../src/repositories/todoRepository";
import { TodoService } from "../src/services/todoService";
import { TodoController } from "../src/controllers/todoController";
import { buildTodoRoutes } from "../src/routes/todoRoutes";
import { HttpError } from "../src/errors/httpErrors";

function buildTestApp(filePath: string) {
  const app = createApp();

  const repo = new FileTodoRepository(filePath);
  const service = new TodoService(repo);
  const controller = new TodoController(service);

  app.use(buildTodoRoutes(controller));

  // error handler after routes
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: any, res: any, _next: any) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message, details: err.details });
    }
    return res.status(500).json({ error: "Internal server error" });
  });

  return app;
}

describe("Todo API (integration)", () => {
  const filePath = path.join(process.cwd(), "data", "todos.test.json");

  beforeEach(async () => {
    // Start each test with a clean file
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, "[]", "utf-8");
  });

  test("happy path: create -> get by id -> list", async () => {
    const app = buildTestApp(filePath);

    const created = await request(app)
      .post("/todos")
      .send({ title: "Task A", description: "Desc" })
      .expect(201);

    expect(created.body.id).toBeTruthy();
    expect(created.body.title).toBe("Task A");
    expect(created.body.isCompleted).toBe(false);

    const id = created.body.id;

    const fetched = await request(app).get(`/todos/${id}`).expect(200);
    expect(fetched.body.id).toBe(id);
    expect(fetched.body.title).toBe("Task A");

    const list = await request(app).get("/todos").expect(200);
    expect(Array.isArray(list.body)).toBe(true);
    expect(list.body).toHaveLength(1);
    expect(list.body[0].id).toBe(id);
  });

  test("status change: create -> complete -> incomplete", async () => {
    const app = buildTestApp(filePath);

    const created = await request(app)
      .post("/todos")
      .send({ title: "Toggle Task" })
      .expect(201);

    const id = created.body.id;

    const completed = await request(app).patch(`/todos/${id}/complete`).expect(200);
    expect(completed.body.isCompleted).toBe(true);

    const incomplete = await request(app).patch(`/todos/${id}/incomplete`).expect(200);
    expect(incomplete.body.isCompleted).toBe(false);

    const list = await request(app).get("/todos").expect(200);
    expect(list.body[0].isCompleted).toBe(false);
  });

  test("404: GET /todos/:id returns 404 for missing todo", async () => {
    const app = buildTestApp(filePath);

    const res = await request(app).get("/todos/non-existent-id").expect(404);
    expect(res.body.error).toBeTruthy();
  });

  test("validation: POST /todos returns 400 when title is missing", async () => {
    const app = buildTestApp(filePath);

    const res = await request(app).post("/todos").send({}).expect(400);
    expect(res.body.error).toBeTruthy();
  });

  test("filtering: GET /todos?status=overdue returns only overdue incomplete items", async () => {
    const app = buildTestApp(filePath);

    // overdue (dueDate in the past)
    await request(app)
        .post("/todos")
        .send({ title: "Overdue task", dueDate: "2000-01-01" })
        .expect(201);

    // not overdue (future)
    await request(app)
        .post("/todos")
        .send({ title: "Future task", dueDate: "2999-01-01" })
        .expect(201);

    // completed but past due (should NOT be overdue because completed)
    const completed = await request(app)
        .post("/todos")
        .send({ title: "Completed past", dueDate: "2000-01-01" })
        .expect(201);

    await request(app)
        .patch(`/todos/${completed.body.id}/complete`)
        .expect(200);

    const overdueList = await request(app)
        .get("/todos?status=overdue")
        .expect(200);

    expect(overdueList.body).toHaveLength(1);
    expect(overdueList.body[0].title).toBe("Overdue task");
  });

  test("filtering: invalid status returns 400", async () => {
    const app = buildTestApp(filePath);
    await request(app).get("/todos?status=bad").expect(400);
  });
});
