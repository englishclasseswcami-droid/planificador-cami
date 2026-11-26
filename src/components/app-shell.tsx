"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { PostEditor } from "@/components/post-editor";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/", label: "Calendario", match: ["/", "/mes"] },
  { href: "/publicados", label: "Publicados", match: ["/publicados"] },
  { href: "/ideas", label: "Ideas", match: ["/ideas"] },
  { href: "/cuenta", label: "Cuenta", match: ["/cuenta"] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const planner = usePlanner();
  const pathname = usePathname();

  useEffect(() => {
    const names: Record<string, string> = {
      "/": "Calendario",
      "/mes": "Calendario",
      "/publicados": "Ya publicado",
      "/ideas": "Ideas",
      "/cuenta": "Cuenta",
    };
    document.title = `${names[pathname] ?? "Planner"} · Cami`;
  }, [pathname]);

  return (
    <div className="min-h-full lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-ink px-4 py-6 text-white lg:flex">
        <Link href="/" className="px-2 font-serif text-3xl italic text-pop">
          Cami
        </Link>
        <p className="mt-1 px-2 text-xs text-white/60">TikTok e Instagram</p>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {LINKS.map((link) => {
            const active = link.match.includes(pathname);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-3 py-2.5 text-sm font-bold",
                  active ? "bg-pop text-ink" : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <button type="button" onClick={() => void planner.logout()} className="rounded-full px-3 py-2 text-left text-sm font-bold text-white/80 hover:bg-white/10">
          Salir
        </button>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 bg-ink px-4 pt-[max(0.75rem,env(safe-area-inset-top))] text-white lg:hidden">
          <div className="mx-auto flex max-w-6xl items-center justify-between pb-3">
            <Link href="/" className="font-serif text-2xl italic text-pop">
              Cami
            </Link>
            <button type="button" onClick={() => void planner.logout()} className="text-sm font-bold">
              Salir
            </button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 pt-5 pb-28 lg:py-8">
          {planner.actionError ? <p className="mb-4 text-sm font-bold text-destructive">{planner.actionError}</p> : null}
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
        <nav className="fixed inset-x-0 bottom-0 z-20 bg-ink text-white lg:hidden">
          <div className="mx-auto grid max-w-6xl grid-cols-4 pb-[max(0.4rem,env(safe-area-inset-bottom))]">
            {LINKS.map((link) => {
              const active = link.match.includes(pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn("px-1 py-3 text-center text-xs font-bold", active ? "text-pop" : "text-white/60")}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
        <PostEditor />
      </div>
    </div>
  );
}
