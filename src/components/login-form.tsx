"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabase, OWNER_EMAIL } from "@/lib/supabase";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = getSupabase();
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user.email === OWNER_EMAIL) router.replace("/");
    });
  }, [router]);

  async function enter(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    setNotice(null);
    const { data, error: signInError } = await getSupabase().auth.signInWithPassword({
      email: OWNER_EMAIL,
      password,
    });
    setSending(false);
    if (signInError || data.session?.user.email !== OWNER_EMAIL) {
      const text = (signInError?.message ?? "").toLowerCase();
      setError(
        text.includes("email not confirmed")
          ? "Falta confirmar el mail. Abrilo y después tocá Entrar."
          : "Esos datos no coinciden. Si es la primera vez, tocá Crear cuenta.",
      );
      return;
    }
    router.replace("/");
  }

  async function createAccount() {
    if (password.length < 8) {
      setError("La contraseña necesita 8 caracteres o más.");
      return;
    }
    setSending(true);
    setError(null);
    setNotice(null);
    const { data, error: signUpError } = await getSupabase().auth.signUp({
      email: OWNER_EMAIL,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`,
      },
    });
    setSending(false);
    if (signUpError) {
      const text = signUpError.message.toLowerCase();
      setError(
        text.includes("already")
          ? "Esa cuenta ya existe. Tocá Entrar."
          : "No se pudo crear la cuenta. Probá de nuevo.",
      );
      return;
    }
    if (data.session) {
      router.replace("/");
      return;
    }
    setNotice("Te llegó un mail para confirmar. Abrilo y después tocá Entrar.");
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-sm flex-col justify-center px-5 py-12">
      <p className="text-4xl font-extrabold tracking-tight">Hola, <span className="font-serif font-medium italic">Cami</span></p>
      <p className="mt-2 text-muted-foreground">Tu semana de TikTok e Instagram, en un solo lugar.</p>
      <form onSubmit={enter} className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label>Email</Label>
          <p className="rounded-2xl border border-input bg-card px-3 py-3 text-base">{OWNER_EMAIL}</p>
        </div>
        <label className="block space-y-1.5">
          <Label>Contraseña</Label>
          <Input
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
          />
        </label>
        <button type="button" className="block text-sm text-primary" onClick={() => setShow((value) => !value)}>
          {show ? "Ocultar contraseña" : "Ver contraseña"}
        </button>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        {notice ? <p className="rounded-2xl bg-pop px-3 py-2 text-sm font-bold text-ink">{notice}</p> : null}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? "Entrando…" : "Entrar"}
        </Button>
        <Button type="button" variant="secondary" className="w-full" disabled={sending} onClick={() => void createAccount()}>
          Crear cuenta
        </Button>
      </form>
      <p className="mt-8 text-sm text-muted-foreground">
        La primera vez elegí una contraseña y tocá Crear cuenta. Después entrá con esa misma contraseña.
      </p>
    </main>
  );
}
