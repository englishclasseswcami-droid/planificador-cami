"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePlanner } from "@/components/planner-context";
import { PILLARS, STATUSES, STATUS_LABEL, type Format, type PostInput, type Status } from "@/lib/types";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <Label>{label}</Label>
      {children}
    </label>
  );
}

export function PostEditor() {
  const planner = usePlanner();
  const editor = planner.editor;
  const [draft, setDraft] = useState<PostInput | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [seen, setSeen] = useState<string | null>(null);

  const key = editor ? `${editor.id ?? "new"}:${editor.draft.date}` : null;
  if (key !== seen) {
    setSeen(key);
    setDraft(editor?.draft ?? null);
    setConfirming(false);
    setMessage(null);
  }

  if (!editor || !draft) return null;

  function patch(partial: Partial<PostInput>) {
    setDraft((current) => (current ? { ...current, ...partial } : current));
  }

  async function save() {
    if (!draft) return;
    setSaving(true);
    setMessage(null);
    try {
      await planner.savePost(draft, editor?.id);
    } catch (caught) {
      if (caught instanceof Error && caught.message !== "auth") setMessage(caught.message);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!editor?.id) return;
    setSaving(true);
    try {
      await planner.removePost(editor.id);
    } catch (caught) {
      if (caught instanceof Error && caught.message !== "auth") setMessage(caught.message);
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) planner.closeEditor(); }}>
      <DialogContent
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => event.preventDefault()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <DialogTitle>{editor.id ? "Editar post" : "Nuevo post"}</DialogTitle>
            <DialogDescription className="mt-1">Se guarda cuando tocás Guardar.</DialogDescription>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={planner.closeEditor}>
            Cerrar
          </Button>
        </div>

        <div className="mt-5 space-y-4">
          <Field label="Fecha">
            <Input type="date" value={draft.date} onChange={(event) => patch({ date: event.target.value })} />
          </Field>

          <div className="space-y-1.5">
            <Label>Formato</Label>
            <div className="grid grid-cols-2 gap-2">
              {(["video", "carrusel"] as Format[]).map((format) => (
                <button
                  key={format}
                  type="button"
                  onClick={() => patch({ format })}
                  className={`h-11 rounded-full border text-sm font-bold ${draft.format === format ? (format === "video" ? "border-transparent bg-pop text-ink" : "border-transparent bg-cobalt text-white") : "border-border bg-white"}`}
                >
                  {format === "video" ? "Video" : "Carrusel"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Estado</Label>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => patch({ status: status as Status })}
                  className={`rounded-full px-3 py-2 text-sm font-bold ${draft.status === status ? "bg-ink text-white" : "bg-muted text-ink"}`}
                >
                  {STATUS_LABEL[status]}
                </button>
              ))}
            </div>
          </div>

          <Field label="Pilar">
            <Input
              list="pilares-post"
              value={draft.pilar}
              onChange={(event) => patch({ pilar: event.target.value })}
              placeholder="Elegí uno o escribí otro"
            />
            <datalist id="pilares-post">
              {PILLARS.map((pilar) => (
                <option key={pilar} value={pilar} />
              ))}
            </datalist>
          </Field>

          <Field label="Gancho">
            <Textarea value={draft.gancho} onChange={(event) => patch({ gancho: event.target.value })} rows={3} />
          </Field>
          <Field label="Descripción / cómo">
            <Textarea
              value={draft.descripcion}
              onChange={(event) => patch({ descripcion: event.target.value })}
              rows={5}
            />
          </Field>
          {draft.format === "carrusel" ? (
            <Field label="Láminas">
              <Textarea
                value={draft.laminas}
                onChange={(event) => patch({ laminas: event.target.value })}
                rows={6}
                placeholder={"1. Portada\n2. Frase"}
              />
            </Field>
          ) : null}
          <Field label="CTA">
            <Input value={draft.cta} onChange={(event) => patch({ cta: event.target.value })} />
          </Field>
          <Field label="Notas">
            <Textarea value={draft.notas} onChange={(event) => patch({ notas: event.target.value })} rows={3} />
          </Field>
        </div>

        {message ? <p className="mt-4 text-sm text-destructive">{message}</p> : null}

        <div className="mt-6 flex flex-col gap-2">
          {confirming ? (
            <>
              <p>¿Lo borramos? Sale del calendario.</p>
              <Button type="button" variant="destructive" onClick={remove} disabled={saving}>
                Borrar
              </Button>
              <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
                Cancelar
              </Button>
            </>
          ) : (
            <>
              <Button type="button" onClick={save} disabled={saving}>
                {saving ? "Guardando…" : "Guardar"}
              </Button>
              {editor.id ? (
                <Button type="button" variant="ghost" onClick={() => setConfirming(true)}>
                  Borrar
                </Button>
              ) : null}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
