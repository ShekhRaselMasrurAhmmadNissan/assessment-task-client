"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useTheme } from "next-themes";
import { ArrowLeft, CreditCard, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Enrollment } from "@/lib/types";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CardSkeleton, ErrorState, Spinner } from "@/components/common/states";
import { formatPrice } from "@/lib/utils";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

function StripeForm({
  enrollment,
  intent,
  onDone,
}: {
  enrollment: Enrollment;
  intent: { clientSecret: string; paymentIntentId: string; mock: boolean };
  onDone: () => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const { resolvedTheme } = useTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pay = async () => {
    setError("");
    setBusy(true);
    try {
      if (intent.mock) {
        await api.payments.confirm(enrollment.id, intent.paymentIntentId);
      } else {
        if (!stripe || !elements) throw new Error("Stripe is still loading — try again in a second.");
        const card = elements.getElement(CardElement);
        if (!card) throw new Error("Card field is not ready.");
        const result = await stripe.confirmCardPayment(intent.clientSecret, {
          payment_method: { card },
        });
        if (result.error) throw new Error(result.error.message || "Payment failed");
        if (!result.paymentIntent || result.paymentIntent.status !== "succeeded") {
          throw new Error("Payment was not completed. Please try again.");
        }
        // Server re-verifies the PaymentIntent before marking it Paid.
        await api.payments.confirm(enrollment.id, result.paymentIntent.id);
      }
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {intent.mock ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p className="font-semibold">Demo payment mode</p>
          <p className="mt-0.5 text-xs">
            No Stripe keys are configured on the server, so this simulates a sandbox checkout. Add
            <code> STRIPE_SECRET_KEY</code> / <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> for real Stripe payments.
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Card details</p>
          <div className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-3 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: "16px",
                    color: resolvedTheme === "dark" ? "#e2e8f0" : "#0f172a",
                    "::placeholder": { color: resolvedTheme === "dark" ? "#64748b" : "#94a3b8" },
                  },
                },
              }}
            />
          </div>
          <p className="text-xs text-slate-400">Test card: 4242 4242 4242 4242 · any future date · any CVC</p>
        </div>
      )}
      {error && <div className="rounded-lg bg-rose-50 dark:bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300">{error}</div>}
      <Button className="w-full" size="lg" disabled={busy || (!intent.mock && !stripe)} onClick={pay}>
        {busy ? <Spinner /> : <Lock className="size-4" />}
        {busy ? "Processing…" : !intent.mock && !stripe ? "Loading payment…" : `Pay ${formatPrice(enrollment.course.price)}`}
      </Button>
    </div>
  );
}

function CheckoutInner() {
  const params = useSearchParams();
  const enrollmentId = params.get("enrollmentId") || "";
  const { user } = useAuth();
  const router = useRouter();
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [intent, setIntent] = useState<{ clientSecret: string; paymentIntentId: string; mock: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enrollmentId) {
      setError("Missing enrollment. Please enroll in a course first.");
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const { item } = await api.enrollments.get(enrollmentId);
        setEnrollment(item);
        if (item.paymentStatus === "paid") return;
        const created = await api.payments.createIntent(enrollmentId);
        setIntent(created);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load checkout");
      } finally {
        setLoading(false);
      }
    })();
  }, [enrollmentId]);

  if (loading) {
    return (
      <div className="grid max-w-4xl gap-6 md:grid-cols-[1fr_340px]" aria-busy="true">
        <CardSkeleton />
        <CardSkeleton className="hidden md:block" />
      </div>
    );
  }
  if (error || !enrollment) {
    return (
      <div className="mx-auto max-w-lg">
        <ErrorState message={error || "Enrollment not found"} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  if (enrollment.paymentStatus === "paid") {
    return (
      <Card className="mx-auto max-w-lg text-center shadow-sm">
        <CardContent className="p-8">
          <ShieldCheck className="mx-auto size-10 text-emerald-500" />
          <h2 className="mt-3 text-lg font-bold">Already paid</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">This enrollment ({enrollment.course.title}) is confirmed.</p>
          <Button className="mt-5" onClick={() => router.push("/dashboard/student/enrollments")}>
            Go to my enrollments
          </Button>
        </CardContent>
      </Card>
    );
  }

  const form = (
    <StripeForm
      enrollment={enrollment}
      intent={intent!}
      onDone={() => router.push("/dashboard/student/enrollments?paid=1")}
    />
  );

  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_340px]">
      <Card className="fade-up shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="size-5 text-indigo-600 dark:text-indigo-400" /> Payment
          </CardTitle>
          <p className="text-xs text-slate-500 dark:text-slate-400">Your payment is verified on the server before the enrollment is marked Paid.</p>
        </CardHeader>
        <CardContent>
          {!intent ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"><Spinner className="mx-auto size-5" /></div>
          ) : stripePromise && !intent.mock ? (
            <Elements stripe={stripePromise}>{form}</Elements>
          ) : (
            form
          )}
          <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-400">
            <Lock className="size-3.5" /> Payments processed securely. LearnMate never stores card numbers.
          </p>
        </CardContent>
      </Card>

      <Card className="fade-up h-fit shadow-sm" >
        <CardHeader>
          <CardTitle className="text-base">Order summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {enrollment.course.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={enrollment.course.image} alt="" className="h-32 w-full rounded-lg object-cover" />
          )}
          <p className="font-medium text-slate-900 dark:text-slate-50">{enrollment.course.title}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Student: {user?.name}</p>
          <div className="flex justify-between border-t border-slate-100 dark:border-slate-800 pt-3 text-sm">
            <span className="text-slate-500 dark:text-slate-400">Total</span>
            <span className="font-bold text-slate-950 dark:text-slate-50">{formatPrice(enrollment.course.price)}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGuard roles={["student"]}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/courses" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400">
          <ArrowLeft className="size-4" /> Continue browsing
        </Link>
        <h1 className="mb-8 text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl">Checkout</h1>
        <Suspense
          fallback={
            <div className="grid max-w-4xl gap-6 md:grid-cols-[1fr_340px]" aria-busy="true">
              <CardSkeleton />
              <CardSkeleton className="hidden md:block" />
            </div>
          }
        >
          <CheckoutInner />
        </Suspense>
      </div>
    </AuthGuard>
  );
}
