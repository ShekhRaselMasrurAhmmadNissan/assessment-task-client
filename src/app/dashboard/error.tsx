"use client";

import { useEffect } from "react";
import { ErrorFallback, errorDetails } from "@/components/common/error-fallback";

export default function DashboardError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const { message, digest } = errorDetails(error);

  return (
    <div className="py-10">
      <ErrorFallback
        title="This dashboard section failed to load"
        message={message}
        digest={digest}
        onRetry={retry ?? reset}
      />
    </div>
  );
}
