import { useState } from "react";

const PRIORITY_CONFIG = {
  high:   { label: "High",   class: "priority-high"   },
  medium: { label: "Medium", class: "priority-medium" },
  low:    { label: "Low",    class: "priority-low"    },
};

export default function TaskCard({ task, onEdit, onDelete, onDragStart }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const p = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;

  const formatDate = (d) => {
    if (!d) return null;
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "completed";

  return (
    <div
      className="task-card"
      draggable
      onDragStart={(e) => {
        onDragStart(e, task._id);
        e.currentTarget.classList.add("dragging");
      }}
      onDragEnd={(e) => e.currentTarget.classList.remove("dragging")}
    >
      {/* Priority stripe */}
      <div className={`card-stripe ${p.class}`} />

      <div className="card-body">
        {/* Header row */}
        <div className="card-header">
          <span className={`priority-badge ${p.class}`}>{p.label}</span>
          <div className="card-menu-wrap">
            <button className="card-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>⋮</button>
            {menuOpen && (
              <div className="card-menu">
                <button onClick={() => { onEdit(task); setMenuOpen(false); }}>✏️ Edit</button>
                <button onClick={() => { onDelete(task._id); setMenuOpen(false); }} className="danger">🗑️ Delete</button>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="card-title">{task.title}</h3>

        {/* Description */}
        {task.description && (
          <p className="card-desc">{task.description}</p>
        )}

        {/* Footer */}
        <div className="card-footer">
          {task.dueDate && (
            <span className={`due-date ${isOverdue ? "overdue" : ""}`}>
              📅 {formatDate(task.dueDate)}
            </span>
          )}
          <span className="drag-hint">⠿ drag</span>
        </div>
      </div>
    </div>
  );
}
