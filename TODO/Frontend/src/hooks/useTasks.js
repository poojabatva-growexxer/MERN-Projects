import { useState, useEffect, useCallback } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "../api/tasks";
import toast from "react-hot-toast";

export const useTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getTasks();
      setTasks(res.data.data);
    } catch (err) {
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const addTask = async (taskData) => {
    try {
      const res = await createTask(taskData);
      setTasks((prev) => [res.data.data, ...prev]);
      toast.success("Task created!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task");
    }
  };

  // Optimistic update: update UI immediately, rollback on error
  const editTask = async (id, updates) => {
    const prev = tasks;
    setTasks((t) => t.map((task) => (task._id === id ? { ...task, ...updates } : task)));
    try {
      const res = await updateTask(id, updates);
      setTasks((t) => t.map((task) => (task._id === id ? res.data.data : task)));
    } catch (err) {
      setTasks(prev); // Rollback
      toast.error("Failed to update task");
    }
  };

  const removeTask = async (id) => {
    const prev = tasks;
    setTasks((t) => t.filter((task) => task._id !== id));
    try {
      await deleteTask(id);
      toast.success("Task deleted");
    } catch {
      setTasks(prev);
      toast.error("Failed to delete task");
    }
  };

  return { tasks, loading, fetchTasks, addTask, editTask, removeTask };
};
