"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { voteAction } from "@/app/actions";
import { Icon } from "./Icon";
import { guestLabel } from "./StatusText";
import { field, hint, label } from "./ui";

export type MyVote = {
  memberId: number;
  name: string;
  going: boolean | null;
  guests: number;
  guestNames: string | null;
};

type OptimisticVote = {
  going: boolean;
  guests: number;
  guestNames: string | null;
};

const MAX_GUESTS = 5;
const voteBtn =
  "flex min-h-[54px] cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] text-[16px] font-extrabold transition active:scale-[0.97]";
const stepBtn =
  "flex size-11 cursor-pointer items-center justify-center text-ink disabled:cursor-default disabled:opacity-30";

export function VotePanel({
  eventId,
  me,
  locked,
  lockedMessage,
  deadlineLabel,
}: {
  eventId: number;
  me: MyVote;
  locked: boolean;
  /** Lý do khoá vote, hiện cho thành viên khi `locked`. */
  lockedMessage?: string | null;
  /** Hạn chốt vote, VD "12h trưa Thứ năm 16/07" — hiện khi vote còn mở. */
  deadlineLabel?: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Hiển thị vote ngay khi bấm, không chờ server trả lời
  const [optimistic, applyVote] = useOptimistic(
    me,
    (state: MyVote, v: OptimisticVote): MyVote => ({ ...state, ...v }),
  );
  const { going, guests, guestNames } = optimistic;

  const vote = (
    nextGoing: boolean,
    nextGuests: number = 0,
    nextNames: string | null = null,
  ) => {
    const names = nextGuests > 0 ? nextNames : null;
    setError(null);
    startTransition(async () => {
      applyVote({ going: nextGoing, guests: nextGuests, guestNames: names });
      const res = await voteAction(eventId, me.memberId, nextGoing, nextGuests, names);
      if (!res.ok) setError(res.error ?? "Có lỗi xảy ra");
    });
  };

  if (locked) {
    return (
      <div>
        <p className="flex items-center gap-2 text-[15px] font-bold text-ink">
          {going && <Icon name="check" className="text-success" />}
          {going === null
            ? `${me.name} chưa vote buổi này`
            : going
              ? `${me.name} đã vote đi${guests > 0 ? ` (${guestLabel(optimistic)})` : ""}`
              : `${me.name} đã vote không đi`}
        </p>
        {lockedMessage && <p className={`mt-1 ${hint}`}>{lockedMessage}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          aria-pressed={going === true}
          onClick={() => vote(true, guests, guestNames)}
          className={`${voteBtn} ${
            going === true
              ? "border-success bg-success-bg text-success"
              : "border-ink/20 bg-white text-ink hover:bg-ink/4"
          }`}
        >
          {going === true && <Icon name="check" />}
          Đi
        </button>
        <button
          type="button"
          aria-pressed={going === false}
          onClick={() => vote(false)}
          className={`${voteBtn} ${
            going === false
              ? "border-ink bg-ink/8 text-ink"
              : "border-ink/20 bg-white text-ink hover:bg-ink/4"
          }`}
        >
          {going === false && <Icon name="check" />}
          Không đi
        </button>
      </div>

      {going === true && (
        <div className="mt-2.5 animate-rise">
          <div className="flex min-h-12 items-center justify-between gap-3">
            <span className="text-[15px] font-bold text-ink">Dẫn thêm khách</span>
            <div className="flex items-center rounded-xl border border-ink/20 bg-white">
              <button
                type="button"
                aria-label="Bớt một khách"
                disabled={guests === 0}
                onClick={() => vote(true, guests - 1, guestNames)}
                className={stepBtn}
              >
                <Icon name="minus" size={18} />
              </button>
              <span
                aria-live="polite"
                className="w-6 text-center text-[16px] font-extrabold tabular-nums"
              >
                {guests}
              </span>
              <button
                type="button"
                aria-label="Thêm một khách"
                disabled={guests >= MAX_GUESTS}
                onClick={() => vote(true, guests + 1, guestNames)}
                className={stepBtn}
              >
                <Icon name="plus" size={18} />
              </button>
            </div>
          </div>
          {guests > 0 && (
            <div className="mt-2 animate-rise">
              <label htmlFor={`guests-${eventId}`} className={label}>
                Tên khách <span className="font-medium text-ink/65">(không bắt buộc)</span>
              </label>
              <input
                id={`guests-${eventId}`}
                type="text"
                key={me.memberId}
                defaultValue={guestNames ?? ""}
                placeholder="VD: Tuấn, Minh"
                className={field}
                onBlur={(e) => {
                  const v = e.target.value.trim() || null;
                  if (v !== guestNames) vote(true, guests, v);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 animate-rise text-[14px] font-bold text-danger">
          {error}
        </p>
      )}

      <p className={`mt-2.5 ${hint}`}>
        {pending ? "Đang lưu…" : `Bạn đang vote với tên ${me.name}.`}{" "}
        <Link
          href={`/login?next=${encodeURIComponent(`/events/${eventId}`)}`}
          className="font-bold text-ink underline decoration-ink/30 underline-offset-2"
        >
          Đổi người
        </Link>
        {deadlineLabel && (
          <span className="mt-0.5 block">
            Khoá vote {deadlineLabel}. Vote đi mà không đi vẫn tính tiền.
          </span>
        )}
      </p>
    </div>
  );
}
