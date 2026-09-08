import { env } from "cloudflare:workers";
export function database() { if (!env.DB) throw new Error("Database unavailable"); return env.DB; }
export function bucket() { if (!env.BUCKET) throw new Error("Storage unavailable"); return env.BUCKET; }
export const mimeTypes: Record<string,string> = {
  pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",
  txt:"text/plain; charset=utf-8",md:"text/plain; charset=utf-8",csv:"text/csv; charset=utf-8"
};
export function checkOrigin(request:Request) { const origin=request.headers.get("origin"); return !origin || origin === new URL(request.url).origin; }
