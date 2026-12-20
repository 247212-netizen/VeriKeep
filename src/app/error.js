"use client";

export default function Error({ reset }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="font-display text-2xl font-bold text-gold-950">Something went wrong</h1>
      <p className="mt-2 text-sm text-muted">Please try again. If the problem continues, contact support.</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">Try again</button>
    </div>
  );
}
