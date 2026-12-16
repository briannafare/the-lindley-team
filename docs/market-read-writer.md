# Writing the monthly Portland Market Read

The cloud task "Lindley · Market Read writer" follows this page on the 17th and the 20th of every month.
One issue per month covers the previous month's RMLS numbers for the Portland metro. It goes on the site at
/market-read/YYYY-MM, and the next morning n8n ("Lindley · Market Read sender + site watchdog") emails it to every
subscriber. The email is built from the same file, so writing the file is the whole job. Never email anyone yourself.

## 1. Is it already done?
The data month is last month (written on 2027-01-17, it is `2026-12`). If `content/market-read/<data month>.md`
already exists on `main`, or `git ls-remote origin "claude/market-read-<data month>"` shows a branch, stop and report
"already done".

## 2. Find the RMLS report
RMLS posts its Market Action reports as `https://www.rmlsweb.com/v2/public2/loadfile.asp?id=<n>`, and the ids
count up. Read the `source:` id in the newest issue under `content/market-read/` and try ids above it, one at a
time, up to 80 above it. Send a browser User-Agent. For each PDF, run `pdftotext -l 1` and keep the one whose
first page says **Portland Metro** and **<Month YYYY> Reporting Period** for the data month. "All Areas" and the
other regions are different reports. If none is there yet, RMLS hasn't published: stop, commit nothing, and report
that. The run on the 20th tries again, and the watchdog texts Bri and David on the 22nd if the issue is still missing.

## 3. Write the issue
Read these first, from the brain repo (cloned beside this one):
- `systems/drafter-card.md`, then `notes/lindley-team-style-sheet.md`
- `systems/tone-library/INDEX.md`: pick two voices for warmth and wit and read their "Why it works"
- the newest issue in `content/market-read/` in full. It is the model for shape, length and tone.

Then write `content/market-read/<data month>.md` with the same frontmatter fields as the model: `title`,
`description`, `published` (today, YYYY-MM-DD), `source` (the report URL), `subject` (the email subject) and
`preview` (one sentence for the inbox preview). Body rules:
- Every number comes from the report. Name what each number counts ("1,228 homes sold and closed", never a bare
  "1,228"). Give the year-over-year change the report gives. Check every figure against the PDF text before you
  commit.
- Same sections as the model: an opening with a take on the month, the metro-wide numbers, what they mean for a
  buyer and for a seller, then the area list, the close that links `[send us its name](/contact)`, the sign-off
  "David and Bri", and a last line `Source: [RMLS Market Action Report, Portland Metro, <Month YYYY> Reporting Period](<url>)`.
- 500 to 900 words. No em dashes. No interest rates, rate quotes or predictions. No hashtags. Don't say how the
  issue was made, and don't mention earlier issues' performance.
- Name the noun every time (the style sheet's top rule). Warm and a little funny, like the model, never a data
  dump.

Scrub it: `python3 <brain>/systems/content-engine/scan_tells.py <file>` and fix what it flags. Then run
`python3 scripts/check-data-update.py content/market-read/<data month>.md`. It must print `ok`.

## 4. Publish it
Commit only that one file to a branch named exactly `claude/market-read-<data month>` and push it. The GitHub
Action "Data updates" checks the file again, merges it into `main`, and Vercel deploys it. About five minutes after
the push, `https://thelindleyteam.com/api/freshness` should show `marketRead.month` as the data month. Report what
you published (title, the report id, and three of the headline numbers) or exactly why you stopped.
