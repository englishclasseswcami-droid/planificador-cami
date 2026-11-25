import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-full max-w-md flex-col justify-center gap-4 px-6 py-16">
      <h1 className="font-serif text-3xl">Esa página no está</h1>
      <Link href="/" className="text-primary underline-offset-4 hover:underline">
        Volver a la semana
      </Link>
    </main>
  );
}
