"use client";

import { useState } from "react";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { todayBA } from "@/lib/dates";
import { FORMAT_LABEL, PILLARS, type Idea, type IdeaInput } from "@/lib/types";
import { blankIdea } from "@/lib/validators";

export function IdeasView() {
  const planner = usePlanner();
  const [editor, setEditor] = useState<{ id?: string; draft: IdeaInput } | null>(null);
  const [assigning, setAssigning] = useState<Idea | null>(null);
  const [date, setDate] = useState(todayBA());
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  async function save() {
    if (!editor) return;
    setSaving(true);
    setMessage(null);
    try {
      await planner.saveIdea(editor.draft, editor.id);
      setEditor(null);
    } catch (caught) {
      if (caught instanceof Error && caught.message !== "auth") setMessage(caught.message);
    } finally {
      setSaving(false);
    }
  }

  async function assign() {
    if (!assigning) return;
    setSaving(true);
    setMessage(null);
    try {
      await planner.assignIdea(assigning.id, date);
      setAssigning(null);
    } catch (caught) {
      if (caught instanceof Error && caught.message !== "auth") setMessage(caught.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl">Banco de ideas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Asigná una idea a una fecha. También podés arrastrarla desde la semana.
        </p>
      </div>
      <Button type="button" onClick={() => { setMessage(null); setEditor({ draft: blankIdea() }); }}>
        Nueva idea
      </Button>
      {planner.ideas.length === 0 ? (
        <p className="text-sm text-muted-foreground">El banco está vacío. Anotá una idea para no perderla.</p>
      ) : (
        <div className="space-y-3">
          {planner.ideas.map((idea) => (
            <article key={idea.id} className="rounded-2xl border border-border bg-card p-3">
              <p className="text-base leading-snug">{idea.gancho || "Sin gancho"}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {[idea.pilar, idea.format ? FORMAT_LABEL[idea.format] : ""].filter(Boolean).join(" · ")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={() => { setAssigning(idea); setDate(todayBA()); setMessage(null); }}>
                  Asignar
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    setEditor({
                      id: idea.id,
                      draft: {
                        format: idea.format,
                        pilar: idea.pilar,
                        gancho: idea.gancho,
                        descripcion: idea.descripcion,
                        laminas: idea.laminas,
                        cta: idea.cta,
                        notas: idea.notas,
                      },
                    })
                  }
                >
                  Editar
                </Button>
                {confirmDelete === idea.id ? (
                  <Button type="button" size="sm" variant="destructive" onClick={() => void planner.removeIdea(idea.id).then(() => setConfirmDelete(null))}>
                    Confirmar
                  </Button>
                ) : (
                  <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmDelete(idea.id)}>
                    Borrar
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={Boolean(editor)} onOpenChange={(open) => { if (!open) setEditor(null); }}>
        <DialogContent onInteractOutside={(event) => event.preventDefault()}>
          {editor ? (
            <IdeaForm
              title={editor.id ? "Editar idea" : "Nueva idea"}
              draft={editor.draft}
              saving={saving}
              message={message}
              onChange={(draft) => setEditor({ ...editor, draft })}
              onClose={() => setEditor(null)}
              onSave={save}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(assigning)} onOpenChange={(open) => { if (!open) setAssigning(null); }}>
        <DialogContent>
          <DialogTitle>Asignar al calendario</DialogTitle>
          <DialogDescription className="mt-1">
            Sale del banco y pasa al día que elijas.
          </DialogDescription>
          <label className="mt-4 block space-y-1.5">
            <Label>Fecha</Label>
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          {message ? <p className="mt-3 text-sm text-destructive">{message}</p> : null}
          <div className="mt-5 flex flex-col gap-2">
            <Button type="button" onClick={assign} disabled={saving}>
              {saving ? "Guardando…" : "Poner en el calendario"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setAssigning(null)}>
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function IdeaForm({
  title,
  draft,
  saving,
  message,
  onChange,
  onClose,
  onSave,
}: {
  title: string;
  draft: IdeaInput;
  saving: boolean;
  message: string | null;
  onChange: (draft: IdeaInput) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <DialogTitle>{title}</DialogTitle>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      </div>
      <div className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label>Formato sugerido</Label>
          <div className="grid grid-cols-3 gap-2">
            {(["", "video", "carrusel"] as const).map((format) => (
              <button
                key={format || "none"}
                type="button"
                onClick={() => onChange({ ...draft, format })}
                className={`h-11 rounded-full border text-sm ${draft.format === format ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
              >
                {format === "" ? "Después" : format === "video" ? "Video" : "Carrusel"}
              </button>
            ))}
          </div>
        </div>
        <label className="block space-y-1.5">
          <Label>Pilar</Label>
          <Input list="pilares-idea" value={draft.pilar} onChange={(event) => onChange({ ...draft, pilar: event.target.value })} />
          <datalist id="pilares-idea">
            {PILLARS.map((pilar) => (
              <option key={pilar} value={pilar} />
            ))}
          </datalist>
        </label>
        <label className="block space-y-1.5">
          <Label>Gancho</Label>
          <Textarea value={draft.gancho} onChange={(event) => onChange({ ...draft, gancho: event.target.value })} rows={3} />
        </label>
        <label className="block space-y-1.5">
          <Label>Descripción / cómo</Label>
          <Textarea value={draft.descripcion} onChange={(event) => onChange({ ...draft, descripcion: event.target.value })} rows={4} />
        </label>
        {draft.format === "carrusel" ? (
          <label className="block space-y-1.5">
            <Label>Láminas</Label>
            <Textarea value={draft.laminas} onChange={(event) => onChange({ ...draft, laminas: event.target.value })} rows={5} />
          </label>
        ) : null}
        <label className="block space-y-1.5">
          <Label>CTA</Label>
          <Input value={draft.cta} onChange={(event) => onChange({ ...draft, cta: event.target.value })} />
        </label>
        <label className="block space-y-1.5">
          <Label>Notas</Label>
          <Textarea value={draft.notas} onChange={(event) => onChange({ ...draft, notas: event.target.value })} rows={3} />
        </label>
      </div>
      {message ? <p className="mt-4 text-sm text-destructive">{message}</p> : null}
      <Button type="button" className="mt-6" onClick={onSave} disabled={saving}>
        {saving ? "Guardando…" : "Guardar"}
      </Button>
    </>
  );
}
