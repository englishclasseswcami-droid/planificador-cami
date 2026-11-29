"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabase } from "@/lib/supabase";

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("La contraseña necesita 8 caracteres o más.");
      return;
    }
    if (password !== repeat) {
      setError("Las dos contraseñas tienen que coincidir.");
      return;
    }
    setSending(true);
    try {
      const supabase = getSupabase();
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        setError("Abrí el link del mail en este dispositivo. Si venció, pedí otro desde el inicio.");
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        const text = updateError.message.toLowerCase();
        setError(
          text.includes("different")
            ? "Elegí una distinta a la anterior."
            : text.includes("session") || text.includes("expired") || text.includes("jwt")
              ? "El link venció. Pedí otro desde el inicio."
              : "No se pudo guardar. Pedí otro link e intentá de nuevo.",
        );
        return;
      }
      router.replace("/");
    } catch {
      setError("No se pudo guardar. Probá de nuevo.");
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-sm flex-col justify-center px-5 py-12">
      <p className="text-4xl font-extrabold tracking-tight">
        Contraseña <span className="font-serif font-medium italic">nueva</span>
      </p>
      <p className="mt-2 text-muted-foreground">Escribila dos veces. Después volvés al calendario.</p>
      <form onSubmit={save} className="mt-8 space-y-4">
        <label className="block space-y-1.5">
          <Label>Nueva contraseña</Label>
          <Input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            minLength={8}
          />
        </label>
        <label className="block space-y-1.5">
          <Label>Repetila</Label>
          <Input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={repeat}
            onChange={(event) => setRepeat(event.target.value)}
            required
            minLength={8}
          />
        </label>
        <button type="button" className="block text-sm font-bold text-ink" onClick={() => setShow((value) => !value)}>
          {show ? "Ocultar contraseña" : "Ver contraseña"}
        </button>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={sending}>
          {sending ? "Guardando…" : "Guardar"}
        </Button>
      </form>
      <p className="mt-8 text-sm text-muted-foreground">Si el link venció, volvé al inicio y pedí otro.</p>
      <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/login/`} className="mt-3 inline-block text-sm font-bold text-ink underline decoration-pop decoration-2 underline-offset-4">
        Volver a entrar
      </a>
    </main>
  );
}
