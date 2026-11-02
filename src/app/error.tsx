"use client";

import { useEffect } from "react";
import { PageShell } from "@/components/layout/page-shell";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageShell
      eyebrow="System Error"
      title="An anomaly occurred"
      description="We encountered an unexpected disturbance in the system. Please try reloading."
    >
      <div className="flex gap-4">
        <button
          onClick={() => reset()}
          className="px-6 py-3 rounded-full font-medium bg-srustiq-violet text-void hover:bg-srustiq-violet/90 transition-all shadow-[0_0_20px_rgba(139,124,255,0.3)]"
        >
          Try Again
        </button>
      </div>
    </PageShell>
  );
}