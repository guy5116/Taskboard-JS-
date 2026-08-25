import { useEffect, useState } from "react";
import { listTasks, createTask, updateTask, deleteTask } from "./api.js";
import "./App.css";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  /* ---------- READ: load once on mount ---------- */
  useEffect(() => {
    let cancelled = false;

    listTasks()
      .then((data) => {
        if (!cancelled) setTasks(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };   // cleanup
  }, []);   // empty deps = run once after first render

  /* ---------- CREATE ---------- */
  async function handleCreate(event) {
    event.preventDefault();
    const title = newTitle.trim();
    if (title === "") return;

    try {
      const created = await createTask(title);
      setTasks((current) => [created, ...current]);
      setNewTitle("");
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  /* ---------- UPDATE: toggle done ---------- */
  async function handleToggle(task) {
    try {
      const updated = await updateTask(task.id, { done: !task.done });
      setTasks((current) => current.map((t) => (t.id === updated.id ? updated : t)));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  /* ---------- UPDATE: rename ---------- */
  async function handleRename(event) {
    event.preventDefault();
    const title = editTitle.trim();
    if (title === "") return;

    try {
      const updated = await updateTask(editingId, { title });
      setTasks((current) => current.map((t) => (t.id === updated.id ? updated : t)));
      setEditingId(null);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  /* ---------- DELETE ---------- */
  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks((current) => current.filter((t) => t.id !== id));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  /* ---------- render ---------- */
  if (loading) return <main className="app"><p className="muted">Loading tasks…</p></main>;

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="app">
      <header className="app-header">
        <h1>taskboard</h1>
        <span className="counter">{remaining} open</span>
      </header>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <form className="new-task" onSubmit={handleCreate}>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New task title"
        />
        <button type="submit">Add task</button>
      </form>

      {tasks.length === 0 ? (
        <p className="muted">Nothing here yet. Add your first task above.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? "task done" : "task"}>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => handleToggle(task)}
                aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`}
              />

              {editingId === task.id ? (
                <form className="edit-form" onSubmit={handleRename}>
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    autoFocus
                    aria-label="Edit task title"
                  />
                  <button type="submit">Save</button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <span className="title">{task.title}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(task.id);
                      setEditTitle(task.title);
                    }}
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => handleDelete(task.id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
