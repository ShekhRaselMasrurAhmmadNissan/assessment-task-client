export type Role = "student" | "instructor" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: Role;
  isBlocked?: boolean;
  createdAt?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: string;
  price: number;
  image: string;
  durationHours: number;
  lessons: number;
  capacity: number;
  rating: number;
  curriculum: string[];
  isPublished: boolean;
  instructor: { id: string; name: string; avatar?: string };
  enrolledCount: number;
  createdAt?: string;
}

export type EnrollmentStatus = "Pending" | "Paid" | "Approved" | "Completed" | "Cancelled";

export interface Enrollment {
  id: string;
  status: EnrollmentStatus;
  paymentStatus: "pending" | "paid";
  amountPaid: number;
  paymentIntentId?: string;
  paidAt?: string | null;
  createdAt?: string;
  student: { id: string; name: string; email: string; avatar?: string };
  course: { id: string; title: string; category: string; image: string; price: number; level: string };
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  role: Role;
  courseCount: number;
  enrollmentCount: number;
  revenue: number;
  paidCount: number;
  byStatus: Record<string, number>;
  monthly: { label: string; value: number; revenue: number }[];
  recent: Enrollment[];
  userCount?: number;
  blockedCount?: number;
  studentCount?: number;
  instructorCount?: number;
  recentPayments?: Enrollment[];
}
