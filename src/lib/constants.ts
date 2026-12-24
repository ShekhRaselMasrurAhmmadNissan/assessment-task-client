export const CATEGORIES = [
  "Web Development",
  "Programming",
  "Backend",
  "Database",
  "Design",
  "Data Science",
  "DevOps",
  "Business",
];

export const LEVELS = ["Beginner", "Intermediate", "Advanced", "All levels"];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
  { value: "title", label: "Title A–Z" },
];

export const STATUS_STYLES: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  Paid: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  Approved: "bg-emerald-100 text-emerald-800 dark:text-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300",
  Completed: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  Cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
};

export const DEMO_ACCOUNTS = [
  { label: "Student demo", email: "student@learnmate.dev", password: "Learn123!" },
  { label: "Instructor demo", email: "instructor@learnmate.dev", password: "Teach123!" },
  { label: "Admin demo", email: "admin@learnmate.dev", password: "Admin123!" },
];
