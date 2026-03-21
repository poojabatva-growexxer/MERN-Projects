import { useState, useRef } from "react";
import { useTasks } from "../hooks/useTasks";
import KanbanColumn from "../components/KanbanColumn";
import TaskModal from "../components/TaskModal";
import Navbar from "../components/Navbar";

const STATUSES = ["pending", "in-progress", "completed"];

export default function BoardPage() {
  const { tasks, loading, addTask, editTask, removeTask } = useTasks();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const dragTaskId = useRef(null);

  // Group tasks by status
  const columns = STATUSES.reduce((acc, s) => {
    acc[s] = tasks.filter((t) => t.status === s);
    return acc;
  }, {});

  // ── Drag handlers ───────────────────────────────────────────────────────────
  const handleDragStart = (e, taskId) => {
    dragTaskId.current = taskId;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    e.currentTarget.classList.remove("drop-target");
    const id = dragTaskId.current;
    if (!id) return;

    // Only update if dropped into a DIFFERENT column
    const task = tasks.find((t) => t._id === id);
    if (task && task.status !== targetStatus) {
      await editTask(id, { status: targetStatus });
    }
    dragTaskId.current = null;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // ── Modal handlers ──────────────────────────────────────────────────────────
  const openCreate = () => { setEditingTask(null); setModalOpen(true); };
  const openEdit = (task) => { setEditingTask(task); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingTask(null); };

  const handleSave = async (formData) => {
    if (editingTask) {
      await editTask(editingTask._id, formData);
    } else {
      await addTask(formData);
    }
    closeModal();
  };

  // ── Stats ───────────────────────────────────────────────────────────────────
  const total = tasks.length;
  const done = columns["completed"]?.length || 0;
  const progress = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="board-page">
      <Navbar onNewTask={openCreate} />

      {/* Stats bar */}
      <div className="stats-bar">
        <div className="stat">
          <span className="stat-value">{total}</span>
          <span className="stat-label">Total Tasks</span>
        </div>
        <div className="stat">
          <span className="stat-value">{columns["pending"]?.length || 0}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat">
          <span className="stat-value">{columns["in-progress"]?.length || 0}</span>
          <span className="stat-label">In Progress</span>
        </div>
        <div className="stat">
          <span className="stat-value">{done}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="stat stat-progress">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="stat-label">{progress}% done</span>
        </div>
      </div>

      {/* Board */}
      {loading ? (
        <div className="board-loading">
          <div className="spinner" />
          <p>Loading your tasks…</p>
        </div>
      ) : (
        <div className="kanban-board">
          {STATUSES.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={columns[status] || []}
              onEdit={openEdit}
              onDelete={removeTask}
              onDragStart={handleDragStart}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
