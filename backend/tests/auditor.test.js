import test from "node:test";
import assert from "node:assert/strict";
import { auditBill, buildNormalizedCaps } from "../auditor.js";

test("flags overcharged items against normalized reference caps", () => {
  const caps = buildNormalizedCaps([
    { item_key: "glove", ceiling_price_inr: 25 },
    { item_key: "consultation", ceiling_price_inr: 600 },
  ]);

  const report = auditBill({
    hospitalName: "City Care Hospital",
    patientName: "Riya",
    lineItems: [
      { name: "Sterile Gloves", qty: 10, unitPrice: 60 },
      { name: "Doctor Consultation", qty: 1, unitPrice: 600 },
    ],
    nppaCaps: caps,
  });

  assert.equal(report.summary.grossTotal, 1200);
  assert.equal(report.summary.flaggedOverchargeTotal, 350);
  assert.equal(report.summary.totalFlaggedAmount, 350);
  assert.equal(report.items[0].flags.length, 1);
  assert.equal(report.items[1].flags.length, 0);
});

test("detects duplicate line items with identical normalized name and price", () => {
  const report = auditBill({
    lineItems: [
      { name: "Blood Panel Test", qty: 1, unitPrice: 800 },
      { name: "  blood   panel test ", qty: 1, unitPrice: 800 },
    ],
  });

  assert.equal(report.summary.grossTotal, 1600);
  assert.equal(report.summary.duplicateTotal, 800);
  assert.equal(report.items[1].flags.some((f) => f.includes("Charged twice")), true);
});

test("clamps negative numbers and out-of-range percentages safely", () => {
  const report = auditBill({
    nonPayableDeductionInr: -500,
    insuranceCoveragePct: 150,
    copayPct: -20,
    lineItems: [{ name: "Room Charge", qty: -2, unitPrice: -100 }],
  });

  assert.equal(report.summary.grossTotal, 0);
  assert.equal(report.summary.nonPayableDeduction, 0);
  assert.equal(report.summary.estimatedInsurerShare, 0);
  assert.equal(report.summary.estimatedPostAuditPatientShare, 0);
});

test("handles empty lineItems array gracefully without throwing", () => {
  const report = auditBill({
    hospitalName: "Metro Clinic",
    patientName: "Aarav",
    lineItems: [],
  });

  assert.equal(report.summary.grossTotal, 0);
  assert.equal(report.items.length, 0);
  assert.ok(report.disputeDraft.includes("Metro Clinic"));
});

test("calculates insurance coverage, co-pay, and non-covered deductions accurately", () => {
  const caps = buildNormalizedCaps([{ item_key: "ward", ceiling_price_inr: 1500 }]);
  const report = auditBill({
    nonPayableDeductionInr: 200,
    insuranceCoveragePct: 80,
    copayPct: 10,
    lineItems: [{ name: "General Ward", qty: 1, unitPrice: 2000 }],
    nppaCaps: caps,
  });

  assert.equal(report.summary.grossTotal, 2200);
  assert.equal(report.summary.totalFlaggedAmount, 500);
  assert.equal(report.summary.estimatedInsurerShare, 1200);
  assert.equal(report.summary.estimatedPostAuditPatientShare, 550);
});