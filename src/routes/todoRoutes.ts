import { Router } from "express";
import { TodoController } from "../controllers/todoController";

export function buildTodoRoutes(controller: TodoController): Router {
  const router = Router();

  router.post("/todos", controller.create);
  router.get("/todos", controller.list);
  router.get("/todos/:id", controller.get);
  router.put("/todos/:id", controller.update);
  router.patch("/todos/:id/complete", controller.complete);
  router.patch("/todos/:id/incomplete", controller.incomplete);
  router.delete("/todos/:id", controller.remove);

  return router;
}
