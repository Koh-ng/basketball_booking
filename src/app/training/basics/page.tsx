import Link from "next/link";
import { PageHeader } from "@/components/training/PageHeader";
import { RULE_GROUPS, TERM_GROUPS } from "@/content/training/basics";

export const metadata = {
  title: "Nhập môn — Bóng Rổ Chủ Nhật",
};

export default function BasicsPage() {
  return (
    <div>
      <PageHeader
        back={{ href: "/training", label: "Training" }}
        title="Nhập môn"
        text="Đọc phần luật trước buổi đầu tiên. Phần từ ngữ thì xem lại khi nghe từ lạ trên sân."
      />

      {RULE_GROUPS.map((g) => (
        <section key={g.title} className="mb-6">
          <h2 className="text-[16px] font-extrabold text-ink">{g.title}</h2>
          <p className="mb-2 text-[13px] font-semibold text-ink/60">{g.note}</p>
          <div className="rounded-2xl border border-ink/8 bg-white px-4">
            {g.rules.map((r) => (
              <div key={r.name} className="border-b border-ink/6 py-3.5 last:border-b-0">
                <h3 className="text-[14.5px] font-extrabold text-ink">{r.name}</h3>
                <p className="mt-0.5 text-[13.5px] leading-relaxed font-semibold text-ink/75">
                  {r.text}
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed font-semibold text-ink/60">
                  <b className="font-extrabold">Ví dụ:</b> {r.example}
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}

      {TERM_GROUPS.map((g) => (
        <section key={g.title} className="mb-6">
          <h2 className="mb-2 text-[16px] font-extrabold text-ink">Từ hay nghe: {g.title.toLowerCase()}</h2>
          <dl className="rounded-2xl border border-ink/8 bg-white px-4">
            {g.terms.map((t) => (
              <div key={t.name} className="border-b border-ink/6 py-3 last:border-b-0">
                <dt className="text-[14.5px] font-extrabold text-ink">{t.name}</dt>
                <dd className="mt-0.5 text-[13.5px] leading-relaxed font-semibold text-ink/75">
                  {t.text}
                  {t.play && (
                    <Link
                      href={`/training/plays/${t.play}`}
                      className="mt-1 block py-1 font-bold text-brand-dark underline decoration-brand/30 underline-offset-2"
                    >
                      Xem sơ đồ {t.name}
                    </Link>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
