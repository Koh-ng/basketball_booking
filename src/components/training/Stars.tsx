import type { Star } from "@/content/training/positions";

const LINK = "underline decoration-ink/25 underline-offset-2";

/** Cầu thủ NBA tiêu biểu của một vị trí, kèm avatar và nguồn ảnh. */
export function Stars({ stars }: { stars: Star[] }) {
  const credits = stars.flatMap(({ id, name, photo }) => (photo ? [{ id, name, photo }] : []));
  return (
    <>
      <ul className="rounded-2xl border border-ink/8 bg-white px-3.5">
        {stars.map((s) => (
          <li key={s.id} className="flex items-center gap-3 border-b border-ink/6 py-3 last:border-b-0">
            {s.photo ? (
              // eslint-disable-next-line @next/next/no-img-element -- ảnh đã thu nhỏ sẵn, vài KB
              <img
                src={`/training/players/${s.id}.webp`}
                alt=""
                width={56}
                height={56}
                loading="lazy"
                className="size-14 shrink-0 rounded-full bg-ink/6 object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[17px] font-extrabold text-brand-dark"
              >
                {s.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")}
              </span>
            )}
            <div className="min-w-0">
              <h3 className="text-[14.5px] font-extrabold text-ink">
                {s.name}{" "}
                {s.legend && (
                  <span className="ml-0.5 inline-block rounded-full bg-brand-soft px-2 py-0.5 align-middle text-[11px] font-bold text-brand-dark">
                    Huyền thoại
                  </span>
                )}
              </h3>
              <p className="mt-0.5 text-[13.5px] leading-relaxed font-semibold text-ink/75">
                {s.watch}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-1.5 px-1 text-[11.5px] leading-relaxed font-semibold text-ink/50">
        Ảnh từ Wikimedia Commons, đã cắt:{" "}
        {credits.map((s, i) => (
          <span key={s.id}>
            {i > 0 && "; "}
            <a href={s.photo.source} target="_blank" rel="noopener noreferrer" className={LINK}>
              {s.name}
            </a>
            , {s.photo.by} (
            {s.photo.licenseUrl ? (
              <a href={s.photo.licenseUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
                {s.photo.license}
              </a>
            ) : (
              s.photo.license
            )}
            )
          </span>
        ))}
        .
      </p>
    </>
  );
}
