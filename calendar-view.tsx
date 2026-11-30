"use client";

import { useRef, useState, type PointerEvent } from "react";
import { PostCard } from "@/components/post-card";
import { FormatLegend, formatTone } from "@/components/look";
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

type Drag =
  | { kind: "post"; id: string; label: string; x: number; y: number; over: string | null }
  | { kind: "idea"; id: string; label: string; x: number; y: number; over: string | null };

export function CalendarView() {
  const planner = usePlanner();
  const today = todayBA();
  const [selected, setSelected] = useState(today);
  const [bankOpen, setBankOpen] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const weekRef = useRef<HTMLDivElement>(null);

  const start = startOfWeek(selected);
  const [year, month] = selected.split("-").map(Number);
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

  function pickDay(date: string) {
    setSelected(date);
    requestAnimationFrame(() => weekRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function goMonth(delta: number) {
    const next = shiftMonth(year, month, delta);
    const monthKey = `${next.year}-${String(next.month).padStart(2, "0")}`;
    setSelected(today.startsWith(monthKey) ? today : `${monthKey}-01`);
  }

  const selectedIdeaItem = planner.ideas.find((idea) => idea.id === selectedIdea) ?? null;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Calendario</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">
          Tu <span className="font-serif text-[1.02em] font-medium italic">calendario</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Lunes video · miércoles carrusel · viernes video · TikTok e Instagram
        </p>
      </div>

      <FormatLegend />

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => goMonth(-1)} aria-label="Mes anterior">
            ←
          </Button>
          <p className="font-serif text-xl italic">{formatMonthTitle(year, month)}</p>
          <div className="flex items-center gap-2">
            <button type="button" className="rounded-full px-3 py-2 text-sm font-bold underline decoration-pop decoration-2 underline-offset-4" onClick={() => setSelected(today)}>
              Hoy
            </button>
            <Button type="button" variant="secondary" size="sm" onClick={() => goMonth(1)} aria-label="Mes siguiente">
              →
            </Button>
          </div>
        </div>
        <MonthGrid today={today} year={year} month={month} selected={selected} weekStart={start} drag={drag} onSelect={pickDay} />
      </section>

      <div ref={weekRef} className="scroll-mt-20 space-y-3 pt-2">
        <div className="flex items-center justify-between gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setSelected(addDays(selected, -7))}>
            ← Semana
          </Button>
          <p className="text-center font-serif text-xl italic">{formatWeekTitle(start)}</p>
          <Button type="button" variant="secondary" size="sm" onClick={() => setSelected(addDays(selected, 7))}>
            Semana →
          </Button>
        </div>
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
          onJumpPlan={() => setSelected("2026-11-30")}
          onBegin={begin}
          onMove={move}
          onEnd={end}
          onClearIdea={() => setSelectedIdea(null)}
        />
      </div>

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

function MonthGrid({
  today,
  year,
  month,
  selected,
  weekStart,
  drag,
  onSelect,
}: {
  today: string;
  year: number;
  month: number;
  selected: string;
  weekStart: string;
  drag: Drag | null;
  onSelect: (date: string) => void;
}) {
  const planner = usePlanner();
  const cells = monthGrid(year, month);
  const weekEnd = addDays(weekStart, 6);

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
          const inWeek = cell.date >= weekStart && cell.date <= weekEnd;
          return (
            <button
              key={cell.date}
              type="button"
              data-drop-date={cell.date}
              onClick={() => onSelect(cell.date)}
              aria-label={formatWeekdayDate(cell.date)}
              aria-current={cell.date === selected ? "date" : undefined}
              className={cn(
                "flex min-h-16 min-w-0 flex-col items-stretch rounded-2xl p-1 text-left sm:min-h-24 sm:p-1.5",
                inWeek ? "bg-pop/30" : "bg-white",
                cell.inMonth ? "" : "opacity-40",
                cell.date === selected ? "ring-2 ring-ink" : cell.date === today ? "ring-2 ring-pop" : "",
                drag?.over === cell.date ? "bg-pop/60 ring-2 ring-ink" : "",
              )}
            >
              <span
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-full text-sm font-extrabold",
                  cell.date === today ? "bg-pop text-ink ring-1 ring-ink/20" : "",
                )}
              >
                {Number(cell.date.slice(8))}
              </span>
              <span className="mt-1 flex w-full min-w-0 flex-col gap-0.5">
                {posts.slice(0, 2).map((post) => {
                  const tone = formatTone(post.format);
                  return (
                    <span key={post.id}>
                      <span className={cn("block h-1.5 w-full rounded-full sm:hidden", tone.dot)} />
                      <span className={cn("hidden truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold leading-4 sm:block", tone.chip)}>
                        {post.gancho || tone.label}
                      </span>
                    </span>
                  );
                })}
                {posts.length > 2 ? <span className="text-[10px] font-bold text-muted-foreground">+{posts.length - 2} más</span> : null}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
