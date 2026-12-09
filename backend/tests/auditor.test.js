import test from "node:test";
import assert from "node:assert/strict";
import { auditBill } from "../auditor.js";

test("flags item priced above reference benchmark and computes savings", () => {
  const result = auditBill({
    hospitalName: "City Care",
    patientName: "Asha",
    lineItems: [{ name: "Bed Charge", qty: 2, unitPrice: 2000 }],
    insuranceCoveragePct: 0,
    copayPct: 0,
    nonPayableDeductionInr: 0,
  });

  assert.equal(result.summary.grossTotal, 4000);
  assert.equal(result.items[0].ceilingPrice, 1200);
  assert.equal(result.items[0].potentialSaving, 1600);
  assert.equal(result.summary.totalFlaggedAmount, 1600);
});

test("detects duplicate line items and flags second entry", () => {
  const result = auditBill({
    lineItems: [
      { name: "Consultation", qty: 1, unitPrice: 500 },
      { name: "Consultation", qty: 1, unitPrice: 500 },
    ],
  });

  assert.equal(result.summary.grossTotal, 1000);
  assert.equal(result.items[0].potentialSaving, 0);
  assert.equal(result.items[1].potentialSaving, 500);
  assert.ok(result.items[1].flags.some((f) => f.includes("Charged twice")));
});

test("clamps negative quantities and prices safely to zero", () => {
  const result = auditBill({
    lineItems: [{ name: "Gloves", qty: -3, unitPrice: -100 }],
    insuranceCoveragePct: 150,
    copayPct: -10,
  });

  assert.equal(result.items[0].qty, 0);
  assert.equal(result.items[0].unitPrice, 0);
  assert.equal(result.summary.grossTotal, 0);
  assert.equal(result.summary.totalFlaggedAmount, 0);
});