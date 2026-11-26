"use client";

import type { PointerEvent } from "react";
import { PlatformMarks, StatusPill, formatTone } from "@/components/look";
import type { Post } from "@/lib/types";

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
  const tone = formatTone(post.format);
  const preview = post.descripcion.trim();
  return (
    <article className="relative min-w-0 overflow-hidden rounded-3xl border border-border bg-white p-3 pl-4 shadow-sm">
      <span className={`absolute inset-y-0 left-0 w-1.5 ${tone.dot}`} />
      <div className="flex flex-wrap items-center gap-1.5">
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tone.chip}`}>{tone.label}</span>
        <StatusPill status={post.status} />
      </div>
      <div className="mt-2">
        <PlatformMarks status={post.status} />
      </div>
      <button type="button" onClick={onOpen} className="mt-2 block w-full text-left">
        <p className="line-clamp-4 text-base font-extrabold leading-snug">
          {post.gancho || <span className="font-bold text-muted-foreground">Sin gancho</span>}
        </p>
        {preview && preview !== post.gancho ? (
          <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{preview}</p>
        ) : null}
        {post.pilar ? <p className="mt-1 text-xs font-bold text-muted-foreground">{post.pilar}</p> : null}
      </button>
      {onDragStart ? (
        <button
          type="button"
          className="mt-3 text-sm font-bold underline decoration-pop decoration-2 underline-offset-4"
          style={{ touchAction: "none" }}
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          Mover
        </button>
      ) : null}
    </article>
  );
}
