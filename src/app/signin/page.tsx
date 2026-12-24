"use client";

import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BookOpen, KeyRound } from "lucide-react";
import { useAuth, roleHome } from "@/lib/auth-context";
import { DEMO_ACCOUNTS } from "@/lib/constants";
import { GoogleButton } from "@/components/auth/google-button";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { CardSkeleton, Spinner } from "@/components/common/states";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
type Values = z.infer<typeof schema>;

function SignInForm() {
  const { login, loginWithGoogle, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect");
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  const goAfterLogin = (role: string) => {
    // Send the user back to the page they originally wanted, if role allows.
    if (redirect) {
      const wantsAdmin = redirect.startsWith("/dashboard/admin");
      const wantsInstructor = redirect.startsWith("/dashboard/instructor");
      const allowed =
        (!wantsAdmin && !wantsInstructor) ||
        (wantsAdmin && role === "admin") ||
        (wantsInstructor && (role === "instructor" || role === "admin"));
      router.push(allowed ? redirect : roleHome(role as any));
    } else {
      router.push(roleHome(role as any));
    }
  };

  const onSubmit = async (values: Values) => {
    setServerError("");
    try {
      const u = await login(values.email, values.password);
      toast.success(`Welcome back, ${u.name.split(" ")[0]}!`);
      goAfterLogin(u.role);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Sign in failed");
    }
  };

  const onGoogle = async (credential: string, role: "student" | "instructor") => {
    setServerError("");
    try {
      const u = await loginWithGoogle(credential, role);
      toast.success(`Welcome, ${u.name.split(" ")[0]}!`);
      goAfterLogin(u.role);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Google sign-in failed");
    }
  };

  if (authLoading) {
    return <CardSkeleton />;
  }

  if (user) {
    return (
      <div className="fade-up rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center shadow-sm">
        <p className="text-slate-600 dark:text-slate-300">
          You are signed in as <span className="font-semibold text-slate-900 dark:text-slate-50">{user.email}</span> ({user.role}).
        </p>
        <Button className="mt-4" onClick={() => router.push(roleHome(user.role))}>
          Go to my dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="fade-up rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm sm:p-8">
      <h1 className="text-xl font-bold text-slate-950 dark:text-slate-50">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Sign in to continue to your dashboard.</p>

      {serverError && <div className="mt-4 rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300">{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
          {errors.email && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.email.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="••••••••" {...register("password")} />
          {errors.password && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.password.message}</p>}
        </div>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Spinner />} Sign in
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" /> or continue with <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>
      <GoogleButton role="student" onCredential={onGoogle} disabled={isSubmitting} />

      <div className="mt-6 rounded-lg bg-indigo-50/70 p-4 dark:bg-indigo-500/10">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
          <KeyRound className="size-3.5" /> Demo accounts (after running the seed)
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              type="button"
              className="rounded-full bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-100 transition hover:bg-indigo-100"
              onClick={() => {
                setValue("email", a.email);
                setValue("password", a.password);
                setServerError("");
              }}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function SignInPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 right-0 size-64 rounded-full bg-indigo-200/40 blur-3xl animate-drift" />
      <div className="relative mx-auto flex max-w-md flex-col px-4 py-14">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 font-bold text-slate-950 dark:text-slate-50">
          <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen className="size-5" />
          </span>
          LearnMate
        </Link>
        <Suspense fallback={<CardSkeleton />}>
          <SignInForm />
        </Suspense>
      </div>
    </div>
  );
}
