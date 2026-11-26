"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Chip, ChipRow, FormatLegend, PlatformMarks, StatCard, formatTone, ideaLista } from "@/components/look";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/cn";
import { todayBA } from "@/lib/dates";
import { PILLARS, type Idea, type IdeaInput } from "@/lib/types";
import { blankIdea } from "@/lib/validators";

type FormatFilter = "todas" | "video" | "carrusel" | "vacio";
type EstadoFilter = "todas" | "lista" | "completar";
type RedFilter = "todas" | "tiktok" | "instagram";

export function IdeasView() {
  const planner = usePlanner();
  const [editor, setEditor] = useState<{ id?: string; draft: IdeaInput } | null>(null);
  const [assigning, setAssigning] = useState<Idea | null>(null);
  const [date, setDate] = useState(todayBA());
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [formatFilter, setFormatFilter] = useState<FormatFilter>("todas");
  const [estadoFilter, setEstadoFilter] = useState<EstadoFilter>("todas");
  const [redFilter, setRedFilter] = useState<RedFilter>("todas");

  const listas = planner.ideas.filter((idea) => ideaLista(idea)).length;
  const programadas = planner.posts.filter((post) => post.status === "idea").length;
  const visible = useMemo(
    () =>
      planner.ideas.filter((idea) => {
        if (formatFilter === "video" || formatFilter === "carrusel") return idea.format === formatFilter;
        if (formatFilter === "vacio") return idea.format === "";
        return true;
      }).filter((idea) => {
        if (estadoFilter === "lista") return ideaLista(idea);
        if (estadoFilter === "completar") return !ideaLista(idea);
        return true;
      }),
    [planner.ideas, formatFilter, estadoFilter],
  );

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
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Banco</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight">
            Banco de <span className="font-serif text-[1.02em] font-medium italic">ideas</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Asigná una idea a una fecha. También podés arrastrarla desde la semana.
          </p>
        </div>
        <Button type="button" onClick={() => { setMessage(null); setEditor({ draft: blankIdea() }); }}>
          Nueva idea
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard className="bg-blush" value={planner.ideas.length} label="Ideas" hint="En el banco, todavía sin día." />
        <StatCard className="bg-mist" value={listas} label="Listas" hint="Tienen formato y gancho." />
        <Link href="/" className="block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop">
          <StatCard className="bg-butter h-full" value={programadas} label="Programadas" hint="Ya están en el calendario, en estado Idea." />
        </Link>
      </div>

      <FormatLegend />

      <div className="space-y-4 rounded-3xl bg-white p-4 ring-1 ring-border">
        <ChipRow label="Formato">
          <Chip active={formatFilter === "todas"} onClick={() => setFormatFilter("todas")}>Todas</Chip>
          <Chip active={formatFilter === "video"} onClick={() => setFormatFilter("video")}>Video</Chip>
          <Chip active={formatFilter === "carrusel"} onClick={() => setFormatFilter("carrusel")}>Carrusel</Chip>
          <Chip active={formatFilter === "vacio"} onClick={() => setFormatFilter("vacio")}>Sin formato</Chip>
        </ChipRow>
        <ChipRow label="Red">
          <Chip active={redFilter === "todas"} onClick={() => setRedFilter("todas")}>Las dos</Chip>
          <Chip active={redFilter === "tiktok"} onClick={() => setRedFilter("tiktok")}>TikTok</Chip>
          <Chip active={redFilter === "instagram"} onClick={() => setRedFilter("instagram")}>Instagram</Chip>
        </ChipRow>
        <p className="text-xs leading-5 text-muted-foreground">
          Cada idea es para TikTok e Instagram. La red resalta una marca, no saca piezas del banco.
        </p>
        <ChipRow label="Estado">
          <Chip active={estadoFilter === "todas"} onClick={() => setEstadoFilter("todas")}>Todas</Chip>
          <Chip active={estadoFilter === "lista"} onClick={() => setEstadoFilter("lista")}>Lista</Chip>
          <Chip active={estadoFilter === "completar"} onClick={() => setEstadoFilter("completar")}>Para completar</Chip>
        </ChipRow>
      </div>

      {planner.ideas.length === 0 ? (
        <p className="text-sm text-muted-foreground">El banco está vacío. Anotá una idea para no perderla.</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ninguna idea coincide con ese filtro.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((idea) => {
            const tone = formatTone(idea.format);
            const lista = ideaLista(idea);
            return (
              <article key={idea.id} className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-white p-4 pl-5 shadow-sm">
                <span className={cn("absolute inset-y-0 left-0 w-1.5", tone.dot)} />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", tone.chip)}>{tone.label}</span>
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", lista ? "bg-pop text-ink" : "bg-butter text-ink")}>
                    {lista ? "Lista" : "Para completar"}
                  </span>
                </div>
                <div className="mt-2">
                  <PlatformMarks emphasize={redFilter} />
                </div>
                <h2 className="mt-3 text-lg font-extrabold leading-snug">{idea.gancho || "Sin gancho"}</h2>
                {idea.descripcion ? <p className="mt-2 line-clamp-3 text-sm leading-5 text-muted-foreground">{idea.descripcion}</p> : null}
                {idea.pilar ? <p className="mt-2 text-xs font-bold text-muted-foreground">{idea.pilar}</p> : null}
                <div className="mt-4 flex flex-wrap gap-2">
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
            );
          })}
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
            {(["", "video", "carrusel"] as const).map((format) => {
              const selected = draft.format === format;
              const selectedClass =
                format === "video"
                  ? "border-transparent bg-pop text-ink"
                  : format === "carrusel"
                    ? "border-transparent bg-cobalt text-white"
                    : "border-transparent bg-ink text-white";
              return (
                <button
                  key={format || "none"}
                  type="button"
                  onClick={() => onChange({ ...draft, format })}
                  className={cn("h-11 rounded-full border text-sm font-bold", selected ? selectedClass : "border-border bg-white")}
                >
                  {format === "" ? "Después" : format === "video" ? "Video" : "Carrusel"}
                </button>
              );
            })}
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
