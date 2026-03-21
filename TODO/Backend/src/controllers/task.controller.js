import { Task } from "../models/task.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// ─── GET /api/tasks ───────────────────────────────────────────────────────────
// Get all tasks for the logged-in user (supports ?status= and ?priority= filters)
export const getAllTasks = asyncHandler(async (req, res) => {
  const { status, priority } = req.query;

  // Build filter object dynamically
  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const tasks = await Task.find(filter).sort({ createdAt: -1 }); // Newest first

  return res
    .status(200)
    .json(new ApiResponse(200, tasks, "Tasks fetched successfully"));
});

// ─── POST /api/tasks ──────────────────────────────────────────────────────────
// Create a new task for the logged-in user
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  if (!title) {
    throw new ApiError(400, "Task title is required");
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate,
    user: req.user._id, // Attach the task to the logged-in user
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, "Task created successfully"));
});

// ─── GET /api/tasks/:id ───────────────────────────────────────────────────────
// Get a single task by ID (only if it belongs to the logged-in user)
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.id,
    user: req.user._id, // Ensures users can only access their own tasks
  });

  if (!task) {
    throw new ApiError(404, "Task not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task fetched successfully"));
});

// ─── PATCH /api/tasks/:id ─────────────────────────────────────────────────────
// Update a task (only allowed fields; only the owner can update)
export const updateTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  // Build update object with only provided fields
  const updateFields = {};
  if (title !== undefined) updateFields.title = title;
  if (description !== undefined) updateFields.description = description;
  if (status !== undefined) updateFields.status = status;
  if (priority !== undefined) updateFields.priority = priority;
  if (dueDate !== undefined) updateFields.dueDate = dueDate;

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id }, // Must belong to this user
    { $set: updateFields },
    { new: true, runValidators: true } // Return updated doc & run schema validators
  );

  if (!task) {
    throw new ApiError(404, "Task not found or not authorized");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task updated successfully"));
});

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────
// Delete a task (only the owner can delete)
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!task) {
    throw new ApiError(404, "Task not found or not authorized");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Task deleted successfully"));
});