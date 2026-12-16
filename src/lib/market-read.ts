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
        html: marked.parse(raw.slice(fm[0].length).trim(), { async: false }) as string,
      };
    });
}
