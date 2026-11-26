import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { FORMAT_LABEL, STATUS_LABEL, type Format, type Status } from "@/lib/types";

export function ideaLista(idea: { format: Format | ""; gancho: string }) {
  return idea.format !== "" && idea.gancho.trim().length > 0;
}

export function formatTone(format: Format | "") {
  if (format === "video") {
    return { label: FORMAT_LABEL.video, chip: "bg-pop text-ink", dot: "bg-pop" };
  }
  if (format === "carrusel") {
    return { label: FORMAT_LABEL.carrusel, chip: "bg-cobalt text-white", dot: "bg-cobalt" };
  }
  return { label: "Sin formato", chip: "bg-ink text-white", dot: "bg-ink" };
}

export function statusTone(status: Status) {
  if (status === "idea") return "bg-butter text-ink";
  if (status === "grabado") return "bg-mist text-ink";
  if (status === "publicado_tiktok") return "bg-ink text-white";
  if (status === "publicado_ig") return "bg-cobalt text-white";
  return "bg-pop text-ink";
}

export function PlatformMarks({ status, emphasize = "todas" }: { status?: Status; emphasize?: "todas" | "tiktok" | "instagram" }) {
  const planned = !status || status === "idea" || status === "grabado" || status === "publicado_ambas";
  const tiktokLive = planned || status === "publicado_tiktok";
  const instagramLive = planned || status === "publicado_ig";
  const showTiktok = emphasize !== "instagram";
  const showInstagram = emphasize !== "tiktok";
  return (
    <span className="inline-flex flex-wrap gap-1">
      {showTiktok ? (
        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", tiktokLive ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/20")}>
          TikTok
        </span>
      ) : null}
      {showInstagram ? (
        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide", instagramLive ? "bg-cobalt text-white" : "bg-white text-cobalt ring-1 ring-cobalt/30")}>
          Instagram
        </span>
      ) : null}
    </span>
  );
}

export function StatusPill({ status }: { status: Status }) {
  return <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-bold", statusTone(status))}>{STATUS_LABEL[status]}</span>;
}

export function FormatLegend() {
  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-white px-4 py-3 ring-1 ring-border sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2">
      <p className="font-serif text-lg italic text-ink">Leyenda</p>
      <ul className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-bold">
        <li className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-full bg-pop ring-1 ring-ink/10" />
          Video
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-full bg-cobalt" />
          Carrusel
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-full bg-white ring-1 ring-ink" />
          Sin formato
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">TikTok</span>
        </li>
        <li className="inline-flex items-center gap-2">
          <span className="rounded-full bg-cobalt px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">Instagram</span>
        </li>
      </ul>
    </div>
  );
}

export function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-9 rounded-full px-3 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pop",
        active ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-border hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function StatCard({
  value,
  label,
  hint,
  className,
}: {
  value: number;
  label: string;
  hint: string;
  className: string;
}) {
  return (
    <div className={cn("rounded-3xl p-4 text-ink", className)}>
      <p className="text-4xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-1 text-sm font-bold">{label}</p>
      <p className="mt-0.5 text-xs leading-5 text-ink/70">{hint}</p>
    </div>
  );
}

export function PageTitle({ kicker, title, accent, children }: { kicker: string; title: string; accent: string; children?: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">{kicker}</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-ink">
        {title} <span className="font-serif text-[1.02em] font-medium italic">{accent}</span>
      </h1>
      {children ? <div className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{children}</div> : null}
    </div>
  );
}
