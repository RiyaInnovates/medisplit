const API_URL = "";
const TOKEN_KEY = "billledger_auth_token";
const GUEST_DISMISSED_KEY = "billledger_guest_ok";
const LANG_KEY = "billledger_lang";

const itemsListEl = document.getElementById("itemsList");
const errorMsgEl = document.getElementById("errorMsg");
const resultsSectionEl = document.getElementById("resultsSection");
const historyListEl = document.getElementById("historyList");
const savedCountEl = document.getElementById("savedCount");
const serverBadgeEl = document.getElementById("serverBadge");
const serverTextEl = document.getElementById("serverText");

const insuranceSlider = document.getElementById("insurancePct");
const copaySlider = document.getElementById("copayPct");

const slideMenuDrawer = document.getElementById("slideMenuDrawer");
const slideMenuBackdrop = document.getElementById("slideMenuBackdrop");
const openSlideMenuBtn = document.getElementById("openSlideMenuBtn");
const closeSlideMenuBtn = document.getElementById("closeSlideMenuBtn");
const drawerAuthTrigger = document.getElementById("drawerAuthTrigger");
const drawerLogoutBtn = document.getElementById("drawerLogoutBtn");
const billTypeModal = document.getElementById("billTypeModal");
const closeBillTypeBtn = document.getElementById("closeBillTypeBtn");
const hubModal = document.getElementById("hubModal");
const closeHubModalBtn = document.getElementById("closeHubModalBtn");
const faqModal = document.getElementById("faqModal");
const feedbackModal = document.getElementById("feedbackModal");
const langToggleBtn = document.getElementById("langToggleBtn");

