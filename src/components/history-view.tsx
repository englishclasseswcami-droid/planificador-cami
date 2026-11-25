"use client";

import { useMemo, useState } from "react";
import { PostCard } from "@/components/post-card";
import { usePlanner } from "@/components/planner-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatShortDate } from "@/lib/dates";
import { FORMAT_LABEL, PILLARS, isPublished, type Format } from "@/lib/types";

export function HistoryView() {
  const planner = usePlanner();
  const [pilar, setPilar] = useState("todos");
  const [format, setFormat] = useState<"todos" | Format>("todos");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const published = useMemo(
    () => planner.posts.filter((post) => isPublished(post.status)),
    [planner.posts],
  );
  const pillars = useMemo(() => {
    const extra = published.map((post) => post.pilar).filter((item) => item && !PILLARS.includes(item as (typeof PILLARS)[number]));
    return [...PILLARS, ...new Set(extra)];
  }, [published]);

  const visible = published
    .filter((post) => (pilar === "todos" ? true : post.pilar === pilar))
    .filter((post) => (format === "todos" ? true : post.format === format))
    .filter((post) => (from ? post.date >= from : true))
    .filter((post) => (to ? post.date <= to : true))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-serif text-3xl">Ya publicado</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {published.length === 0 ? "Cuando marques un post como publicado, aparece acá." : `${published.length} en el historial.`}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5">
          <Label>Pilar</Label>
          <select
            value={pilar}
            onChange={(event) => setPilar(event.target.value)}
            className="h-12 w-full rounded-2xl border border-input bg-card px-3 text-base"
          >
            <option value="todos">Todos</option>
            {pillars.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5">
          <Label>Formato</Label>
          <select
            value={format}
            onChange={(event) => setFormat(event.target.value as "todos" | Format)}
            className="h-12 w-full rounded-2xl border border-input bg-card px-3 text-base"
          >
            <option value="todos">Todos</option>
            <option value="video">{FORMAT_LABEL.video}</option>
            <option value="carrusel">{FORMAT_LABEL.carrusel}</option>
          </select>
        </label>
        <label className="space-y-1.5">
          <Label>Desde</Label>
          <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="space-y-1.5">
          <Label>Hasta</Label>
          <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ningún publicado coincide con ese filtro.</p>
      ) : (
        <div className="space-y-2">
          {visible.map((post) => (
            <div key={post.id} className="space-y-1">
              <p className="text-xs text-muted-foreground">{formatShortDate(post.date)}</p>
              <PostCard post={post} onOpen={() => planner.openPost(post)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
