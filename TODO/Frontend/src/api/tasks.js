import api from "./axios";

// ── Auth ──────────────────────────────────────────────────────────────────────
export const register = (data) => api.post("/auth/register", data);
export const login = async (data) => {
  const res = await api.post("/auth/login", data);
  if (res.data?.data?.accessToken) {
    localStorage.setItem("accessToken", res.data.data.accessToken);
  }
  return res;
};
export const logout = async () => {
  await api.post("/auth/logout");
  localStorage.removeItem("accessToken");
};

// ── Tasks (matches backend routes: /api/tasks) ────────────────────────────────
export const getTasks = (params) => api.get("/tasks", { params });
export const createTask = (data) => api.post("/tasks", data);
export const updateTask = (id, data) => api.patch(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
