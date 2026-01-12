import path from "path";
import { createApp } from "./app";
import { TodoController } from "./controllers/todoController";
import { FileTodoRepository } from "./repositories/todoRepository";
import { TodoService } from "./services/todoService";
import { buildTodoRoutes } from "./routes/todoRoutes";
import { HttpError } from "./errors/httpErrors";

const app = createApp();

// Dependency wiring
const dataPath =
  process.env.TODOS_FILE ?? path.join(process.cwd(), "data", "todos.json");

const repo = new FileTodoRepository(dataPath);
const service = new TodoService(repo);
const controller = new TodoController(service);

// Routes
app.use(buildTodoRoutes(controller));

// Error-handling middleware (MUST be after routes)
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: any, res: any, _next: any) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      details: err.details
    });
  }

  console.error(err);
  return res.status(500).json({ error: "Internal server error" });
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
