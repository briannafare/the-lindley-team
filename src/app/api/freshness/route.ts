import { NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { LOAN_LIMITS } from "@/lib/loan-limits";
import { TAX_YEAR } from "@/lib/calculators/tax-deduction";
import { getIssues, issueEmail } from "@/lib/market-read";

// What the daily n8n watchdog ("Lindley · Market Read + site watchdog") reads: the dated facts that
// go stale on a calendar, plus the email for the newest Market Read issue. Public, nothing secret.
export const revalidate = 600;

export async function GET() {
  const [latest] = getIssues();
  const post = await client
    .fetch<{ slug: string; publishedAt: string } | null>(
      `*[_type=="post" && !(_id in path("drafts.**")) && defined(publishedAt)] | order(publishedAt desc)[0]{"slug": slug.current, publishedAt}`,
    )
    .catch(() => null);
  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    loanLimitsYear: LOAN_LIMITS.year,
    taxYear: TAX_YEAR,
    latestPost: post,
    marketRead: latest
      ? {
          month: latest.month,
          label: latest.label,
          title: latest.title,
          published: latest.published,
          subject: latest.subject,
          preview: latest.preview,
          url: `https://thelindleyteam.com/market-read/${latest.month}`,
          emailHtml: issueEmail(latest),
        }
      : null,
  });
}
