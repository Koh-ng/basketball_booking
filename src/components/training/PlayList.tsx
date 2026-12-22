"use client";

import { useState } from "react";
import { CardLink } from "@/components/training/CardLink";
import { Choice } from "@/components/training/Choice";
import { KIND_LABEL, type Play } from "@/content/training/plays";

type Item = Pick<Play, "slug" | "size" | "kind" | "title" | "lesson">;

const SIZES = [2, 3, 4] as const;
const KINDS = ["attack", "defense"] as const;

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
            <CardLink href={`/training/plays/${p.slug}`} title={p.title} text={p.lesson} />
          </li>
        ))}
      </ul>
    </div>
  );
}
