import { Hono } from "hono";
import { cors } from "hono/cors";
import { Database } from "jsr:@db/sqlite";

// Tipos
interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

// Inicializar base de datos SQLite
const db = new Database("tasks.db");

// Crear tabla si no existe
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    completed INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

// Inicializar la app
const app = new Hono();

// Middleware
app.use("/*", cors());

// Utilidades
const generateId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

// Funciones de base de datos
const rowToTask = (row: any): Task => {
  // @db/sqlite devuelve objetos, no arrays
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    completed: Boolean(row.completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const getAllTasks = (filter?: string): Task[] => {
  let query = "SELECT * FROM tasks";

  if (filter === "completed") {
    query += " WHERE completed = 1";
  } else if (filter === "pending") {
    query += " WHERE completed = 0";
  }

  query += " ORDER BY created_at DESC";

  const rows = db.prepare(query).all();
  return rows.map(rowToTask);
};

const getTaskById = (id: string): Task | null => {
  const stmt = db.prepare("SELECT * FROM tasks WHERE id = ?");
  const row = stmt.get(id);

  if (!row) return null;
  return rowToTask(row);
};

const createTask = (title: string, description?: string): Task => {
  const task: Task = {
    id: generateId(),
    title,
    description: description || "",
    completed: false,
    createdAt: now(),
    updatedAt: now(),
  };

  const stmt = db.prepare(
    "INSERT INTO tasks (id, title, description, completed, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
  );

  stmt.run(
    task.id,
    task.title,
    task.description,
    0,
    task.createdAt,
    task.updatedAt,
  );

  return task;
};

const updateTask = (id: string, data: Partial<Task>): Task | null => {
  const task = getTaskById(id);
  if (!task) return null;

  const updatedTask = {
    ...task,
    ...data,
    updatedAt: now(),
  };

  const stmt = db.prepare(
    "UPDATE tasks SET title = ?, description = ?, completed = ?, updated_at = ? WHERE id = ?",
  );

  stmt.run(
    updatedTask.title,
    updatedTask.description,
    updatedTask.completed ? 1 : 0,
    updatedTask.updatedAt,
    id,
  );

  return updatedTask;
};

const deleteTask = (id: string): boolean => {
  const stmt = db.prepare("DELETE FROM tasks WHERE id = ?");
  stmt.run(id);
  return true;
};

const deleteAllTasks = (): number => {
  const countStmt = db.prepare("SELECT COUNT(*) as count FROM tasks");
  const result = countStmt.get() as { count: number };
  const count = result.count;

  db.exec("DELETE FROM tasks");
  return count;
};

// Rutas

// GET / - Bienvenida
app.get("/", (c) => {
  return c.json({
    message: "API de Tareas con Hono y SQLite",
    version: "1.0.0",
    database: "SQLite (@db/sqlite)",
    endpoints: {
      tasks: "/tasks",
      taskById: "/tasks/:id",
    },
  });
});

// GET /tasks - Obtener todas las tareas
app.get("/tasks", (c) => {
  const status = c.req.query("status");
  const tasks = getAllTasks(status);
  return c.json(tasks);
});

// GET /tasks/:id - Obtener una tarea por ID
app.get("/tasks/:id", (c) => {
  const id = c.req.param("id");
  const task = getTaskById(id);

  if (!task) {
    return c.json({ error: "Tarea no encontrada" }, 404);
  }

  return c.json(task);
});

// POST /tasks - Crear una nueva tarea
app.post("/tasks", async (c) => {
  try {
    const body = await c.req.json();
    const { title, description } = body;

    if (!title || title.trim() === "") {
      return c.json({ error: "El título es requerido" }, 400);
    }

    const newTask = createTask(title.trim(), description?.trim());
    return c.json(newTask, 201);
  } catch {
    return c.json({ error: "Datos inválidos" }, 400);
  }
});

// PUT /tasks/:id - Actualizar una tarea completa
app.put("/tasks/:id", async (c) => {
  const id = c.req.param("id");

  try {
    const body = await c.req.json();
    const { title, description, completed } = body;

    if (!title || title.trim() === "") {
      return c.json({ error: "El título es requerido" }, 400);
    }

    const updatedTask = updateTask(id, {
      title: title.trim(),
      description: description?.trim() || "",
      completed: completed ?? false,
    });

    if (!updatedTask) {
      return c.json({ error: "Tarea no encontrada" }, 404);
    }

    return c.json(updatedTask);
  } catch {
    return c.json({ error: "Datos inválidos" }, 400);
  }
});

// PATCH /tasks/:id - Actualizar parcialmente una tarea
app.patch("/tasks/:id", async (c) => {
  const id = c.req.param("id");

  try {
    const body = await c.req.json();
    const updates: Partial<Task> = {};

    if (body.title !== undefined) updates.title = body.title.trim();
    if (body.description !== undefined) {
      updates.description = body.description.trim();
    }
    if (body.completed !== undefined) updates.completed = body.completed;

    const updatedTask = updateTask(id, updates);

    if (!updatedTask) {
      return c.json({ error: "Tarea no encontrada" }, 404);
    }

    return c.json(updatedTask);
  } catch {
    return c.json({ error: "Datos inválidos" }, 400);
  }
});

// DELETE /tasks/:id - Eliminar una tarea
app.delete("/tasks/:id", (c) => {
  const id = c.req.param("id");
  const task = getTaskById(id);

  if (!task) {
    return c.json({ error: "Tarea no encontrada" }, 404);
  }

  deleteTask(id);
  return c.json({ message: "Tarea eliminada", task });
});

// DELETE /tasks - Eliminar todas las tareas
app.delete("/tasks", (c) => {
  const count = deleteAllTasks();
  return c.json({ message: `${count} tareas eliminadas` });
});

// Iniciar servidor
const port = 8000;
console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
console.log(`💾 Base de datos SQLite: tasks.db`);

Deno.serve({ port }, app.fetch);

// Cerrar la base de datos al terminar
globalThis.addEventListener("unload", () => {
  db.close();
});
