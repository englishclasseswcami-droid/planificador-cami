"use client";

import { useRef, useState, type PointerEvent } from "react";
import { PostCard } from "@/components/post-card";
import { FormatLegend } from "@/components/look";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  WEEKDAY_SHORT,
  addDays,
  formatMonthTitle,
  formatWeekTitle,
  formatWeekdayDate,
  monthGrid,
  rhythmFormat,
  shiftMonth,
  startOfWeek,
  todayBA,
  weekdayIndex,
} from "@/lib/dates";
import { FORMAT_LABEL, type Post } from "@/lib/types";

type Mode = "semana" | "mes";

type Drag =
  | { kind: "post"; id: string; label: string; x: number; y: number; over: string | null }
  | { kind: "idea"; id: string; label: string; x: number; y: number; over: string | null };

export function CalendarView({ initialMode = "semana" }: { initialMode?: Mode }) {
  const planner = usePlanner();
  const today = todayBA();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [start, setStart] = useState(() => startOfWeek(today));
  const [cursor, setCursor] = useState(() => {
    const [year, month] = today.split("-").map(Number);
    return { year, month };
  });
  const [selected, setSelected] = useState(today);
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

  function goToday() {
    const [year, month] = today.split("-").map(Number);
    setStart(startOfWeek(today));
    setCursor({ year, month });
    setSelected(today);
  }

  function go(delta: number) {
    if (mode === "semana") {
      const next = addDays(start, delta * 7);
      setStart(next);
      setSelected(next);
      return;
    }
    const next = shiftMonth(cursor.year, cursor.month, delta);
    setCursor(next);
    const monthKey = `${next.year}-${String(next.month).padStart(2, "0")}`;
    setSelected(today.startsWith(monthKey) ? today : `${monthKey}-01`);
  }

  function showWeek() {
    setMode("semana");
    setStart(startOfWeek(selected));
  }

  function showMonth() {
    const [year, month] = selected.split("-").map(Number);
    setMode("mes");
    setCursor({ year, month });
  }

  const selectedIdeaItem = planner.ideas.find((idea) => idea.id === selectedIdea) ?? null;
  const title = mode === "semana" ? formatWeekTitle(start) : formatMonthTitle(cursor.year, cursor.month);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Calendario</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">
          Tu <span className="font-serif text-[1.02em] font-medium italic">{mode === "semana" ? "semana" : "mes"}</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Lunes video · miércoles carrusel · viernes video · TikTok e Instagram
        </p>
      </div>

      <FormatLegend />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex w-fit rounded-full bg-white p-1 ring-1 ring-border" role="group" aria-label="Vista del calendario">
          <button
            type="button"
            aria-pressed={mode === "semana"}
            onClick={showWeek}
            className={cn("h-10 rounded-full px-4 text-sm font-bold", mode === "semana" ? "bg-ink text-white" : "text-ink")}
          >
            Semana
          </button>
          <button
            type="button"
            aria-pressed={mode === "mes"}
            onClick={showMonth}
            className={cn("h-10 rounded-full px-4 text-sm font-bold", mode === "mes" ? "bg-ink text-white" : "text-ink")}
          >
            Mes
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <Button type="button" variant="secondary" size="sm" onClick={() => go(-1)}>
            Anterior
          </Button>
          <button type="button" className="rounded-full px-3 py-2 text-sm font-bold underline decoration-pop decoration-2 underline-offset-4" onClick={goToday}>
            Hoy
          </button>
          <Button type="button" variant="secondary" size="sm" onClick={() => go(1)}>
            Siguiente
          </Button>
        </div>
      </div>
      <p className="text-center font-serif text-xl italic">{title}</p>

      {mode === "semana" ? (
        <WeekBoard
          today={today}
          start={start}
          days={days}
          drag={drag}
          bankOpen={bankOpen}
          selectedIdea={selectedIdea}
          selectedIdeaItem={selectedIdeaItem}
          onToggleBank={() => {
            setBankOpen((open) => !open);
            setSelectedIdea(null);
          }}
          onSelectIdea={setSelectedIdea}
          onJumpPlan={() => {
            setStart("2026-11-30");
            setSelected("2026-11-30");
            setCursor({ year: 2026, month: 11 });
          }}
          onBegin={begin}
          onMove={move}
          onEnd={end}
          onClearIdea={() => setSelectedIdea(null)}
        />
      ) : (
        <MonthBoard
          today={today}
          cursor={cursor}
          selected={selected}
          onSelect={setSelected}
        />
      )}

      {drag ? (
        <div
          className="pointer-events-none fixed z-50 max-w-56 rounded-2xl bg-white px-3 py-2 text-sm font-bold shadow-lg ring-2 ring-pop"
          style={{ left: drag.x + 12, top: drag.y + 12 }}
        >
          {drag.label}
        </div>
      ) : null}
    </div>
  );
}

