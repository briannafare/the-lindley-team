"""Gate for branches that update site data without a person reviewing them (cloud Market Read
writer, yearly loan-limit and tax-year refresh). Run by .github/workflows/data-updates.yml.
    python3 scripts/check-data-update.py <changed file>...
Fails unless every changed file is an allowed data file and each one is well formed."""
import re, sys

ISSUE = re.compile(r"^content/market-read/(\d{4})-(\d{2})\.md$")
errors = []
for f in sys.argv[1:]:
    if ISSUE.match(f):
        s = open(f).read()
        fm = re.match(r"^---\n(.*?)\n---\n(.*)$", s, re.S)
        if not fm:
            errors.append(f"{f}: no frontmatter"); continue
        meta = dict(re.findall(r'^(\w+):\s*"(.*)"\s*$', fm.group(1), re.M))
        for k in ("title", "description", "published", "source", "subject", "preview"):
            if not meta.get(k): errors.append(f"{f}: frontmatter needs {k}")
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", meta.get("published", "")): errors.append(f"{f}: published must be YYYY-MM-DD")
        if "rmlsweb.com" not in meta.get("source", ""): errors.append(f"{f}: source must be the RMLS report")
        body = fm.group(2)
        if "—" in s: errors.append(f"{f}: em dash")
        if "Source: " not in body: errors.append(f"{f}: body needs a Source: line")
        if not 250 <= len(body.split()) <= 1200: errors.append(f"{f}: body is {len(body.split())} words")
        if re.search(r"\d\.\d+% (APR|interest rate)|rates? (are|is) (now )?\d", body, re.I): errors.append(f"{f}: mentions an interest rate")
        if re.search(r"\{\{|\}\}|TODO|lorem", body, re.I): errors.append(f"{f}: placeholder text")
    elif f == "src/lib/loan-limits.ts":
        s = open(f).read()
        for k in ("year:", "effective:", "conforming:", "fha:", "prior:", "sources:"):
            if k not in s: errors.append(f"{f}: missing {k}")
        if not re.findall(r'"\$\d{3},\d{3}"', s): errors.append(f"{f}: limits must be dollar strings like \"$855,400\"")
    elif f == "src/lib/calculators/tax-deduction.ts":
        s = open(f).read()
        y = re.search(r"export const TAX_YEAR = (\d{4});", s)
        if not y: errors.append(f"{f}: TAX_YEAR missing")
        for k in ("STANDARD_DEDUCTION", "MORTGAGE_CAP", "SALT_RULES", "BRACKETS"):
            if k not in s: errors.append(f"{f}: missing {k}")
    else:
        errors.append(f"{f}: not an auto-merge data file")
if not sys.argv[1:]:
    errors.append("no changed files")
print("\n".join(errors) or "ok: " + ", ".join(sys.argv[1:]))
sys.exit(1 if errors else 0)
