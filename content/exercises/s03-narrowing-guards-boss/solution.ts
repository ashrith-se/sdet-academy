export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

export function isTodo(x: unknown): x is Todo {
  return (
    typeof x === "object" &&
    x !== null &&
    "id" in x && typeof x.id === "number" &&
    "title" in x && typeof x.title === "string" &&
    "done" in x && typeof x.done === "boolean"
  );
}

export type TodoResult = { ok: true; todos: Todo[] } | { ok: false; error: string };

export function parseTodoResponse(raw: unknown): TodoResult {
  if (typeof raw !== "object" || raw === null) return { ok: false, error: "response must be an object" };
  if (!("todos" in raw) || !Array.isArray(raw.todos)) return { ok: false, error: "todos must be an array" };
  const items: unknown[] = raw.todos;
  const bad = items.findIndex((t) => !isTodo(t));
  if (bad !== -1) return { ok: false, error: `invalid todo at index ${bad}` };
  return { ok: true, todos: items.filter(isTodo) };
}

export function countDone(result: TodoResult): number {
  if (!result.ok) return 0;
  return result.todos.filter((t) => t.done).length;
}
