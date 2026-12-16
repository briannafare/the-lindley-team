// Where each kind of page points next: service pages, guides, compare pages and calculators
// link to each other so nothing is orphaned (SEO review, 2026-12-16). Edit here, not in pages.
export type RelatedLink = { href: string; label: string };

const L = {
  preapproval: { href: "/blog/mortgage-preapproval", label: "What a pre-approval actually checks" },
  closingCosts: { href: "/blog/closing-costs-portland-who-pays", label: "Who pays closing costs in Portland" },
  rateVsPayment: { href: "/compare/payment-vs-rate", label: "Rate or monthly payment: which to focus on" },
  affordability: { href: "/calculators/affordability", label: "How much house can I afford? (calculator)" },
  cashToClose: { href: "/calculators/cash-to-close", label: "Cash to close calculator" },
  payment: { href: "/calculator", label: "Monthly payment calculator" },
  firstTime: { href: "/first-time-buyer", label: "First-time home buyer loans and programs" },
  refiNow: { href: "/blog/should-i-refinance-right-now", label: "Should I refinance right now?" },
  refiWorth: { href: "/blog/mortgage-refinance-rates-worth-it", label: "When a lower refinance rate still loses money" },
  refi15: { href: "/blog/refinance-15-year-vs-extra-payments", label: "15-year refinance or extra payments?" },
  debtConsol: { href: "/calculators/debt-consolidation", label: "Debt consolidation refinance calculator" },
  cltv: { href: "/calculators/cltv", label: "Combined loan-to-value (CLTV) calculator" },
  afterDivorce: { href: "/blog/mortgage-after-divorce", label: "How soon after a divorce can I get a mortgage?" },
  cdlpPlanning: { href: "/blog/divorce-mortgage-planning-cdlp", label: "The biggest misunderstanding in divorce mortgage planning" },
  rpdr: { href: "/blog/cdlp-real-property-detail-report", label: "What a Real Property Detail Report shows in a divorce" },
  divorceCredit: { href: "/blog/financial-fallout-divorce-credit", label: "How divorce affects your credit" },
  fhaVsConv: { href: "/blog/fha-vs-conventional", label: "FHA or conventional: which loan is right for me?" },
  govGuide: { href: "/blog/government-home-loans-guide", label: "FHA, VA and USDA loans explained" },
  govPick: { href: "/blog/government-home-loans-guide-2", label: "FHA, VA or USDA: which fits you?" },
  creditScore: { href: "/blog/credit-score-to-buy-a-house-oregon", label: "What credit score you need to buy in Oregon" },
  dti: { href: "/blog/debt-to-income-ratio", label: "Debt-to-income ratio, explained" },
  pmiGuide: { href: "/blog/comprehensive-guide-pmi", label: "How private mortgage insurance (PMI) works" },
  stopPmi: { href: "/blog/stop-paying-pmi", label: "Three ways to stop paying PMI" },
  down20: { href: "/blog/20-percent-down-payment", label: "Do you need 20% down?" },
  down20cash: { href: "/blog/20-percent-down-payment-2", label: "Put 20% down, or keep the cash?" },
  bankVsConv: { href: "/compare/bank-statement-vs-conventional", label: "Bank statement loan vs. conventional loan" },
  dscrVsConv: { href: "/compare/dscr-vs-conventional", label: "DSCR loan vs. conventional investment loan" },
  complicated: { href: "/blog/best-lender-complicated-situation", label: "Choosing a lender when your situation is complicated" },
  houseHack: { href: "/calculators/house-hacking", label: "House hacking calculator" },
  rateLock: { href: "/blog/rate-lock-extension", label: "What happens if your rate lock expires" },
  moveUp: { href: "/calculators/move-up", label: "Move-up buyer calculator (sell and buy)" },
  buyOrWait: { href: "/calculators/buy-now-vs-wait", label: "Buy now or wait? (calculator)" },
  mortgageReport: { href: "/blog/mortgage-report-refinancing-options", label: "Using a mortgage report to weigh refinance options" },
  payoff: { href: "/calculators/payment-strategy", label: "Mortgage payoff calculator" },
  marketRead: { href: "/market-read", label: "The Portland Market Read" },
  condoRules: { href: "/blog/condo-rules-changed-august-3", label: "What changed for Portland condo financing" },
  svc: (slug: string, label: string) => ({ href: `/services/${slug}`, label }),
};

