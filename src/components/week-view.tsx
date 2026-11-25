"use client";

import { useRef, useState, type PointerEvent } from "react";
import { PostCard } from "@/components/post-card";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import {
  addDays,
  formatWeekdayDate,
  formatWeekTitle,
  rhythmFormat,
  startOfWeek,
  todayBA,
  weekdayIndex,
} from "@/lib/dates";
import { FORMAT_LABEL, type Post } from "@/lib/types";

type Drag =
  | { kind: "post"; id: string; label: string; x: number; y: number; over: string | null }
  | { kind: "idea"; id: string; label: string; x: number; y: number; over: string | null };

export function WeekView() {
  const planner = usePlanner();
  const today = todayBA();
  const [start, setStart] = useState(() => startOfWeek(today));
  const [bankOpen, setBankOpen] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));

  function hit(x: number, y: number) {
    const element = document.elementFromPoint(x, y);
    return element?.closest("[data-drop-date]")?.getAttribute("data-drop-date") ?? null;
  }

  function begin(next: Drag, event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = next;
    setDrag(next);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const current = dragRef.current;
    if (!current) return;
    const next = { ...current, x: event.clientX, y: event.clientY, over: hit(event.clientX, event.clientY) };
    dragRef.current = next;
    setDrag(next);
  }

  function end(event: PointerEvent<HTMLButtonElement>) {
    const current = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!current) return;
    const date = hit(event.clientX, event.clientY);
    if (!date) return;
    if (current.kind === "idea") {
      void planner.assignIdea(current.id, date);
      setSelectedIdea(null);
      return;
    }
    const post = planner.posts.find((item) => item.id === current.id);
    if (post && post.date !== date) void planner.movePost(post, date);
  }

  const selected = planner.ideas.find((idea) => idea.id === selectedIdea) ?? null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl">Semana</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Lunes video · miércoles carrusel · viernes video · TikTok e Instagram
        </p>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setStart(addDays(start, -7))}>
          Anterior
        </Button>
        <button type="button" className="text-sm text-primary" onClick={() => setStart(startOfWeek(today))}>
          Hoy
        </button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setStart(addDays(start, 7))}>
          Siguiente
        </Button>
      </div>
      <p className="text-center text-sm">{formatWeekTitle(start)}</p>

      {start < "2026-11-30" && planner.posts.some((post) => post.date >= "2026-11-30" && post.date <= "2027-01-08") ? (
        <button
          type="button"
          className="w-full rounded-2xl bg-secondary px-4 py-3 text-left text-sm"
          onClick={() => setStart("2026-11-30")}
        >
          El plan nuevo empieza el lunes 30. Ver esa semana.
        </button>
      ) : null}

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        onClick={() => {
          setBankOpen((open) => !open);
          setSelectedIdea(null);
        }}
      >
        {bankOpen ? "Cerrar el banco" : "Traer una idea"}
      </Button>

      {bankOpen ? (
        <div className="space-y-2">
          {planner.ideas.length === 0 ? (
            <p className="text-sm text-muted-foreground">El banco está vacío.</p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {planner.ideas.map((idea) => (
                <div
                  key={idea.id}
                  className={`w-44 shrink-0 rounded-2xl border p-3 ${selectedIdea === idea.id ? "border-primary bg-secondary" : "border-border bg-card"}`}
                >
                  <button type="button" onClick={() => setSelectedIdea(idea.id)} className="block w-full text-left">
                    <p className="line-clamp-3 text-sm">{idea.gancho || "Sin gancho"}</p>
                  </button>
                  <button
                    type="button"
                    className="mt-2 text-xs text-primary"
                    style={{ touchAction: "none" }}
                    onPointerDown={(event) =>
                      begin(
                        { kind: "idea", id: idea.id, label: idea.gancho || "Idea", x: event.clientX, y: event.clientY, over: null },
                        event,
                      )
                    }
                    onPointerMove={move}
                    onPointerUp={end}
                    onPointerCancel={end}
                  >
                    Arrastrar
                  </button>
                </div>
              ))}
            </div>
          )}
          {selected ? (
            <p className="text-sm text-muted-foreground">
              Elegiste una idea. Tocá Soltar acá en un día, o arrastrala. Sale del banco.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Tocá una idea o arrastrala hasta un día.</p>
          )}
        </div>
      ) : null}

      <div className="space-y-3">
        {days.map((date) => {
          const rhythm = rhythmFormat(weekdayIndex(date));
          const posts = planner.posts.filter((post) => post.date === date);
          return (
            <section
              key={date}
              data-drop-date={date}
              className={`rounded-3xl border bg-card/60 p-3 ${date === today ? "border-primary" : "border-border"} ${drag?.over === date ? "ring-2 ring-primary" : ""}`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl">{formatWeekdayDate(date)}</h2>
                <span className="text-xs uppercase tracking-wide text-primary">
                  {date === today ? "Hoy" : rhythm ? FORMAT_LABEL[rhythm] : ""}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {posts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {rhythm ? `Día de ${FORMAT_LABEL[rhythm].toLowerCase()}. Todavía vacío.` : "Todavía vacío."}
                  </p>
                ) : (
                  posts.map((post) => (
                    <WeekPost
                      key={post.id}
                      post={post}
                      onOpen={() => planner.openPost(post)}
                      onBegin={(event) =>
                        begin(
                          { kind: "post", id: post.id, label: post.gancho || "Post", x: event.clientX, y: event.clientY, over: null },
                          event,
                        )
                      }
                      onMove={move}
                      onEnd={end}
                    />
                  ))
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => planner.openNew(date)}>
                  Agregar
                </Button>
                {selected ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      void planner.assignIdea(selected.id, date);
                      setSelectedIdea(null);
                    }}
                  >
                    Soltar acá
                  </Button>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      {drag ? (
        <div
          className="pointer-events-none fixed z-50 max-w-56 rounded-2xl bg-card px-3 py-2 text-sm shadow-lg ring-1 ring-border"
          style={{ left: drag.x + 12, top: drag.y + 12 }}
        >
          {drag.label}
        </div>
      ) : null}
    </div>
  );
}

function WeekPost({
  post,
  onOpen,
  onBegin,
  onMove,
  onEnd,
}: {
  post: Post;
  onOpen: () => void;
  onBegin: (event: PointerEvent<HTMLButtonElement>) => void;
  onMove: (event: PointerEvent<HTMLButtonElement>) => void;
  onEnd: (event: PointerEvent<HTMLButtonElement>) => void;
}) {
  return <PostCard post={post} onOpen={onOpen} onDragStart={onBegin} onDragMove={onMove} onDragEnd={onEnd} />;
}
