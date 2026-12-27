import type { FormMark } from "@/lib/forms";

export function ReleaseMarks({
  forms,
  marks,
  className = "",
  dancer = false,
}: {
  forms?: string[];
  marks?: FormMark[];
  className?: string;
  dancer?: boolean;
}) {
  const dancerKey = className.includes("hero-espetaculo")
    ? "espetaculo"
    : "sobre";
  const items =
    marks ??
    (forms ?? []).map((name) => ({
      name,
      position: undefined,
      opacity: undefined,
    }));

  return (
    <div
      className={`release-marks marks-${items.length} ${className}`}
      aria-hidden="true"
    >
      {items.map((item, index) => (
        <img
          key={`${item.name}-${item.position ?? "auto"}-${index}`}
          src={`/brand/formas/${item.name}.webp`}
          alt=""
          className={`mark mark-${item.name}${item.position ? ` mark-placed mark-pos-${item.position}` : ""}`}
          style={item.opacity !== undefined ? { opacity: item.opacity } : undefined}
        />
      ))}
      {dancer ? (
        <>
          <img
            src="/brand/dancarina-amarelo.webp"
            alt=""
            className={`mark mark-dancer-${dancerKey} dancer-${dancerKey}-orange`}
          />
          <img
            src="/brand/dancarina-marrom.fw.webp"
            alt=""
            className={`mark mark-dancer-${dancerKey} dancer-${dancerKey}-brown`}
          />
        </>
      ) : null}
    </div>
  );
}

export function PageHero({
  kicker,
  title,
  text,
  forms,
  marks,
  marksClassName = "",
  dancer = false,
}: {
  kicker: string;
  title: string;
  text?: string;
  forms?: string[];
  marks?: FormMark[];
  marksClassName?: string;
  dancer?: boolean;
}) {
  return (
    <section
      className={`release-title grain relative overflow-hidden px-5 py-16 md:py-24${dancer ? " hero-with-dancer" : ""}`}
    >
      <ReleaseMarks
        forms={forms}
        marks={marks}
        className={marksClassName}
        dancer={dancer}
      />
      <div className="relative z-10 mx-auto max-w-6xl">
        <p className="kicker">{kicker}</p>
        <h1 className="font-display mt-4 max-w-3xl text-4xl leading-[1.05] md:text-6xl">
          {title}
        </h1>
        {text ? (
          <p className="release-lead mt-6 max-w-2xl text-base leading-relaxed md:text-lg">
            {text}
          </p>
        ) : null}
      </div>
    </section>
  );
}
