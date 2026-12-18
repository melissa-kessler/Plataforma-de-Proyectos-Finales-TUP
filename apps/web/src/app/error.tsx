"use client";

import type { ErrorInfo } from "next/error";
import { ServerErrorState } from "@/app/_components/server-error-state";

export default function RootError({ retry }: ErrorInfo) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-brand-wash/40">
      <ServerErrorState onRetry={retry} />
    </main>
  );
}
