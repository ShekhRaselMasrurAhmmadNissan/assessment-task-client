"use client";

import { useEffect } from "react";
import { ErrorFallback, errorDetails } from "@/components/common/error-fallback";

export default function Error({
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
    <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <ErrorFallback message={message} digest={digest} onRetry={retry ?? reset} />
    </div>
  );
}
