"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Course } from "@/lib/types";
import { CATEGORIES, LEVELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Spinner } from "@/components/common/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(2, "Category is required"),
  level: z.enum(["Beginner", "Intermediate", "Advanced", "All levels"]),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  image: z.string().url("Enter a valid image URL").optional().or(z.literal("")),
  durationHours: z.coerce.number().min(0),
  lessons: z.coerce.number().int().min(0),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1"),
  rating: z.coerce.number().min(0).max(5).optional(),
  isPublished: z.boolean(),
  curriculumText: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;
type FormInput = z.input<typeof schema>;

const selectCls =
  "flex h-10 w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";
const textareaCls =
  "flex w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500";

export function CourseForm({ course }: { course?: Course }) {
  const router = useRouter();
  const { user } = useAuth();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: course
      ? {
          title: course.title,
          description: course.description,
          category: course.category,
          level: (course.level as FormValues["level"]) || "Beginner",
          price: course.price,
          image: course.image,
          durationHours: course.durationHours,
          lessons: course.lessons,
          capacity: course.capacity,
          rating: course.rating,
          isPublished: course.isPublished,
          curriculumText: (course.curriculum || []).join("\n"),
        }
      : {
          title: "",
          description: "",
          category: "Web Development",
          level: "Beginner",
          price: 0,
          image: "",
          durationHours: 0,
          lessons: 0,
          capacity: 100,
          rating: 0,
          isPublished: true,
          curriculumText: "",
        },
  });

  const imageUrl = watch("image");

  const onSubmit = async (values: FormValues) => {
    setServerError("");
    try {
      const payload = {
        title: values.title,
        description: values.description,
        category: values.category,
        level: values.level,
        price: Number(values.price),
        image: values.image || undefined,
        durationHours: Number(values.durationHours),
        lessons: Number(values.lessons),
        capacity: Number(values.capacity),
        rating: values.rating !== undefined ? Number(values.rating) : undefined,
        isPublished: values.isPublished,
        curriculum: (values.curriculumText || "").split("\n").map((s) => s.trim()).filter(Boolean),
      };
      if (course) await api.courses.update(course.id, payload);
      else await api.courses.create(payload);
      toast.success(course ? "Course updated" : "Course created", {
        description: "Your changes are saved.",
      });
      router.push(user?.role === "admin" ? "/dashboard/admin/courses" : "/dashboard/instructor/courses");
      router.refresh();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  const field = (label: string, error?: string, node?: React.ReactNode, hint?: string) => (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {node}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
      {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="fade-up space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm" noValidate>
      {serverError && (
        <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300">{serverError}</div>
      )}

      {field("Course title *", errors.title?.message, <Input placeholder="e.g. React & Next.js from Zero to Production" {...register("title")} />)}
      {field(
        "Description *",
        errors.description?.message,
        <textarea rows={4} className={textareaCls} placeholder="What will students learn? Who is it for?" {...register("description")} />
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        {field("Category *", errors.category?.message, (
          <select className={selectCls} {...register("category")}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        ))}
        {field("Level", errors.level?.message, (
          <select className={selectCls} {...register("level")}>
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        ))}
        {field("Price (USD) — 0 means free", errors.price?.message, <Input type="number" min={0} step="0.01" {...register("price")} />)}
        {field("Capacity (max students)", errors.capacity?.message, <Input type="number" min={1} {...register("capacity")} />)}
        {field("Duration (hours)", errors.durationHours?.message, <Input type="number" min={0} step="0.5" {...register("durationHours")} />)}
        {field("Lessons", errors.lessons?.message, <Input type="number" min={0} {...register("lessons")} />)}
        {field("Rating (0–5, display)", errors.rating?.message, <Input type="number" min={0} max={5} step="0.1" {...register("rating")} />)}
        <div className="space-y-1.5">
          <Label>Publish course</Label>
          <label className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-3 text-sm">
            <input type="checkbox" className="size-4 accent-indigo-600" {...register("isPublished")} />
            Visible on the course listing page
          </label>
        </div>
      </div>

      {field(
        "Cover image URL",
        errors.image?.message,
        <Input placeholder="https://… (leave empty for a default image)" {...register("image")} />,
        "Tip: use an https:// image link. A preview appears below."
      )}
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="Course cover preview" className="h-40 w-full rounded-lg object-cover sm:w-80" />
      )}

      {field(
        "Curriculum — one topic per line",
        undefined,
        <textarea rows={5} className={textareaCls} placeholder={"Getting started\nCore concepts\nHands-on project"} {...register("curriculumText")} />
      )}

      <div className="flex flex-wrap gap-3 pt-1">
        <Button type="submit" disabled={isSubmitting} className={cn(isSubmitting && "opacity-70")}>
          {isSubmitting && <Spinner />}
          {course ? "Save changes" : "Create course"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