const authModal = document.getElementById("authModal");
const openAuthBtn = document.getElementById("openAuthBtn");
const hubAuthActionBtn = document.getElementById("hubAuthActionBtn");
const closeAuthBtn = document.getElementById("closeAuthBtn");
const guestContinueBtn = document.getElementById("guestContinueBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userChip = document.getElementById("userChip");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const nameFieldWrap = document.getElementById("nameFieldWrap");
const authTitle = document.getElementById("authTitle");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const authForm = document.getElementById("authForm");
const authError = document.getElementById("authError");

const passwordCriteriaEl = document.getElementById("passwordCriteria");
const authPasswordInput = document.getElementById("authPassword");
const critLen = document.getElementById("critLen");
const critUpper = document.getElementById("critUpper");
const critLower = document.getElementById("critLower");
const critNum = document.getElementById("critNum");

let authToken = localStorage.getItem(TOKEN_KEY) || "";
let currentUser = null;
let authMode = "login";
let activeCategory = "hospital";
let currentLang = localStorage.getItem(LANG_KEY) === "hi" ? "hi" : "en";
let latestAudits = [];

const UI_TEXT = {
  en: {
    toggleLabel: "हिन्दी",
    tagline: "Spot overcharges & split hospital, utility & everyday bills",
    billTypeEyebrow: "Categories",
    billTypeTitle: "Select Bill Type",
    step1Title: "Who is this bill for?",
    step2Title: "Coverage or Cost Split",
    step3Title: "Bill Line Items",
    addRow: "+ Add Another Item",
    checkBill: "Check Bill & Calculate Savings",
    savedBillsTitle: "Saved Bills",
  },
  hi: {
    toggleLabel: "EN",
    tagline: "अधिक शुल्क पहचानें और अस्पताल, यूटिलिटी व रोज़मर्रा के बिल बाँटें",
    billTypeEyebrow: "श्रेणियाँ",
    billTypeTitle: "बिल का प्रकार चुनें",
    step1Title: "यह बिल किसके लिए है?",
    step2Title: "कवरेज या लागत विभाजन",
    step3Title: "बिल की वस्तुएँ / शुल्क",
    addRow: "+ नई आइटम जोड़ें",
    checkBill: "बिल जाँचें और बचत निकालें",
    savedBillsTitle: "सहेजे गए बिल",
  },
};

const HUB_TAB_TITLES = {
  en: {
    type: "Bill Type",
    history: "History",
    profile: "Profile",
    details: "Other Details",
  },
  hi: {
    type: "बिल का प्रकार",
    history: "हिस्ट्री",
    profile: "प्रोफ़ाइल",
    details: "अन्य विवरण",
  },
};

const CATEGORY_CONFIG = {
  en: {
    hospital: {
      pill: "🏥 Hospital & Medical",
      eyebrow: "3D Bill Scanner • Hospital & Medical",
      headline: "Don't overpay your hospital bill.",
      subtext: "Enter your bill details and line items below to catch double charges, inflated rates, and see your real share.",
      summaryText: "Checks medicine ceiling prices, spots duplicate hospital line items, and calculates insurance vs. co-pay splits.",
      detailRef: "Hospital checks compare line items against reference prices and detect duplicate charges.",
      detailSplit: "Use the sliders in Step 2 to set insurance coverage %, co-pay %, and non-covered items.",
      providerLabel: "Hospital Name",
      providerPlaceholder: "Enter hospital name",
      payerLabel: "Patient Name",
      payerPlaceholder: "Enter patient name",
      coveredLabel: "How much insurance pays",
      coveredHint: "Usually 80%–100% on standard health plans",
      copayLabel: "Your fixed share (Co-pay)",
      copayHint: "Set to 0% if your policy has no co-pay",
      extraFeeLabel: "Non-covered items (₹)",
      extraFeeHint: "Gloves, admission kits, or food charges",
    },
    electricity: {
      pill: "⚡ Electricity & Water",
      eyebrow: "3D Bill Scanner • Electricity & Water",
      headline: "Check utility slabs & meter charges.",
      subtext: "Spot duplicate meter rents, high unit rates, or split shared apartment/office electricity bills.",
      summaryText: "Helps catch repeated fixed/meter charges and splits electricity or water bills across shared households.",
      detailRef: "Flags repeated meter/fixed charges and estimates savings on inflated unit entries.",
      detailSplit: "Set roommate or co-payer split % in Step 2 and enter surcharges or late fees in Extra Fees.",
      providerLabel: "Utility / Electricity Board",
      providerPlaceholder: "Enter electricity or water provider",
      payerLabel: "Consumer / Flat Name",
      payerPlaceholder: "Enter consumer or flat name",
      coveredLabel: "Roommate / Co-payer Share",
      coveredHint: "Split percentage covered by other flatmates",
      copayLabel: "Service / Meter Margin",
      copayHint: "Optional adjustment percentage",
      extraFeeLabel: "Late / Fixed Surcharge (₹)",
      extraFeeHint: "Meter rental, fuel adjustment, or late fee",
    },
    telecom: {
      pill: "📶 Mobile & Broadband",
      eyebrow: "3D Bill Scanner • Mobile & Broadband",
      headline: "Audit phone, fiber & data bills.",
      subtext: "Catch unwanted add-on packs, OTT/roaming charges, or split family/team internet plans.",
      summaryText: "Reviews broadband/mobile line items for duplicate rentals and splits plans across family or team members.",
      detailRef: "Detects duplicate booster/rental items and computes each member's share clearly.",
      detailSplit: "Set family/team share % in Step 2 and extra add-ons or taxes in Extra Fees.",
      providerLabel: "Telecom / ISP Provider",
      providerPlaceholder: "Enter telecom or broadband provider",
      payerLabel: "Account / Subscriber",
      payerPlaceholder: "Enter subscriber name",
      coveredLabel: "Family / Team Split",
      coveredHint: "Share paid by household or teammates",
      copayLabel: "Plan Adjustment",
      copayHint: "Set to 0% if billed directly",
      extraFeeLabel: "Add-ons & Taxes (₹)",
      extraFeeHint: "Extra data boosters, roaming or VAS packs",
    },
    household: {
      pill: "🛒 Rent, Groceries & Plans",
      eyebrow: "3D Bill Scanner • Rent, Groceries & Plans",
      headline: "Split rent, groceries & shared bills fairly.",
      subtext: "Track monthly rent, grocery runs, and subscriptions with clear per-person breakdowns.",
      summaryText: "Tracks rent, groceries, and subscriptions while catching duplicate entries and calculating shared splits.",
      detailRef: "Highlights repeated grocery/subscription charges and creates a clean summary note to share.",
      detailSplit: "Set others' split % in Step 2 and maintenance or delivery fees in Extra Fees.",
      providerLabel: "Landlord / Store / Service",
      providerPlaceholder: "Enter store, landlord, or service name",
      payerLabel: "Your Name / Group",
      payerPlaceholder: "Enter your name or group",
      coveredLabel: "Others' Share",
      coveredHint: "Percentage paid by partner or flatmates",
      copayLabel: "Shared Buffer",
      copayHint: "Optional rounding/buffer percentage",
      extraFeeLabel: "Maintenance / Delivery Fee (₹)",
      extraFeeHint: "Society maintenance, delivery or platform fee",
    },
  },
  hi: {
    hospital: {
      pill: "🏥 अस्पताल और मेडिकल",
      eyebrow: "3D बिल स्कैनर • अस्पताल और मेडिकल",
      headline: "अस्पताल के बिल में अधिक भुगतान न करें।",
      subtext: "डुप्लिकेट चार्ज, बढ़ी हुई दरें पकड़ें और अपना सही हिस्सा देखें।",
      summaryText: "दवाओं की कीमत, डुप्लिकेट एंट्री और बीमा व को-पे के अनुसार आपका हिस्सा जाँचता है।",
      detailRef: "अस्पताल की मदों की संदर्भ दरों से तुलना करता है और दोहरे चार्ज पकड़ता है।",
      detailSplit: "स्टेप 2 में बीमा %, को-पे % और अतिरिक्त शुल्क सेट करें।",
      providerLabel: "अस्पताल का नाम",
      providerPlaceholder: "अस्पताल का नाम दर्ज करें",
      payerLabel: "मरीज़ का नाम",
      payerPlaceholder: "मरीज़ का नाम दर्ज करें",
      coveredLabel: "बीमा कितना भुगतान करेगा",
      coveredHint: "सामान्य हेल्थ प्लान में आमतौर पर 80%–100%",
      copayLabel: "आपका तय हिस्सा (Co-pay)",
      copayHint: "यदि को-पे नहीं है तो 0% रखें",
      extraFeeLabel: "गैर-कवर्ड शुल्क (₹)",
      extraFeeHint: "ग्लव्स, किट या भोजन शुल्क",
    },
    electricity: {
      pill: "⚡ बिजली और पानी",
      eyebrow: "3D बिल स्कैनर • बिजली और पानी",
      headline: "बिजली और पानी के बिल जाँचें।",
      subtext: "दोहरे मीटर शुल्क, ऊँची दरें पकड़ें या साझा बिल बाँटें।",
      summaryText: "दोहरे फिक्स्ड/मीटर शुल्क पकड़ता है और घर या फ्लैट में बिल बाँटता है।",
      detailRef: "दोहराए गए मीटर शुल्क को चिह्नित करता है।",
      detailSplit: "स्टेप 2 में साथी का हिस्सा % और अतिरिक्त शुल्क दर्ज करें।",
      providerLabel: "बिजली / जल बोर्ड",
      providerPlaceholder: "बिजली या जल बोर्ड का नाम दर्ज करें",
      payerLabel: "उपभोक्ता / फ्लैट",
      payerPlaceholder: "उपभोक्ता या फ्लैट का नाम दर्ज करें",
      coveredLabel: "रूममेट / साथी का हिस्सा",
      coveredHint: "अन्य सदस्यों द्वारा दिया जाने वाला %",
      copayLabel: "सर्विस / मीटर मार्जिन",
      copayHint: "वैकल्पिक प्रतिशत",
      extraFeeLabel: "विलंब / अतिरिक्त शुल्क (₹)",
      extraFeeHint: "मीटर किराया या लेट फ़ीस",
    },
    telecom: {
      pill: "📶 मोबाइल और ब्रॉडबैंड",
      eyebrow: "3D बिल स्कैनर • मोबाइल और ब्रॉडबैंड",
      headline: "फ़ोन, फ़ाइबर और डेटा बिल जाँचें।",
      subtext: "अतिरिक्त ऐड-ऑन पैक पकड़ें या परिवार/टीम प्लान बाँटें।",
      summaryText: "ब्रॉडबैंड और मोबाइल बिल में दोहरे शुल्क जाँचता है और शेयर निकालता है।",
      detailRef: "दोहरे बूस्टर या रेंटल आइटम पहचानता है।",
      detailSplit: "स्टेप 2 में परिवार/टीम का हिस्सा % सेट करें।",
      providerLabel: "टेलीकॉम / ISP प्रदाता",
      providerPlaceholder: "टेलीकॉम या ISP का नाम दर्ज करें",
      payerLabel: "अकाउंट / उपयोगकर्ता",
      payerPlaceholder: "उपयोगकर्ता का नाम दर्ज करें",
      coveredLabel: "परिवार / टीम का हिस्सा",
      coveredHint: "अन्य सदस्यों द्वारा दिया जाने वाला %",
      copayLabel: "प्लान समायोजन",
      copayHint: "सीधे भुगतान के लिए 0% रखें",
      extraFeeLabel: "ऐड-ऑन और टैक्स (₹)",
      extraFeeHint: "डेटा बूस्टर, रोमिंग या VAS पैक",
    },
    household: {
      pill: "🛒 किराया, राशन और प्लान",
      eyebrow: "3D बिल स्कैनर • किराया, राशन और प्लान",
      headline: "किराया, राशन और साझा बिल सही बाँटें।",
      subtext: "मासिक किराया, राशन और सब्सक्रिप्शन का स्पष्ट हिसाब देखें।",
      summaryText: "किराया, राशन और सब्सक्रिप्शन जाँचता है और साझा खर्च बाँटता है।",
      detailRef: "दोहराई गई राशन या सब्सक्रिप्शन एंट्री दिखाता है।",
      detailSplit: "स्टेप 2 में साथी का हिस्सा % और रखरखाव शुल्क दर्ज करें।",
      providerLabel: "मकान मालिक / स्टोर / सेवा",
      providerPlaceholder: "स्टोर, मकान मालिक या सेवा का नाम दर्ज करें",
      payerLabel: "आपका नाम / समूह",
      payerPlaceholder: "अपना नाम या समूह दर्ज करें",
      coveredLabel: "अन्य का हिस्सा",
      coveredHint: "पार्टनर या रूममेट का प्रतिशत",
      copayLabel: "साझा बफ़र",
      copayHint: "वैकल्पिक प्रतिशत",
      extraFeeLabel: "रखरखाव / डिलीवरी शुल्क (₹)",
      extraFeeHint: "सोसाइटी या डिलीवरी शुल्क",
    },
  },
};

function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  return headers;
}

