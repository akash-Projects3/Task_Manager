import React, { useState, useEffect } from "react";
import "./styles.css";
import { ClipboardList, Edit, Trash2, CheckCircle2, Undo2 } from "lucide-react";

const genId = () =>
  `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

const PRIORITY_STYLES: Record<string, string> = {
  Low: "badge low",
  Medium: "badge medium",
  High: "badge high",
};

type Task = {
  id: string;
  title: string;
  description: string;
  priority: "Low" | "Medium" | "High";
  dueDate: string;
  completed: boolean;
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Low");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!title.trim()) return alert("Title is required!");
    const newTask: Task = {
      id: genId(),
      title,
      description: desc,
      priority,
      dueDate,
      completed: false,
    };
    setTasks([newTask, ...tasks]);
    setTitle("");
    setDesc("");
    setDueDate("");
    setPriority("Low");
  };

  const deleteTask = (id: string) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setTasks(tasks.filter((t) => t.id !== id));
    }
  };

  const toggleComplete = (id: string) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const startEditing = (task: Task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDesc(task.description);
    setPriority(task.priority);
    setDueDate(task.dueDate);
  };

  const saveEdit = () => {
    if (!editingTask) return;
    setTasks(
      tasks.map((t) =>
        t.id === editingTask.id
          ? { ...t, title, description: desc, priority, dueDate }
          : t
      )
    );
    setEditingTask(null);
    setTitle("");
    setDesc("");
    setPriority("Low");
    setDueDate("");
  };

  const cancelEdit = () => {
    setEditingTask(null);
    setTitle("");
    setDesc("");
    setPriority("Low");
    setDueDate("");
  };

  const filteredTasks = tasks
    .filter((task) => {
      if (filter === "Completed") return task.completed;
      if (filter === "Pending") return !task.completed;
      if (filter === "Low" || filter === "Medium" || filter === "High")
        return task.priority === filter;
      return true;
    })
    .filter((task) => task.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <ClipboardList className="icon-float w-12 h-12 text-indigo-600" />
        <h1 className="app-title">Task Manager</h1>
      </header>

      {/* Task Form */}
      <div className="form-container card-hover">
        <input
          type="text"
          placeholder="Task title *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
        />
        <textarea
          placeholder="Description (optional)"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          className="input"
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="input"
        />
        <select
          value={priority}
          onChange={(e) =>
            setPriority(e.target.value as "Low" | "Medium" | "High")
          }
          className="input"
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        {editingTask ? (
          <div className="flex gap-2 justify-center">
            <button onClick={saveEdit} className="button">
              Save Changes
            </button>
            <button onClick={cancelEdit} className="button delete">
              Cancel
            </button>
          </div>
        ) : (
          <button onClick={addTask} className="button">
            Add Task
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="filters">
        {["All", "Completed", "Pending", "Low", "Medium", "High"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="🔍 Search by title..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-input"
      />

      {/* Task List */}
      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <p className="no-task">No tasks found</p>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`task-card card-hover ${
                task.completed ? "completed" : ""
              }`}
            >
              <div className="task-header">
                <h3>{task.title}</h3>
                <span className={PRIORITY_STYLES[task.priority]}>
                  {task.priority}
                </span>
              </div>
              {task.description && (
                <p className="task-desc">{task.description}</p>
              )}
              <p className="task-date">📅 {task.dueDate || "No due date"}</p>

              <div className="task-actions">
                <button
                  onClick={() => toggleComplete(task.id)}
                  className="button small"
                >
                  {task.completed ? (
                    <>
                      <Undo2 size={14} /> Undo
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} /> Complete
                    </>
                  )}
                </button>

                <button
                  onClick={() => startEditing(task)}
                  className="button small"
                >
                  <Edit size={14} /> Edit
                </button>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="button small delete"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
