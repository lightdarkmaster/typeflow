"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-6 text-foreground">
      <div className="max-w-md text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-2">Something went wrong</p>
        <h1 className="mt-3 text-2xl font-semibold">The typing test hit an error</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          You can try again. Your test state is not saved, so a refresh starts clean.
        </p>
        <button
          onClick={reset}
          className="mt-6 inline-flex items-center rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-[#1a1a1a]"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
