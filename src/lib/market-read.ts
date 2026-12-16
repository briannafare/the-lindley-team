import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

// Monthly Portland Market Read issues: content/market-read/YYYY-MM.md, newest first.
// Frontmatter: title, description, published (YYYY-MM-DD), source (RMLS report URL).
const DIR = path.join(process.cwd(), "content", "market-read");
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export type MarketReadIssue = {
  month: string; // 2026-11
  label: string; // November 2026
  title: string;
  description: string;
  published: string;
  source: string;
  subject: string;
  preview: string;
  md: string; // body markdown, as written for the web page
  html: string;
};

export function getIssues(): MarketReadIssue[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => /^\d{4}-\d{2}\.md$/.test(f))
    .sort()
    .reverse()
    .map((f) => {
      const raw = fs.readFileSync(path.join(DIR, f), "utf8");
      const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
      if (!fm) throw new Error(`${f}: missing frontmatter`);
      const meta: Record<string, string> = {};
      for (const line of fm[1].split("\n")) {
        const m = line.match(/^(\w+):\s*"?(.*?)"?\s*$/);
        if (m) meta[m[1]] = m[2];
      }
      const month = f.slice(0, 7);
      const [y, mo] = month.split("-");
      return {
        month,
        label: `${MONTHS[Number(mo) - 1]} ${y}`,
        title: meta.title,
        description: meta.description,
        published: meta.published,
        source: meta.source,
        subject: meta.subject || meta.title,
        preview: meta.preview || meta.description,
        md: raw.slice(fm[0].length).trim(),
        html: marked.parse(raw.slice(fm[0].length).trim(), { async: false }) as string,
      };
    });
}

// The email version of an issue, sent by the n8n "Lindley · Market Read + site watchdog" workflow.
// %%FIRST_NAME%% is replaced per subscriber by the sender. On the web the close links to /contact;
// in the email, readers just reply.
export function issueEmail(i: MarketReadIssue): string {
  const SANS = "Inter,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
  const url = `https://thelindleyteam.com/market-read/${i.month}`;
  let md = i.md.replace("[send us its name](/contact)", "reply with its name");
  const src = md.match(/^Source: (.+)$/m);
  md = md.replace(/^Source: .+$/m, "").trim();
  const body = (marked.parse("Hi %%FIRST_NAME%%,\n\n" + md, { async: false }) as string)
    .replace(/<(p|li)>/g, `<$1 style="margin:0 0 16px;font-family:${SANS};font-size:16px;line-height:1.6;color:#111111;">`)
    .replace(/<ul>/g, '<ul style="padding-left:20px;margin:0 0 18px;">')
    .replace(/href="\//g, 'href="https://thelindleyteam.com/');
  const small = (t: string) => `<p style="margin:0 0 10px;font-family:${SANS};font-size:12px;line-height:1.5;color:#5A5A5A;">${t}</p>`;
  const source = src ? (marked.parseInline(src[1], { async: false }) as string) : "";
  return (
    '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    `<title>${i.subject}</title></head><body style="margin:0;padding:0;background:#FEFEFD;">` +
    `<div style="display:none;max-height:0;overflow:hidden;">${i.preview}</div>` +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FEFEFD;"><tr><td align="center" style="padding:32px 16px;">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;text-align:left;">' +
    "<tr><td style=\"padding-bottom:6px;font-family:Fraunces,Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#111111;\">The Portland Market Read</td></tr>" +
    '<tr><td style="padding-bottom:26px;"><div style="height:3px;width:56px;background:#EF4434;"></div></td></tr>' +
    `<tr><td>${body}</td></tr>` +
    '<tr><td style="padding-top:26px;border-top:1px solid #E6E6E2;">' +
    small(`Read this issue on the web: <a href="${url}" style="color:#5A5A5A;">${url.replace("https://", "")}</a>`) +
    (source ? small("Data: " + source) : "") +
    small("If you'd rather not get these, reply and say so. We'll take you off.") +
    small("Movement Mortgage, LLC, NMLS #39179. David Chandler NMLS #265974. Brianna Lindley NMLS #1367416. Equal Housing Lender. Not a commitment to lend.") +
    "</td></tr></table></td></tr></table></body></html>"
  );
}
