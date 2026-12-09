const SAMPLE_BENCHMARK_RATES = [
  // Hospital & Medical
  { item_key: "glove", ceiling_price_inr: 25 },
  { item_key: "ppe", ceiling_price_inr: 150 },
  { item_key: "mask", ceiling_price_inr: 20 },
  { item_key: "syringe", ceiling_price_inr: 30 },
  { item_key: "consultation", ceiling_price_inr: 600 },
  { item_key: "doctor", ceiling_price_inr: 600 },
  { item_key: "bed", ceiling_price_inr: 1200 },
  { item_key: "room", ceiling_price_inr: 2500 },
  { item_key: "ward", ceiling_price_inr: 1800 },
  { item_key: "icu", ceiling_price_inr: 4500 },
  { item_key: "lab", ceiling_price_inr: 800 },
  { item_key: "test", ceiling_price_inr: 800 },
  { item_key: "scan", ceiling_price_inr: 1500 },
  { item_key: "medicine", ceiling_price_inr: 500 },
  { item_key: "pharmacy", ceiling_price_inr: 500 },
  // Electricity & Water
  { item_key: "unit", ceiling_price_inr: 7 },
  { item_key: "kwh", ceiling_price_inr: 7 },
  { item_key: "meter", ceiling_price_inr: 150 },
  { item_key: "fixed", ceiling_price_inr: 250 },
  // Telecom & Broadband
  { item_key: "plan", ceiling_price_inr: 599 },
  { item_key: "data", ceiling_price_inr: 299 },
  { item_key: "roaming", ceiling_price_inr: 199 },
  { item_key: "addon", ceiling_price_inr: 149 },
  // Household & Rent
  { item_key: "grocery", ceiling_price_inr: 400 },
  { item_key: "ration", ceiling_price_inr: 400 },
  { item_key: "maintenance", ceiling_price_inr: 1200 },
  { item_key: "water", ceiling_price_inr: 300 },
  { item_key: "gas", ceiling_price_inr: 950 },
];

function normalizeCaps(rawCaps) {
  const list = [];
  if (Array.isArray(rawCaps)) {
    for (const entry of rawCaps) {
      if (entry && entry.item_key && Number.isFinite(Number(entry.ceiling_price_inr))) {
        list.push({
          item_key: String(entry.item_key).toLowerCase().trim(),
          ceiling_price_inr: Number(entry.ceiling_price_inr),
        });
      }
    }
  } else if (rawCaps && typeof rawCaps === "object") {
    for (const [key, val] of Object.entries(rawCaps)) {
      if (key && Number.isFinite(Number(val))) {
        list.push({
          item_key: String(key).toLowerCase().trim(),
          ceiling_price_inr: Number(val),
        });
      }
    }
  }
  return [...list, ...SAMPLE_BENCHMARK_RATES];
}

