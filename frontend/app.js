const API_URL = "";
const STORAGE_KEYS = {
  token: "billledger_auth_token_v1",
  user: "billledger_auth_user_v1",
  theme: "billledger_theme_v1",
  lang: "billledger_lang_v1",
  category: "billledger_category_v1",
};

const CATEGORIES = {
  hospital: {
    labelEn: "🏥 Hospital & Medical",
    labelHi: "🏥 अस्पताल और मेडिकल",
    summaryEn: "Checks room, consultation, diagnostic, and consumable charges against reference caps.",
    summaryHi: "रेफरेंस दरों के मुकाबले रूम, कंसल्टेशन, लैब और मेडिकल आइटम की जांच करता है।",
    eyebrowEn: "3D Bill Scanner • Hospital & Medical",
    eyebrowHi: "3D बिल स्कैनर • अस्पताल और मेडिकल",
    headlineEn: "Don't overpay your hospital bill.",
    headlineHi: "अस्पताल के बिल में ज़्यादा भुगतान न करें।",
    subtextEn: "Enter your bill details and line items below to catch double charges, inflated rates, and see your real share.",
    subtextHi: "डबल चार्ज, ज़्यादा दरें और अपना असली हिस्सा देखने के लिए नीचे बिल विवरण भरें।",
    providerLabelEn: "Hospital Name",
    providerLabelHi: "अस्पताल का नाम",
    providerPlaceholderEn: "Enter hospital name",
    providerPlaceholderHi: "अस्पताल का नाम दर्ज करें",
    payerLabelEn: "Patient Name",
    payerLabelHi: "मरीज़ का नाम",
    payerPlaceholderEn: "Enter patient name",
    payerPlaceholderHi: "मरीज़ का नाम दर्ज करें",
    coveredLabelEn: "How much insurance pays",
    coveredLabelHi: "इंश्योरेंस कितना भुगतान करेगा",
    coveredHintEn: "Usually 80%–100% on standard health plans",
    coveredHintHi: "सामान्य हेल्थ प्लान पर आमतौर पर 80%–100%",
    copayLabelEn: "Your fixed share (Co-pay)",
    copayLabelHi: "आपका तय हिस्सा (Co-pay)",
    copayHintEn: "Set to 0% if your policy has no co-pay",
    copayHintHi: "यदि को-पे नहीं है तो 0% रखें",
    extraFeeLabelEn: "Non-covered items (₹)",
    extraFeeLabelHi: "नॉन-कवर्ड आइटम (₹)",
    extraFeeHintEn: "Gloves, admission kits, or food charges",
    extraFeeHintHi: "ग्लव्स, एडमिशन किट या खाने का खर्च",
    detailRefEn: "Line items are compared per unit against reference benchmark rates (such as gloves, consultations, room/ward charges, and tests).",
    detailRefHi: "प्रत्येक आइटम की प्रति-यूनिट दर की तुलना रेफरेंस दरों से की जाती है।",
    detailSplitEn: "Flagged overcharges and duplicate entries are highlighted so you can review or dispute them before paying.",
    detailSplitHi: "अधिक दर और डुप्लिकेट चार्ज अलग से दिखाए जाते हैं ताकि आप भुगतान से पहले जांच सकें।",
    caps: ["Gloves ₹25", "Consult ₹600", "Ward ₹1,800", "Lab ₹800"],
    presets: [
      {
        title: "Sample Hospital Bill",
        provider: "City Care Hospital",
        payer: "Riya Sharma",
        insurancePct: 80,
        copayPct: 10,
        nonPayableInr: 250,
        items: [
          { name: "Doctor Consultation", qty: 1, unitPrice: 950 },
          { name: "Sterile Gloves", qty: 5, unitPrice: 60 },
          { name: "Doctor Consultation", qty: 1, unitPrice: 950 },
          { name: "Blood Test Panel", qty: 1, unitPrice: 1200 },
        ],
      },
      {
        title: "Clean Medical Checkup",
        provider: "Sunrise Clinic",
        payer: "Aarav Verma",
        insurancePct: 50,
        copayPct: 0,
        nonPayableInr: 0,
        items: [
          { name: "Doctor Consultation", qty: 1, unitPrice: 550 },
          { name: "Lab Test", qty: 1, unitPrice: 700 },
        ],
      },
    ],
  },
  electricity: {
    labelEn: "⚡ Electricity & Water",
    labelHi: "⚡ बिजली और पानी",
    summaryEn: "Reviews metered units, fixed charges, and water/maintenance billing entries.",
    summaryHi: "मीटर यूनिट, फिक्स्ड चार्ज और पानी/मेंटेनेंस बिल की जांच करता है।",
    eyebrowEn: "3D Bill Scanner • Electricity & Water",
    eyebrowHi: "3D बिल स्कैनर • बिजली और पानी",
    headlineEn: "Spot unexpected utility bill jumps.",
    headlineHi: "बिजली और पानी के बिल में अचानक बढ़ोतरी पहचानें।",
    subtextEn: "Check unit rates, duplicate charges, and split shared household utility bills cleanly.",
    subtextHi: "यूनिट दरें, डुप्लिकेट चार्ज जांचें और साझा बिल का हिस्सा निकालें।",
    providerLabelEn: "Utility Board / Supplier",
    providerLabelHi: "बिजली / पानी बोर्ड",
    providerPlaceholderEn: "Enter utility provider name",
    providerPlaceholderHi: "प्रदाता का नाम दर्ज करें",
    payerLabelEn: "Consumer / Household",
    payerLabelHi: "उपभोक्ता / घर का नाम",
    payerPlaceholderEn: "Enter consumer name",
    payerPlaceholderHi: "उपभोक्ता का नाम दर्ज करें",
    coveredLabelEn: "Shared / Subsidy coverage (%)",
    coveredLabelHi: "साझा / सब्सिडी कवरेज (%)",
    coveredHintEn: "Percentage covered by roommate split or subsidy",
    coveredHintHi: "रूममेट शेयर या सब्सिडी द्वारा कवर हिस्सा",
    copayLabelEn: "Extra split adjustment (%)",
    copayLabelHi: "अतिरिक्त शेयर समायोजन (%)",
    copayHintEn: "Optional adjustment on remaining balance",
    copayHintHi: "शेष राशि पर वैकल्पिक समायोजन",
    extraFeeLabelEn: "Extra surcharges / meter fees (₹)",
    extraFeeLabelHi: "अतिरिक्त सरचार्ज / मीटर शुल्क (₹)",
    extraFeeHintEn: "Late fees, meter rent, or miscellaneous charges",
    extraFeeHintHi: "लेट फीस, मीटर किराया या अन्य शुल्क",
    detailRefEn: "Unit and utility entries are benchmarked against standard per-unit/service reference rates and duplicate checks.",
    detailRefHi: "यूनिट और यूटिलिटी एंट्री की तुलना संदर्भ दरों और डुप्लिकेट जांच से की जाती है।",
    detailSplitEn: "Enter a split percentage to see how much is shared versus your personal portion.",
    detailSplitHi: "साझा प्रतिशत दर्ज करके अपना और साझा हिस्सा देखें।",
    caps: ["Unit ₹7", "Fixed ₹250", "Meter ₹150", "Water ₹300"],
    presets: [
      {
        title: "Monthly Power & Water",
        provider: "State Power & Water",
        payer: "Flat 302",
        insurancePct: 50,
        copayPct: 0,
        nonPayableInr: 100,
        items: [
          { name: "Electricity Unit", qty: 120, unitPrice: 9 },
          { name: "Fixed Charge", qty: 1, unitPrice: 250 },
          { name: "Water Bill", qty: 1, unitPrice: 450 },
        ],
      },
    ],
  },
  telecom: {
    labelEn: "📶 Mobile & Broadband",
    labelHi: "📶 मोबाइल और ब्रॉडबैंड",
    summaryEn: "Checks plan charges, data add-ons, roaming fees, and repeated bill items.",
    summaryHi: "प्लान शुल्क, डेटा ऐड-ऑन, रोमिंग और दोहराए गए चार्ज जांचता है।",
    eyebrowEn: "3D Bill Scanner • Mobile & Broadband",
    eyebrowHi: "3D बिल स्कैनर • मोबाइल और ब्रॉडबैंड",
    headlineEn: "Audit mobile, fiber & add-on charges.",
    headlineHi: "मोबाइल, फाइबर और ऐड-ऑन शुल्क की जांच करें।",
    subtextEn: "Catch duplicate add-ons or above-benchmark plan rates before auto-debit.",
    subtextHi: "ऑटो-डेबिट से पहले डुप्लिकेट ऐड-ऑन और अधिक दरें पकड़ें।",
    providerLabelEn: "Telecom / ISP Provider",
    providerLabelHi: "टेलीकॉम / इंटरनेट प्रदाता",
    providerPlaceholderEn: "Enter carrier or ISP name",
    providerPlaceholderHi: "कंपनी का नाम दर्ज करें",
    payerLabelEn: "Account Holder",
    payerLabelHi: "खाताधारक का नाम",
    payerPlaceholderEn: "Enter account holder name",
    payerPlaceholderHi: "खाताधारक का नाम दर्ज करें",
    coveredLabelEn: "Company / Family reimbursement (%)",
    coveredLabelHi: "कंपनी / परिवार प्रतिपूर्ति (%)",
    coveredHintEn: "Portion reimbursed by employer or family plan",
    coveredHintHi: "कंपनी या फैमिली प्लान से मिलने वाला हिस्सा",
    copayLabelEn: "Additional share (%)",
    copayLabelHi: "अतिरिक्त हिस्सा (%)",
    copayHintEn: "Optional percentage adjustment",
    copayHintHi: "वैकल्पिक प्रतिशत समायोजन",
    extraFeeLabelEn: "Add-on / service fees (₹)",
    extraFeeLabelHi: "ऐड-ऑन / सेवा शुल्क (₹)",
    extraFeeHintEn: "Ringtone, VAS, or one-time activation fees",
    extraFeeHintHi: "वैल्यू-ऐडेड या एकमुश्त सेवा शुल्क",
    detailRefEn: "Plan, data, add-on, and roaming items are compared against reference rates and checked for duplicates.",
    detailRefHi: "प्लान, डेटा, ऐड-ऑन और रोमिंग की तुलना रेफरेंस दरों से की जाती है।",
    detailSplitEn: "Useful for tracking employer telecom reimbursements or shared family bills.",
    detailSplitHi: "कंपनी रीइंबर्समेंट या साझा फैमिली बिल समझने में उपयोगी।",
    caps: ["Plan ₹599", "Data ₹299", "Addon ₹149", "Roaming ₹199"],
    presets: [
      {
        title: "Fiber + Add-on Check",
        provider: "FiberNet Telecom",
        payer: "Riya",
        insurancePct: 0,
        copayPct: 0,
        nonPayableInr: 0,
        items: [
          { name: "Monthly Plan", qty: 1, unitPrice: 799 },
          { name: "Data Booster", qty: 1, unitPrice: 399 },
          { name: "Data Booster", qty: 1, unitPrice: 399 },
        ],
      },
    ],
  },
  household: {
    labelEn: "🛒 Rent, Groceries & Plans",
    labelHi: "🛒 किराया, किराना और प्लान",
    summaryEn: "Reviews groceries, maintenance, gas, and shared household expenses.",
    summaryHi: "किराना, मेंटेनेंस, गैस और घरेलू खर्चों की समीक्षा करता है।",
    eyebrowEn: "3D Bill Scanner • Rent, Groceries & Plans",
    eyebrowHi: "3D बिल स्कैनर • किराया, किराना और प्लान",
    headlineEn: "Keep household & shared expenses clear.",
    headlineHi: "घरेलू और साझा खर्चों का हिसाब साफ रखें।",
    subtextEn: "Spot repeated grocery lines, high unit prices, and split expenses fairly.",
    subtextHi: "दोहराए गए आइटम और अधिक दरें पहचानें तथा खर्च बांटें।",
    providerLabelEn: "Store / Society / Landlord",
    providerLabelHi: "स्टोर / सोसायटी / मकान मालिक",
    providerPlaceholderEn: "Enter store or payee name",
    providerPlaceholderHi: "स्टोर या नाम दर्ज करें",
    payerLabelEn: "Member / Payer",
    payerLabelHi: "सदस्य / भुगतानकर्ता",
    payerPlaceholderEn: "Enter name",
    payerPlaceholderHi: "नाम दर्ज करें",
    coveredLabelEn: "Shared / Partner contribution (%)",
    coveredLabelHi: "साझा / पार्टनर योगदान (%)",
    coveredHintEn: "Share covered by partner, flatmate, or budget pool",
    coveredHintHi: "पार्टनर या रूममेट द्वारा कवर हिस्सा",
    copayLabelEn: "Extra split adjustment (%)",
    copayLabelHi: "अतिरिक्त शेयर समायोजन (%)",
    copayHintEn: "Optional adjustment on remaining amount",
    copayHintHi: "शेष राशि पर वैकल्पिक समायोजन",
    extraFeeLabelEn: "Carry bag / delivery / misc (₹)",
    extraFeeLabelHi: "डिलीवरी / बैग / अन्य शुल्क (₹)",
    extraFeeHintEn: "Packaging, delivery, or extra charges",
    extraFeeHintHi: "पैकेजिंग, डिलीवरी या अन्य शुल्क",
    detailRefEn: "Household entries are checked for duplicate lines and compared against reference benchmarks.",
    detailRefHi: "घरेलू बिलों में डुप्लिकेट एंट्री और रेफरेंस दरों की जांच होती है।",
    detailSplitEn: "Calculates your net share after flagged extras and shared contributions.",
    detailSplitHi: "अतिरिक्त राशि और साझा हिस्से के बाद आपका नेट हिस्सा दिखाता है।",
    caps: ["Grocery ₹400", "Maintenance ₹1,200", "Gas ₹950", "Water ₹300"],
    presets: [
      {
        title: "Grocery & Maintenance",
        provider: "FreshMart & Society",
        payer: "Home Budget",
        insurancePct: 50,
        copayPct: 0,
        nonPayableInr: 40,
        items: [
          { name: "Grocery Combo", qty: 2, unitPrice: 550 },
          { name: "Society Maintenance", qty: 1, unitPrice: 1200 },
        ],
      },
    ],
  },
};

