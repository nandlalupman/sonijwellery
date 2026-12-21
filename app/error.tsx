"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="page text-center">
      <h1>Something went wrong</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