export const SERVICE_RELATED: Record<string, RelatedLink[]> = {
  purchase: [L.preapproval, L.closingCosts, L.rateVsPayment, L.affordability, L.cashToClose, L.firstTime],
  refinance: [L.refiNow, L.refiWorth, L.refi15, L.rateVsPayment, L.payment, L.debtConsol],
  "divorce-lending": [L.afterDivorce, L.cdlpPlanning, L.rpdr, L.divorceCredit],
  fha: [L.fhaVsConv, L.govPick, L.creditScore, L.svc("down-payment-assistance", "Down payment assistance in Oregon & Washington"), L.affordability],
  va: [L.govGuide, L.govPick, L.affordability, L.cashToClose],
  usda: [L.govGuide, L.govPick, L.affordability],
  jumbo: [L.down20cash, L.rateVsPayment, L.affordability, { href: "/neighborhoods/lake-oswego", label: "Buying a home in Lake Oswego" }, { href: "/neighborhoods/west-linn", label: "Buying a home in West Linn" }, { href: "/neighborhoods/irvington", label: "Buying a home in Irvington" }],
  "cash-out": [L.mortgageReport, L.cltv, L.debtConsol, L.svc("heloc", "HELOC: a line of credit instead")],
  heloc: [L.cltv, L.svc("cash-out", "Cash-out refinance instead"), L.mortgageReport],
  investment: [L.svc("dscr", "DSCR loans for rental property"), L.dscrVsConv, L.houseHack],
  "reverse-mortgage": [L.svc("heloc", "HELOC"), L.svc("cash-out", "Cash-out refinance"), L.mortgageReport],
  conventional: [L.fhaVsConv, L.pmiGuide, L.stopPmi, L.down20, L.affordability],
  "new-construction": [L.rateLock, L.moveUp, L.buyOrWait],
  "bank-statement": [L.bankVsConv, L.complicated, L.dti],
  dscr: [L.dscrVsConv, L.svc("investment", "Investment property loans"), L.houseHack],
  "down-payment-assistance": [L.firstTime, L.down20, L.svc("fha", "FHA loans"), L.affordability, L.cashToClose],
};

// Blog posts link to the money page for their topic, chosen by the post's category.
export const BLOG_CATEGORY_RELATED: Record<string, RelatedLink[]> = {
  "current-homeowners": [L.svc("refinance", "Refinancing in Portland"), L.svc("heloc", "HELOC"), L.payoff],
  "divorce-lending": [L.svc("divorce-lending", "Divorce mortgage lending (CDLP)"), L.afterDivorce],
  "first-time-buyers": [L.firstTime, L.svc("fha", "FHA loans"), L.svc("down-payment-assistance", "Down payment assistance"), L.affordability],
  refinance: [L.svc("refinance", "Refinancing in Portland"), L.svc("cash-out", "Cash-out refinance"), L.rateVsPayment, L.payment],
  traditional: [L.svc("purchase", "Home purchase loans"), L.svc("conventional", "Conventional loans"), L.rateVsPayment, L.affordability],
};

export const NEIGHBORHOOD_RELATED: RelatedLink[] = [L.affordability, L.closingCosts, L.preapproval, L.firstTime, L.marketRead];

export const COMPARE_RELATED: Record<string, RelatedLink[]> = {
  "bank-statement-vs-conventional": [L.svc("bank-statement", "Bank statement loans for self-employed borrowers"), L.svc("conventional", "Conventional loans"), L.dti],
  "dscr-vs-conventional": [L.svc("dscr", "DSCR loans for rental property"), L.svc("investment", "Investment property loans"), L.houseHack],
  "payment-vs-rate": [L.payment, L.svc("purchase", "Home purchase loans"), L.svc("refinance", "Refinancing in Portland")],
};

export const FIRST_TIME_RELATED: RelatedLink[] = [L.svc("down-payment-assistance", "Down payment assistance"), L.svc("fha", "FHA loans"), L.preapproval, L.affordability, L.creditScore];
