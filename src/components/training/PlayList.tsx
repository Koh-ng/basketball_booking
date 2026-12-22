"use client";

import Link from "next/link";
import { useState } from "react";
import { KIND_LABEL, type Play } from "@/content/training/plays";

type Item = Pick<Play, "slug" | "size" | "kind" | "title" | "lesson">;

const SIZES = [2, 3, 4] as const;
const KINDS = ["attack", "defense"] as const;

function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-11 flex-1 rounded-xl border text-[13.5px] font-extrabold transition active:scale-95 ${
        active
          ? "border-brand-dark bg-brand-dark text-white"
          : "border-ink/10 bg-white text-ink/65 hover:bg-ink/4"
      }`}
    >
      {children}
    </button>
  );
}

export function PlayList({ plays }: { plays: Item[] }) {
  const [size, setSize] = useState<Play["size"]>(2);
  const [kind, setKind] = useState<Play["kind"]>("attack");
  const shown = plays.filter((p) => p.size === size && p.kind === kind);

  return (
    <div>
      <div role="group" aria-label="Số người" className="flex gap-2">
        {SIZES.map((s) => (
          <Choice key={s} active={s === size} onClick={() => setSize(s)}>
            {s}vs{s}
          </Choice>
        ))}
      </div>
      <div role="group" aria-label="Công hoặc thủ" className="mt-2 flex gap-2">
        {KINDS.map((k) => (
          <Choice key={k} active={k === kind} onClick={() => setKind(k)}>
            {KIND_LABEL[k]}
          </Choice>
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-2.5">
        {shown.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/training/plays/${p.slug}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white p-4 transition hover:border-brand/40 active:scale-[0.99]"
            >
              <span className="min-w-0">
                <span className="block text-[14.5px] font-extrabold text-ink">{p.title}</span>
                <span className="mt-0.5 block text-[13px] font-semibold text-ink/60">
                  {p.lesson}
                </span>
              </span>
              <span aria-hidden="true" className="text-[18px] font-bold text-ink/35">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