function initZoom3DElements() {
  document.querySelectorAll(".zoom-3d-stage").forEach((stage) => {
    const prism = stage.querySelector(".zoom-3d-prism");
    if (!prism) return;
    stage.addEventListener("click", () => {
      prism.classList.toggle("zoomed-3d");
    });
  });
}

function initFullPageFloaters() {
  const container = document.getElementById("floatingBg");
  if (!container) return;

  const sprites = [
    { icon: "🧾", type: "type-bill" },
    { icon: "₹", type: "type-money" },
    { icon: "💵", type: "type-money" },
    { icon: "⚡", type: "type-pill" },
    { icon: "📶", type: "type-bill" },
    { icon: "🛒", type: "type-bill" },
    { icon: "💊", type: "type-pill" },
  ];

  const count = 26;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const sprite = sprites[i % sprites.length];
    const el = document.createElement("div");
    el.className = `float-item ${sprite.type}`;
    el.textContent = sprite.icon;

    const x = ((i * 41 + 3) % 94) + 1;
    const y = ((i * 59 + 4) % 93) + 1;
    const size = 40 + (i % 4) * 6;
    const dur = 28 + (i % 6) * 3.5;
    const delay = -(i * 2.4);
    const rot = ((i * 23) % 36) - 18;

    const dx1 = (i % 2 === 0 ? 1 : -1) * (35 + (i % 4) * 10);
    const dy1 = (i % 3 === 0 ? -1 : 1) * (30 + (i % 4) * 10);
    const dx2 = -dx1 * 0.85;
    const dy2 = -dy1 * 0.85;

    el.style.setProperty("--x", `${x}%`);
    el.style.setProperty("--y", `${y}%`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--dur", `${dur}s`);
    el.style.setProperty("--delay", `${delay}s`);
    el.style.setProperty("--rot", `${rot}deg`);
    el.style.setProperty("--dx1", `${dx1}px`);
    el.style.setProperty("--dy1", `${dy1}px`);
    el.style.setProperty("--dx2", `${dx2}px`);
    el.style.setProperty("--dy2", `${dy2}px`);

    fragment.appendChild(el);
  }

  container.replaceChildren(fragment);
}