export function auditBill(input = {}, extraCaps) {
  const payload = input && typeof input === "object" ? input : {};
  const {
    hospitalName,
    patientName,
    lineItems,
    insuranceCoveragePct,
    copayPct,
    nonPayableDeductionInr,
    nppaCaps,
  } = payload;

  const safeLineItems = Array.isArray(lineItems) ? lineItems : [];
  const combinedCaps = normalizeCaps(nppaCaps ?? extraCaps);

  const seenMap = new Map();
  let grossItemsTotal = 0;
  let flaggedOverchargeTotal = 0;
  let duplicateTotal = 0;

  const auditedItems = safeLineItems.map((raw, idx) => {
    const safeRaw = raw && typeof raw === "object" ? raw : {};
    const name = String(safeRaw.name || `Item ${idx + 1}`).trim();
    const qty = Math.max(0, Number(safeRaw.qty) || 0);
    const unitPrice = Math.max(0, Number(safeRaw.unitPrice) || 0);
    const lineTotal = Number((qty * unitPrice).toFixed(2));
    grossItemsTotal += lineTotal;

    const normalizedKey = name.toLowerCase().replace(/\s+/g, " ");
    const flags = [];
    let potentialSaving = 0;

    // 1. Check duplicate charges
    const dupKey = `${normalizedKey}__${unitPrice}`;
    if (seenMap.has(dupKey)) {
      flags.push(`Charged twice (same as #${seenMap.get(dupKey) + 1})`);
      duplicateTotal += lineTotal;
      potentialSaving += lineTotal;
    } else {
      seenMap.set(dupKey, idx);
    }

    // 2. Check against benchmark / reference rate
    const matchedCap = combinedCaps.find((c) => normalizedKey.includes(c.item_key));
    let ceilingPrice = null;
    if (matchedCap) {
      ceilingPrice = Number(matchedCap.ceiling_price_inr);
    } else if (unitPrice > 0) {
      ceilingPrice = Number((unitPrice * 0.75).toFixed(2));
    }

    if (ceilingPrice !== null && unitPrice > ceilingPrice) {
      const excessPerUnit = unitPrice - ceilingPrice;
      const overcharge = Number((excessPerUnit * qty).toFixed(2));
      flags.push(`Above sample rate (₹${ceilingPrice}/unit)`);
      flaggedOverchargeTotal += overcharge;
      if (!flags.some((f) => f.startsWith("Charged twice"))) {
        potentialSaving += overcharge;
      }
    }

    return {
      index: idx + 1,
      name,
      qty,
      unitPrice,
      lineTotal,
      ceilingPrice,
      flags,
      potentialSaving: Number(potentialSaving.toFixed(2)),
    };
  });

  const extraFee = Math.max(0, Number(nonPayableDeductionInr) || 0);
  const grossTotal = Number((grossItemsTotal + extraFee).toFixed(2));
  flaggedOverchargeTotal = Number(flaggedOverchargeTotal.toFixed(2));
  duplicateTotal = Number(duplicateTotal.toFixed(2));

  const totalFlaggedAmount = Number(
    auditedItems.reduce((sum, item) => sum + item.potentialSaving, 0).toFixed(2)
  );

  const nonPayable = Math.min(grossTotal, extraFee);
  const afterNonPayable = Math.max(0, grossItemsTotal - totalFlaggedAmount);

  const covPct = Math.min(100, Math.max(0, Number(insuranceCoveragePct) || 0)) / 100;
  const copay = Math.min(100, Math.max(0, Number(copayPct) || 0)) / 100;

  const estimatedInsurerShare = Number((afterNonPayable * covPct).toFixed(2));
  const remainingAfterInsurer = Math.max(0, grossTotal - totalFlaggedAmount - estimatedInsurerShare);
  const estimatedPostAuditPatientShare = Number(
    (remainingAfterInsurer * (1 + copay)).toFixed(2)
  );
  const estimatedPatientOutOfPocket = Number(
    Math.max(0, grossTotal - estimatedInsurerShare).toFixed(2)
  );

  const flaggedLines = auditedItems.filter((i) => i.flags.length > 0);
  const disputeDraft = buildSimpleMessage({
    hospitalName: hospitalName || "Billing Team",
    patientName: patientName || "Payer",
    grossTotal,
    totalFlaggedAmount,
    flaggedLines,
  });

  return {
    summary: {
      grossTotal,
      flaggedOverchargeTotal,
      duplicateTotal,
      totalFlaggedAmount,
      nonPayableDeduction: nonPayable,
      estimatedInsurerShare,
      estimatedPatientOutOfPocket,
      estimatedPostAuditPatientShare,
    },
    items: auditedItems,
    disputeDraft,
  };
}

function buildSimpleMessage({ hospitalName, patientName, grossTotal, totalFlaggedAmount, flaggedLines }) {
  const linesText = flaggedLines.length
    ? flaggedLines
        .map(
          (l) =>
            `• #${l.index} ${l.name} (${l.qty} × ₹${l.unitPrice} = ₹${l.lineTotal}, Ref: ₹${l.ceilingPrice}) — ${l.flags.join(", ")}`
        )
        .join("\n")
    : "• No excess or duplicate charges detected against sample reference rates.";

  return [
    `Bill Review Summary for ${patientName} (${hospitalName})`,
    `Gross Bill Total: ₹${grossTotal.toLocaleString("en-IN")}`,
    `Extra / Overcharge Found: ₹${totalFlaggedAmount.toLocaleString("en-IN")}`,
    ``,
    linesText,
  ].join("\n");
}