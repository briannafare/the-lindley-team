// Loan limits for the Portland-Vancouver-Hillsboro metro (Clackamas, Columbia, Multnomah,
// Washington, Yamhill, Clark and Skamania counties). Update once a year, when FHFA and HUD
// publish the next year's limits (late November). Every page that quotes a limit reads this file.
export const LOAN_LIMITS = {
  year: 2027,
  effective: "January 1, 2027",
  conforming: "$855,400", // FHFA baseline, one unit; the Portland metro sits at the baseline
  fha: "$711,850", // HUD, one unit, Portland-Vancouver-Hillsboro MSA
  prior: { year: 2026, conforming: "$832,750", fha: "$701,500" },
  sources: {
    conforming: "https://www.fhfa.gov/news/news-release/fhfa-announces-conforming-loan-limit-for-2027",
    fha: "https://www.hud.gov/pub/chums/cy2027-forward-limits.txt",
  },
} as const;
