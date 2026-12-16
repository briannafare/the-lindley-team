// Run: npx tsx scripts/check-tax-2026.ts — fails loudly if the 2026 tax tables drift.
import assert from "node:assert/strict";
import { saltCapFor, getMarginalRate, STANDARD_DEDUCTION } from "../src/lib/calculators/tax-deduction";

assert.equal(STANDARD_DEDUCTION.married_filing_jointly, 32200);
assert.equal(saltCapFor("single", 200000), 40400);
assert.equal(saltCapFor("single", 605000), 10400); // 40,400 - 30% of 100,000
assert.equal(saltCapFor("single", 900000), 10000); // floor
assert.equal(saltCapFor("married_filing_separately", 100000), 20200);
assert.equal(getMarginalRate(100800, "married_filing_jointly"), 0.12);
assert.equal(getMarginalRate(100801, "married_filing_jointly"), 0.22);
assert.equal(getMarginalRate(67450, "head_of_household"), 0.12);
console.log("tax 2026 tables ok");
