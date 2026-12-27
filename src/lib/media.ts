import { hasSupabaseConfig, supabaseUrl } from "@/lib/supabase";

const RASTER = /\.(jpe?g|png|gif|wbmp)$/i;

export function toWebpPath(src: string) {
  return src.replace(RASTER, ".webp");
}

export function mediaUrl(src: string) {
  if (!src.startsWith("/media/")) return src;
  const webp = toWebpPath(src);
  if (!hasSupabaseConfig()) return webp;
  return `${supabaseUrl()}/storage/v1/object/public/media/${webp.slice("/media/".length)}`;
}