function lockDashboardFor3DIntro() {
  document.body.classList.remove("intro-done");
  document.body.style.overflow = "hidden";

  const curtain = document.getElementById("introCurtain");
  if (curtain) {
    curtain.classList.remove("hide-curtain");
    curtain.style.setProperty("display", "flex", "important");
    curtain.style.setProperty("opacity", "1", "important");
    curtain.style.setProperty("visibility", "visible", "important");
    curtain.style.setProperty("pointer-events", "auto", "important");
  }
}

function triggerPostCubeZoom3D() {
  const stage = document.getElementById("postCubeZoom3D");
  if (!stage) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage.classList.add("is-done");
    return;
  }

  stage.classList.remove("is-done", "is-zooming");
  stage.classList.add("is-active");

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      stage.classList.add("is-zooming");
    });
  });

  window.setTimeout(() => {
    stage.classList.remove("is-zooming");
    stage.classList.add("is-done");
    window.setTimeout(() => {
      stage.classList.remove("is-active");
    }, 360);
  }, 780);
}

function revealDashboardAfter3DIntro() {
  document.body.classList.add("intro-done");
  document.body.style.setProperty("overflow", "auto", "important");

  const curtain = document.getElementById("introCurtain");
  if (curtain) {
    curtain.classList.add("hide-curtain");
    curtain.style.setProperty("display", "none", "important");
    curtain.style.setProperty("opacity", "0", "important");
    curtain.style.setProperty("visibility", "hidden", "important");
    curtain.style.setProperty("pointer-events", "none", "important");
  }

  document.querySelectorAll(".app-shell, .workspace-grid, .enter-3d, .card-3d").forEach((el) => {
    el.classList.add("is-visible");
    el.style.setProperty("opacity", "1", "important");
    el.style.setProperty("visibility", "visible", "important");
    el.style.setProperty("pointer-events", "auto", "important");
  });
}

function play3DOpening() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    revealDashboardAfter3DIntro();
    return;
  }

  lockDashboardFor3DIntro();

  setTimeout(() => {
    triggerPostCubeZoom3D();

    setTimeout(() => {
      revealDashboardAfter3DIntro();

      if (!currentUser && !sessionStorage.getItem(GUEST_DISMISSED_KEY)) {
        setTimeout(() => {
          if (!currentUser) {
            setAuthMode("login");
            authModal?.classList.remove("hidden");
          }
        }, 450);
      }
    }, 780);
  }, 4750);

  document.querySelectorAll(".card-3d").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotY = x * 2.5;
      const rotX = -y * 2.5;
      card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

function applyLanguageStaticText() {
  const t = UI_TEXT[currentLang] || UI_TEXT.en;
  if (langToggleBtn) langToggleBtn.textContent = t.toggleLabel;

  const introTagline = document.getElementById("introTagline");
  if (introTagline) introTagline.textContent = t.tagline;

  const billTypeEyebrow = document.getElementById("billTypeEyebrow");
  if (billTypeEyebrow) billTypeEyebrow.textContent = t.billTypeEyebrow;

  const billTypeModalTitle = document.getElementById("billTypeModalTitle");
  if (billTypeModalTitle) billTypeModalTitle.textContent = t.billTypeTitle;

  const step1Title = document.getElementById("step1Title");
  if (step1Title) step1Title.textContent = t.step1Title;

  const step2Title = document.getElementById("step2Title");
  if (step2Title) step2Title.textContent = t.step2Title;

  const step3Title = document.getElementById("step3Title");
  if (step3Title) step3Title.textContent = t.step3Title;

  const addRowBtn = document.getElementById("addRowBtn");
  if (addRowBtn) addRowBtn.textContent = t.addRow;

  const auditBtn = document.getElementById("auditBtn");
  if (auditBtn) {
    const span = auditBtn.querySelector("span");
    if (span) span.textContent = t.checkBill;
  }

  const savedBillsHeading = document.querySelector("#historyPanel h3");
  if (savedBillsHeading) savedBillsHeading.textContent = t.savedBillsTitle;

  document.querySelectorAll(".cat-pill").forEach((pill) => {
    const key = pill.dataset.category;
    const catCfg = CATEGORY_CONFIG[currentLang]?.[key];
    if (catCfg?.pill) pill.textContent = catCfg.pill;
  });
}

langToggleBtn?.addEventListener("click", () => {
  currentLang = currentLang === "en" ? "hi" : "en";
  localStorage.setItem(LANG_KEY, currentLang);
  applyLanguageStaticText();
  renderCategoryUI(activeCategory, { resetForm: false });
});

function openBillTypeOnlyModal() {
  applyLanguageStaticText();
  billTypeModal?.classList.remove("hidden");
}

closeBillTypeBtn?.addEventListener("click", () => billTypeModal?.classList.add("hidden"));
billTypeModal?.addEventListener("click", (e) => {
  if (e.target === billTypeModal) billTypeModal.classList.add("hidden");
});

function activateHubTab(tabName) {
  const titles = HUB_TAB_TITLES[currentLang] || HUB_TAB_TITLES.en;
  const activeTab = titles[tabName] ? tabName : "profile";
  const titleEl = document.getElementById("hubModalTitle");
  if (titleEl) titleEl.textContent = titles[activeTab];

  document.querySelectorAll(".hub-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.hub === activeTab);
  });
  document.getElementById("hubPanelType")?.classList.toggle("hidden", activeTab !== "type");
  document.getElementById("hubPanelHistory")?.classList.toggle("hidden", activeTab !== "history");
  document.getElementById("hubPanelProfile")?.classList.toggle("hidden", activeTab !== "profile");
  document.getElementById("hubPanelDetails")?.classList.toggle("hidden", activeTab !== "details");

  hubModal?.classList.remove("hidden");
}

