import { Request, Response } from "express";
import { TodoService } from "../services/todoService";
import { assertNonEmptyString, assertOptionalDueDate, assertOptionalString } from "../utils/validation";
import type { TodoStatusFilter } from "../services/todoService";

export class TodoController {
  constructor(private readonly service: TodoService) {}

  create = async (req: Request, res: Response) => {
    const { title, description, dueDate } = req.body ?? {};
    assertNonEmptyString(title, "title");
    assertOptionalString(description, "description");
    assertOptionalDueDate(dueDate);

    const todo = await this.service.create({ title, description, dueDate });
    res.status(201).json(todo);
  };

  list = async (req: Request, res: Response) => {
    const status = req.query.status as TodoStatusFilter | undefined;

    if (
      status !== undefined &&
      status !== "completed" &&
      status !== "incomplete" &&
      status !== "overdue"
    ) {
      return res.status(400).json({
        error: "Invalid status filter. Use one of: completed, incomplete, overdue"
      });
    }
    
    const todos = await this.service.list(status);
    res.json(todos);
  };

  get = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const todo = await this.service.get(id);
    res.json(todo);
  };

  update = async (req: Request, res: Response) => {
    const { title, description, dueDate } = req.body ?? {};

    if (title !== undefined) assertNonEmptyString(title, "title");
    if (description !== undefined) assertOptionalString(description, "description");
    if (dueDate !== undefined) {
      // allow null to clear
      if (dueDate !== null) assertOptionalDueDate(dueDate);
    }

    const id = req.params.id as string;
    const todo = await this.service.update(id, { title, description, dueDate });
    res.json(todo);
  };

  complete = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const todo = await this.service.setCompleted(id, true);
    res.json(todo);
  };

  incomplete = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    const todo = await this.service.setCompleted(id, false);
    res.json(todo);
  };

  remove = async (req: Request, res: Response) => {
    const id = req.params.id as string;
    await this.service.remove(id);
    res.status(204).send();
  };
}
