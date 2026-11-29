"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { blankPost } from "@/lib/validators";
import { shouldLeaveForReset, resetUrlPreservingCallback } from "@/lib/recovery";
import { getSupabase, mapIdea, mapPost, OWNER_EMAIL, postToRow } from "@/lib/supabase";
import type { Idea, IdeaInput, Post, PostInput } from "@/lib/types";

type Editor = { id?: string; draft: PostInput } | null;

type PlannerValue = {
  email: string;
  posts: Post[];
  ideas: Idea[];
  loading: boolean;
  error: string | null;
  actionError: string | null;
  editor: Editor;
  reload: () => Promise<void>;
  openNew: (date: string) => void;
  openPost: (post: Post) => void;
  closeEditor: () => void;
  savePost: (draft: PostInput, id?: string) => Promise<void>;
  removePost: (id: string) => Promise<void>;
  saveIdea: (draft: IdeaInput, id?: string) => Promise<void>;
  removeIdea: (id: string) => Promise<void>;
  assignIdea: (id: string, date: string) => Promise<void>;
  movePost: (post: Post, date: string) => Promise<void>;
  saveAccount: (input: { currentPassword: string; newPassword: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const PlannerContext = createContext<PlannerValue | null>(null);

function sortPosts(posts: Post[]) {
  return [...posts].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt));
}

function failure(error: { message?: string } | null, fallback: string) {
  const text = (error?.message ?? "").toLowerCase();
  if (!text) return fallback;
  if (text.includes("invalid login") || text.includes("invalid credentials")) {
    return "Esos datos no coinciden. Probá de nuevo.";
  }
  if (text.includes("email not confirmed")) {
    return "Falta confirmar el mail. Abrilo y después entrá.";
  }
  if (text.includes("not allowed") || text.includes("row-level") || text.includes("permission")) {
    return "Esta cuenta no puede ver el planner.";
  }
  return fallback;
}

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [email, setEmail] = useState("");
  const [posts, setPosts] = useState<Post[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editor, setEditor] = useState<Editor>(null);
  const router = useRouter();

  const reload = useCallback(async () => {
    if (typeof window !== "undefined" && shouldLeaveForReset(window.location.href, window.location.pathname)) {
      window.location.replace(resetUrlPreservingCallback(window.location.href));
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const supabase = getSupabase();
      const { data: sessionData } = await supabase.auth.getSession();
      const sessionEmail = sessionData.session?.user.email ?? "";
      if (!sessionData.session || sessionEmail !== OWNER_EMAIL) {
        if (sessionData.session) await supabase.auth.signOut();
        router.replace("/login");
        return;
      }
      setEmail(sessionEmail);
      const [postResult, ideaResult] = await Promise.all([
        supabase.from("posts").select("*").order("date", { ascending: true }),
        supabase.from("ideas").select("*").order("created_at", { ascending: false }),
      ]);
      if (postResult.error) throw new Error(failure(postResult.error, "No pude cargar los posts."));
      if (ideaResult.error) throw new Error(failure(ideaResult.error, "No pude cargar las ideas."));
      setPosts(sortPosts((postResult.data ?? []).map((row) => mapPost(row))));
      setIdeas((ideaResult.data ?? []).map((row) => mapIdea(row)));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No pude cargar el planner.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void reload();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  const run = useCallback(async (action: () => Promise<void>) => {
    setActionError(null);
    try {
      await action();
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "No se pudo guardar.";
      setActionError(message);
      throw caught;
    }
  }, []);

  const value = useMemo<PlannerValue>(
    () => ({
      email,
      posts,
      ideas,
      loading,
      error,
      actionError,
      editor,
      reload,
      openNew: (date) => setEditor({ draft: blankPost(date) }),
      openPost: (post) =>
        setEditor({
          id: post.id,
          draft: {
            date: post.date,
            format: post.format,
            pilar: post.pilar,
            gancho: post.gancho,
            descripcion: post.descripcion,
            laminas: post.laminas,
            cta: post.cta,
            notas: post.notas,
            status: post.status,
          },
        }),
      closeEditor: () => setEditor(null),
      savePost: (draft, id) =>
        run(async () => {
          const supabase = getSupabase();
          const now = new Date().toISOString();
          if (id) {
            const { created_at, ...changes } = postToRow(id, draft, now, now);
            void created_at;
            const { data, error: saveError } = await supabase
              .from("posts")
              .update(changes)
              .eq("id", id)
              .select("*")
              .single();
            if (saveError) throw new Error(failure(saveError, "No se pudo guardar."));
            const post = mapPost(data);
            setPosts((current) => sortPosts(current.map((item) => (item.id === id ? post : item))));
          } else {
            const createdAt = now;
            const newId = crypto.randomUUID();
            const { data, error: saveError } = await supabase
              .from("posts")
              .insert(postToRow(newId, draft, createdAt, createdAt))
              .select("*")
              .single();
            if (saveError) throw new Error(failure(saveError, "No se pudo guardar."));
            setPosts((current) => sortPosts([...current, mapPost(data)]));
          }
          setEditor(null);
        }),
      removePost: (id) =>
        run(async () => {
          const { error: deleteError } = await getSupabase().from("posts").delete().eq("id", id);
          if (deleteError) throw new Error(failure(deleteError, "No se pudo borrar."));
          setPosts((current) => current.filter((item) => item.id !== id));
          setEditor(null);
        }),
      saveIdea: (draft, id) =>
        run(async () => {
          const supabase = getSupabase();
          const now = new Date().toISOString();
          const row = {
            format: draft.format,
            pilar: draft.pilar,
            gancho: draft.gancho,
            descripcion: draft.descripcion,
            laminas: draft.laminas,
            cta: draft.cta,
            notas: draft.notas,
            updated_at: now,
          };
          if (id) {
            const { data, error: saveError } = await supabase.from("ideas").update(row).eq("id", id).select("*").single();
            if (saveError) throw new Error(failure(saveError, "No se pudo guardar."));
            const idea = mapIdea(data);
            setIdeas((current) => current.map((item) => (item.id === id ? idea : item)));
          } else {
            const newId = crypto.randomUUID();
            const { data, error: saveError } = await supabase
              .from("ideas")
              .insert({ ...row, id: newId, created_at: now })
              .select("*")
              .single();
            if (saveError) throw new Error(failure(saveError, "No se pudo guardar."));
            setIdeas((current) => [mapIdea(data), ...current]);
          }
        }),
      removeIdea: (id) =>
        run(async () => {
          const { error: deleteError } = await getSupabase().from("ideas").delete().eq("id", id);
          if (deleteError) throw new Error(failure(deleteError, "No se pudo borrar."));
          setIdeas((current) => current.filter((item) => item.id !== id));
        }),
      assignIdea: (id, date) =>
        run(async () => {
          const { data, error: assignError } = await getSupabase().rpc("assign_idea", {
            idea_id: id,
            new_date: date,
          });
          if (assignError || data == null) throw new Error(failure(assignError, "No se pudo asignar."));
          const assigned = Array.isArray(data) ? data[0] : data;
          if (!assigned) throw new Error("No se pudo asignar.");
          setIdeas((current) => current.filter((item) => item.id !== id));
          setPosts((current) => sortPosts([...current, mapPost(assigned as Parameters<typeof mapPost>[0])]));
        }),
      movePost: (post, date) =>
        run(async () => {
          const now = new Date().toISOString();
          const { data, error: saveError } = await getSupabase()
            .from("posts")
            .update({ date, updated_at: now })
            .eq("id", post.id)
            .select("*")
            .single();
          if (saveError) throw new Error(failure(saveError, "No se pudo mover."));
          const saved = mapPost(data);
          setPosts((current) => sortPosts(current.map((item) => (item.id === post.id ? saved : item))));
        }),
      saveAccount: ({ currentPassword, newPassword }) =>
        run(async () => {
          const supabase = getSupabase();
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: OWNER_EMAIL,
            password: currentPassword,
          });
          if (signInError) throw new Error(failure(signInError, "La contraseña actual no coincide."));
          const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
          if (updateError) throw new Error(failure(updateError, "No se pudo cambiar la contraseña."));
        }),
      logout: async () => {
        await getSupabase().auth.signOut();
        router.replace("/login");
      },
    }),
    [email, posts, ideas, loading, error, actionError, editor, reload, run, router],
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const value = useContext(PlannerContext);
  if (!value) throw new Error("El planner no está listo.");
  return value;
}
