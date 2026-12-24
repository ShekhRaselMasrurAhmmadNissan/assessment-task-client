"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Spinner } from "@/components/common/states";
import type { Role } from "@/lib/types";

declare global {
  interface Window {
    google?: any;
  }
}

function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.4 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.4 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

/**
 * Custom "Continue with Google" button. Clicking it opens Google One Tap
 * (GIS prompt); if One Tap can't be shown (cooldown, cookies, etc.) it
 * automatically falls back to Google's official rendered button, which
 * opens the full account chooser popup — so sign-in always works.
 */
export function GoogleButton({
  role,
  onCredential,
  disabled,
}: {
  role: Exclude<Role, "admin">;
  onCredential: (credential: string, role: Exclude<Role, "admin">) => void;
  disabled?: boolean;
}) {
  const officialRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [useOfficial, setUseOfficial] = useState(false);
  const [busy, setBusy] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  // Initialize Google Identity Services once the script is available.
  useEffect(() => {
    if (!clientId) return;
    const init = () => {
      if (!window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (res: any) => {
          setBusy(false);
          if (res.credential) onCredential(res.credential, role);
        },
      });
    };
    if (window.google) {
      init();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = init;
      document.head.appendChild(script);
    }
  }, [clientId, role, onCredential]);

  // Fallback: render Google's official button at the container's real width.
  useEffect(() => {
    if (!clientId || !useOfficial) return;
    const render = () => {
      if (!window.google || !officialRef.current) return;
      officialRef.current.innerHTML = "";
      const width = Math.min(officialRef.current.clientWidth || 320, 400);
      window.google.accounts.id.renderButton(officialRef.current, {
        theme: resolvedTheme === "dark" ? "filled_black" : "outline",
        size: "large",
        shape: "pill",
        width,
        text: "continue_with",
      });
    };
    if (window.google) {
      render();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = render;
      document.head.appendChild(script);
    }
  }, [clientId, useOfficial, resolvedTheme]);

  if (!clientId) {
    return (
      <p className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        Google sign-in is not configured yet — add <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> (and the same value as
        <code> GOOGLE_CLIENT_ID</code> on the backend) to enable it.
      </p>
    );
  }

  if (useOfficial) {
    return (
      <div className={disabled ? "pointer-events-none opacity-50" : undefined}>
        <div ref={officialRef} className="mx-auto w-full max-w-[400px]" />
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={() => {
        setBusy(true);
        // Safety net: never leave the button stuck in its loading state.
        window.setTimeout(() => setBusy(false), 10000);
        if (window.google?.accounts?.id?.prompt) {
          window.google.accounts.id.prompt((notification: any) => {
            if (notification?.isNotDisplayed?.() || notification?.isSkippedMoment?.()) {
              setBusy(false);
              setUseOfficial(true);
            } else if (notification?.isDismissedMoment?.()) {
              setBusy(false);
            }
          });
        } else {
          setBusy(false);
          setUseOfficial(true);
        }
      }}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-px hover:border-slate-400 hover:shadow disabled:pointer-events-none disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-700/60"
    >
      {busy ? <Spinner className="size-5 shrink-0" /> : <GoogleLogo className="size-5 shrink-0" />}
      {busy ? "Connecting to Google…" : "Continue with Google"}
    </button>
  );
}
