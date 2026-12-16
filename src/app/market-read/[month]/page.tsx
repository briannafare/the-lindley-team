import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { PROSE } from "@/components/article/AiSearchArticle";
import { getIssues } from "@/lib/market-read";

export function generateStaticParams() {
  return getIssues().map((i) => ({ month: i.month }));
}

export function generateMetadata({ params }: { params: { month: string } }): Metadata {
  const i = getIssues().find((x) => x.month === params.month);
  if (!i) return {};
  return {
    title: `${i.title} | Portland Market Read, ${i.label}`,
    description: i.description,
    alternates: { canonical: `https://thelindleyteam.com/market-read/${i.month}` },
  };
}

export default function IssuePage({ params }: { params: { month: string } }) {
  const i = getIssues().find((x) => x.month === params.month);
  if (!i) notFound();
  const ld = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: i.title,
    description: i.description,
    datePublished: i.published,
    mainEntityOfPage: `https://thelindleyteam.com/market-read/${i.month}`,
    author: { "@type": "Organization", name: "The ChandlerLindley Team", "@id": "https://thelindleyteam.com/#lindleyteam" },
    isBasedOn: { "@type": "Dataset", name: `RMLS Market Action Report, Portland Metro, ${i.label}`, url: i.source },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Nav />
      <main className="bg-paper pt-[clamp(24px,5vh,56px)] pb-[clamp(56px,8vw,120px)]">
        <article className="max-w-[720px] mx-auto px-5 lg:px-[54px]">
          <Link href="/market-read" className="text-[0.68rem] font-bold tracking-[0.2em] uppercase text-ink-light hover:text-ink">
            ← The Portland Market Read
          </Link>
          <p className="mt-6 text-[0.72rem] font-bold tracking-[0.2em] uppercase text-ink-light">Portland housing market, {i.label}</p>
          <h1 className="font-serif font-semibold text-[clamp(32px,5vw,52px)] leading-[1] tracking-[-0.02em] mt-3 mb-8">{i.title}</h1>
          <div className={PROSE} dangerouslySetInnerHTML={{ __html: i.html }} />
          <p className="mt-10">
            <Link href="/market-read#signup" className="underline">Get the next issue by email</Link>
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
