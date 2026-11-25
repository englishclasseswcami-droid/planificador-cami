"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center gap-4 px-6 py-16">
      <h1 className="font-serif text-3xl">Algo se rompió en esta pantalla</h1>
      <p className="text-muted-foreground">Probá de nuevo. Si sigue igual, recargá la página.</p>
      <button
        type="button"
        onClick={reset}
        className="h-11 rounded-full bg-primary px-5 text-primary-foreground"
      >
        Probar de nuevo
      </button>
    </main>
  );
}
