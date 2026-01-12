import { BadRequestError } from "../errors/httpErrors";

export function assertNonEmptyString(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new BadRequestError(`${field} is required and must be a non-empty string`);
  }
}

export function assertOptionalString(value: unknown, field: string): void {
  if (value === undefined) return;
  if (typeof value !== "string") throw new BadRequestError(`${field} must be a string`);
}

export function assertOptionalDueDate(value: unknown): void {
  if (value === undefined || value === null) return;
  if (typeof value !== "string") throw new BadRequestError("dueDate must be a string in YYYY-MM-DD format");

  // Basic format check
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new BadRequestError("dueDate must be in YYYY-MM-DD format");
  }

  // Validate actual date
  const d = new Date(value + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) {
    throw new BadRequestError("dueDate is not a valid date");
  }
}