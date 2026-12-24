"use client";

import { useState } from "react";
import { markTransferredAction } from "@/app/memberActions";
import { Icon } from "./Icon";
import { btnPlain, btnPrimary } from "./ui";

export type BankLink = { label: string; href: string; logo: string; color: string };

/** Mở app ngân hàng và báo đã chuyển. */
export function PayActions({ eventId, banks }: { eventId: number; banks: BankLink[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex gap-2.5">
        {banks.length > 0 && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className={`flex-1 ${btnPlain}`}
          >
            <Icon name="landmark" />
            Mở app bank
          </button>
        )}
        <form action={markTransferredAction} className="flex-1">
          <input type="hidden" name="eventId" value={eventId} />
          <button className={`w-full ${btnPrimary}`}>Đã chuyển</button>
        </form>
      </div>
      {open && (
        <div className="mt-2.5 grid animate-rise grid-cols-2 gap-2">
          {banks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 items-center gap-2.5 rounded-xl border border-ink/15 bg-white px-3 text-[14px] font-bold text-ink transition active:scale-[0.97]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={l.logo}
                alt=""
                className="size-6 shrink-0 rounded-full border border-ink/10 object-contain"
              />
              {l.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
