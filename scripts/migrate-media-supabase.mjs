import { createClient } from "@supabase/supabase-js";
import { readdir, readFile, writeFile } from "fs/promises";
import path from "path";
import sharp from "sharp";

const root = process.cwd();
const mediaRoot = path.join(root, "public", "media");
const brandRoot = path.join(root, "public", "brand");
const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
const MAX_SIDE = 4000;
const RASTER = new Set([".jpg", ".jpeg", ".png", ".gif", ".webp", ".wbmp"]);

if (!supabaseUrl || !secret) {
  throw new Error("Defina SUPABASE_URL e SUPABASE_SECRET_KEY em .env.local.");
}

const supabase = createClient(supabaseUrl, secret, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else files.push(full);
  }
  return files;
}

function publicUrl(relativePath) {
  return `${supabaseUrl}/storage/v1/object/public/media/${relativePath}`;
}

function webpRelative(relative) {
  return relative.replace(/\.(jpe?g|png|gif|wbmp)$/i, ".webp");
}

async function toWebp(file) {
  const image = sharp(file, { animated: true, failOn: "none" });
  const meta = await image.metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  let pipeline = sharp(file, { animated: true, failOn: "none" });
  if (Math.max(width, height) > MAX_SIDE) {
    pipeline = pipeline.resize({
      width: MAX_SIDE,
      height: MAX_SIDE,
      fit: "inside",
      withoutEnlargement: true,
    });
  }
  const body = await pipeline.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  const out = await sharp(body).metadata();
  return {
    body,
    width,
    height,
    outWidth: out.width ?? 0,
    outHeight: out.height ?? 0,
  };
}

async function upload(relative, body) {
  const { error } = await supabase.storage.from("media").upload(relative, body, {
    contentType: "image/webp",
    upsert: true,
  });
  if (error) throw new Error(`${relative}: ${error.message}`);
  console.log(`enviado ${relative}`);
}

const files = (await walk(mediaRoot)).filter((file) =>
  RASTER.has(path.extname(file).toLowerCase()),
);
const uploaded = new Set();

for (const file of files) {
  const relative = path.relative(mediaRoot, file).replaceAll("\\", "/");
  if (path.extname(file).toLowerCase() === ".wbmp") {
    console.log(`ignorado ${relative}: formato sem uso no site`);
    continue;
  }
  const converted = await toWebp(file);
  const target = webpRelative(relative);
  const resized =
    converted.outWidth !== converted.width || converted.outHeight !== converted.height;
  console.log(
    `${relative} ${converted.width}x${converted.height} -> ${target} ${converted.outWidth}x${converted.outHeight}${resized ? " (lado maior 4000)" : ""}`,
  );
  await upload(target, converted.body);
  uploaded.add(target);

  if (relative.startsWith("identidade-visual/")) {
    const albumPath = webpRelative(`galeria/${relative}`);
    await upload(albumPath, converted.body);
    uploaded.add(albumPath);
  }
}

const brandFiles = (await walk(brandRoot)).filter((file) =>
  RASTER.has(path.extname(file).toLowerCase()),
);
for (const file of brandFiles) {
  if (path.extname(file).toLowerCase() === ".webp") continue;
  const converted = await toWebp(file);
  const target = file.replace(/\.(jpe?g|png|gif|wbmp)$/i, ".webp");
  await writeFile(target, converted.body);
  console.log(
    `brand ${path.relative(brandRoot, file)} ${converted.width}x${converted.height} -> ${converted.outWidth}x${converted.outHeight}`,
  );
}

function resolveLocalPath(src) {
  if (typeof src !== "string" || !src.startsWith("/media/")) return src;
  const relative = webpRelative(src.slice("/media/".length));
  if (uploaded.has(relative)) return publicUrl(relative);
  throw new Error(`Arquivo local não encontrado para ${src}`);
}

function rewrite(value) {
  if (typeof value === "string") return resolveLocalPath(value);
  if (Array.isArray(value)) return value.map(rewrite);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rewrite(item)]),
    );
  }
  return value;
}

async function rewriteTable(table) {
  const { data, error } = await supabase
    .from(table)
    .select("id, position, data")
    .order("position", { ascending: true });
  if (error) throw new Error(`${table}: ${error.message}`);
  for (const row of data ?? []) {
    const next = rewrite(row.data);
    const { error: updateError } = await supabase
      .from(table)
      .update({ data: next })
      .eq("id", row.id);
    if (updateError) throw new Error(`${table}: ${updateError.message}`);
  }
}

const { data: site, error: siteError } = await supabase
  .from("site")
  .select("data")
  .eq("id", 1)
  .maybeSingle();
if (siteError) throw new Error(`site: ${siteError.message}`);
if (site?.data) {
  const { error } = await supabase
    .from("site")
    .update({ data: rewrite(site.data), updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) throw new Error(`site: ${error.message}`);
}

for (const table of [
  "equipe",
  "mestres",
  "ritmos",
  "eventos",
  "noticias",
  "formacoes",
  "albuns",
  "videos",
]) {
  await rewriteTable(table);
}

for (const file of ["site.json", "equipe.json", "noticias.json", "albuns.json"]) {
  const full = path.join(root, "content", file);
  const current = JSON.parse(await readFile(full, "utf8"));
  await writeFile(full, `${JSON.stringify(rewrite(current), null, 2)}\n`, "utf8");
}

console.log(`Migração concluída: ${uploaded.size} arquivos WebP.`);