document.querySelectorAll(".hub-tab").forEach((tab) => {
  tab.addEventListener("click", () => activateHubTab(tab.dataset.hub));
});

closeHubModalBtn?.addEventListener("click", () => hubModal?.classList.add("hidden"));
hubModal?.addEventListener("click", (e) => {
  if (e.target === hubModal) hubModal.classList.add("hidden");
});

document.getElementById("hubOpenHistoryBtn")?.addEventListener("click", () => {
  hubModal?.classList.add("hidden");
  document.getElementById("historyPanel")?.scrollIntoView({ behavior: "smooth" });
});

function openSlideMenu() {
  slideMenuDrawer?.classList.add("open");
  slideMenuBackdrop?.classList.remove("hidden");
}

function closeSlideMenu() {
  slideMenuDrawer?.classList.remove("open");
  slideMenuBackdrop?.classList.add("hidden");
}

openSlideMenuBtn?.addEventListener("click", openSlideMenu);
closeSlideMenuBtn?.addEventListener("click", closeSlideMenu);
slideMenuBackdrop?.addEventListener("click", closeSlideMenu);

document.querySelectorAll(".drawer-link[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const nav = btn.dataset.nav;
    closeSlideMenu();
    if (nav === "type") {
      openBillTypeOnlyModal();
    } else if (nav === "profile" || nav === "history") {
      activateHubTab(nav);
    } else if (nav === "faq") {
      faqModal?.classList.remove("hidden");
    } else if (nav === "feedback") {
      feedbackModal?.classList.remove("hidden");
    }
  });
});

document.getElementById("closeFaqBtn")?.addEventListener("click", () => faqModal?.classList.add("hidden"));
faqModal?.addEventListener("click", (e) => {
  if (e.target === faqModal) faqModal.classList.add("hidden");
});

document.getElementById("closeFeedbackBtn")?.addEventListener("click", () => feedbackModal?.classList.add("hidden"));
feedbackModal?.addEventListener("click", (e) => {
  if (e.target === feedbackModal) feedbackModal.classList.add("hidden");
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  closeSlideMenu();
  billTypeModal?.classList.add("hidden");
  hubModal?.classList.add("hidden");
  faqModal?.classList.add("hidden");
  feedbackModal?.classList.add("hidden");
  if (authModal && !authModal.classList.contains("hidden")) {
    closeAuthModalAsGuest();
  }
});

document.getElementById("feedbackForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const statusEl = document.getElementById("feedbackStatus");
  if (statusEl) statusEl.textContent = "Thank you! Your feedback has been noted.";
  setTimeout(() => {
    if (statusEl) statusEl.textContent = "";
    document.getElementById("feedbackMessage").value = "";
    feedbackModal?.classList.add("hidden");
  }, 1100);
});

function updatePasswordCriteria() {
  const val = authPasswordInput?.value || "";
  critLen?.classList.toggle("met", val.length >= 8);
  critUpper?.classList.toggle("met", /[A-Z]/.test(val));
  critLower?.classList.toggle("met", /[a-z]/.test(val));
  critNum?.classList.toggle("met", /[0-9]/.test(val));
}

authPasswordInput?.addEventListener("input", updatePasswordCriteria);

function setAuthMode(mode) {
  authMode = mode;
  authError.textContent = "";
  if (mode === "register") {
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    nameFieldWrap.classList.remove("hidden");
    passwordCriteriaEl?.classList.remove("hidden");
    authTitle.textContent = "Create BillLedger Account";
    authSubmitBtn.textContent = "Create Account";
  } else {
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    nameFieldWrap.classList.add("hidden");
    passwordCriteriaEl?.classList.add("hidden");
    authTitle.textContent = "Sign in to BillLedger";
    authSubmitBtn.textContent = "Sign In";
  }
  updatePasswordCriteria();
}

function updateUserUI() {
  const statusEl = document.getElementById("profileStatusText");
  const nameEl = document.getElementById("profileNameText");
  const emailEl = document.getElementById("profileEmailText");
  const drawerUserName = document.getElementById("drawerUserName");
  const drawerUserEmail = document.getElementById("drawerUserEmail");

  if (currentUser) {
    if (userChip) {
      userChip.textContent = `${currentUser.name} (${currentUser.email})`;
      userChip.classList.remove("hidden");
    }
    openAuthBtn?.classList.add("hidden");
    logoutBtn?.classList.remove("hidden");

    if (statusEl) statusEl.textContent = "Signed In";
    if (nameEl) nameEl.textContent = currentUser.name;
    if (emailEl) emailEl.textContent = currentUser.email;
    if (hubAuthActionBtn) hubAuthActionBtn.textContent = "Switch Account";

    if (drawerUserName) drawerUserName.textContent = currentUser.name;
    if (drawerUserEmail) drawerUserEmail.textContent = currentUser.email;
    drawerAuthTrigger?.classList.add("hidden");
    drawerLogoutBtn?.classList.remove("hidden");
  } else {
    if (userChip) {
      userChip.textContent = "";
      userChip.classList.add("hidden");
    }
    openAuthBtn?.classList.remove("hidden");
    logoutBtn?.classList.add("hidden");

    if (statusEl) statusEl.textContent = "Guest Session";
    if (nameEl) nameEl.textContent = "Guest User";
    if (emailEl) emailEl.textContent = "Not signed in";
    if (hubAuthActionBtn) hubAuthActionBtn.textContent = "Sign In / Create Account";

    if (drawerUserName) drawerUserName.textContent = "Guest User";
    if (drawerUserEmail) drawerUserEmail.textContent = "Not signed in";
    drawerAuthTrigger?.classList.remove("hidden");
    drawerLogoutBtn?.classList.add("hidden");
  }
}