let activeCategory = localStorage.getItem(STORAGE_KEYS.category) || "hospital";
if (!CATEGORIES[activeCategory]) activeCategory = "hospital";

let currentLang = localStorage.getItem(STORAGE_KEYS.lang) || "en";
if (!["en", "hi"].includes(currentLang)) currentLang = "en";

let currentTheme = localStorage.getItem(STORAGE_KEYS.theme) || "dark";
if (!["dark", "light"].includes(currentTheme)) currentTheme = "dark";

let authToken = localStorage.getItem(STORAGE_KEYS.token) || "";
let currentUser = null;
try {
  const rawUser = localStorage.getItem(STORAGE_KEYS.user);
  currentUser = rawUser ? JSON.parse(rawUser) : null;
} catch {
  currentUser = null;
}

let savedAuditsCache = [];
let lastActiveModal = null;

// DOM references
const introCurtain = document.getElementById("introCurtain");
const postCubeZoom3D = document.getElementById("postCubeZoom3D");
const floatingBg = document.getElementById("floatingBg");

const openSlideMenuBtn = document.getElementById("openSlideMenuBtn");
const closeSlideMenuBtn = document.getElementById("closeSlideMenuBtn");
const slideMenuBackdrop = document.getElementById("slideMenuBackdrop");
const slideMenuDrawer = document.getElementById("slideMenuDrawer");
const drawerUserName = document.getElementById("drawerUserName");
const drawerUserEmail = document.getElementById("drawerUserEmail");
const drawerSavedCount = document.getElementById("drawerSavedCount");
const drawerAuthTrigger = document.getElementById("drawerAuthTrigger");
const drawerLogoutBtn = document.getElementById("drawerLogoutBtn");

