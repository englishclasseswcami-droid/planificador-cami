export const PILLARS = [
  "Errores comunes y pronunciación",
  "Frases para reuniones y entrevistas",
  "Bloqueo y confianza al hablar",
  "Situaciones reales de alumnos",
  "Inglés en noticias actuales",
] as const;

export const STATUSES = [
  "idea",
  "grabado",
  "publicado_tiktok",
  "publicado_ig",
  "publicado_ambas",
] as const;

export type Status = (typeof STATUSES)[number];
export type Format = "video" | "carrusel";

export const STATUS_LABEL: Record<Status, string> = {
  idea: "Idea",
  grabado: "Grabado",
  publicado_tiktok: "Publicado en TikTok",
  publicado_ig: "Publicado en Instagram",
  publicado_ambas: "Publicado en las dos",
};

export const FORMAT_LABEL: Record<Format, string> = {
  video: "Video",
  carrusel: "Carrusel",
};

export type PostInput = {
  date: string;
  format: Format;
  pilar: string;
  gancho: string;
  descripcion: string;
  laminas: string;
  cta: string;
  notas: string;
  status: Status;
};

export type Post = PostInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export type IdeaInput = {
  format: Format | "";
  pilar: string;
  gancho: string;
  descripcion: string;
  laminas: string;
  cta: string;
  notas: string;
};

export type Idea = IdeaInput & {
  id: string;
  createdAt: string;
  updatedAt: string;
};

export function isPublished(status: Status) {
  return (
    status === "publicado_tiktok" ||
    status === "publicado_ig" ||
    status === "publicado_ambas"
  );
}
