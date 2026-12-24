import { getStoredToken } from "./utils";
import type { Course, DashboardStats, Enrollment, Paginated, Role, User } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.message || `Request failed (${res.status})`, res.status);
  return data as T;
}

const qs = (params: Record<string, string | number | undefined>) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== "all") sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : "";
};

export interface CourseQuery {
  search?: string;
  category?: string;
  level?: string;
  sort?: string;
  page?: number;
  limit?: number;
  scope?: string;
  maxPrice?: string;
}

export const api = {
  auth: {
    register: (body: { name: string; email: string; password: string; role: "student" | "instructor" }) =>
      request<{ token: string; user: User }>("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      request<{ token: string; user: User }>("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
    google: (credential: string, role: "student" | "instructor") =>
      request<{ token: string; user: User }>("/api/auth/google", {
        method: "POST",
        body: JSON.stringify({ credential, role }),
      }),
    me: () => request<{ user: User }>("/api/auth/me"),
  },

  courses: {
    list: (q: CourseQuery = {}) => request<Paginated<Course>>(`/api/courses${qs(q as any)}`),
    get: (id: string) => request<{ item: Course }>(`/api/courses/${id}`),
    create: (body: Record<string, unknown>) =>
      request<{ item: Course }>("/api/courses", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      request<{ item: Course }>(`/api/courses/${id}`, { method: "PUT", body: JSON.stringify(body) }),
    remove: (id: string) => request(`/api/courses/${id}`, { method: "DELETE" }),
  },

  enrollments: {
    create: (courseId: string) =>
      request<{ item: Enrollment }>("/api/enrollments", { method: "POST", body: JSON.stringify({ courseId }) }),
    list: (q: { status?: string; courseId?: string; page?: number; limit?: number } = {}) =>
      request<Paginated<Enrollment>>(`/api/enrollments${qs(q as any)}`),
    get: (id: string) => request<{ item: Enrollment }>(`/api/enrollments/${id}`),
    updateStatus: (id: string, status: string) =>
      request<{ item: Enrollment }>(`/api/enrollments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    remove: (id: string) => request(`/api/enrollments/${id}`, { method: "DELETE" }),
  },

  payments: {
    createIntent: (enrollmentId: string) =>
      request<{ mock: boolean; clientSecret: string; paymentIntentId: string; amount: number }>(
        "/api/payments/create-intent",
        { method: "POST", body: JSON.stringify({ enrollmentId }) }
      ),
    confirm: (enrollmentId: string, paymentIntentId: string) =>
      request<{ item: Enrollment }>("/api/payments/confirm", {
        method: "POST",
        body: JSON.stringify({ enrollmentId, paymentIntentId }),
      }),
  },

  users: {
    list: (q: { search?: string; role?: string; page?: number; limit?: number } = {}) =>
      request<Paginated<User>>(`/api/users${qs(q as any)}`),
    updateRole: (id: string, role: Role) =>
      request<{ user: User }>(`/api/users/${id}/role`, { method: "PATCH", body: JSON.stringify({ role }) }),
    setBlocked: (id: string, isBlocked: boolean) =>
      request<{ user: User }>(`/api/users/${id}/block`, { method: "PATCH", body: JSON.stringify({ isBlocked }) }),
  },

  stats: {
    dashboard: () => request<{ item: DashboardStats }>("/api/stats/dashboard"),
    publicSummary: () =>
      request<{ item: { courses: number; instructors: number; students: number; enrollments: number } }>(
        "/api/stats/public"
      ),
  },
};
