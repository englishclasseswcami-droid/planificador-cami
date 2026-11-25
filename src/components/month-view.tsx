"use client";

import { useState } from "react";
import { PostCard } from "@/components/post-card";
import { usePlanner } from "@/components/planner-context";
import { Button } from "@/components/ui/button";
import {
  WEEKDAY_SHORT,
  formatMonthTitle,
  formatWeekdayDate,
  monthGrid,
  shiftMonth,
  todayBA,
} from "@/lib/dates";

export function MonthView() {
  const planner = usePlanner();
  const today = todayBA();
  const [cursor, setCursor] = useState(() => {
    const [year, month] = today.split("-").map(Number);
    return { year, month };
  });
  const [selected, setSelected] = useState(today);
  const cells = monthGrid(cursor.year, cursor.month);
  const selectedPosts = planner.posts.filter((post) => post.date === selected);

  function go(delta: number) {
    const next = shiftMonth(cursor.year, cursor.month, delta);
    setCursor(next);
    const monthKey = `${next.year}-${String(next.month).padStart(2, "0")}`;
    setSelected(today.startsWith(monthKey) ? today : `${monthKey}-01`);
  }

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-3xl">Mes</h1>
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => go(-1)}>
          Anterior
        </Button>
        <p className="text-center text-sm">{formatMonthTitle(cursor.year, cursor.month)}</p>
        <Button type="button" variant="secondary" size="sm" onClick={() => go(1)}>
          Siguiente
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
        {WEEKDAY_SHORT.map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const count = planner.posts.filter((post) => post.date === cell.date).length;
          const active = cell.date === selected;
          return (
            <button
              key={cell.date}
              type="button"
              onClick={() => setSelected(cell.date)}
              className={`flex h-12 flex-col items-center justify-center rounded-xl text-sm ${active ? "bg-secondary" : "bg-card"} ${cell.inMonth ? "" : "text-muted-foreground/50"} ${cell.date === today ? "ring-1 ring-primary" : ""}`}
            >
              <span>{Number(cell.date.slice(8))}</span>
              {count > 0 ? <span className="text-[10px] text-primary">{count}</span> : null}
            </button>
          );
        })}
      </div>
      <section className="space-y-2">
        <h2 className="font-serif text-2xl">{formatWeekdayDate(selected)}</h2>
        {selectedPosts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Todavía no hay posts este día.</p>
        ) : (
          selectedPosts.map((post) => <PostCard key={post.id} post={post} onOpen={() => planner.openPost(post)} />)
        )}
        <Button type="button" variant="secondary" onClick={() => planner.openNew(selected)}>
          Agregar
        </Button>
      </section>
    </div>
  );
}
