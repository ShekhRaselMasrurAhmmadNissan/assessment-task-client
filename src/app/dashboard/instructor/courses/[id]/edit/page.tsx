"use client";

import { use, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Course } from "@/lib/types";
import { CourseForm } from "@/components/courses/course-form";
import { ErrorState, FormSkeleton, PageHeader } from "@/components/common/states";

export default function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.courses
      .get(id)
      .then((r) => setCourse(r.item))
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load course"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div>
        <PageHeader title="Update course" subtitle="Loading course details…" />
        <FormSkeleton />
      </div>
    );
  }
  if (error || !course) return <ErrorState message={error || "Course not found"} />;

  return (
    <div>
      <PageHeader title="Update course" subtitle={course.title} />
      <CourseForm course={course} />
    </div>
  );
}