function closeAuthModalAsGuest() {
  sessionStorage.setItem(GUEST_DISMISSED_KEY, "1");
  authModal?.classList.add("hidden");
}

function openAuthModalWindow() {
  setAuthMode("login");
  authModal?.classList.remove("hidden");
}

async function handleSignOut() {
  closeSlideMenu();
  authToken = "";
  currentUser = null;
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(GUEST_DISMISSED_KEY);
  updateUserUI();
  await loadSavedAudits();
}

openAuthBtn?.addEventListener("click", openAuthModalWindow);
hubAuthActionBtn?.addEventListener("click", () => {
  hubModal?.classList.add("hidden");
  openAuthModalWindow();
});
drawerAuthTrigger?.addEventListener("click", () => {
  closeSlideMenu();
  openAuthModalWindow();
});
closeAuthBtn?.addEventListener("click", closeAuthModalAsGuest);
guestContinueBtn?.addEventListener("click", closeAuthModalAsGuest);
authModal?.addEventListener("click", (e) => {
  if (e.target === authModal) closeAuthModalAsGuest();
});
tabLogin?.addEventListener("click", () => setAuthMode("login"));
tabRegister?.addEventListener("click", () => setAuthMode("register"));
logoutBtn?.addEventListener("click", handleSignOut);
drawerLogoutBtn?.addEventListener("click", handleSignOut);

authForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  authError.textContent = "";

  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
  const name = document.getElementById("authName").value.trim();

  if (authMode === "register") {
    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      authError.textContent =
        "Password must be 8+ characters with at least 1 uppercase letter, 1 lowercase letter, and 1 number.";
      return;
    }
  }

  const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
  const body = authMode === "register" ? { name, email, password } : { email, password };

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Authentication failed");

    authToken = data.token;
    currentUser = data.user;
    localStorage.setItem(TOKEN_KEY, authToken);
    updateUserUI();
    authModal.classList.add("hidden");
    authForm.reset();
    updatePasswordCriteria();
    await loadSavedAudits();
  } catch (err) {
    authError.textContent = err.message;
  }
});

async function restoreSession() {
  if (!authToken) {
    updateUserUI();
    return;
  }
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (res.ok) {
      const data = await res.json();
      currentUser = data.user;
    } else {
      authToken = "";
      localStorage.removeItem(TOKEN_KEY);
      currentUser = null;
    }
  } catch {
    currentUser = null;
  }
  updateUserUI();
}

const themeBtn = document.getElementById("themeToggleBtn");
themeBtn?.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  themeBtn.textContent = document.body.classList.contains("light-mode") ? "🌙" : "☀️";
});

insuranceSlider?.addEventListener("input", () => {
  document.getElementById("insurancePctVal").textContent = `${insuranceSlider.value}%`;
});
copaySlider?.addEventListener("input", () => {
  document.getElementById("copayPctVal").textContent = `${copaySlider.value}%`;
});

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function syncRowAccessibilityLabels() {
  itemsListEl.querySelectorAll(".item-row").forEach((row, index) => {
    const num = index + 1;
    row.querySelector(".item-name")?.setAttribute("aria-label", `Item ${num} name`);
    row.querySelector(".item-qty")?.setAttribute("aria-label", `Item ${num} quantity`);
    row.querySelector(".item-price")?.setAttribute("aria-label", `Item ${num} unit price in rupees`);
    row.querySelector(".btn-del-row")?.setAttribute("aria-label", `Remove item ${num}`);
  });
}

function createItemRow(item = { name: "", qty: 1, unitPrice: "" }) {
  const row = document.createElement("div");
  row.className = "item-row";
  row.innerHTML = `
    <input type="text" class="item-name" placeholder="Enter item or charge name" value="${escapeHtml(item.name)}" />
    <input type="number" class="item-qty" min="1" step="1" placeholder="Qty" value="${item.qty}" />
    <input type="number" class="item-price" min="0" step="0.5" placeholder="Price (₹)" value="${item.unitPrice}" />
    <button type="button" class="btn-del-row" title="Remove">✕</button>
  `;
  row.querySelector(".btn-del-row").addEventListener("click", () => {
    row.remove();
    syncRowAccessibilityLabels();
  });
  itemsListEl.appendChild(row);
  syncRowAccessibilityLabels();
}

function resetBlankForm() {
  document.getElementById("hospitalName").value = "";
  document.getElementById("patientName").value = "";
  document.getElementById("nonPayableInr").value = 0;
  insuranceSlider.value = 0;
  copaySlider.value = 0;
  document.getElementById("insurancePctVal").textContent = "0%";
  document.getElementById("copayPctVal").textContent = "0%";

  itemsListEl.innerHTML = "";
  createItemRow({ name: "", qty: 1, unitPrice: "" });
}

