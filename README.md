# Foci To-Do API (Take-Home)

A simple RESTful To-Do application built with Node.js + TypeScript. Supports CRUD operations, completion status changes, and file-based persistence.

## Tech Stack

- Node.js, TypeScript, Express
- Jest + ts-jest + Supertest (tests)
- JSON file persistence

## Requirements

- Node.js 18+ (recommended)

## Setup

```bash
npm install
```

## Run (Development)

```bash
npm run dev
```

Server starts on http://localhost:3000 by default.

## Build + Run (Production)

```bash
npm run build
npm start
```

## Tests

```bash
npm test
```

## Persistence

Data is stored in data/todos.json and persists between application restarts.

## API

### Create

**POST /todos**

```json
{ "title": "Buy groceries", "description": "Milk and eggs", "dueDate": "2026-01-15" }
```

### List

**GET /todos**

### View

**GET /todos/:id**

### Update

**PUT /todos/:id**

```json
{ "title": "Updated title", "description": "Updated description", "dueDate": "2026-02-01" }
```

To clear `dueDate`:

```json
{ "dueDate": null }
```

### Complete

**PATCH /todos/:id/complete**

### Incomplete

**PATCH /todos/:id/incomplete**

### Delete

**DELETE /todos/:id**

## Error Handling

- **400** invalid input (e.g., missing/empty title, invalid dueDate format)
- **404** todo not found
- **500** unexpected server errors

## Design Notes

### Backend Architecture

- The application follows a layered structure (routes/controllers → service → repository) to separate HTTP concerns, business logic, and persistence.
- This separation keeps core logic independent of the web framework and storage mechanism, making the system easier to test and extend.

### Testing Strategy

Testing is split across two levels:

- **Unit tests** focus on the service layer to validate core business logic in isolation, using an in-memory repository.
- **Integration tests** exercise the REST API end-to-end using Supertest, validating routing, request handling, persistence, and error responses.

This approach provides confidence in critical behavior while keeping the test suite small and fast.

## Assumptions / Trade-offs

- Persistence uses a JSON file for simplicity; this approach is single-process and not designed for concurrent writers, but the repository abstraction allows easy replacement with a database.
- The API assumes a single user and does not include authentication or user-scoped data.
- Date handling is simplified using `YYYY-MM-DD` strings to avoid time zone complexity.
