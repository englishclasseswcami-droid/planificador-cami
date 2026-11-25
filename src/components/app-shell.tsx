"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { PostEditor } from "@/components/post-editor";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";

const LINKS = [
  { href: "/", label: "Semana" },
  { href: "/mes", label: "Mes" },
  { href: "/publicados", label: "Publicados" },
  { href: "/ideas", label: "Ideas" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const planner = usePlanner();
  const pathname = usePathname();

  useEffect(() => {
    const names: Record<string, string> = {
      "/": "Semana",
      "/mes": "Mes",
      "/publicados": "Ya publicado",
      "/ideas": "Ideas",
      "/cuenta": "Cuenta",
    };
    document.title = `${names[pathname] ?? "Planner"} · Cami`;
  }, [pathname]);

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur">
        <div className="mx-auto flex max-w-xl items-center justify-between pb-3">
          <Link href="/cuenta" className="font-serif text-xl">
            Cami
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link href="/cuenta" className={pathname === "/cuenta" ? "text-primary" : ""}>
              Cuenta
            </Link>
            <button type="button" onClick={() => void planner.logout()}>
              Salir
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-xl px-4 pt-4 pb-28">
        {planner.actionError ? <p className="mb-4 text-sm text-destructive">{planner.actionError}</p> : null}
        {planner.loading ? (
          <p className="text-muted-foreground">Cargando tu planner…</p>
        ) : planner.error ? (
          <div className="space-y-3">
            <p>{planner.error}</p>
            <Button type="button" onClick={() => void planner.reload()}>
              Probar de nuevo
            </Button>
          </div>
        ) : (
          children
        )}
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 backdrop-blur">
        <div className="mx-auto grid max-w-xl grid-cols-4 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-2 py-3 text-center text-sm ${active ? "text-primary" : "text-muted-foreground"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <PostEditor />
    </div>
  );
}
