import TaskCard from "./TaskCard";

const COLUMN_CONFIG = {
  pending:     { label: "Pending",     icon: "🕐", accent: "#f59e0b" },
  "in-progress": { label: "In Progress", icon: "⚡", accent: "#3b82f6" },
  completed:   { label: "Completed",   icon: "✅", accent: "#10b981" },
};

// Sort tasks: high → medium → low
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
const sortByPriority = (tasks) =>
  [...tasks].sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 1) - (PRIORITY_ORDER[b.priority] ?? 1));

export default function KanbanColumn({
  status,
  tasks,
  onEdit,
  onDelete,
  onDragStart,
  onDrop,
  onDragOver,
}) {
  const config = COLUMN_CONFIG[status];
  const sorted = sortByPriority(tasks);

  return (
    <div
      className="kanban-column"
      onDragOver={(e) => { e.preventDefault(); onDragOver(e); }}
      onDrop={(e) => onDrop(e, status)}
      onDragEnter={(e) => e.currentTarget.classList.add("drop-target")}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          e.currentTarget.classList.remove("drop-target");
        }
      }}
    >
      {/* Column header */}
      <div className="column-header" style={{ "--accent": config.accent }}>
        <div className="column-title-row">
          <span className="column-icon">{config.icon}</span>
          <h2 className="column-title">{config.label}</h2>
          <span className="column-count">{sorted.length}</span>
        </div>
        <div className="column-accent-bar" />
      </div>

      {/* Cards list */}
      <div className="column-cards">
        {sorted.length === 0 ? (
          <div className="column-empty">
            <span>Drop tasks here</span>
          </div>
        ) : (
          sorted.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onDragStart={onDragStart}
            />
          ))
        )}
      </div>
    </div>
  );
}
