import { Flag, HelpCircle, MapPin, Sun, Wind } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DICTS } from "@/lib/dict";

/* Información fija de la playa: se genera en el HTML para que Google la lea sin esperar a los datos */
type Part = "beach" | "winds" | "flags" | "uv" | "faq";
export default function Guide({ lang, parts = ["beach", "winds", "flags", "uv", "faq"], top = "pt-12" }: { lang: Lang; parts?: Part[]; top?: string }) {
  const has = (x: Part) => parts.includes(x);
  const g = DICTS[lang].guide;
  const card = "rounded-3xl border border-white/10 bg-white/5 p-5";
  const h2 = "flex items-center gap-2 text-2xl font-bold";
  return (
    <div className={`mx-auto grid max-w-3xl gap-6 px-4 ${top}`}>
      {has("beach") && (
      <section className={card} aria-labelledby="g-beach">
        <h2 id="g-beach" className={h2}>
          <MapPin width={22} height={22} aria-hidden className="text-amber-300" /> {g.beachTitle}
        </h2>
        {g.beach.map((p, i) => (
          <p key={i} className="mt-3 leading-relaxed text-sky-50">{p}</p>
        ))}
      </section>
      )}

      {has("winds") && (
      <section className={card} aria-labelledby="g-winds">
        <h2 id="g-winds" className={h2}>
          <Wind width={22} height={22} aria-hidden className="text-sky-300" /> {g.windsTitle}
        </h2>
        <p className="mt-3 leading-relaxed text-sky-50">{g.windsIntro}</p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {g.windList.map((w) => (
            <div key={w.n} className="rounded-2xl bg-white/5 p-4">
              <dt className="font-bold">{w.n}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-sky-100">{w.d}</dd>
            </div>
          ))}
        </dl>
      </section>
      )}

      {(has("flags") || has("uv")) && (
      <div className="grid gap-6 sm:grid-cols-2">
        {has("flags") && (
        <section className={card} aria-labelledby="g-flags">
          <h2 id="g-flags" className={h2}>
            <Flag width={22} height={22} aria-hidden className="text-rose-300" /> {g.flagsTitle}
          </h2>
          <ul className="mt-3 grid gap-3">
            {g.flags.map((f) => (
              <li key={f.n} className="flex gap-3">
                <span aria-hidden className="mt-1 h-5 w-7 shrink-0 rounded-sm shadow" style={{ background: f.c }} />
                <span className="text-sm leading-relaxed">
                  <b>{f.n}.</b> <span className="text-sky-100">{f.d}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-sky-200">{g.flagsNote}</p>
        </section>
        )}

        {has("uv") && (
        <section className={card} aria-labelledby="g-uv">
          <h2 id="g-uv" className={h2}>
            <Sun width={22} height={22} aria-hidden className="text-amber-300" /> {g.uvTitle}
          </h2>
          <ul className="mt-3 grid gap-2">
            {g.uv.map((u, i) => (
              <li key={u.r} className="flex gap-3 text-sm">
                <span
                  className="w-12 shrink-0 rounded-md py-0.5 text-center font-bold text-[#0a2a4f]"
                  style={{ background: ["#86efac", "#fde047", "#fdba74", "#fb7185", "#c084fc"][i] }}
                >
                  {u.r}
                </span>
                <span className="leading-relaxed">
                  <b>{u.n}.</b> <span className="text-sky-100">{u.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
        )}
      </div>
      )}

      {has("faq") && (
      <section className={card} aria-labelledby="g-faq">
        <h2 id="g-faq" className={h2}>
          <HelpCircle width={22} height={22} aria-hidden className="text-sky-300" /> {g.faqTitle}
        </h2>
        <div className="mt-3 divide-y divide-white/10">
          {g.faq.map((f, i) => (
            <details key={i} className="group py-3" open={i === 0}>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-semibold focus-visible:outline-3 focus-visible:outline-orange-400">
                <h3>{f.q}</h3>
                <span aria-hidden className="text-xl text-sky-300 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-1 leading-relaxed text-sky-100">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      )}
    </div>
  );
}
