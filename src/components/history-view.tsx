"use client";

import { useMemo, useState } from "react";
import { Chip, ChipRow, FormatLegend } from "@/components/look";
import { PostCard } from "@/components/post-card";
import { usePlanner } from "@/components/planner-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatShortDate } from "@/lib/dates";
import { PILLARS, isPublished, type Format, type Status } from "@/lib/types";

type Red = "todas" | "tiktok" | "instagram" | "ambas";

function matchesRed(status: Status, red: Red) {
  if (red === "todas") return true;
  if (red === "tiktok") return status === "publicado_tiktok" || status === "publicado_ambas";
  if (red === "instagram") return status === "publicado_ig" || status === "publicado_ambas";
  return status === "publicado_ambas";
}

export function HistoryView() {
  const planner = usePlanner();
  const [pilar, setPilar] = useState("todos");
  const [format, setFormat] = useState<"todos" | Format>("todos");
  const [red, setRed] = useState<Red>("todas");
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
    .filter((post) => matchesRed(post.status, red))
    .filter((post) => (from ? post.date >= from : true))
    .filter((post) => (to ? post.date <= to : true))
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Historial</p>
        <h1 className="mt-1 text-4xl font-extrabold tracking-tight">
          Ya <span className="font-serif text-[1.02em] font-medium italic">publicado</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {published.length === 0 ? "Cuando marques un post como publicado, aparece acá." : `${published.length} en el historial.`}
        </p>
      </div>
      <FormatLegend />
      <div className="space-y-4 rounded-3xl bg-white p-4 ring-1 ring-border">
        <ChipRow label="Formato">
          <Chip active={format === "todos"} onClick={() => setFormat("todos")}>Todos</Chip>
          <Chip active={format === "video"} onClick={() => setFormat("video")}>Video</Chip>
          <Chip active={format === "carrusel"} onClick={() => setFormat("carrusel")}>Carrusel</Chip>
        </ChipRow>
        <ChipRow label="Red">
          <Chip active={red === "todas"} onClick={() => setRed("todas")}>Todas</Chip>
          <Chip active={red === "tiktok"} onClick={() => setRed("tiktok")}>TikTok</Chip>
          <Chip active={red === "instagram"} onClick={() => setRed("instagram")}>Instagram</Chip>
          <Chip active={red === "ambas"} onClick={() => setRed("ambas")}>Las dos</Chip>
        </ChipRow>
        <div className="grid gap-3 sm:grid-cols-3">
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
            <Label>Desde</Label>
            <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
          </label>
          <label className="space-y-1.5">
            <Label>Hasta</Label>
            <Input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
          </label>
        </div>
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Ningún publicado coincide con ese filtro.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((post) => (
            <div key={post.id} className="space-y-1">
              <p className="text-xs font-bold text-muted-foreground">{formatShortDate(post.date)}</p>
              <PostCard post={post} onOpen={() => planner.openPost(post)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
