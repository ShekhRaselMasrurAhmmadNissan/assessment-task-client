"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, GraduationCap, Presentation } from "lucide-react";
import { useAuth, roleHome } from "@/lib/auth-context";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Spinner } from "@/components/common/states";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["student", "instructor"]),
});
type Values = z.infer<typeof schema>;

function SignUpForm() {
  const { register: registerUser, loginWithGoogle } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect");
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { role: "student" },
  });
  const role = watch("role");

  const finish = (r: string) => router.push(redirect && !redirect.startsWith("/dashboard/admin") ? redirect : roleHome(r as any));

  const onSubmit = async (values: Values) => {
    setServerError("");
    try {
      const u = await registerUser(values.name, values.email, values.password, values.role);
      toast.success("Account created", { description: "Welcome to LearnMate — you're all set." });
      finish(u.role);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Sign up failed");
    }
  };

  const onGoogle = async (credential: string, r: "student" | "instructor") => {
    setServerError("");
    try {
      const u = await loginWithGoogle(credential, r);
      toast.success("Account created", { description: "Welcome to LearnMate — you're all set." });
      finish(u.role);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Google sign-up failed");
    }
  };

  const roleOption = (value: "student" | "instructor", icon: React.ReactNode, title: string, text: string) => (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-all duration-200",
        role === value ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500 dark:bg-indigo-500/10" : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
      )}
    >
      <input type="radio" value={value} className="mt-0.5 accent-indigo-600" {...register("role")} />
      <span>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-50">{icon} {title}</span>
        <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">{text}</span>
      </span>
    </label>
  );

  return (
    <div className="fade-up rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sm:p-8">
      <h1 className="text-xl font-bold text-slate-950 dark:text-slate-50">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Students enroll in courses. Instructors publish and teach them.</p>

      {serverError && <div className="mt-4 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          {roleOption("student", <GraduationCap className="size-4 text-indigo-600 dark:text-indigo-400" />, "Student", "Browse and enroll in courses")}
          {roleOption("instructor", <Presentation className="size-4 text-indigo-600 dark:text-indigo-400" />, "Instructor", "Create courses, see your students")}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Your name" {...register("name")} />
          {errors.name && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.name.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="At least 6 characters" {...register("password")} />
          {errors.password && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.password.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />} Create account
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /> or continue with <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>
      <GoogleButton role={role} onCredential={onGoogle} disabled={isSubmitting} />
      <p className="mt-2 text-center text-xs text-slate-400">Google accounts use the role selected above.</p>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link href="/signin" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-0 size-64 rounded-full bg-sky-200/40 blur-3xl animate-drift" />
      <div className="relative mx-auto flex max-w-lg flex-col px-4 py-14">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 font-bold text-slate-950 dark:text-slate-50">
          <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen className="size-5" />
          </span>
          LearnMate
        </Link>
        <Suspense fallback={<div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">Loading…</div>}>
          <SignUpForm />
        </Suspense>
      </div>
    </div>
  );
}
