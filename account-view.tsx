"use client";

import { useState } from "react";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OWNER_EMAIL } from "@/lib/supabase";

export function AccountView() {
  const planner = usePlanner();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<"ok" | "error" | null>(null);

  function buildExport() {
    const line = (label: string, value: string) => (value.trim() ? `${label}: ${value.trim()}\n` : "");
    const ideas = planner.ideas
      .map(
        (idea, index) =>
          `IDEA ${index + 1}\n` +
          line("Formato", idea.format) +
          line("Pilar", idea.pilar) +
          line("Gancho", idea.gancho) +
          line("Descripción", idea.descripcion) +
          line("Láminas", idea.laminas) +
          line("CTA", idea.cta) +
          line("Notas", idea.notas),
      )
      .join("\n");
    const posts = planner.posts
      .map(
        (post, index) =>
          `POST ${index + 1}\n` +
          line("Fecha", post.date) +
          line("Formato", post.format) +
          line("Estado", post.status) +
          line("Pilar", post.pilar) +
          line("Gancho", post.gancho) +
          line("Descripción", post.descripcion) +
          line("Láminas", post.laminas) +
          line("CTA", post.cta) +
          line("Notas", post.notas),
      )
      .join("\n");
    return `=== IDEAS (${planner.ideas.length}) ===\n\n${ideas}\n\n=== POSTS (${planner.posts.length}) ===\n\n${posts}`;
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(buildExport());
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaved(false);
    if (newPassword.length < 8) {
      setMessage("La nueva contraseña necesita 8 caracteres o más.");
      return;
    }
    if (newPassword !== repeatPassword) {
      setMessage("Las dos contraseñas nuevas tienen que coincidir.");
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await planner.saveAccount({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setRepeatPassword("");
      setSaved(true);
    } catch (caught) {
      if (caught instanceof Error) setMessage(caught.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-4xl font-extrabold tracking-tight">Tu <span className="font-serif font-medium italic">cuenta</span></h1>
      <p className="text-sm leading-6 text-muted-foreground">
        Entrás con {OWNER_EMAIL}. Para cambiar la contraseña, escribí la actual y la nueva dos veces. Si la cambiás,
        en el otro dispositivo vas a entrar de nuevo. Los posts quedan guardados: el celular y la computadora muestran
        lo mismo.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1.5">
          <Label>Email</Label>
          <p className="rounded-2xl border border-input bg-card px-3 py-3 text-base">{planner.email || OWNER_EMAIL}</p>
        </div>
        <label className="block space-y-1.5">
          <Label>Contraseña actual</Label>
          <Input
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
        </label>
        <label className="block space-y-1.5">
          <Label>Nueva contraseña</Label>
          <Input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
            minLength={8}
          />
        </label>
        <label className="block space-y-1.5">
          <Label>Repetí la nueva</Label>
          <Input
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={repeatPassword}
            onChange={(event) => setRepeatPassword(event.target.value)}
            required
          />
        </label>
        <button type="button" className="block text-sm text-primary" onClick={() => setShow((value) => !value)}>
          {show ? "Ocultar contraseñas" : "Ver contraseñas"}
        </button>
        {message ? <p className="text-sm text-destructive">{message}</p> : null}
        {saved ? <p className="rounded-2xl bg-pop px-3 py-2 text-sm font-bold text-ink">Listo, ya quedó guardada.</p> : null}
        <Button type="submit" disabled={saving}>
          {saving ? "Guardando…" : "Guardar"}
        </Button>
      </form>
      <div className="space-y-2 border-t border-border pt-4">
        <h2 className="text-xl font-extrabold">Copiar todo mi contenido</h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Copia todas tus ideas y posts en un solo texto, para pegarlo en un chat.
        </p>
        <Button type="button" variant="lime" onClick={() => void copyAll()}>
          Copiar todo
        </Button>
        {copied === "ok" ? <p className="rounded-2xl bg-pop px-3 py-2 text-sm font-bold text-ink">Listo, copiado. Pegalo en el chat.</p> : null}
        {copied === "error" ? <p className="text-sm text-destructive">No pude copiar. Probá de nuevo.</p> : null}
      </div>
    </div>
  );
}
