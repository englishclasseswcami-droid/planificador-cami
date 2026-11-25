import { defaultFormat } from "./dates";
import { STATUSES, type Format, type IdeaInput, type PostInput, type Status } from "./types";

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function text(value: unknown, max: number, label: string): Parsed<string> {
  if (typeof value !== "string") return { ok: false, error: `${label} tiene que ser texto.` };
  const trimmed = value.trim();
  if (trimmed.length > max) return { ok: false, error: `${label} está demasiado largo.` };
  return { ok: true, value: trimmed };
}

export function parseDate(value: unknown): Parsed<string> {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return { ok: false, error: "La fecha no es válida." };
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return { ok: false, error: "La fecha no es válida." };
  }
  return { ok: true, value };
}

function parseFormat(value: unknown, allowEmpty: boolean): Parsed<Format | ""> {
  if (allowEmpty && value === "") return { ok: true, value: "" };
  if (value === "video" || value === "carrusel") return { ok: true, value };
  return { ok: false, error: "El formato tiene que ser video o carrusel." };
}

export function parsePost(body: unknown): Parsed<PostInput> {
  if (!body || typeof body !== "object") return { ok: false, error: "Faltan los datos del post." };
  const input = body as Record<string, unknown>;
  const date = parseDate(input.date);
  if (!date.ok) return date;
  const format = parseFormat(input.format, false);
  if (!format.ok) return format;
  const pilar = text(input.pilar, 120, "El pilar");
  if (!pilar.ok) return pilar;
  const gancho = text(input.gancho, 400, "El gancho");
  if (!gancho.ok) return gancho;
  const descripcion = text(input.descripcion, 4000, "La descripción");
  if (!descripcion.ok) return descripcion;
  const laminas = text(input.laminas, 4000, "Las láminas");
  if (!laminas.ok) return laminas;
  const cta = text(input.cta, 300, "El CTA");
  if (!cta.ok) return cta;
  const notas = text(input.notas, 2000, "Las notas");
  if (!notas.ok) return notas;
  if (typeof input.status !== "string" || !STATUSES.includes(input.status as Status)) {
    return { ok: false, error: "El estado no es válido." };
  }
  return {
    ok: true,
    value: {
      date: date.value,
      format: format.value as Format,
      pilar: pilar.value,
      gancho: gancho.value,
      descripcion: descripcion.value,
      laminas: laminas.value,
      cta: cta.value,
      notas: notas.value,
      status: input.status as Status,
    },
  };
}

export function parseIdea(body: unknown): Parsed<IdeaInput> {
  if (!body || typeof body !== "object") return { ok: false, error: "Faltan los datos de la idea." };
  const input = body as Record<string, unknown>;
  const format = parseFormat(input.format, true);
  if (!format.ok) return format;
  const pilar = text(input.pilar, 120, "El pilar");
  if (!pilar.ok) return pilar;
  const gancho = text(input.gancho, 400, "El gancho");
  if (!gancho.ok) return gancho;
  const descripcion = text(input.descripcion, 4000, "La descripción");
  if (!descripcion.ok) return descripcion;
  const laminas = text(input.laminas, 4000, "Las láminas");
  if (!laminas.ok) return laminas;
  const cta = text(input.cta, 300, "El CTA");
  if (!cta.ok) return cta;
  const notas = text(input.notas, 2000, "Las notas");
  if (!notas.ok) return notas;
  return {
    ok: true,
    value: {
      format: format.value,
      pilar: pilar.value,
      gancho: gancho.value,
      descripcion: descripcion.value,
      laminas: laminas.value,
      cta: cta.value,
      notas: notas.value,
    },
  };
}

export function blankPost(date: string): PostInput {
  return {
    date,
    format: defaultFormat(date),
    pilar: "",
    gancho: "",
    descripcion: "",
    laminas: "",
    cta: "",
    notas: "",
    status: "idea",
  };
}

export function blankIdea(): IdeaInput {
  return {
    format: "",
    pilar: "",
    gancho: "",
    descripcion: "",
    laminas: "",
    cta: "",
    notas: "",
  };
}
