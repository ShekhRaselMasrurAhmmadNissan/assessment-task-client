import { CourseForm } from "@/components/courses/course-form";
import { PageHeader } from "@/components/common/states";

export default function NewCoursePage() {
  return (
    <div>
      <PageHeader title="Add a new course" subtitle="Students will see it on the course listing page once published" />
      <CourseForm />
    </div>
  );
}