function WeekBoard({
  today,
  start,
  days,
  drag,
  bankOpen,
  selectedIdea,
  selectedIdeaItem,
  onToggleBank,
  onSelectIdea,
  onJumpPlan,
  onBegin,
  onMove,
  onEnd,
  onClearIdea,
}: {
  today: string;
  start: string;
  days: string[];
  drag: Drag | null;
  bankOpen: boolean;
  selectedIdea: string | null;
  selectedIdeaItem: { id: string; gancho: string } | null;
  onToggleBank: () => void;
  onSelectIdea: (id: string) => void;
  onJumpPlan: () => void;
  onBegin: (next: Drag, event: PointerEvent<HTMLButtonElement>) => void;
  onMove: (event: PointerEvent<HTMLButtonElement>) => void;
  onEnd: (event: PointerEvent<HTMLButtonElement>) => void;
  onClearIdea: () => void;
}) {
  const planner = usePlanner();

  return (
    <>
      {start < "2026-11-30" && planner.posts.some((post) => post.date >= "2026-11-30" && post.date <= "2027-01-08") ? (
        <button type="button" className="w-full rounded-3xl bg-pop px-4 py-3 text-left text-sm font-bold text-ink" onClick={onJumpPlan}>
          El plan nuevo empieza el lunes 30. Ver esa semana.
        </button>
      ) : null}

      <Button type="button" variant="lime" className="w-full sm:w-auto" onClick={onToggleBank}>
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
                  className={cn(
                    "w-44 shrink-0 rounded-3xl border bg-white p-3",
                    selectedIdea === idea.id ? "border-ink ring-2 ring-pop" : "border-border",
                  )}
                >
                  <button type="button" onClick={() => onSelectIdea(idea.id)} className="block w-full text-left">
                    <p className="line-clamp-3 text-sm font-bold">{idea.gancho || "Sin gancho"}</p>
                  </button>
                  <button
                    type="button"
                    className="mt-2 text-xs font-bold underline decoration-pop decoration-2 underline-offset-4"
                    style={{ touchAction: "none" }}
                    onPointerDown={(event) =>
                      onBegin(
                        { kind: "idea", id: idea.id, label: idea.gancho || "Idea", x: event.clientX, y: event.clientY, over: null },
                        event,
                      )
                    }
                    onPointerMove={onMove}
                    onPointerUp={onEnd}
                    onPointerCancel={onEnd}
                  >
                    Arrastrar
                  </button>
                </div>
              ))}
            </div>
          )}
          {selectedIdeaItem ? (
            <p className="text-sm text-muted-foreground">
              Elegiste una idea. Tocá Soltar acá en un día, o arrastrala. Sale del banco.
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Tocá una idea o arrastrala hasta un día.</p>
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 xl:grid xl:grid-cols-7">
        {days.map((date) => {
          const rhythm = rhythmFormat(weekdayIndex(date));
          const posts = planner.posts.filter((post) => post.date === date);
          return (
            <section
              key={date}
              data-drop-date={date}
              className={cn(
                "min-w-0 rounded-3xl border bg-white/80 p-3",
                date === today ? "border-pop ring-2 ring-pop" : "border-border",
                drag?.over === date ? "bg-pop/30 ring-2 ring-ink" : "",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    {WEEKDAY_SHORT[weekdayIndex(date)]}
                  </p>
                  <h2 className="text-lg font-extrabold leading-tight xl:hidden">{formatWeekdayDate(date)}</h2>
                  <p
                    className={cn(
                      "mt-1 hidden h-9 w-9 place-items-center rounded-full text-base font-extrabold xl:grid",
                      date === today ? "bg-pop text-ink" : "bg-muted text-ink",
                    )}
                  >
                    {Number(date.slice(8))}
                  </p>
                </div>
                {date === today ? (
                  <span className="rounded-full bg-pop px-2 py-0.5 text-[11px] font-bold text-ink">Hoy</span>
                ) : rhythm ? (
                  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", rhythm === "video" ? "bg-pop text-ink" : "bg-cobalt text-white")}>
                    {FORMAT_LABEL[rhythm]}
                  </span>
                ) : null}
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
                        onBegin(
                          { kind: "post", id: post.id, label: post.gancho || "Post", x: event.clientX, y: event.clientY, over: null },
                          event,
                        )
                      }
                      onMove={onMove}
                      onEnd={onEnd}
                    />
                  ))
                )}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => planner.openNew(date)}>
                  Agregar
                </Button>
                {selectedIdeaItem ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="lime"
                    onClick={() => {
                      void planner.assignIdea(selectedIdeaItem.id, date);
                      onClearIdea();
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
    </>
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

function MonthBoard({
  today,
  cursor,
  selected,
  onSelect,
}: {
  today: string;
  cursor: { year: number; month: number };
  selected: string;
  onSelect: (date: string) => void;
}) {
  const planner = usePlanner();
  const cells = monthGrid(cursor.year, cursor.month);
  const selectedPosts = planner.posts.filter((post) => post.date === selected);

  return (
    <>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        {WEEKDAY_SHORT.map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const posts = planner.posts.filter((post) => post.date === cell.date);
          const active = cell.date === selected;
          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => onSelect(cell.date)}
              className={cn(
                "flex min-h-16 flex-col items-start rounded-2xl p-1 text-left sm:min-h-20 sm:p-1.5",
                active ? "bg-ink text-white" : "bg-white",
                cell.inMonth ? "" : "opacity-40",
                cell.date === today && !active ? "ring-2 ring-pop" : "",
              )}
            >
              <span
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-full text-sm font-extrabold",
                  cell.date === today ? "bg-pop text-ink" : "",
                )}
              >
                {Number(cell.date.slice(8))}
              </span>
              <span className="mt-1 flex w-full flex-col gap-0.5">
                {posts.slice(0, 3).map((post) => (
                  <span
                    key={post.id}
                    className={cn(
                      "block h-1.5 w-full rounded-full",
                      post.format === "video" ? "bg-pop" : "bg-cobalt",
                      active && post.format === "carrusel" ? "bg-mist" : "",
                    )}
                  />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">{formatWeekdayDate(selected)}</h2>
        {selectedPosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no hay posts este día.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {selectedPosts.map((post) => (
              <PostCard key={post.id} post={post} onOpen={() => planner.openPost(post)} />
            ))}
          </div>
        )}
        <Button type="button" variant="secondary" onClick={() => planner.openNew(selected)}>
          Agregar
        </Button>
      </section>
    </>
  );
}
