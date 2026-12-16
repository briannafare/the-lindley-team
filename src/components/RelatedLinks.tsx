import Link from "next/link";
import type { RelatedLink } from "@/lib/related-links";

// Same look as the neighborhood pages' "Relevant Loans" list.
export default function RelatedLinks({ title = "Keep reading", links }: { title?: string; links?: RelatedLink[] }) {
  if (!links?.length) return null;
  return (
    <section className="py-16 border-t border-border">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-8">
          <h2 className="text-[0.68rem] font-bold tracking-[0.2em] uppercase text-ink-light">{title}</h2>
          <div className="max-w-[720px] grid grid-cols-1 sm:grid-cols-2 gap-3">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center justify-between gap-4 py-4 px-5 border border-border rounded-xl hover:border-ink transition-colors group"
              >
                <span className="font-display text-[0.9rem] font-semibold text-ink">{l.label}</span>
                <span className="text-ink-light group-hover:text-ink transition-colors" aria-hidden>→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