const serverBadge = document.getElementById("serverBadge");
const serverText = document.getElementById("serverText");
const langToggleBtn = document.getElementById("langToggleBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const userChip = document.getElementById("userChip");
const openAuthBtn = document.getElementById("openAuthBtn");
const logoutBtn = document.getElementById("logoutBtn");

const categorySummaryText = document.getElementById("categorySummaryText");
const bannerEyebrow = document.getElementById("bannerEyebrow");
const bannerHeadline = document.getElementById("bannerHeadline");
const bannerSubtext = document.getElementById("bannerSubtext");
const presetGroup = document.getElementById("presetGroup");
const capPills = document.getElementById("capPills");

const step1Title = document.getElementById("step1Title");
const step2Title = document.getElementById("step2Title");
const step3Title = document.getElementById("step3Title");
const providerLabel = document.getElementById("providerLabel");
const payerLabel = document.getElementById("payerLabel");
const hospitalNameInput = document.getElementById("hospitalName");
const patientNameInput = document.getElementById("patientName");

const coveredLabel = document.getElementById("coveredLabel");
const coveredHint = document.getElementById("coveredHint");
const insurancePctInput = document.getElementById("insurancePct");
const insurancePctVal = document.getElementById("insurancePctVal");

const copayLabel = document.getElementById("copayLabel");
const copayHint = document.getElementById("copayHint");
const copayPctInput = document.getElementById("copayPct");
const copayPctVal = document.getElementById("copayPctVal");

const extraFeeLabel = document.getElementById("extraFeeLabel");
const extraFeeHint = document.getElementById("extraFeeHint");
const nonPayableInrInput = document.getElementById("nonPayableInr");

const addRowBtn = document.getElementById("addRowBtn");
const itemsList = document.getElementById("itemsList");
const errorMsg = document.getElementById("errorMsg");
const auditBtn = document.getElementById("auditBtn");

const resultsSection = document.getElementById("resultsSection");
const savedToast = document.getElementById("savedToast");
const kpiGross = document.getElementById("kpiGross");
const kpiFlagged = document.getElementById("kpiFlagged");
const kpiInsurer = document.getElementById("kpiInsurer");
const kpiPatient = document.getElementById("kpiPatient");
const savingsRing = document.getElementById("savingsRing");
const savingsPctText = document.getElementById("savingsPctText");
const insurerBarLabel = document.getElementById("insurerBarLabel");
const flaggedBarLabel = document.getElementById("flaggedBarLabel");
const patientBarLabel = document.getElementById("patientBarLabel");
const barInsurer = document.getElementById("barInsurer");
const barFlagged = document.getElementById("barFlagged");
const barPatient = document.getElementById("barPatient");
const auditTbody = document.getElementById("auditTbody");
const draftBox = document.getElementById("draftBox");
const copyDraftBtn = document.getElementById("copyDraftBtn");
const copyStatus = document.getElementById("copyStatus");

const savedCount = document.getElementById("savedCount");
const refreshHistoryBtn = document.getElementById("refreshHistoryBtn");
const historyList = document.getElementById("historyList");
const detailRefText = document.getElementById("detailRefText");
const detailSplitText = document.getElementById("detailSplitText");

// Auth modal elements
const authModal = document.getElementById("authModal");
const closeAuthBtn = document.getElementById("closeAuthBtn");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const authTitle = document.getElementById("authTitle");
const authForm = document.getElementById("authForm");
const nameFieldWrap = document.getElementById("nameFieldWrap");
const authNameInput = document.getElementById("authName");
const authEmailInput = document.getElementById("authEmail");
const authPasswordInput = document.getElementById("authPassword");
const passwordCriteria = document.getElementById("passwordCriteria");
const critLen = document.getElementById("critLen");
const critUpper = document.getElementById("critUpper");
const critLower = document.getElementById("critLower");
const critNum = document.getElementById("critNum");
const authError = document.getElementById("authError");
const authSubmitBtn = document.getElementById("authSubmitBtn");
const guestContinueBtn = document.getElementById("guestContinueBtn");

// Other modals
const billTypeModal = document.getElementById("billTypeModal");
const closeBillTypeBtn = document.getElementById("closeBillTypeBtn");

const hubModal = document.getElementById("hubModal");
const closeHubModalBtn = document.getElementById("closeHubModalBtn");
const hubModalTitle = document.getElementById("hubModalTitle");
const hubHistoryCount = document.getElementById("hubHistoryCount");
const profileStatusText = document.getElementById("profileStatusText");
const profileNameText = document.getElementById("profileNameText");
const profileEmailText = document.getElementById("profileEmailText");
const hubAuthActionBtn = document.getElementById("hubAuthActionBtn");
const hubHistoryPreview = document.getElementById("hubHistoryPreview");
const hubOpenHistoryBtn = document.getElementById("hubOpenHistoryBtn");

const faqModal = document.getElementById("faqModal");
const closeFaqBtn = document.getElementById("closeFaqBtn");

const feedbackModal = document.getElementById("feedbackModal");
const closeFeedbackBtn = document.getElementById("closeFeedbackBtn");
const feedbackForm = document.getElementById("feedbackForm");
const feedbackMessage = document.getElementById("feedbackMessage");
const feedbackStatus = document.getElementById("feedbackStatus");

let authMode = "login";

function formatInr(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${num.toLocaleString("en-IN", {
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  })}`;
}

function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
}

function saveSession(token, user) {
  authToken = token || "";
  currentUser = user || null;
  if (authToken) {
    localStorage.setItem(STORAGE_KEYS.token, authToken);
  } else {
    localStorage.removeItem(STORAGE_KEYS.token);
  }
  if (currentUser) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(currentUser));
  } else {
    localStorage.removeItem(STORAGE_KEYS.user);
  }
  updateAuthUI();
}

function updateAuthUI() {
  const isLoggedIn = Boolean(authToken && currentUser && currentUser.email);

  openAuthBtn?.classList.toggle("hidden", isLoggedIn);
  logoutBtn?.classList.toggle("hidden", !isLoggedIn);
  drawerAuthTrigger?.classList.toggle("hidden", isLoggedIn);
  drawerLogoutBtn?.classList.toggle("hidden", !isLoggedIn);

  if (userChip) {
    userChip.classList.toggle("hidden", !isLoggedIn);
    userChip.textContent = isLoggedIn ? currentUser.name || currentUser.email : "";
  }
  if (drawerUserName) {
    drawerUserName.textContent = isLoggedIn ? currentUser.name : "Guest User";
  }
  if (drawerUserEmail) {
    drawerUserEmail.textContent = isLoggedIn ? currentUser.email : "Not signed in";
  }
  if (profileStatusText) {
    profileStatusText.textContent = isLoggedIn ? "Signed In" : "Guest Session";
  }
  if (profileNameText) {
    profileNameText.textContent = isLoggedIn ? currentUser.name : "Guest User";
  }
  if (profileEmailText) {
    profileEmailText.textContent = isLoggedIn ? currentUser.email : "Not signed in";
  }
  if (hubAuthActionBtn) {
    hubAuthActionBtn.textContent = isLoggedIn ? "Switch Account" : "Sign In / Create Account";
  }
}

function applyTheme(theme) {
  currentTheme = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", currentTheme);
  document.body.classList.toggle("light-theme", currentTheme === "light");
  localStorage.setItem(STORAGE_KEYS.theme, currentTheme);
  if (themeToggleBtn) {
    themeToggleBtn.innerHTML =
      currentTheme === "light"
        ? '<span aria-hidden="true">🌙</span>'
        : '<span aria-hidden="true">☀️</span>';
  }
}

function applyLanguage(lang) {
  currentLang = lang === "hi" ? "hi" : "en";
  document.documentElement.lang = currentLang === "hi" ? "hi" : "en";
  localStorage.setItem(STORAGE_KEYS.lang, currentLang);

  if (langToggleBtn) {
    langToggleBtn.textContent = currentLang === "hi" ? "EN" : "हिन्दी";
  }

  const cat = CATEGORIES[activeCategory];
  const isHi = currentLang === "hi";

  if (categorySummaryText) categorySummaryText.textContent = isHi ? cat.summaryHi : cat.summaryEn;
  if (bannerEyebrow) bannerEyebrow.textContent = isHi ? cat.eyebrowHi : cat.eyebrowEn;
  if (bannerHeadline) bannerHeadline.textContent = isHi ? cat.headlineHi : cat.headlineEn;
  if (bannerSubtext) bannerSubtext.textContent = isHi ? cat.subtextHi : cat.subtextEn;

  if (step1Title) step1Title.textContent = isHi ? "यह बिल किसके लिए है?" : "Who is this bill for?";
  if (step2Title) step2Title.textContent = isHi ? "कवरेज या खर्च का बंटवारा" : "Coverage or Cost Split";
  if (step3Title) step3Title.textContent = isHi ? "बिल आइटम सूची" : "Bill Line Items";

  if (providerLabel) providerLabel.textContent = isHi ? cat.providerLabelHi : cat.providerLabelEn;
  if (hospitalNameInput) hospitalNameInput.placeholder = isHi ? cat.providerPlaceholderHi : cat.providerPlaceholderEn;
  if (payerLabel) payerLabel.textContent = isHi ? cat.payerLabelHi : cat.payerLabelEn;
  if (patientNameInput) patientNameInput.placeholder = isHi ? cat.payerPlaceholderHi : cat.payerPlaceholderEn;

  if (coveredLabel) coveredLabel.textContent = isHi ? cat.coveredLabelHi : cat.coveredLabelEn;
  if (coveredHint) coveredHint.textContent = isHi ? cat.coveredHintHi : cat.coveredHintEn;
  if (copayLabel) copayLabel.textContent = isHi ? cat.copayLabelHi : cat.copayLabelEn;
  if (copayHint) copayHint.textContent = isHi ? cat.copayHintHi : cat.copayHintEn;
  if (extraFeeLabel) extraFeeLabel.textContent = isHi ? cat.extraFeeLabelHi : cat.extraFeeLabelEn;
  if (extraFeeHint) extraFeeHint.textContent = isHi ? cat.extraFeeHintHi : cat.extraFeeHintEn;

  if (detailRefText) detailRefText.textContent = isHi ? cat.detailRefHi : cat.detailRefEn;
  if (detailSplitText) detailSplitText.textContent = isHi ? cat.detailSplitHi : cat.detailSplitEn;
  if (addRowBtn) addRowBtn.textContent = isHi ? "+ नया आइटम जोड़ें" : "+ Add Another Item";

  const auditSpan = auditBtn?.querySelector("span");
  if (auditSpan) {
    auditSpan.textContent = isHi ? "बिल जांचें और बचत निकालें" : "Check Bill & Calculate Savings";
  }

  document.querySelectorAll(".cat-pill").forEach((pill) => {
    const key = pill.dataset.category;
    if (key && CATEGORIES[key]) {
      pill.textContent = isHi ? CATEGORIES[key].labelHi : CATEGORIES[key].labelEn;
    }
  });
}

function setCategory(categoryKey) {
  if (!CATEGORIES[categoryKey]) return;
  activeCategory = categoryKey;
  localStorage.setItem(STORAGE_KEYS.category, activeCategory);

  document.querySelectorAll(".cat-pill").forEach((btn) => {
    const selected = btn.dataset.category === activeCategory;
    btn.classList.toggle("active", selected);
    btn.setAttribute("aria-pressed", String(selected));
  });

  renderCategoryPresetsAndCaps();
  applyLanguage(currentLang);
}

function renderCategoryPresetsAndCaps() {
  const cat = CATEGORIES[activeCategory];

  if (capPills) {
    capPills.innerHTML = "";
    cat.caps.forEach((capLabel) => {
      const span = document.createElement("span");
      span.className = "cap-pill";
      span.textContent = capLabel;
      capPills.appendChild(span);
    });
  }

  if (presetGroup) {
    presetGroup.innerHTML = "";
    cat.presets.forEach((preset) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.textContent = preset.title;
      btn.addEventListener("click", () => loadPreset(preset));
      presetGroup.appendChild(btn);
    });
  }
}

function loadPreset(preset) {
  if (hospitalNameInput) hospitalNameInput.value = preset.provider || "";
  if (patientNameInput) patientNameInput.value = preset.payer || "";
  if (insurancePctInput) {
    insurancePctInput.value = String(preset.insurancePct ?? 0);
    if (insurancePctVal) insurancePctVal.textContent = `${insurancePctInput.value}%`;
  }
  if (copayPctInput) {
    copayPctInput.value = String(preset.copayPct ?? 0);
    if (copayPctVal) copayPctVal.textContent = `${copayPctInput.value}%`;
  }
  if (nonPayableInrInput) {
    nonPayableInrInput.value = String(preset.nonPayableInr ?? 0);
  }
  if (itemsList) {
    itemsList.innerHTML = "";
    (preset.items || []).forEach((item) => addItemRow(item));
  }
  if (errorMsg) errorMsg.textContent = "";
}

function refreshRowLabels() {
  if (!itemsList) return;
  const rows = itemsList.querySelectorAll(".item-row");
  rows.forEach((row, index) => {
    const num = index + 1;
    const nameEl = row.querySelector(".item-name");
    const qtyEl = row.querySelector(".item-qty");
    const rateEl = row.querySelector(".item-rate");
    const delEl = row.querySelector(".item-remove");

    if (nameEl) {
      nameEl.setAttribute("aria-label", `Item ${num} description`);
      nameEl.placeholder = `Item ${num} name (e.g. Consultation, Lab Test)`;
    }
    if (qtyEl) {
      qtyEl.setAttribute("aria-label", `Item ${num} quantity`);
    }
    if (rateEl) {
      rateEl.setAttribute("aria-label", `Item ${num} unit price`);
    }
    if (delEl) {
      delEl.setAttribute("aria-label", `Remove item ${num}`);
      delEl.disabled = rows.length <= 1;
    }
  });
}

function addItemRow(initial = {}) {
  if (!itemsList) return;
  const row = document.createElement("div");
  row.className = "item-row";

  const nameInput = document.createElement("input");
  nameInput.type = "text";
  nameInput.className = "item-name";
  nameInput.value = initial.name || "";

  const qtyInput = document.createElement("input");
  qtyInput.type = "number";
  qtyInput.className = "item-qty";
  qtyInput.min = "0";
  qtyInput.step = "1";
  qtyInput.value = String(initial.qty ?? 1);

  const rateInput = document.createElement("input");
  rateInput.type = "number";
  rateInput.className = "item-rate";
  rateInput.min = "0";
  rateInput.step = "0.01";
  rateInput.placeholder = "Rate ₹";
  rateInput.value = initial.unitPrice !== undefined ? String(initial.unitPrice) : "";

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "icon-btn item-remove";
  removeBtn.innerHTML = '<span aria-hidden="true">✕</span>';
  removeBtn.addEventListener("click", () => {
    if (itemsList.querySelectorAll(".item-row").length > 1) {
      row.remove();
      refreshRowLabels();
    }
  });

  row.append(nameInput, qtyInput, rateInput, removeBtn);
  itemsList.appendChild(row);
  refreshRowLabels();
}

function collectLineItems() {
  if (!itemsList) return [];
  const rows = [...itemsList.querySelectorAll(".item-row")];
  return rows
    .map((row, idx) => {
      const name = String(row.querySelector(".item-name")?.value || "").trim() || `Item ${idx + 1}`;
      const qty = Math.max(0, Number(row.querySelector(".item-qty")?.value) || 0);
      const unitPrice = Math.max(0, Number(row.querySelector(".item-rate")?.value) || 0);
      return { name, qty, unitPrice };
    })
    .filter((item) => item.unitPrice > 0 || item.qty > 0);
}

function renderReport(report, toastMessage = "") {
  if (!resultsSection || !report?.summary) return;
  resultsSection.classList.remove("hidden");

  if (savedToast) {
    savedToast.textContent = toastMessage;
  }

  const s = report.summary;
  if (kpiGross) kpiGross.textContent = formatInr(s.grossTotal);
  if (kpiFlagged) kpiFlagged.textContent = formatInr(s.totalFlaggedAmount);
  if (kpiInsurer) kpiInsurer.textContent = formatInr(s.estimatedInsurerShare);
  if (kpiPatient) kpiPatient.textContent = formatInr(s.estimatedPostAuditPatientShare);

  const gross = Math.max(0, Number(s.grossTotal) || 0);
  const flagged = Math.max(0, Number(s.totalFlaggedAmount) || 0);
  const insurer = Math.max(0, Number(s.estimatedInsurerShare) || 0);
  const patient = Math.max(0, Number(s.estimatedPostAuditPatientShare) || 0);

  const extraPct = gross > 0 ? Math.min(100, Math.round((flagged / gross) * 100)) : 0;
  if (savingsPctText) savingsPctText.textContent = `${extraPct}%`;
  if (savingsRing) {
    const circumference = 314;
    const offset = circumference - (circumference * extraPct) / 100;
    savingsRing.style.strokeDashoffset = String(offset);
  }

  if (insurerBarLabel) insurerBarLabel.textContent = `Covered/Shared: ${formatInr(insurer)}`;
  if (flaggedBarLabel) flaggedBarLabel.textContent = `Extra Found: ${formatInr(flagged)}`;
  if (patientBarLabel) patientBarLabel.textContent = `Your Share: ${formatInr(patient)}`;

  const totalMix = Math.max(1, insurer + flagged + patient);
  if (barInsurer) barInsurer.style.width = `${(insurer / totalMix) * 100}%`;
  if (barFlagged) barFlagged.style.width = `${(flagged / totalMix) * 100}%`;
  if (barPatient) barPatient.style.width = `${(patient / totalMix) * 100}%`;

  if (auditTbody) {
    auditTbody.innerHTML = "";
    (report.items || []).forEach((item) => {
      const tr = document.createElement("tr");
      const statusText =
        Array.isArray(item.flags) && item.flags.length > 0
          ? item.flags.join(", ")
          : "Within benchmark";

      const cells = [
        String(item.index ?? ""),
        String(item.name ?? ""),
        String(item.qty ?? 0),
        formatInr(item.unitPrice ?? 0),
        item.ceilingPrice !== null && item.ceilingPrice !== undefined
          ? formatInr(item.ceilingPrice)
          : "—",
        formatInr(item.lineTotal ?? 0),
        formatInr(item.potentialSaving ?? 0),
        statusText,
      ];

      cells.forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      });
      auditTbody.appendChild(tr);
    });
  }

  if (draftBox) {
    draftBox.value = report.disputeDraft || "";
  }
}

async function loadSavedAudits() {
  try {
    const res = await fetch(`${API_URL}/api/audits`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Failed to load audits");
    const data = await res.json();
    savedAuditsCache = Array.isArray(data.audits) ? data.audits : [];
  } catch {
    savedAuditsCache = [];
  }

  renderHistoryList();
}

function renderHistoryList() {
  const count = savedAuditsCache.length;
  if (savedCount) savedCount.textContent = String(count);
  if (drawerSavedCount) drawerSavedCount.textContent = String(count);
  if (hubHistoryCount) hubHistoryCount.textContent = String(count);

  if (historyList) {
    historyList.innerHTML = "";
    if (!count) {
      const empty = document.createElement("p");
      empty.className = "muted-text";
      empty.textContent = "No saved bills yet. Run an audit to save it here.";
      historyList.appendChild(empty);
    } else {
      savedAuditsCache.forEach((entry) => {
        const card = document.createElement("div");
        card.className = "history-item";

        const title = document.createElement("strong");
        title.textContent = `${entry.hospitalName || "Bill"} • ${formatInr(entry.report?.summary?.grossTotal || 0)}`;

        const meta = document.createElement("div");
        meta.className = "muted-text";
        meta.textContent = `${entry.patientName || "User"} • Saved ${formatInr(entry.report?.summary?.totalFlaggedAmount || 0)}`;

        const actions = document.createElement("div");
        actions.className = "history-actions";

        const loadBtn = document.createElement("button");
        loadBtn.type = "button";
        loadBtn.className = "btn-secondary";
        loadBtn.textContent = "Load";
        loadBtn.addEventListener("click", () => {
          if (hospitalNameInput) hospitalNameInput.value = entry.hospitalName || "";
          if (patientNameInput) patientNameInput.value = entry.patientName || "";
          if (insurancePctInput) {
            insurancePctInput.value = String(entry.insuranceCoveragePct ?? 0);
            if (insurancePctVal) insurancePctVal.textContent = `${insurancePctInput.value}%`;
          }
          if (copayPctInput) {
            copayPctInput.value = String(entry.copayPct ?? 0);
            if (copayPctVal) copayPctVal.textContent = `${copayPctInput.value}%`;
          }
          if (nonPayableInrInput) {
            nonPayableInrInput.value = String(entry.nonPayableDeductionInr ?? 0);
          }
          if (itemsList && Array.isArray(entry.lineItems) && entry.lineItems.length > 0) {
            itemsList.innerHTML = "";
            entry.lineItems.forEach((it) => addItemRow(it));
          }
          if (entry.report) {
            renderReport(entry.report, "Loaded from saved vault");
          }
        });

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn-secondary";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", async () => {
          try {
            const res = await fetch(`${API_URL}/api/audits/${encodeURIComponent(entry.id)}`, {
              method: "DELETE",
              headers: getAuthHeaders(),
            });
            if (res.ok) {
              await loadSavedAudits();
            }
          } catch {
            // Ignore network error on delete
          }
        });

        actions.append(loadBtn, delBtn);
        card.append(title, meta, actions);
        historyList.appendChild(card);
      });
    }
  }

  if (hubHistoryPreview) {
    hubHistoryPreview.innerHTML = "";
    savedAuditsCache.slice(0, 3).forEach((entry) => {
      const row = document.createElement("p");
      row.className = "muted-text";
      row.textContent = `${entry.hospitalName || "Bill"} — Gross ${formatInr(entry.report?.summary?.grossTotal || 0)}`;
      hubHistoryPreview.appendChild(row);
    });
  }
}

async function connectServer() {
  try {
    const res = await fetch(`${API_URL}/api/health`, { cache: "no-store" });
    if (!res.ok) throw new Error("Health check failed");
    if (serverBadge) {
      serverBadge.classList.remove("offline");
      serverBadge.classList.add("online");
    }
    if (serverText) serverText.textContent = "Server Online";
  } catch {
    if (serverBadge) {
      serverBadge.classList.remove("online");
      serverBadge.classList.add("offline");
    }
    if (serverText) serverText.textContent = "API Reachable on Demand";
  }
}

async function restoreSession() {
  if (!authToken) {
    updateAuthUI();
    return;
  }
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, {
      headers: getAuthHeaders(),
    });
    if (!res.ok) {
      saveSession("", null);
      return;
    }
    const data = await res.json();
    if (data?.user) {
      saveSession(authToken, data.user);
    }
  } catch {
    updateAuthUI();
  }
}

// Modals & Drawer management
function openModal(modalEl, triggerEl = null) {
  if (!modalEl) return;
  lastActiveModal = triggerEl || document.activeElement;
  modalEl.classList.remove("hidden");
  const focusable = modalEl.querySelector("button, input, textarea, select");
  focusable?.focus();
}

function closeModal(modalEl) {
  if (!modalEl) return;
  modalEl.classList.add("hidden");
  if (lastActiveModal && typeof lastActiveModal.focus === "function") {
    lastActiveModal.focus();
    lastActiveModal = null;
  }
}

function openDrawer() {
  slideMenuBackdrop?.classList.remove("hidden");
  slideMenuDrawer?.classList.add("open");
  openSlideMenuBtn?.setAttribute("aria-expanded", "true");
}

function closeDrawer() {
  slideMenuBackdrop?.classList.add("hidden");
  slideMenuDrawer?.classList.remove("open");
  openSlideMenuBtn?.setAttribute("aria-expanded", "false");
}

function setAuthTab(mode) {
  authMode = mode === "register" ? "register" : "login";
  const isReg = authMode === "register";

  tabLogin?.classList.toggle("active", !isReg);
  tabLogin?.setAttribute("aria-selected", String(!isReg));
  tabRegister?.classList.toggle("active", isReg);
  tabRegister?.setAttribute("aria-selected", String(isReg));

  nameFieldWrap?.classList.toggle("hidden", !isReg);
  passwordCriteria?.classList.toggle("hidden", !isReg);
  if (authTitle) authTitle.textContent = isReg ? "Create your BillLedger account" : "Sign in to BillLedger";
  if (authSubmitBtn) authSubmitBtn.textContent = isReg ? "Create Account" : "Sign In";
  if (authError) authError.textContent = "";
}

function updatePasswordCriteria() {
  const val = authPasswordInput?.value || "";
  critLen?.classList.toggle("met", val.length >= 8);
  critUpper?.classList.toggle("met", /[A-Z]/.test(val));
  critLower?.classList.toggle("met", /[a-z]/.test(val));
  critNum?.classList.toggle("met", /[0-9]/.test(val));
}

function playStartupSequence() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    introCurtain?.classList.add("hidden");
    postCubeZoom3D?.classList.add("hidden");
    return;
  }

  setTimeout(() => {
    introCurtain?.classList.add("fade-out");
    postCubeZoom3D?.classList.add("active");
  }, 1100);

  setTimeout(() => {
    introCurtain?.classList.add("hidden");
    postCubeZoom3D?.classList.remove("active");
    postCubeZoom3D?.classList.add("hidden");
  }, 1900);
}

function populateFloatingBg() {
  if (!floatingBg) return;
  const icons = ["₹", "🧾", "⚡", "🏥", "📊", "✓"];
  floatingBg.innerHTML = "";
  icons.forEach((sym, i) => {
    const span = document.createElement("span");
    span.className = "floating-token";
    span.textContent = sym;
    span.style.left = `${10 + i * 15}%`;
    span.style.animationDelay = `${i * 0.6}s`;
    floatingBg.appendChild(span);
  });
}

// Event listeners
langToggleBtn?.addEventListener("click", () => {
  applyLanguage(currentLang === "en" ? "hi" : "en");
});

themeToggleBtn?.addEventListener("click", () => {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

document.querySelectorAll(".cat-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    const cat = pill.dataset.category;
    if (cat) {
      setCategory(cat);
      closeModal(billTypeModal);
      closeModal(hubModal);
    }
  });
});

insurancePctInput?.addEventListener("input", () => {
  if (insurancePctVal) insurancePctVal.textContent = `${insurancePctInput.value}%`;
});

copayPctInput?.addEventListener("input", () => {
  if (copayPctVal) copayPctVal.textContent = `${copayPctInput.value}%`;
});

addRowBtn?.addEventListener("click", () => addItemRow({ qty: 1 }));

auditBtn?.addEventListener("click", async () => {
  if (errorMsg) errorMsg.textContent = "";
  const lineItems = collectLineItems();
  if (lineItems.length === 0) {
    if (errorMsg) errorMsg.textContent = "Please enter at least one bill item with a rate or quantity.";
    return;
  }

  const payload = {
    category: activeCategory,
    hospitalName: String(hospitalNameInput?.value || "").trim() || "Bill",
    patientName: String(patientNameInput?.value || "").trim() || "User",
    nonPayableDeductionInr: Math.max(0, Number(nonPayableInrInput?.value) || 0),
    insuranceCoveragePct: Math.min(100, Math.max(0, Number(insurancePctInput?.value) || 0)),
    copayPct: Math.min(100, Math.max(0, Number(copayPctInput?.value) || 0)),
    lineItems,
    saveToHistory: true,
  };

  if (auditBtn) auditBtn.disabled = true;
  try {
    const res = await fetch(`${API_URL}/api/audit`, {
      method: "POST",
      headers: getAuthHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      if (errorMsg) errorMsg.textContent = data?.error || "Unable to audit bill right now.";
      return;
    }
    renderReport(data, "✓ Audited & Saved");
    await loadSavedAudits();
  } catch {
    if (errorMsg) errorMsg.textContent = "Network error while auditing bill.";
  } finally {
    if (auditBtn) auditBtn.disabled = false;
  }
});

copyDraftBtn?.addEventListener("click", async () => {
  const text = draftBox?.value || "";
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    if (copyStatus) copyStatus.textContent = "Copied!";
  } catch {
    draftBox?.select();
    document.execCommand("copy");
    if (copyStatus) copyStatus.textContent = "Copied!";
  }
  setTimeout(() => {
    if (copyStatus) copyStatus.textContent = "";
  }, 2000);
});

refreshHistoryBtn?.addEventListener("click", () => loadSavedAudits());

// Drawer & navigation
openSlideMenuBtn?.addEventListener("click", openDrawer);
closeSlideMenuBtn?.addEventListener("click", closeDrawer);
slideMenuBackdrop?.addEventListener("click", closeDrawer);

document.querySelectorAll(".drawer-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.nav;
    closeDrawer();
    if (target === "type") openModal(billTypeModal, btn);
    else if (target === "history") {
      document.querySelector('.hub-tab[data-hub="history"]')?.click();
      if (hubModalTitle) hubModalTitle.textContent = "History";
      openModal(hubModal, btn);
    } else if (target === "profile") {
      document.querySelector('.hub-tab[data-hub="profile"]')?.click();
      if (hubModalTitle) hubModalTitle.textContent = "Profile";
      openModal(hubModal, btn);
    } else if (target === "faq") openModal(faqModal, btn);
    else if (target === "feedback") openModal(feedbackModal, btn);
  });
});

// Auth modal & actions
openAuthBtn?.addEventListener("click", (e) => {
  setAuthTab("login");
  openModal(authModal, e.currentTarget);
});

drawerAuthTrigger?.addEventListener("click", (e) => {
  closeDrawer();
  setAuthTab("login");
  openModal(authModal, e.currentTarget);
});

hubAuthActionBtn?.addEventListener("click", (e) => {
  closeModal(hubModal);
  setAuthTab("login");
  openModal(authModal, e.currentTarget);
});

guestContinueBtn?.addEventListener("click", () => {
  saveSession("", null);
  closeModal(authModal);
  loadSavedAudits();
});

function handleLogout() {
  saveSession("", null);
  closeDrawer();
  loadSavedAudits();
}

logoutBtn?.addEventListener("click", handleLogout);
drawerLogoutBtn?.addEventListener("click", handleLogout);

closeAuthBtn?.addEventListener("click", () => closeModal(authModal));
tabLogin?.addEventListener("click", () => setAuthTab("login"));
tabRegister?.addEventListener("click", () => setAuthTab("register"));
authPasswordInput?.addEventListener("input", updatePasswordCriteria);

authForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (authError) authError.textContent = "";

  const email = String(authEmailInput?.value || "").trim();
  const password = String(authPasswordInput?.value || "");
  const name = String(authNameInput?.value || "").trim();

  const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
  const body = authMode === "register" ? { name, email, password } : { email, password };

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      if (authError) authError.textContent = data?.error || "Authentication failed.";
      return;
    }
    saveSession(data.token, data.user);
    closeModal(authModal);
    await loadSavedAudits();
  } catch {
    if (authError) authError.textContent = "Network error during authentication.";
  }
});

// Hub tabs
document.querySelectorAll(".hub-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const key = tab.dataset.hub;
    document.querySelectorAll(".hub-tab").forEach((t) => {
      const active = t === tab;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".hub-panel").forEach((panel) => {
      panel.classList.add("hidden");
    });
    const activePanel = document.getElementById(
      `hubPanel${key.charAt(0).toUpperCase()}${key.slice(1)}`
    );
    activePanel?.classList.remove("hidden");
    if (hubModalTitle) {
      hubModalTitle.textContent = tab.textContent.replace(/\(\d+\)/, "").trim();
    }
  });
});

closeBillTypeBtn?.addEventListener("click", () => closeModal(billTypeModal));
closeHubModalBtn?.addEventListener("click", () => closeModal(hubModal));
closeFaqBtn?.addEventListener("click", () => closeModal(faqModal));
closeFeedbackBtn?.addEventListener("click", () => closeModal(feedbackModal));

hubOpenHistoryBtn?.addEventListener("click", () => {
  closeModal(hubModal);
  document.getElementById("historyPanel")?.scrollIntoView({ behavior: "smooth" });
});

feedbackForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (feedbackStatus) feedbackStatus.textContent = "Thank you for your feedback!";
  if (feedbackMessage) feedbackMessage.value = "";
  setTimeout(() => {
    if (feedbackStatus) feedbackStatus.textContent = "";
    closeModal(feedbackModal);
  }, 1200);
});

// Close open modals/drawer on Escape
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (slideMenuDrawer?.classList.contains("open")) {
    closeDrawer();
    return;
  }
  [authModal, billTypeModal, hubModal, faqModal, feedbackModal].forEach((m) => {
    if (m && !m.classList.contains("hidden")) {
      closeModal(m);
    }
  });
});

// Initial boot
applyTheme(currentTheme);
populateFloatingBg();
setCategory(activeCategory);
addItemRow({ name: "Doctor Consultation", qty: 1, unitPrice: 950 });
addItemRow({ name: "Sterile Gloves", qty: 5, unitPrice: 60 });
updateAuthUI();
playStartupSequence();
connectServer();
restoreSession().then(() => loadSavedAudits());