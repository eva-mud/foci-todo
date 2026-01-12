export interface Todo {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // YYYY-MM-DD
  isCompleted: boolean;
  createdAt: string; // ISO timestamp
}

export type CreateTodoInput = {
  title: string;
  description?: string;
  dueDate?: string;
};

export type UpdateTodoInput = {
  title?: string;
  description?: string;
  dueDate?: string | null; // allow clearing dueDate by sending null
};
