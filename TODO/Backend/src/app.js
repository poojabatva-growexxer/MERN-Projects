import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

// ─── Core Middleware ──────────────────────────────────────────────────────────

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173", // Your React dev server
    credentials: true, // Allow cookies to be sent cross-origin
  })
);

app.use(express.json({ limit: "16kb" }));             // Parse JSON request bodies
app.use(express.urlencoded({ extended: true, limit: "16kb" })); // Parse form data
app.use(cookieParser());                              // Parse cookies from requests

// ─── Routes ───────────────────────────────────────────────────────────────────

import authRoutes from "./routes/auth.route.js";
import taskRoutes from "./routes/task.route.js";

app.use("/api/auth", authRoutes);   // /api/auth/register, /api/auth/login ...
app.use("/api/tasks", taskRoutes);  // /api/tasks, /api/tasks/:id ...

// ─── Global Error Handler (must be LAST) ─────────────────────────────────────
// app.use(errorHandler);

export default app;