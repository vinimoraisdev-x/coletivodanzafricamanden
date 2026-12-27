import { NextResponse } from "next/server";
import sharp from "sharp";
import { isLoggedIn } from "@/lib/auth";
import { slugify } from "@/lib/cms";
import { createAdminClient, supabaseUrl } from "@/lib/supabase";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_SIDE = 4000;

function safeFolder(folder: string, albumSlug: string) {
  if (folder === "galeria") {
    const slug = slugify(albumSlug);
    return slug ? `galeria/${slug}` : "galeria";
  }
  if (["equipe", "noticias", "videos", "uploads"].includes(folder)) {
    return folder;
  }
  return "uploads";
}

async function toWebp(file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  const animated = file.type === "image/gif";
  const meta = await sharp(input, { animated, failOn: "none" }).metadata();
  let pipeline = sharp(input, { animated, failOn: "none" });
  if (Math.max(meta.width ?? 0, meta.height ?? 0) > MAX_SIDE) {
    pipeline = pipeline.resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    });
  }
  return pipeline.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
}

export async function POST(request: Request) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Envie uma imagem." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "A imagem deve ter no máximo 8 MB." },
      { status: 400 },
    );
  }
  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Use JPG, PNG, WEBP ou GIF." },
      { status: 400 },
    );
  }

  const folder = safeFolder(
    String(form.get("folder") ?? "uploads"),
    String(form.get("albumSlug") ?? ""),
  );
  const base = slugify(file.name.replace(/\.[^.]+$/, "")) || "imagem";
  const filename = `${base}-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.webp`;
  const objectPath = `${folder}/${filename}`;
  const body = await toWebp(file);
  const supabase = createAdminClient();
  const { error } = await supabase.storage.from("media").upload(objectPath, body, {
    contentType: "image/webp",
    upsert: false,
  });
  if (error) {
    return NextResponse.json(
      { error: error.message || "Não foi possível enviar a imagem." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    src: `${supabaseUrl()}/storage/v1/object/public/media/${objectPath}`,
  });
}