function renderCategoryUI(categoryKey, { resetForm = false } = {}) {
  const langPack = CATEGORY_CONFIG[currentLang] || CATEGORY_CONFIG.en;
  activeCategory = langPack[categoryKey] ? categoryKey : "hospital";
  const cfg = langPack[activeCategory];

  document.querySelectorAll(".cat-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.category === activeCategory);
  });

  document.getElementById("categorySummaryText").textContent = cfg.summaryText;
  document.getElementById("detailRefText").textContent = cfg.detailRef;
  document.getElementById("detailSplitText").textContent = cfg.detailSplit;

  document.getElementById("bannerEyebrow").textContent = cfg.eyebrow;
  document.getElementById("bannerHeadline").textContent = cfg.headline;
  document.getElementById("bannerSubtext").textContent = cfg.subtext;

  document.getElementById("providerLabel").textContent = cfg.providerLabel;
  document.getElementById("hospitalName").placeholder = cfg.providerPlaceholder;
  document.getElementById("payerLabel").textContent = cfg.payerLabel;
  document.getElementById("patientName").placeholder = cfg.payerPlaceholder;

  document.getElementById("coveredLabel").textContent = cfg.coveredLabel;
  document.getElementById("coveredHint").textContent = cfg.coveredHint;
  document.getElementById("copayLabel").textContent = cfg.copayLabel;
  document.getElementById("copayHint").textContent = cfg.copayHint;
  document.getElementById("extraFeeLabel").textContent = cfg.extraFeeLabel;
  document.getElementById("extraFeeHint").textContent = cfg.extraFeeHint;

  const presetGroupEl = document.getElementById("presetGroup");
  if (presetGroupEl) presetGroupEl.innerHTML = "";

  const pillsEl = document.getElementById("capPills");
  if (pillsEl) pillsEl.innerHTML = "";

  if (resetForm) {
    resetBlankForm();
  }
}

document.querySelectorAll(".cat-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    renderCategoryUI(pill.dataset.category, { resetForm: false });
    billTypeModal?.classList.add("hidden");
  });
});

