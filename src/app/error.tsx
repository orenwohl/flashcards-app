'use client';

import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Raw error message is internal detail, not user-facing copy.
  console.error(error);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-6 px-6 py-16">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-lg border border-border bg-card px-8 py-10 text-center shadow-sm">
        <h1 className="font-serif text-3xl text-foreground">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">
          We couldn&apos;t load this page. Please try again.
        </p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </main>
  );
}
