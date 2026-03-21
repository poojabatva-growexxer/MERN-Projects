import { Router } from "express";
import {
  getAllTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// All task routes are protected — user must be logged in
router.use(verifyJWT);

router.route("/").get(getAllTasks).post(createTask);

router.route("/:id").get(getTaskById).patch(updateTask).delete(deleteTask);

export default router;