function animateNumber(el, target) {
  const safeTarget = Number(target) || 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = `₹${Math.round(safeTarget).toLocaleString("en-IN")}`;
    return;
  }
  const duration = 650;
  const start = performance.now();
  function frame(now) {
    const t = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = `₹${Math.round(safeTarget * ease).toLocaleString("en-IN")}`;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function connectServer() {
  try {
    const healthRes = await fetch(`${API_URL}/api/health`);
    if (healthRes.ok) {
      serverBadgeEl.classList.add("online");
      serverTextEl.textContent = "Server Online";
    }
    await restoreSession();
    await loadSavedAudits();
  } catch {
    serverBadgeEl.classList.remove("online");
    serverTextEl.textContent = "Server Offline";
  }
}

function renderHubHistoryPreview() {
  const countEl = document.getElementById("hubHistoryCount");
  const drawerCountEl = document.getElementById("drawerSavedCount");
  const previewEl = document.getElementById("hubHistoryPreview");
  if (countEl) countEl.textContent = String(latestAudits.length);
  if (drawerCountEl) drawerCountEl.textContent = String(latestAudits.length);
  if (!previewEl) return;

  if (!latestAudits.length) {
    previewEl.innerHTML = `<div class="hub-mini-card">No saved bills yet. Run a check below to save history.</div>`;
    return;
  }

  previewEl.innerHTML = latestAudits
    .slice(0, 3)
    .map(
      (rec, idx) => `
      <div class="hub-mini-card" data-idx="${idx}">
        <strong>${escapeHtml(rec.patientName)}</strong> • ${escapeHtml(rec.hospitalName)}<br/>
        <span>Bill: ₹${Number(rec.report?.summary?.grossTotal || 0).toLocaleString("en-IN")} | Extra: ₹${Number(rec.report?.summary?.totalFlaggedAmount || 0).toLocaleString("en-IN")}</span>
      </div>
    `
    )
    .join("");

  previewEl.querySelectorAll(".hub-mini-card").forEach((card) => {
    card.addEventListener("click", () => {
      const rec = latestAudits[Number(card.dataset.idx)];
      if (rec) {
        hubModal?.classList.add("hidden");
        loadRecord(rec);
      }
    });
  });
}

async function loadSavedAudits() {
  try {
    const res = await fetch(`${API_URL}/api/audits`, {
      headers: getAuthHeaders(),
    });
    const { audits } = await res.json();
    latestAudits = Array.isArray(audits) ? audits : [];
    savedCountEl.textContent = latestAudits.length;
    renderHubHistoryPreview();

    if (!latestAudits.length) {
      historyListEl.innerHTML = `<p class="vault-note">No saved bills yet. Enter your details above and click "Check Bill &amp; Calculate Savings".</p>`;
      return;
    }

    historyListEl.innerHTML = "";
    latestAudits.forEach((rec) => {
      const item = document.createElement("div");
      item.className = "vault-item";
      const time = new Date(rec.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      item.innerHTML = `
        <div class="vault-top">
          <span>${escapeHtml(rec.patientName)}</span>
          <button type="button" class="vault-del" aria-label="Delete saved bill for ${escapeHtml(rec.patientName)}" title="Delete">✕</button>
        </div>
        <div class="vault-sub">${escapeHtml(rec.hospitalName)} • ${time}</div>
        <div class="vault-sub">Bill: <b>₹${Number(rec.report?.summary?.grossTotal || 0).toLocaleString("en-IN")}</b> • Extra Found: <b>₹${Number(rec.report?.summary?.totalFlaggedAmount || 0).toLocaleString("en-IN")}</b></div>
      `;
      item.addEventListener("click", (e) => {
        if (e.target.classList.contains("vault-del")) return;
        loadRecord(rec);
      });
      item.querySelector(".vault-del").addEventListener("click", async (e) => {
        e.stopPropagation();
        await fetch(`${API_URL}/api/audits/${rec.id}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
        });
        await loadSavedAudits();
      });
      historyListEl.appendChild(item);
    });
  } catch (err) {
    console.error(err);
  }
}

function loadRecord(rec) {
  document.getElementById("hospitalName").value = rec.hospitalName || "";
  document.getElementById("patientName").value = rec.patientName || "";
  document.getElementById("nonPayableInr").value = rec.nonPayableDeductionInr || 0;
  insuranceSlider.value = rec.insuranceCoveragePct || 0;
  copaySlider.value = rec.copayPct || 0;
  document.getElementById("insurancePctVal").textContent = `${rec.insuranceCoveragePct || 0}%`;
  document.getElementById("copayPctVal").textContent = `${rec.copayPct || 0}%`;

  itemsListEl.innerHTML = "";
  (Array.isArray(rec.lineItems) ? rec.lineItems : []).forEach(createItemRow);
  renderReport(rec.report, "✓ Loaded from Saved Vault");
}

document.getElementById("addRowBtn")?.addEventListener("click", () => createItemRow());
document.getElementById("refreshHistoryBtn")?.addEventListener("click", loadSavedAudits);

document.getElementById("auditBtn")?.addEventListener("click", async () => {
  errorMsgEl.textContent = "";
  const rows = [...itemsListEl.querySelectorAll(".item-row")];
  const lineItems = rows
    .map((r) => ({
      name: r.querySelector(".item-name").value,
      qty: Number(r.querySelector(".item-qty").value) || 1,
      unitPrice: Number(r.querySelector(".item-price").value) || 0,
    }))
    .filter((i) => i.name.trim().length > 0);

  if (!lineItems.length) {
    errorMsgEl.textContent = "Please enter at least one bill item.";
    return;
  }

  try {
    const res = await fetch(`${API_URL}/api/audit`, {
      method: "POST",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        category: activeCategory,
        hospitalName: document.getElementById("hospitalName").value,
        patientName: document.getElementById("patientName").value,
        nonPayableDeductionInr: Number(document.getElementById("nonPayableInr").value) || 0,
        insuranceCoveragePct: Number(insuranceSlider.value) || 0,
        copayPct: Number(copaySlider.value) || 0,
        lineItems,
        saveToHistory: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Could not check bill");

    renderReport(data, currentUser ? `✓ Saved to ${currentUser.name}'s Vault` : "✓ Saved to Vault");
    await loadSavedAudits();
  } catch (err) {
    errorMsgEl.textContent = `Could not connect to server: ${err.message}`;
  }
});

function renderReport(data, toastText) {
  if (!data || !data.summary) {
    errorMsgEl.textContent = "Invalid audit response received from server.";
    return;
  }

  resultsSectionEl.classList.remove("hidden");
  resultsSectionEl.classList.add("is-visible");
  document.getElementById("savedToast").textContent = toastText;

  const summary = data.summary;
  const items = Array.isArray(data.items) ? data.items : [];
  const disputeDraft = data.disputeDraft || "";

  animateNumber(document.getElementById("kpiGross"), summary.grossTotal);
  animateNumber(document.getElementById("kpiFlagged"), summary.totalFlaggedAmount);
  animateNumber(document.getElementById("kpiInsurer"), summary.estimatedInsurerShare);
  animateNumber(document.getElementById("kpiPatient"), summary.estimatedPostAuditPatientShare);

  const total = Math.max(1, Number(summary.grossTotal) || 0);
  const flagged = Number(summary.totalFlaggedAmount) || 0;
  const covered = Number(summary.estimatedInsurerShare) || 0;
  const share = Number(summary.estimatedPostAuditPatientShare) || 0;

  const overPct = Math.min(100, Math.round((flagged / total) * 100));
  const circumference = 314;
  document.getElementById("savingsRing").style.strokeDashoffset =
    circumference - (overPct / 100) * circumference;
  document.getElementById("savingsPctText").textContent = `${overPct}%`;

  const insPct = Math.min(100, (covered / total) * 100);
  const flagPct = Math.min(100 - insPct, (flagged / total) * 100);
  const patPct = Math.max(0, 100 - insPct - flagPct);

  document.getElementById("barInsurer").style.width = `${insPct.toFixed(1)}%`;
  document.getElementById("barFlagged").style.width = `${flagPct.toFixed(1)}%`;
  document.getElementById("barPatient").style.width = `${patPct.toFixed(1)}%`;

  document.getElementById("insurerBarLabel").textContent = `Covered/Shared: ₹${covered.toLocaleString("en-IN")}`;
  document.getElementById("flaggedBarLabel").textContent = `Extra Found: ₹${flagged.toLocaleString("en-IN")}`;
  document.getElementById("patientBarLabel").textContent = `Your Share: ₹${share.toLocaleString("en-IN")}`;

  const tbody = document.getElementById("auditTbody");
  tbody.innerHTML = "";
  items.forEach((it, index) => {
    const flags = Array.isArray(it.flags) ? it.flags : [];
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${it.index ?? index + 1}</td>
      <td><b>${escapeHtml(it.name)}</b></td>
      <td>${Number(it.qty) || 0}</td>
      <td>₹${Number(it.unitPrice) || 0}</td>
      <td>${it.ceilingPrice !== null && it.ceilingPrice !== undefined ? `₹${it.ceilingPrice}` : "—"}</td>
      <td>₹${Number(it.lineTotal || 0).toLocaleString("en-IN")}</td>
      <td><b>₹${Number(it.potentialSaving || 0).toLocaleString("en-IN")}</b></td>
      <td>${
        flags.length
          ? `<span class="badge-flag">${escapeHtml(flags.join(" • "))}</span>`
          : `<span class="badge-ok">Fair / Clean</span>`
      }</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("draftBox").value = disputeDraft;
  resultsSectionEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.getElementById("copyDraftBtn")?.addEventListener("click", async () => {
  await navigator.clipboard.writeText(document.getElementById("draftBox").value);
  document.getElementById("copyStatus").textContent = "Copied to clipboard!";
  setTimeout(() => (document.getElementById("copyStatus").textContent = ""), 2200);
});

initZoom3DElements();
initFullPageFloaters();
applyLanguageStaticText();
renderCategoryUI("hospital", { resetForm: false });
resetBlankForm();
play3DOpening();
connectServer();