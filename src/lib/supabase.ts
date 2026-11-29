import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Format, Idea, Post, Status } from "./types";

export const OWNER_EMAIL = "englishclasseswcami@gmail.com";

type PostRow = {
  id: string;
  date: string;
  format: Format;
  pilar: string;
  gancho: string;
  descripcion: string;
  laminas: string;
  cta: string;
  notas: string;
  status: Status;
  created_at: string;
  updated_at: string;
};

type IdeaRow = {
  id: string;
  format: Format | "";
  pilar: string;
  gancho: string;
  descripcion: string;
  laminas: string;
  cta: string;
  notas: string;
  created_at: string;
  updated_at: string;
};

let client: SupabaseClient | null = null;

function authFlowType(): "implicit" | "pkce" {
  if (typeof window === "undefined") return "implicit";
  return new URLSearchParams(window.location.search).get("code") ? "pkce" : "implicit";
}

export function getSupabase() {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Faltan los datos de conexión.");
  client = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: authFlowType(),
    },
  });
  return client;
}

export function mapPost(row: PostRow): Post {
  return {
    id: row.id,
    date: String(row.date).slice(0, 10),
    format: row.format,
    pilar: row.pilar ?? "",
    gancho: row.gancho ?? "",
    descripcion: row.descripcion ?? "",
    laminas: row.laminas ?? "",
    cta: row.cta ?? "",
    notas: row.notas ?? "",
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapIdea(row: IdeaRow): Idea {
  return {
    id: row.id,
    format: row.format,
    pilar: row.pilar ?? "",
    gancho: row.gancho ?? "",
    descripcion: row.descripcion ?? "",
    laminas: row.laminas ?? "",
    cta: row.cta ?? "",
    notas: row.notas ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function postToRow(id: string, input: Omit<Post, "id" | "createdAt" | "updatedAt">, createdAt: string, updatedAt: string) {
  return {
    id,
    date: input.date,
    format: input.format,
    pilar: input.pilar,
    gancho: input.gancho,
    descripcion: input.descripcion,
    laminas: input.laminas,
    cta: input.cta,
    notas: input.notas,
    status: input.status,
    created_at: createdAt,
    updated_at: updatedAt,
  };
}
