"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GripVertical } from "lucide-react";
import { ImageField } from "@/components/admin/ImageField";
import {
  COLLECTIONS_META,
  blankItem,
  itemSubtitle,
  itemTitle,
  slugify,
  type FieldDef,
} from "@/lib/cms";
import { formationPhoto } from "@/lib/formations";
import type { Album, CollectionName, SocialLink, VideoItem } from "@/lib/types";

type Item = Record<string, unknown>;

const inputClass =
  "w-full min-w-0 rounded-2xl border border-gold/20 bg-black/20 px-4 py-3 text-sm text-bone outline-none focus:border-gold/50";

function asItems(data: unknown): Item[] {
  return Array.isArray(data) ? (data as Item[]) : [];
}

function asRecord(data: unknown): Item {
  return data && typeof data === "object" && !Array.isArray(data)
    ? (data as Item)
    : {};
}

export function CollectionEditor({ collection }: { collection: CollectionName }) {
  const meta = COLLECTIONS_META[collection];
  const [data, setData] = useState<unknown>(null);
  const [saved, setSaved] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [albums, setAlbums] = useState<Album[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragIndexRef = useRef<number | null>(null);
  const overIndexRef = useRef<number | null>(null);
  const itemsRef = useRef<Item[]>([]);
  const dragListenersRef = useRef<{
    move: (event: PointerEvent) => void;
    up: () => void;
    cancel: () => void;
  } | null>(null);

  useEffect(() => {
    fetch(`/api/admin/content/${collection}`)
      .then((res) => res.json())
      .then((payload) => {
        const next =
          collection === "noticias" && Array.isArray(payload)
            ? payload.map((item) => ({
                form1Pos: "bottom-right",
                form1Opacity: "60",
                form2Pos: "top-right",
                form2Opacity: "60",
                ...item,
              }))
            : payload;
        setData(next);
        setSaved(JSON.stringify(next));
        setSelected(null);
      });
  }, [collection]);

  useEffect(() => {
    if (collection !== "formacoes") return;
    Promise.all([
      fetch("/api/admin/content/albuns").then((res) => res.json()),
      fetch("/api/admin/content/videos").then((res) => res.json()),
    ]).then(([albumData, videoData]) => {
      setAlbums(Array.isArray(albumData) ? albumData : []);
      setVideos(Array.isArray(videoData) ? videoData : []);
    });
  }, [collection]);

  const dirty = data !== null && JSON.stringify(data) !== saved;
  const items = asItems(data);
  itemsRef.current = items;
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return items.map((item, index) => ({ item, index }));
    return items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) =>
        `${itemTitle(item, meta)} ${itemSubtitle(item, meta)}`
          .toLowerCase()
          .includes(term),
      );
  }, [items, meta, query]);

  useEffect(() => {
    function onLeave(event: BeforeUnloadEvent) {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  useEffect(() => {
    return () => {
      const listeners = dragListenersRef.current;
      if (!listeners) return;
      window.removeEventListener("pointermove", listeners.move);
      window.removeEventListener("pointerup", listeners.up);
      window.removeEventListener("pointercancel", listeners.cancel);
      dragListenersRef.current = null;
    };
  }, []);

  async function save() {
    if (Array.isArray(data)) {
      const slugs = data
        .map((item) => String((item as Item).slug ?? "").trim())
        .filter(Boolean);
      if (new Set(slugs).size !== slugs.length) {
        setStatus("Há identificadores repetidos. Ajuste antes de salvar.");
        return;
      }
    }
    setStatus("Salvando…");
    const response = await fetch(`/api/admin/content/${collection}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      setStatus("Erro ao salvar.");
      return;
    }
    setSaved(JSON.stringify(data));
    setStatus("Alterações salvas.");
  }

  function updateSite(key: string, value: unknown) {
    setData({ ...asRecord(data), [key]: value });
  }

  function updateItem(index: number, key: string, value: unknown) {
    const next = structuredClone(items);
    next[index] = { ...next[index], [key]: value };
    if (key === "title" || key === "name") {
      const currentSlug = String(next[index].slug ?? "");
      const previous = slugify(String(items[index][key] ?? ""));
      if (!currentSlug || currentSlug === previous) {
        next[index].slug = slugify(String(value ?? ""));
      }
    }
    setData(next);
  }

  function addItem() {
    const next = [...items, blankItem(collection)];
    setData(next);
    setSelected(next.length - 1);
    setStatus("");
  }

  function removeItem(index: number) {
    const label = itemTitle(items[index], meta);
    if (!window.confirm(`Remover ${label}?`)) return;
    setData(items.filter((_, itemIndex) => itemIndex !== index));
    setSelected(null);
  }

  function moveItem(from: number, to: number) {
    const currentItems = itemsRef.current;
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= currentItems.length ||
      to >= currentItems.length
    ) {
      return;
    }
    const next = [...currentItems];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setData(next);
    setStatus("");
  }

  function stopAlbumDragListeners() {
    const listeners = dragListenersRef.current;
    if (!listeners) return;
    window.removeEventListener("pointermove", listeners.move);
    window.removeEventListener("pointerup", listeners.up);
    window.removeEventListener("pointercancel", listeners.cancel);
    dragListenersRef.current = null;
  }

  function beginDrag(index: number) {
    dragIndexRef.current = index;
    overIndexRef.current = index;
    setDragIndex(index);
    setOverIndex(index);
  }

  function updateDragOver(index: number) {
    overIndexRef.current = index;
    setOverIndex(index);
  }

  function finishDrag() {
    const from = dragIndexRef.current;
    const to = overIndexRef.current;
    if (from !== null && to !== null) moveItem(from, to);
    dragIndexRef.current = null;
    overIndexRef.current = null;
    setDragIndex(null);
    setOverIndex(null);
  }

  function albumIndexFromPoint(_x: number, y: number) {
    const rows = Array.from(
      document.querySelectorAll<HTMLElement>("[data-album-index]"),
    );
    let closest: { index: number; distance: number } | null = null;
    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      const index = Number(row.getAttribute("data-album-index"));
      if (Number.isNaN(index)) continue;
      if (y >= rect.top && y <= rect.bottom) return index;
      const distance = y < rect.top ? rect.top - y : y - rect.bottom;
      if (!closest || distance < closest.distance) {
        closest = { index, distance };
      }
    }
    return closest?.index ?? null;
  }

  function startAlbumDrag(index: number) {
    stopAlbumDragListeners();
    beginDrag(index);
    const move = (event: PointerEvent) => {
      if (dragIndexRef.current === null) return;
      const nextIndex = albumIndexFromPoint(event.clientX, event.clientY);
      if (nextIndex !== null) updateDragOver(nextIndex);
    };
    const up = () => {
      stopAlbumDragListeners();
      if (dragIndexRef.current === null) return;
      finishDrag();
    };
    const cancel = () => {
      stopAlbumDragListeners();
      dragIndexRef.current = null;
      overIndexRef.current = null;
      setDragIndex(null);
      setOverIndex(null);
    };
    dragListenersRef.current = { move, up, cancel };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
  }

  if (data === null) {
    return <p className="p-4 text-bone/60 sm:p-8">Carregando…</p>;
  }

  const current = selected !== null ? items[selected] : null;

  return (
    <div className="min-w-0 p-4 sm:p-6 lg:p-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="kicker text-gold">Editor de conteúdo</p>
          <h1 className="font-display mt-2 text-3xl sm:text-4xl">{meta.title}</h1>
          <p className="mt-3 max-w-2xl text-sm text-bone/65">{meta.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {Array.isArray(data) && !meta.readOnly ? (
            <button
              type="button"
              onClick={addItem}
              className="rounded-full border border-gold/30 px-4 py-2 text-xs uppercase tracking-[0.14em]"
            >
              {meta.newLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={save}
            className="rounded-full bg-clay px-5 py-2 text-xs uppercase tracking-[0.14em]"
          >
            Salvar
          </button>
        </div>
      </div>

      {dirty ? (
        <p className="mb-4 text-sm text-gold">Há alterações ainda não salvas.</p>
      ) : null}
      {status ? <p className="mb-4 text-sm text-gold">{status}</p> : null}

      {collection === "site" ? (
        <SiteForm
          data={asRecord(data)}
          onChange={updateSite}
        />
      ) : current && selected !== null ? (
        <div className="grid gap-6">
          <button
            type="button"
            onClick={() => setSelected(null)}
            className="justify-self-start text-sm text-gold"
          >
            ← Voltar para {meta.title.toLowerCase()}
          </button>
          <div className="min-w-0 rounded-[2rem] border border-gold/15 bg-white/[0.03] p-4 sm:p-5 md:p-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.16em] text-bone/45">
                  {meta.singular}
                </p>
                <h2 className="font-display mt-2 text-2xl break-words sm:text-3xl">
                  {itemTitle(current, meta)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => removeItem(selected)}
                className="text-sm text-clay"
              >
                Remover
              </button>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {meta.fields.map((field) => {
                if (isFormGroupField(meta, field.key)) {
                  if (field.key !== meta.formGroups?.[0]?.keys[0]) return null;
                  return (
                    <div
                      key="form-groups"
                      className="grid gap-5 md:col-span-2 md:grid-cols-2"
                    >
                      {meta.formGroups?.map((group) => (
                        <section
                          key={group.title}
                          className="grid gap-4 rounded-[1.5rem] border border-gold/15 bg-black/20 p-4 md:p-5"
                        >
                          <h3 className="font-display text-xl">{group.title}</h3>
                          {group.keys.map((key) => {
                            const grouped = meta.fields.find(
                              (item) => item.key === key,
                            );
                            if (!grouped) return null;
                            return (
                              <FieldControl
                                key={grouped.key}
                                field={grouped}
                                item={current}
                                albums={albums}
                                videos={videos}
                                readOnly={meta.readOnly}
                                onChange={(value) =>
                                  updateItem(selected, grouped.key, value)
                                }
                                onItemChange={(key, value) =>
                                  updateItem(selected, key, value)
                                }
                              />
                            );
                          })}
                        </section>
                      ))}
                    </div>
                  );
                }
                return (
                  <FieldControl
                    key={field.key}
                    field={field}
                    item={current}
                    albums={albums}
                    videos={videos}
                    readOnly={meta.readOnly}
                    onChange={(value) => updateItem(selected, field.key, value)}
                    onItemChange={(key, value) => updateItem(selected, key, value)}
                  />
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid min-w-0 gap-5">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Buscar ${meta.singular}`}
            className={inputClass}
          />
          <p className="text-sm text-bone/50">
            {filtered.length} {filtered.length === 1 ? "item" : "itens"}
          </p>
          {collection === "albuns" ? (
            <p className="text-sm text-bone/50">
              {query.trim()
                ? "Limpe a busca para arrastar os álbuns e definir a ordem de exibição."
                : "Arraste os álbuns para cima ou para baixo para definir a ordem de exibição."}
            </p>
          ) : null}
          <div className="grid min-w-0 gap-3">
            {filtered.map(({ item, index }) => {
              const album =
                collection === "formacoes"
                  ? albums.find((entry) => entry.slug === String(item.album ?? ""))
                  : undefined;
              const image =
                collection === "formacoes"
                  ? album
                    ? formationPhoto(album, String(item.cover ?? "")).src
                    : ""
                  : meta.imageKey
                    ? String(item[meta.imageKey] ?? "")
                    : "";
              const canReorder = collection === "albuns" && !query.trim();
              return (
                <div
                  key={`${String(item.slug ?? item.id ?? index)}-${index}`}
                  data-album-index={index}
                  className={`flex min-w-0 items-center gap-3 rounded-3xl border p-3 ${
                    overIndex === index && dragIndex !== null && dragIndex !== index
                      ? "border-gold/60 bg-gold/10"
                      : "border-gold/15 bg-white/[0.03]"
                  } ${dragIndex === index ? "opacity-60" : ""}`}
                >
                  {canReorder ? (
                    <button
                      type="button"
                      aria-label={`Arrastar ${itemTitle(item, meta)}`}
                      className="cursor-grab touch-none rounded-xl p-2 text-bone/45 active:cursor-grabbing"
                      onPointerDown={(event) => {
                        if (event.pointerType === "mouse" && event.button !== 0) return;
                        try {
                          event.currentTarget.setPointerCapture(event.pointerId);
                        } catch {
                          // Synthetic pointer events may not support capture.
                        }
                        startAlbumDrag(index);
                      }}
                    >
                      <GripVertical size={18} />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    className="flex min-w-0 flex-1 items-center gap-4 text-left hover:opacity-90"
                  >
                    {meta.imageKey ? (
                      image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt=""
                          className="h-16 w-16 shrink-0 rounded-2xl bg-black/30 object-contain sm:h-20 sm:w-20"
                        />
                      ) : (
                        <div className="h-16 w-16 shrink-0 rounded-2xl bg-black/30 sm:h-20 sm:w-20" />
                      )
                    ) : null}
                    <div className="min-w-0">
                      <p className="truncate font-medium">{itemTitle(item, meta)}</p>
                      <p className="truncate text-sm text-bone/55">
                        {itemSubtitle(item, meta) || "Sem detalhes"}
                      </p>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function albumCoverChoices(album?: Album) {
  if (!album) return [];
  const choices = album.photos.map((photo) => ({
    src: photo.src,
    label: photo.alt || "Foto do álbum",
  }));
  if (album.cover && !choices.some((choice) => choice.src === album.cover)) {
    choices.unshift({ src: album.cover, label: album.title || "Capa do álbum" });
  }
  return choices;
}

function isFormGroupField(
  meta: (typeof COLLECTIONS_META)[CollectionName],
  key: string,
) {
  return Boolean(meta.formGroups?.some((group) => group.keys.includes(key)));
}

function SiteForm({
  data,
  onChange,
}: {
  data: Item;
  onChange: (key: string, value: unknown) => void;
}) {
  const meta = COLLECTIONS_META.site;
  return (
    <div className="grid gap-6">
      {meta.groups?.map((group) => (
        <section
          key={group.title}
          className="min-w-0 rounded-[2rem] border border-gold/15 bg-white/[0.03] p-4 sm:p-5 md:p-8"
        >
          <h2 className="font-display text-2xl">{group.title}</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {group.keys.map((key) => {
              const field = meta.fields.find((item) => item.key === key);
              if (!field) return null;
              return (
                <FieldControl
                  key={field.key}
                  field={field}
                  item={data}
                  albums={[]}
                  videos={[]}
                  onChange={(value) => onChange(field.key, value)}
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function FieldControl({
  field,
  item,
  albums,
  videos,
  readOnly,
  onChange,
  onItemChange,
}: {
  field: FieldDef;
  item: Item;
  albums: Album[];
  videos: VideoItem[];
  readOnly?: boolean;
  onChange: (value: unknown) => void;
  onItemChange?: (key: string, value: unknown) => void;
}) {
  const value = item[field.key];
  const wrap = field.wide ? "md:col-span-2" : "";

  if (readOnly || field.kind === "readonly") {
    return (
      <div className={wrap}>
        <p className="text-sm text-bone/55">{field.label}</p>
        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed">
          {String(value ?? "—")}
        </p>
      </div>
    );
  }

  if (field.kind === "image") {
    const albumCover = field.key === "cover" && Array.isArray(item.photos);
    const formationCover = field.key === "cover" && !Array.isArray(item.photos);
    const album = formationCover
      ? albums.find((entry) => entry.slug === String(item.album ?? ""))
      : undefined;
    const stored = String(value ?? "");

    return (
      <div className={wrap}>
        <ImageField
          label={field.label}
          value={
            formationCover && album ? formationPhoto(album, stored).src : stored
          }
          folder={field.folder}
          albumSlug={String(item.slug ?? "")}
          choices={
            albumCover
              ? (item.photos as Album["photos"]).map((photo) => ({
                  src: photo.src,
                  label: photo.alt || "Foto do álbum",
                }))
              : formationCover
                ? albumCoverChoices(album)
                : undefined
          }
          choicesOnly={formationCover}
          emptyChoicesHint={
            formationCover
              ? album
                ? "Este álbum ainda não tem fotos."
                : "Selecione um álbum para escolher a foto de capa do card."
              : undefined
          }
          onChange={onChange}
        />
      </div>
    );
  }

  if (field.kind === "socials") {
    return (
      <div className={wrap}>
        <SocialsField
          label={field.label}
          value={Array.isArray(value) ? (value as SocialLink[]) : []}
          onChange={onChange}
        />
      </div>
    );
  }

  if (field.kind === "photos") {
    return (
      <div className={wrap}>
        <PhotosField
          label={field.label}
          albumSlug={String(item.slug ?? "")}
          cover={String(item.cover ?? "")}
          value={Array.isArray(value) ? (value as Album["photos"]) : []}
          onChange={onChange}
          onCoverChange={(src) => onItemChange?.("cover", src)}
        />
      </div>
    );
  }

  if (field.kind === "strings") {
    return (
      <div className={wrap}>
        <StringsField
          label={field.label}
          hint={field.hint}
          value={Array.isArray(value) ? (value as string[]) : []}
          options={videos.map((video) => ({
            value: video.slug,
            label: video.title,
          }))}
          onChange={onChange}
        />
      </div>
    );
  }

  if (field.kind === "album") {
    return (
      <label className={`grid gap-2 text-sm ${wrap}`}>
        {field.label}
        <select
          value={String(value ?? "")}
          onChange={(event) => {
            const next = event.target.value;
            onChange(next);
            if (!("album" in item) || Array.isArray(item.photos)) return;
            const cover = String(item.cover ?? "");
            if (!cover) return;
            const album = albums.find((entry) => entry.slug === next);
            const stillThere =
              Boolean(album) &&
              (album?.cover === cover ||
                album?.photos.some((photo) => photo.src === cover));
            if (!stillThere) onItemChange?.("cover", "");
          }}
          className={inputClass}
        >
          <option value="">Sem álbum</option>
          {albums.map((album) => (
            <option key={album.slug} value={album.slug}>
              {album.title}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (field.kind === "select") {
    return (
      <label className={`grid gap-2 text-sm ${wrap}`}>
        {field.label}
        <select
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (field.kind === "textarea" || field.kind === "markdown") {
    return (
      <label className={`grid gap-2 text-sm ${wrap}`}>
        {field.label}
        <textarea
          value={String(value ?? "")}
          rows={field.kind === "markdown" ? 10 : 4}
          onChange={(event) => onChange(event.target.value)}
          className={inputClass}
        />
        {field.kind === "markdown" ? (
          <span className="text-xs text-bone/45">
            Use uma linha em branco para separar parágrafos.
          </span>
        ) : null}
      </label>
    );
  }

  return (
    <label className={`grid gap-2 text-sm ${wrap}`}>
      {field.label}
      <input
        type={field.kind === "number" ? "number" : field.kind === "date" ? "date" : "text"}
        value={field.kind === "number" ? Number(value ?? 0) : String(value ?? "")}
        onChange={(event) =>
          onChange(
            field.kind === "number"
              ? Number(event.target.value)
              : event.target.value,
          )
        }
        className={inputClass}
      />
      {field.hint ? <span className="text-xs text-bone/45">{field.hint}</span> : null}
    </label>
  );
}

function SocialsField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: SocialLink[];
  onChange: (value: SocialLink[]) => void;
}) {
  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm">{label}</p>
        <button
          type="button"
          onClick={() => onChange([...value, { label: "Instagram", href: "" }])}
          className="text-xs uppercase tracking-[0.14em] text-gold"
        >
          Adicionar rede
        </button>
      </div>
      {value.length === 0 ? (
        <p className="text-sm text-bone/45">Nenhuma rede cadastrada.</p>
      ) : null}
      {value.map((social, index) => (
        <div key={index} className="grid min-w-0 gap-2 rounded-2xl border border-gold/15 p-3 md:grid-cols-[10rem_minmax(0,1fr)_auto]">
          <input
            value={social.label}
            onChange={(event) => {
              const next = structuredClone(value);
              next[index].label = event.target.value;
              onChange(next);
            }}
            placeholder="Nome da rede"
            className={inputClass}
          />
          <input
            value={social.href}
            onChange={(event) => {
              const next = structuredClone(value);
              next[index].href = event.target.value;
              onChange(next);
            }}
            placeholder="https://"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
            className="text-sm text-clay"
          >
            Remover
          </button>
        </div>
      ))}
    </div>
  );
}

function PhotosField({
  label,
  albumSlug,
  cover,
  value,
  onChange,
  onCoverChange,
}: {
  label: string;
  albumSlug: string;
  cover: string;
  value: Album["photos"];
  onChange: (value: Album["photos"]) => void;
  onCoverChange: (src: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragIndexRef = useRef<number | null>(null);
  const overIndexRef = useRef<number | null>(null);
  const photosRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const dragListenersRef = useRef<{
    move: (event: PointerEvent) => void;
    up: () => void;
    cancel: () => void;
  } | null>(null);

  photosRef.current = value;
  onChangeRef.current = onChange;

  useEffect(() => {
    return () => {
      const listeners = dragListenersRef.current;
      if (!listeners) return;
      window.removeEventListener("pointermove", listeners.move);
      window.removeEventListener("pointerup", listeners.up);
      window.removeEventListener("pointercancel", listeners.cancel);
      dragListenersRef.current = null;
    };
  }, []);

  function stopPhotoDragListeners() {
    const listeners = dragListenersRef.current;
    if (!listeners) return;
    window.removeEventListener("pointermove", listeners.move);
    window.removeEventListener("pointerup", listeners.up);
    window.removeEventListener("pointercancel", listeners.cancel);
    dragListenersRef.current = null;
  }

  function photoIndexFromPoint(_x: number, y: number) {
    const rows = Array.from(
      document.querySelectorAll<HTMLElement>("[data-photo-index]"),
    );
    let closest: { index: number; distance: number } | null = null;
    for (const row of rows) {
      const rect = row.getBoundingClientRect();
      const index = Number(row.getAttribute("data-photo-index"));
      if (Number.isNaN(index)) continue;
      if (y >= rect.top && y <= rect.bottom) return index;
      const distance = y < rect.top ? rect.top - y : y - rect.bottom;
      if (!closest || distance < closest.distance) {
        closest = { index, distance };
      }
    }
    return closest?.index ?? null;
  }

  function movePhoto(from: number, to: number) {
    const current = photosRef.current;
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= current.length ||
      to >= current.length
    ) {
      return;
    }
    const next = [...current];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChangeRef.current(next);
  }

  function startPhotoDrag(index: number) {
    stopPhotoDragListeners();
    dragIndexRef.current = index;
    overIndexRef.current = index;
    setDragIndex(index);
    setOverIndex(index);
    const move = (event: PointerEvent) => {
      if (dragIndexRef.current === null) return;
      const nextIndex = photoIndexFromPoint(event.clientX, event.clientY);
      if (nextIndex !== null) {
        overIndexRef.current = nextIndex;
        setOverIndex(nextIndex);
      }
    };
    const up = () => {
      stopPhotoDragListeners();
      const from = dragIndexRef.current;
      const to = overIndexRef.current;
      if (from !== null && to !== null) movePhoto(from, to);
      dragIndexRef.current = null;
      overIndexRef.current = null;
      setDragIndex(null);
      setOverIndex(null);
    };
    const cancel = () => {
      stopPhotoDragListeners();
      dragIndexRef.current = null;
      overIndexRef.current = null;
      setDragIndex(null);
      setOverIndex(null);
    };
    dragListenersRef.current = { move, up, cancel };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
  }

  async function upload(fileList: FileList | File[] | null) {
    const files = Array.from(fileList ?? []).filter((file) =>
      ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type),
    );
    if (!files.length) {
      setStatus("Escolha imagens JPG, PNG, WEBP ou GIF.");
      return;
    }
    if (!albumSlug) {
      setStatus("Defina o endereço do álbum antes de enviar fotos.");
      return;
    }
    setBusy(true);
    const added = [...value];
    let uploaded = 0;
    for (const [index, file] of files.entries()) {
      setStatus(`Enviando ${index + 1} de ${files.length}…`);
      const body = new FormData();
      body.set("file", file);
      body.set("folder", "galeria");
      body.set("albumSlug", albumSlug);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const payload = (await response.json()) as { src?: string; error?: string };
      if (!response.ok || !payload.src) {
        setBusy(false);
        onChange(added);
        setStatus(payload.error ?? "Não foi possível enviar uma das fotos.");
        return;
      }
      added.push({
        id: crypto.randomUUID(),
        src: payload.src,
        alt: file.name.replace(/\.[^.]+$/, ""),
        credit: "",
      });
      uploaded += 1;
      onChange([...added]);
    }
    setBusy(false);
    setStatus(
      uploaded === 1 ? "1 foto enviada." : `${uploaded} fotos enviadas.`,
    );
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">{label}</p>
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="rounded-full bg-clay px-4 py-2 text-xs uppercase tracking-[0.14em] disabled:opacity-60"
        >
          Enviar fotos
        </button>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          if (event.currentTarget.contains(event.relatedTarget as Node)) return;
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!busy) void upload(event.dataTransfer.files);
        }}
        className={`rounded-2xl border border-dashed px-4 py-6 text-left text-sm ${
          dragging
            ? "border-gold bg-gold/10 text-bone"
            : "border-gold/25 bg-black/20 text-bone/70"
        } disabled:opacity-60`}
      >
        Arraste várias fotos para cá ou clique para escolher mais de uma imagem
        de uma vez.
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void upload(files);
        }}
      />
      {status ? <p className="text-xs text-gold/80">{status}</p> : null}
      {value.length > 1 ? (
        <p className="text-sm text-bone/50">
          Arraste as fotos para cima ou para baixo para definir a ordem de exibição.
        </p>
      ) : null}
      <div className="grid gap-3">
        {value.map((photo, index) => (
          <div
            key={photo.id || `${photo.src}-${index}`}
            data-photo-index={index}
            className={`grid min-w-0 gap-3 rounded-2xl border p-3 md:grid-cols-[auto_8rem_minmax(0,1fr)_auto] ${
              overIndex === index && dragIndex !== null && dragIndex !== index
                ? "border-gold/60 bg-gold/10"
                : "border-gold/15"
            } ${dragIndex === index ? "opacity-60" : ""}`}
          >
            <button
              type="button"
              aria-label={`Arrastar foto ${index + 1}`}
              className="cursor-grab touch-none self-center rounded-xl p-2 text-bone/45 active:cursor-grabbing"
              onPointerDown={(event) => {
                if (event.pointerType === "mouse" && event.button !== 0) return;
                try {
                  event.currentTarget.setPointerCapture(event.pointerId);
                } catch {
                  // Synthetic pointer events may not support capture.
                }
                startPhotoDrag(index);
              }}
            >
              <GripVertical size={18} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.src}
              alt=""
              className="mx-auto max-h-[16rem] w-full rounded-xl bg-black/30 object-contain md:h-[8rem] md:max-h-[8rem] md:w-[8rem]"
            />
            <div className="grid gap-2">
              <input
                value={photo.alt}
                onChange={(event) => {
                  const next = structuredClone(value);
                  next[index].alt = event.target.value;
                  onChange(next);
                }}
                placeholder="Descrição da foto"
                className={inputClass}
              />
              <input
                value={photo.credit}
                onChange={(event) => {
                  const next = structuredClone(value);
                  next[index].credit = event.target.value;
                  onChange(next);
                }}
                placeholder="Crédito"
                className={inputClass}
              />
            </div>
            <div className="flex flex-col items-start gap-2">
              <button
                type="button"
                onClick={() => onCoverChange(photo.src)}
                className={`text-sm ${photo.src === cover ? "text-gold" : "text-bone/70"}`}
              >
                {photo.src === cover ? "Capa atual" : "Usar como capa"}
              </button>
              <button
                type="button"
                onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
                className="text-sm text-clay"
              >
                Remover
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StringsField({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string[];
  options: { value: string; label: string }[];
  onChange: (value: string[]) => void;
}) {
  const [choice, setChoice] = useState("");
  return (
    <div className="grid gap-3">
      <p className="text-sm">{label}</p>
      {hint ? <p className="text-xs text-bone/45">{hint}</p> : null}
      <div className="flex flex-wrap gap-2">
        <select
          value={choice}
          onChange={(event) => setChoice(event.target.value)}
          className={`${inputClass} md:max-w-md`}
        >
          <option value="">Escolher vídeo</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            if (!choice || value.includes(choice)) return;
            onChange([...value, choice]);
            setChoice("");
          }}
          className="rounded-full border border-gold/30 px-4 py-2 text-xs uppercase tracking-[0.14em]"
        >
          Adicionar
        </button>
      </div>
      <div className="grid gap-2">
        {value.map((entry) => {
          const option = options.find((item) => item.value === entry);
          return (
            <div
              key={entry}
              className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-gold/15 px-4 py-3 text-sm"
            >
              <span className="min-w-0 break-words">{option?.label ?? entry}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((item) => item !== entry))}
                className="text-clay"
              >
                Remover
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
