"use client";

import type { PointerEvent } from "react";
import { FORMAT_LABEL, STATUS_LABEL, type Post, type Status } from "@/lib/types";

function statusClass(status: Status) {
  if (status === "idea") return "bg-secondary text-foreground";
  if (status === "grabado") return "bg-[#f8edd8] text-[#8a5a12]";
  return "bg-[#e4f0e8] text-[#2f5b46]";
}

export function PostCard({
  post,
  onOpen,
  onDragStart,
  onDragMove,
  onDragEnd,
}: {
  post: Post;
  onOpen: () => void;
  onDragStart?: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragMove?: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragEnd?: (event: PointerEvent<HTMLButtonElement>) => void;
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className={`rounded-full px-2.5 py-1 text-xs ${statusClass(post.status)}`}>
          {STATUS_LABEL[post.status]}
        </span>
        <span className="text-xs text-muted-foreground">{FORMAT_LABEL[post.format]}</span>
      </div>
      <button type="button" onClick={onOpen} className="mt-2 block w-full text-left">
        <p className="line-clamp-3 text-base leading-snug">
          {post.gancho || <span className="text-muted-foreground">Sin gancho</span>}
        </p>
        {post.pilar ? <p className="mt-1 text-sm text-muted-foreground">{post.pilar}</p> : null}
      </button>
      {onDragStart ? (
        <button
          type="button"
          className="mt-3 text-sm text-primary"
          style={{ touchAction: "none" }}
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          Mover de día
        </button>
      ) : null}
    </article>
  );
}
