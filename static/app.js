const API_BASE_URL = "https://med-report-ai.onrender.com/";
const LOCALE = {
  kn: {
    name: "Kannada",
    summaryHeading: "ಸರಳ ವೈದ್ಯಕೀಯ ಸಾರಾಂಶ",
    timetableHeading: "ಔಷಧಿ ವೇಳಾಪಟ್ಟಿ",
    dangerHeading: "ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು",
    colMedicine: "Medicine Name (ಔಷಧಿ ಹೆಸರು)",
    colMorning: "Morning (ಬೆಳಗ್ಗೆ)",
    colAfternoon: "Afternoon (ಮಧ್ಯಾಹ್ನ)",
    colNight: "Night (ರಾತ್ರಿ)",
    colDuration: "How many days? (ಎಷ್ಟು ದಿನ?)",
    allergyPrefix: "ಅಲರ್ಜಿ (Allergies):",
  },
  hi: {
    name: "Hindi",
    summaryHeading: "सरल चिकित्सा सारांश",
    timetableHeading: "दवा की समय-सारणी",
    dangerHeading: "चेतावनी के संकेत",
    colMedicine: "Medicine Name (दवा का नाम)",
    colMorning: "Morning (सुबह)",
    colAfternoon: "Afternoon (दोपहर)",
    colNight: "Night (रात)",
    colDuration: "How many days? (कितने दिन?)",
    allergyPrefix: "एलर्जी (Allergies):",
  },
  ta: {
    name: "Tamil",
    summaryHeading: "எளிய மருத்துவ சுருக்கம்",
    timetableHeading: "மருந்து அட்டவணை",
    dangerHeading: "எச்சரிக்கை அறிகுறிகள்",
    colMedicine: "Medicine Name (மருந்தின் பெயர்)",
    colMorning: "Morning (காலை)",
    colAfternoon: "Afternoon (மதியம்)",
    colNight: "Night (இரவு)",
    colDuration: "How many days? (எத்தனை நாட்கள்?)",
    allergyPrefix: "ஒவ்வாமை (Allergies):",
  },
  te: {
    name: "Telugu",
    summaryHeading: "సరళమైన వైద్య సారాంశం",
    timetableHeading: "మందుల పట్టిక",
    dangerHeading: "హెచ్చరిక సంకేతాలు",
    colMedicine: "Medicine Name (మందు పేరు)",
    colMorning: "Morning (ఉదయం)",
    colAfternoon: "Afternoon (మధ్యాహ్నం)",
    colNight: "Night (రాత్రి)",
    colDuration: "How many days? (ఎన్ని రోజులు?)",
    allergyPrefix: "అలెర్జీలు (Allergies):",
  },
};

const SAMPLE_REPORT = `DISCHARGE SUMMARY
Patient Name: Ramesh K. | Age/Sex: 48 / Male
Diagnosis: Acute Appendicitis (Post Laparoscopic Appendectomy)
Allergic To: Sulfa drugs (causes skin rash)

Hospital Course:
Patient underwent uncomplicated laparoscopic appendectomy on 28/11/2026. Post-operative recovery was smooth. Tolerating oral diet and ambulating well.

Discharge Medications:
1. Tab. Pantoprazole 40 mg - 1 tablet in the morning before breakfast for 7 days.
2. Tab. Paracetamol 500 mg - 1 tablet in the morning, 1 tablet in the afternoon, and 1 tablet at night after food for 5 days for pain.
3. Oral rehydration salts - As directed if needed for hydration.

Danger Signs / When to Seek Urgent Care:
- High fever above 101°F or chills.
- Severe or worsening abdominal pain, persistent vomiting.
- Redness, swelling, pus, or bleeding from the surgical wound.`;

const DEMO_CREDS = {
  patient: { email: "patient@mediexplain.ai", pass: "patient123", label: "Patient" },
  doctor: { email: "doctor@mediexplain.ai", pass: "doctor123", label: "Doctor" },
};

const NAV_ICONS = {
  upload: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>`,
  overview: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>`,
  meds: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>`,
  danger: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`,
  audio: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>`,
  clinical: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>`,
  audit: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>`,
  preview: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>`,
  metrics: `<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>`,
};

const PATIENT_NAV = [
  { id: "view-upload", label: "Upload Report", icon: NAV_ICONS.upload, requiresReport: false },
  { id: "view-patient-overview", label: "Care Overview", icon: NAV_ICONS.overview, requiresReport: true },
  { id: "view-patient-meds", label: "Medicine Schedule", icon: NAV_ICONS.meds, requiresReport: true },
  { id: "view-patient-danger", label: "Danger Signs & Notes", icon: NAV_ICONS.danger, requiresReport: true },
  { id: "view-patient-audio", label: "Audio Guide", icon: NAV_ICONS.audio, requiresReport: true },
];

const DOCTOR_NAV = [
  { id: "view-upload", label: "Intake & QA", icon: NAV_ICONS.upload, requiresReport: false },
  { id: "view-doctor-clinical", label: "Clinical Synopsis", icon: NAV_ICONS.clinical, requiresReport: true },
  { id: "view-doctor-audit", label: "Verification & Audit", icon: NAV_ICONS.audit, requiresReport: true },
  { id: "view-doctor-preview", label: "Patient Preview", icon: NAV_ICONS.preview, requiresReport: true },
  { id: "view-doctor-metrics", label: "Model Metrics", icon: NAV_ICONS.metrics, requiresReport: false },
];

const state = {
  token: sessionStorage.getItem("mediexplain_token") || null,
  user: null,
  loginRole: "patient",
  activeView: "view-upload",
  selectedLanguage: "kn",
  selectedFile: null,
  lastApiResponse: null,
  medSlotFilter: "all",
  doseChecks: {},
  patientQuestions: [
    "When should I schedule my stitch removal / follow-up visit?",
  ],
  auditFilter: "all",
  auditSearch: "",
  counselingChecks: {},
  currentAudioUrl: null,
  audioLoadedForKey: null,
};

// DOM References
const loginView = document.getElementById("loginView");
const appShell = document.getElementById("appShell");
const loginForm = document.getElementById("loginForm");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const loginSubmitBtn = document.getElementById("loginSubmitBtn");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const fillDemoBtn = document.getElementById("fillDemoBtn");

const fileInput = document.getElementById("fileInput");
const dropzone = document.getElementById("dropzone");
const filePillContainer = document.getElementById("filePillContainer");
const fileNameText = document.getElementById("fileNameText");
const changeFileBtn = document.getElementById("changeFileBtn");
const pageSelectorContainer = document.getElementById("pageSelectorContainer");
const pageSelect = document.getElementById("pageSelect");
const togglePasteBtn = document.getElementById("togglePasteBtn");
const pasteContainer = document.getElementById("pasteContainer");
const pasteTextarea = document.getElementById("pasteTextarea");
const loadSampleBtn = document.getElementById("loadSampleBtn");
const simulateHallucination = document.getElementById("simulateHallucination");
const explainBtn = document.getElementById("explainBtn");
const explainBtnIcon = document.getElementById("explainBtnIcon");
const explainBtnText = document.getElementById("explainBtnText");
const errorAlert = document.getElementById("errorAlert");

const ttsAudio = document.getElementById("ttsAudio");
const playPauseBtn = document.getElementById("playPauseBtn");
const playIcon = document.getElementById("playIcon");
const pauseIcon = document.getElementById("pauseIcon");
const audioSeekBar = document.getElementById("audioSeekBar");
const audioTimeDisplay = document.getElementById("audioTimeDisplay");

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function authHeaders(extra = {}) {
  const headers = { ...extra };
  if (state.token) {
    headers["Authorization"] = `Bearer ${state.token}`;
  }
  return headers;
}

// =========================================================
// AUTHENTICATION & PORTAL ENTRY
// =========================================================

function setLoginRole(role) {
  state.loginRole = role;
  document.querySelectorAll(".login-role-tab").forEach((tab) => {
    const active = tab.dataset.role === role;
    tab.className = active
      ? "login-role-tab py-2.5 px-3 rounded-xl text-sm font-semibold bg-white text-[#0F2342] shadow-sm ring-1 ring-slate-200/70 transition-all"
      : "login-role-tab py-2.5 px-3 rounded-xl text-sm font-medium text-slate-600 hover:text-[#0F2342] transition-all";
  });

  const demo = DEMO_CREDS[role];
  loginUsername.placeholder = demo.email;
  loginSubmitBtn.textContent = `Sign In to ${demo.label} Portal`;
  document.getElementById("demoEmailLabel").textContent = demo.email;
  document.getElementById("demoPassLabel").textContent = demo.pass;
  const badge = document.getElementById("demoRoleBadge");
  badge.textContent = demo.label;
  badge.className =
    role === "doctor"
      ? "px-2.5 py-1 rounded-full bg-white text-[#059669] border border-[#CBEBDD] font-semibold"
      : "px-2.5 py-1 rounded-full bg-white text-[#0F2342] border border-[#CBEBDD] font-semibold";
  loginError.classList.add("hidden");
}

document.querySelectorAll(".login-role-tab").forEach((tab) => {
  tab.addEventListener("click", () => setLoginRole(tab.dataset.role));
});

togglePasswordBtn.addEventListener("click", () => {
  const isPass = loginPassword.type === "password";
  loginPassword.type = isPass ? "text" : "password";
  togglePasswordBtn.textContent = isPass ? "Hide" : "Show";
});

fillDemoBtn.addEventListener("click", () => {
  const demo = DEMO_CREDS[state.loginRole];
  loginUsername.value = demo.email;
  loginPassword.value = demo.pass;
  loginForm.requestSubmit();
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("hidden");
  loginSubmitBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: loginUsername.value.trim(),
        password: loginPassword.value,
        role: state.loginRole,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Unable to sign in.");
    }
    state.token = data.token;
    state.user = data.user;
    sessionStorage.setItem("mediexplain_token", state.token);
    enterAppShell();
  } catch (err) {
    loginError.textContent = err.message || "Authentication failed.";
    loginError.classList.remove("hidden");
  } finally {
    loginSubmitBtn.disabled = false;
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  try {
    await fetch(`${API_BASE_URL}/api/auth/logout`, {
      method: "POST",
      headers: authHeaders(),
    });
  } catch (_) {}
  state.token = null;
  state.user = null;
  state.lastApiResponse = null;
  sessionStorage.removeItem("mediexplain_token");
  resetAudioPlayer();
  appShell.classList.add("hidden");
  loginView.classList.remove("hidden");
  loginPassword.value = "";
});

async function restoreSession() {
  if (!state.token) return;
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/me`, { headers: authHeaders() });
    if (!res.ok) {
      sessionStorage.removeItem("mediexplain_token");
      state.token = null;
      return;
    }
    const data = await res.json();
    state.user = data.user;
    enterAppShell();
  } catch (_) {
    sessionStorage.removeItem("mediexplain_token");
    state.token = null;
  }
}

function enterAppShell() {
  loginView.classList.add("hidden");
  appShell.classList.remove("hidden");

  const isDoctor = state.user.role === "doctor";
  const badge = document.getElementById("headerRoleBadge");
  badge.textContent = isDoctor ? "Doctor Portal" : "Patient Portal";
  badge.className = isDoctor
    ? "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#10B981]/20 text-[#A7F3D0] border border-[#34D399]/30"
    : "px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white border border-white/20";

  document.getElementById("headerSubtitle").textContent = isDoctor
    ? "Clinical verification, source citation audit & sign-off"
    : "Personalized discharge guidance in your regional language";

  const initials = state.user.full_name
    .replace(/^Dr\.\s+/i, "")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  document.getElementById("userAvatar").textContent = initials || "U";
  document.getElementById("userDisplayName").textContent = state.user.full_name;
  document.getElementById("userDisplayId").textContent = state.user.subtitle;

  document.getElementById("doctorQaControls").classList.toggle("hidden", !isDoctor);
  document.getElementById("uploadViewTitle").textContent = isDoctor
    ? "Clinical Report Intake & QA"
    : "Upload Your Discharge Summary";
  document.getElementById("uploadViewDesc").textContent = isDoctor
    ? "Upload or paste a patient discharge report to run multilingual generation and automated prescription grounding."
    : "Upload a PDF or photo of your discharge summary, or paste text, to read and listen in your language.";

  renderSidebarContextCard(isDoctor);
  renderSidebarNav();
  switchView("view-upload");
}

function renderSidebarContextCard(isDoctor) {
  const card = document.getElementById("sidebarContextCard");
  if (isDoctor) {
    card.innerHTML = `
      <div class="font-semibold text-[#0F2342]">Clinician Capabilities</div>
      <p class="text-slate-500 leading-relaxed">English clinical synopses, raw source text, medication grounding scores, model metrics, and sign-off.</p>
      <div class="pt-1 text-[11px] text-[#059669] font-semibold">${escapeHtml(state.user.department_or_id)}</div>
    `;
  } else {
    card.innerHTML = `
      <div class="font-semibold text-[#0F2342]">Patient Care Guide</div>
      <p class="text-slate-500 leading-relaxed">Simplified regional summary with an interactive daily dose tracker and voice playback.</p>
      <div class="pt-1 text-[11px] text-[#059669] font-semibold">${escapeHtml(state.user.department_or_id)}</div>
    `;
  }
}

// =========================================================
// MULTI-PAGE VIEW NAVIGATION
// =========================================================

function getNavItems() {
  return state.user && state.user.role === "doctor" ? DOCTOR_NAV : PATIENT_NAV;
}

function renderSidebarNav() {
  const nav = document.getElementById("sidebarNav");
  nav.innerHTML = "";
  const items = getNavItems();

  items.forEach((item) => {
    const isActive = state.activeView === item.id;
    const locked = item.requiresReport && !state.lastApiResponse;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.nav = item.id;
    btn.className = isActive
      ? "flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[#E6F7F0] text-[#0F2342] ring-1 ring-[#BEE8D6] whitespace-nowrap transition-colors"
      : "flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-slate-600 hover:bg-slate-100/80 hover:text-[#0F2342] whitespace-nowrap transition-colors";

    btn.innerHTML = `
      <span class="flex items-center gap-2.5">
        <span class="${isActive ? "text-[#059669]" : "text-slate-400"}">${item.icon}</span>
        <span>${escapeHtml(item.label)}</span>
      </span>
      ${locked ? '<span class="hidden lg:inline-block w-1.5 h-1.5 rounded-full bg-slate-300"></span>' : ""}
    `;
    btn.addEventListener("click", () => switchView(item.id));
    nav.appendChild(btn);
  });
}

function switchView(viewId) {
  state.activeView = viewId;
  renderSidebarNav();

  document.querySelectorAll("main > section.view-panel").forEach((sec) => {
    sec.classList.add("hidden");
  });

  const navItem = getNavItems().find((i) => i.id === viewId);
  if (navItem && navItem.requiresReport && !state.lastApiResponse) {
    document.getElementById("view-needs-report").classList.remove("hidden");
    return;
  }

  const target = document.getElementById(viewId);
  if (target) {
    target.classList.remove("hidden");
  }

  if (viewId === "view-doctor-metrics") {
    loadSessionMetrics();
  }
}

document.addEventListener("click", (e) => {
  const jump = e.target.closest(".jump-nav");
  if (jump && jump.dataset.nav) {
    switchView(jump.dataset.nav);
  }
});

// =========================================================
// UPLOAD, LANGUAGE & REPORT SUBMISSION
// =========================================================

document.querySelectorAll(".lang-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.selectedLanguage = btn.dataset.lang;
    document.querySelectorAll(".lang-btn").forEach((b) => {
      const isSelected = b.dataset.lang === state.selectedLanguage;
      b.classList.toggle("bg-[#0F2342]", isSelected);
      b.classList.toggle("text-white", isSelected);
      b.classList.toggle("shadow-sm", isSelected);
      b.classList.toggle("bg-slate-50", !isSelected);
      b.classList.toggle("text-slate-700", !isSelected);
      b.classList.toggle("border", !isSelected);
      b.classList.toggle("border-slate-200", !isSelected);
      b.querySelector(".lang-check").classList.toggle("hidden", !isSelected);
    });
  });
});

dropzone.addEventListener("click", () => fileInput.click());
changeFileBtn.addEventListener("click", () => fileInput.click());

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("border-[#10B981]", "bg-[#F0FAF5]");
});
dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("border-[#10B981]", "bg-[#F0FAF5]");
});
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("border-[#10B981]", "bg-[#F0FAF5]");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleSelectedFile(e.dataTransfer.files[0]);
  }
});
fileInput.addEventListener("change", () => {
  if (fileInput.files && fileInput.files[0]) {
    handleSelectedFile(fileInput.files[0]);
  }
});

async function handleSelectedFile(file) {
  state.selectedFile = file;
  fileNameText.textContent = file.name;
  dropzone.classList.add("hidden");
  filePillContainer.classList.remove("hidden");
  errorAlert.classList.add("hidden");

  pageSelectorContainer.classList.add("hidden");
  pageSelect.innerHTML = '<option value="1">Page 1</option>';

  if (file.name.toLowerCase().endsWith(".pdf")) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(`${API_BASE_URL}/api/inspect-file`, {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.page_count > 1) {
          pageSelect.innerHTML = "";
          for (let i = 1; i <= data.page_count; i++) {
            const opt = document.createElement("option");
            opt.value = String(i);
            opt.textContent = `Page ${i}`;
            pageSelect.appendChild(opt);
          }
          pageSelectorContainer.classList.remove("hidden");
        }
      }
    } catch (err) {
      console.warn("Could not inspect PDF page count:", err);
    }
  }
}

togglePasteBtn.addEventListener("click", () => {
  pasteContainer.classList.toggle("hidden");
});

loadSampleBtn.addEventListener("click", () => {
  pasteContainer.classList.remove("hidden");
  pasteTextarea.value = SAMPLE_REPORT;
  state.selectedFile = null;
  dropzone.classList.remove("hidden");
  filePillContainer.classList.add("hidden");
  pageSelectorContainer.classList.add("hidden");
  errorAlert.classList.add("hidden");
});

explainBtn.addEventListener("click", async () => {
  errorAlert.classList.add("hidden");
  const pastedText = pasteTextarea.value.trim();

  if (!state.selectedFile && !pastedText) {
    showError("Please upload a discharge summary file or paste the report text.");
    return;
  }

  setLoading(true);
  resetAudioPlayer();

  try {
    const formData = new FormData();
    if (state.selectedFile) {
      formData.append("file", state.selectedFile);
      formData.append("page_number", pageSelect.value || "1");
    } else {
      formData.append("text_input", pastedText);
    }
    formData.append("language", state.selectedLanguage);
    if (state.user && state.user.role === "doctor") {
      formData.append("simulate_hallucination", simulateHallucination.checked ? "true" : "false");
    }

    const response = await fetch(`${API_BASE_URL}/api/explain`, {
      method: "POST",
      headers: authHeaders(),
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || "Failed to process discharge summary.");
    }

    state.lastApiResponse = data;
    state.doseChecks = {};
    state.counselingChecks = {};

    const loc = LOCALE[data.language] || LOCALE.kn;
    const reportBadge = document.getElementById("activeReportBadge");
    reportBadge.textContent = `${loc.name} • Page ${data.page_number}/${data.total_pages}`;
    reportBadge.classList.remove("hidden");

    if (data.role === "doctor") {
      renderDoctorWorkspace(data);
      const hasFlagged = data.verification && !data.verification.all_verified;
      switchView(hasFlagged ? "view-doctor-audit" : "view-doctor-clinical");
    } else {
      renderPatientWorkspace(data);
      switchView("view-patient-overview");
    }
  } catch (err) {
    showError(err.message || "An unexpected error occurred.");
  } finally {
    setLoading(false);
  }
});

function setLoading(isLoading) {
  explainBtn.disabled = isLoading;
  if (isLoading) {
    explainBtnIcon.innerHTML = `<svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg>`;
    explainBtnText.textContent = "Processing Report...";
  } else {
    explainBtnIcon.innerHTML = `<svg class="w-4 h-4 text-[#6EE7B7]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`;
    explainBtnText.textContent = "Analyze & Explain Report";
  }
}

function showError(msg) {
  errorAlert.textContent = msg;
  errorAlert.classList.remove("hidden");
}

// =========================================================
// PATIENT WORKSPACE RENDERING & INTERACTIONS
// =========================================================

function renderPatientWorkspace(data) {
  const lang = data.language || "kn";
  const loc = LOCALE[lang] || LOCALE.kn;
  const exp = data.explanation;
  const safety = data.safety_summary || { all_verified: true, flagged_count: 0, flagged_drugs: [] };

  // KPIs
  const meds = exp.medicine_timetable || [];
  document.getElementById("ptKpiMedCount").textContent = String(meds.length);
  document.getElementById("ptKpiLang").textContent = loc.name;
  const kpiSafety = document.getElementById("ptKpiSafety");
  const kpiSafetySub = document.getElementById("ptKpiSafetySub");
  if (safety.all_verified) {
    kpiSafety.textContent = "Verified";
    kpiSafety.className = "text-base font-bold text-emerald-700 mt-1.5";
    kpiSafetySub.textContent = "Matches your hospital report";
  } else {
    kpiSafety.textContent = `${safety.flagged_count} Item Flagged`;
    kpiSafety.className = "text-base font-bold text-red-600 mt-1.5";
    kpiSafetySub.textContent = "Confirm with your doctor";
  }

  // Overview
  document.getElementById("ptSummaryHeading").textContent = loc.summaryHeading;
  document.getElementById("ptSummaryText").textContent = (exp.summary_lines || [])
    .map((l) => l.text_regional)
    .join(" ");

  const allergyContainer = document.getElementById("ptAllergyContainer");
  allergyContainer.innerHTML = "";
  if (exp.allergies_regional && exp.allergies_regional.length > 0) {
    allergyContainer.classList.remove("hidden");
    exp.allergies_regional.forEach((allergy) => {
      const badge = document.createElement("span");
      badge.className = "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300";
      badge.innerHTML = `<span>⚠️ ${escapeHtml(loc.allergyPrefix)}</span><span>${escapeHtml(allergy)}</span>`;
      allergyContainer.appendChild(badge);
    });
  } else {
    allergyContainer.classList.add("hidden");
  }

  // Recovery Tips
  const tips = exp.recovery_tips_regional || [];
  const tipsCard = document.getElementById("ptRecoveryTipsCard");
  const tipsList = document.getElementById("ptRecoveryTipsList");
  tipsList.innerHTML = "";
  if (tips.length > 0) {
    tipsCard.classList.remove("hidden");
    tips.forEach((tip) => {
      const li = document.createElement("li");
      li.textContent = tip.text_regional;
      tipsList.appendChild(li);
    });
  } else {
    tipsCard.classList.add("hidden");
  }

  // Patient Safety Banner
  const banner = document.getElementById("ptSafetyBanner");
  if (safety.all_verified) {
    banner.className = "mt-5 rounded-xl p-4 text-sm bg-emerald-50 border border-emerald-200 text-emerald-900";
    banner.innerHTML = "✅ <strong>Verified Care Plan:</strong> All listed medicines and doses match your discharge report.";
  } else {
    banner.className = "mt-5 rounded-xl p-4 text-sm bg-red-50 border border-red-200 text-red-900";
    banner.innerHTML = `⚠️ <strong>Please Double-Check:</strong> Ask your doctor or pharmacist to confirm <strong>${escapeHtml((safety.flagged_drugs || []).join(", "))}</strong> before taking it.`;
  }

  // Medicine Schedule
  document.getElementById("ptTimetableHeading").textContent = loc.timetableHeading;
  document.getElementById("ptColMedicine").textContent = loc.colMedicine;
  document.getElementById("ptColMorning").textContent = loc.colMorning;
  document.getElementById("ptColAfternoon").textContent = loc.colAfternoon;
  document.getElementById("ptColNight").textContent = loc.colNight;
  document.getElementById("ptColDuration").textContent = loc.colDuration;
  renderPatientMedicineTable();

  // Danger Signs & Questions
  document.getElementById("ptDangerHeading").textContent = loc.dangerHeading;
  const dangerList = document.getElementById("ptDangerList");
  dangerList.innerHTML = "";
  (exp.danger_signs || []).forEach((sign) => {
    const li = document.createElement("li");
    li.textContent = sign.text_regional;
    dangerList.appendChild(li);
  });
  renderPatientQuestions();

  // Audio Guide
  document.getElementById("listenLabel").textContent = `Listen to this summary in ${loc.name}`;
  const summaryText = (exp.summary_lines || []).map((l) => l.text_regional).join(". ");
  const dangerText = (exp.danger_signs || []).map((d) => d.text_regional).join(". ");
  document.getElementById("audioTranscriptText").textContent = `${summaryText}. ${dangerText}`.trim();
}

function isDoseSlotActive(val) {
  const clean = (val || "").trim();
  return clean !== "" && clean !== "—" && clean !== "-" && clean.toLowerCase() !== "none";
}

function renderPatientMedicineTable() {
  if (!state.lastApiResponse) return;
  const meds = state.lastApiResponse.explanation.medicine_timetable || [];
  const tbody = document.getElementById("ptMedicineTableBody");
  tbody.innerHTML = "";

  let totalSlots = 0;
  let checkedSlots = 0;

  const filtered = meds.filter((med) => {
    if (state.medSlotFilter === "all") return true;
    return isDoseSlotActive(med[state.medSlotFilter]);
  });

  meds.forEach((med, idx) => {
    ["morning", "afternoon", "night"].forEach((slot) => {
      if (isDoseSlotActive(med[slot])) {
        totalSlots += 1;
        if (state.doseChecks[`${idx}-${slot}`]) checkedSlots += 1;
      }
    });
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-5 px-4 text-center text-slate-500 text-sm">No medicines scheduled for this time slot.</td></tr>`;
  } else {
    filtered.forEach((med) => {
      const idx = meds.indexOf(med);
      const isFlagged = med.verified === false;
      const tr = document.createElement("tr");
      tr.className = isFlagged ? "bg-red-50 text-red-900" : "hover:bg-slate-50";

      const renderSlotCell = (slot) => {
        const val = med[slot] || "—";
        if (!isDoseSlotActive(val)) {
          return `<td class="py-3 px-3.5 text-slate-400">—</td>`;
        }
        const key = `${idx}-${slot}`;
        const checked = !!state.doseChecks[key];
        return `
          <td class="py-3 px-3.5">
            <label class="inline-flex items-center gap-2 cursor-pointer select-none">
              <input type="checkbox" data-dose-key="${key}" ${checked ? "checked" : ""} class="dose-check rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
              <span class="${checked ? "line-through text-slate-400" : ""}">${escapeHtml(val)}</span>
            </label>
          </td>
        `;
      };

      const flagBadge = isFlagged
        ? `<span class="ml-1.5 px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">CHECK WITH DOCTOR</span>`
        : "";

      tr.innerHTML = `
        <td class="py-3 px-3.5 font-medium">
          <div>${escapeHtml(med.drug_name_regional)} ${flagBadge}</div>
          <div class="text-xs text-slate-500 mt-0.5">${escapeHtml(med.dose_regional || "")}</div>
        </td>
        ${renderSlotCell("morning")}
        ${renderSlotCell("afternoon")}
        ${renderSlotCell("night")}
        <td class="py-3 px-3.5">${escapeHtml(med.duration_regional)}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  document.getElementById("ptAdherenceText").textContent = `${checkedSlots} / ${totalSlots} taken`;
  const pct = totalSlots > 0 ? Math.round((checkedSlots / totalSlots) * 100) : 0;
  document.getElementById("ptAdherenceBar").style.width = `${pct}%`;
}

document.querySelectorAll(".med-slot-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.medSlotFilter = btn.dataset.slot;
    document.querySelectorAll(".med-slot-filter").forEach((b) => {
      const active = b.dataset.slot === state.medSlotFilter;
      b.className = active
        ? "med-slot-filter px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0F2342] text-white"
        : "med-slot-filter px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200";
    });
    renderPatientMedicineTable();
  });
});

document.getElementById("ptMedicineTableBody").addEventListener("change", (e) => {
  if (e.target.classList.contains("dose-check")) {
    state.doseChecks[e.target.dataset.doseKey] = e.target.checked;
    renderPatientMedicineTable();
  }
});

function renderPatientQuestions() {
  const list = document.getElementById("ptQuestionsList");
  list.innerHTML = "";
  if (state.patientQuestions.length === 0) {
    list.innerHTML = `<li class="text-xs text-slate-400">No questions saved yet.</li>`;
    return;
  }
  state.patientQuestions.forEach((q, idx) => {
    const li = document.createElement("li");
    li.className = "flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5";
    li.innerHTML = `
      <span>${escapeHtml(q)}</span>
      <button type="button" data-q-idx="${idx}" class="remove-question text-xs text-slate-400 hover:text-red-600 font-semibold">Remove</button>
    `;
    list.appendChild(li);
  });
}

document.getElementById("ptAddQuestionBtn").addEventListener("click", () => {
  const input = document.getElementById("ptQuestionInput");
  const val = input.value.trim();
  if (!val) return;
  state.patientQuestions.unshift(val);
  input.value = "";
  renderPatientQuestions();
});

document.getElementById("ptQuestionsList").addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-question")) {
    const idx = Number(e.target.dataset.qIdx);
    state.patientQuestions.splice(idx, 1);
    renderPatientQuestions();
  }
});

// =========================================================
// DOCTOR WORKSPACE RENDERING & INTERACTIONS
// =========================================================

function renderDoctorWorkspace(data) {
  const exp = data.explanation;
  const ver = data.verification;
  const brief = exp.clinical_brief || {};
  const loc = LOCALE[data.language] || LOCALE.kn;

  // Clinical Synopsis & Source
  document.getElementById("docExtractionBadge").textContent = `Source: ${data.extraction_method || "text"}`;
  document.getElementById("docPageMeta").textContent = `Page ${data.page_number} of ${data.total_pages}`;
  document.getElementById("docPrimaryDiagnosis").textContent = brief.primary_diagnosis_en || "Extracted from discharge report";
  document.getElementById("docClinicalCourse").textContent = brief.clinical_course_en || "Review extracted source document on the right.";
  document.getElementById("docAllergiesEn").textContent =
    brief.allergies_en && brief.allergies_en.length > 0 ? brief.allergies_en.join(", ") : "None documented";
  document.getElementById("docFollowUpEn").textContent = brief.follow_up_plan_en || "Not explicitly specified in report";

  const checklistEl = document.getElementById("docCounselingChecklist");
  checklistEl.innerHTML = "";
  const checks = brief.counseling_checklist || [];
  if (checks.length === 0) {
    checklistEl.innerHTML = `<p class="text-xs text-slate-400">No additional counseling checklist items extracted.</p>`;
  } else {
    checks.forEach((item, idx) => {
      const checked = !!state.counselingChecks[idx];
      const label = document.createElement("label");
      label.className = "flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer text-xs text-slate-700";
      label.innerHTML = `
        <input type="checkbox" data-counsel-idx="${idx}" ${checked ? "checked" : ""} class="counsel-check mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
        <span class="${checked ? "line-through text-slate-400" : ""}">${escapeHtml(item)}</span>
      `;
      checklistEl.appendChild(label);
    });
  }

  renderRawSourceText();

  // Verification KPIs
  const totalMeds = (ver.item_results || []).length;
  const verifiedMeds = (ver.item_results || []).filter((r) => r.verified).length;
  const flaggedCount = (ver.flagged_items || []).length;

  document.getElementById("docKpiScore").textContent = `${ver.overall_score}%`;
  document.getElementById("docKpiVerified").textContent = `${verifiedMeds} / ${totalMeds}`;
  const flaggedEl = document.getElementById("docKpiFlagged");
  flaggedEl.textContent = String(flaggedCount);
  flaggedEl.className = flaggedCount > 0 ? "text-2xl font-bold text-red-600 mt-1" : "text-2xl font-bold text-emerald-600 mt-1";

  const signoffKpi = document.getElementById("docKpiSignoff");
  signoffKpi.textContent = "Pending Review";
  signoffKpi.className = "text-sm font-bold text-amber-600 mt-2";
  document.getElementById("docSignoffStatusBanner").classList.add("hidden");

  renderDoctorAuditTable();

  // Patient Preview
  document.getElementById("prevSummaryHeading").textContent = `${loc.summaryHeading} (${loc.name})`;
  document.getElementById("prevSummaryText").textContent = (exp.summary_lines || [])
    .map((l) => l.text_regional)
    .join(" ");

  const prevMedBody = document.getElementById("prevMedBody");
  prevMedBody.innerHTML = "";
  (exp.medicine_timetable || []).forEach((med) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="py-2.5 px-3 font-medium">${escapeHtml(med.drug_name_regional)}<div class="text-xs text-slate-500">${escapeHtml(med.dose_regional)}</div></td>
      <td class="py-2.5 px-3">${escapeHtml(med.morning)}</td>
      <td class="py-2.5 px-3">${escapeHtml(med.afternoon)}</td>
      <td class="py-2.5 px-3">${escapeHtml(med.night)}</td>
      <td class="py-2.5 px-3">${escapeHtml(med.duration_regional)}</td>
    `;
    prevMedBody.appendChild(tr);
  });

  const prevDanger = document.getElementById("prevDangerList");
  prevDanger.innerHTML = "";
  (exp.danger_signs || []).forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s.text_regional;
    prevDanger.appendChild(li);
  });

  if (data.evaluation) {
    renderCurrentRunMetrics(data.evaluation);
  }
}

document.getElementById("docCounselingChecklist").addEventListener("change", (e) => {
  if (e.target.classList.contains("counsel-check")) {
    state.counselingChecks[e.target.dataset.counselIdx] = e.target.checked;
    renderDoctorWorkspace(state.lastApiResponse);
  }
});

function renderRawSourceText() {
  if (!state.lastApiResponse) return;
  const raw = state.lastApiResponse.extracted_text || "";
  const query = document.getElementById("docSourceSearch").value.trim();
  const pre = document.getElementById("docRawSourceText");
  if (!query) {
    pre.textContent = raw;
    return;
  }
  const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const escaped = escapeHtml(raw);
  pre.innerHTML = escaped.replace(
    new RegExp(`(${safeQuery})`, "gi"),
    '<mark class="bg-amber-300 text-slate-900 rounded px-0.5">$1</mark>'
  );
}

document.getElementById("docSourceSearch").addEventListener("input", renderRawSourceText);

function renderDoctorAuditTable() {
  if (!state.lastApiResponse) return;
  const exp = state.lastApiResponse.explanation;
  const ver = state.lastApiResponse.verification;
  const rows = [];

  (exp.summary_lines || []).forEach((line) => {
    rows.push({
      section: "Summary",
      regional: line.text_regional,
      source: line.source_sentence,
      verified: true,
      badgeHtml: `<span class="px-2 py-0.5 rounded bg-[#E6F7F0] text-[#0F5132] border border-[#CBEBDD] text-xs font-semibold">Grounded</span>`,
    });
  });

  (exp.medicine_timetable || []).forEach((med, idx) => {
    const res = ver.item_results && ver.item_results[idx] ? ver.item_results[idx] : { verified: true, drug_score: 100 };
    rows.push({
      section: "Medicine",
      regional: `${med.drug_name_regional} (${med.dose_regional})`,
      source: med.source_sentence,
      verified: res.verified,
      badgeHtml: res.verified
        ? `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">${res.drug_score}% ✓</span>`
        : `<span class="px-2 py-0.5 rounded bg-red-100 text-red-800 text-xs font-semibold">${res.drug_score}% ⚠️ Flagged</span>`,
    });
  });

  (exp.danger_signs || []).forEach((sign) => {
    rows.push({
      section: "Danger Sign",
      regional: sign.text_regional,
      source: sign.source_sentence,
      verified: true,
      badgeHtml: `<span class="px-2 py-0.5 rounded bg-[#E6F7F0] text-[#0F5132] border border-[#CBEBDD] text-xs font-semibold">Grounded</span>`,
    });
  });

  const q = state.auditSearch.toLowerCase();
  const filtered = rows.filter((r) => {
    if (state.auditFilter === "flagged" && r.verified) return false;
    if (state.auditFilter !== "all" && state.auditFilter !== "flagged" && r.section !== state.auditFilter) return false;
    if (q && !`${r.regional} ${r.source} ${r.section}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const tbody = document.getElementById("doctorReviewTableBody");
  tbody.innerHTML = "";
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="py-5 px-4 text-center text-slate-500 text-sm">No matching audit items.</td></tr>`;
    return;
  }

  filtered.forEach((r) => {
    const tr = document.createElement("tr");
    if (!r.verified) tr.className = "bg-red-50/70";
    tr.innerHTML = `
      <td class="py-2.5 px-3 font-medium text-slate-600">${escapeHtml(r.section)}</td>
      <td class="py-2.5 px-3 text-slate-900">${escapeHtml(r.regional)}</td>
      <td class="py-2.5 px-3 text-slate-600 italic">"${escapeHtml(r.source)}"</td>
      <td class="py-2.5 px-3">${r.badgeHtml}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.querySelectorAll(".audit-filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.auditFilter = btn.dataset.auditFilter;
    document.querySelectorAll(".audit-filter-btn").forEach((b) => {
      const active = b.dataset.auditFilter === state.auditFilter;
      b.className = active
        ? "audit-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#0F2342] text-white"
        : "audit-filter-btn px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200";
    });
    renderDoctorAuditTable();
  });
});

document.getElementById("auditSearchInput").addEventListener("input", (e) => {
  state.auditSearch = e.target.value;
  renderDoctorAuditTable();
});

async function submitDoctorSignoff(status) {
  const notes = document.getElementById("docSignoffNotes").value.trim();
  const res = await fetch(`${API_BASE_URL}/api/doctor/signoff`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ status, notes }),
  });
  const data = await res.json();
  if (!res.ok) {
    alert(data.detail || "Sign-off failed.");
    return;
  }
  const kpi = document.getElementById("docKpiSignoff");
  const banner = document.getElementById("docSignoffStatusBanner");
  banner.classList.remove("hidden");

  if (data.status === "approved") {
    kpi.textContent = "Approved";
    kpi.className = "text-sm font-bold text-emerald-600 mt-2";
    banner.className = "mt-3 rounded-xl p-3 text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-900";
    banner.textContent = `✓ Approved for patient release by ${data.signed_by} (${data.clinician_id})${data.notes ? ` — Note: "${data.notes}"` : ""}`;
  } else {
    kpi.textContent = "Flagged";
    kpi.className = "text-sm font-bold text-red-600 mt-2";
    banner.className = "mt-3 rounded-xl p-3 text-xs font-medium bg-red-50 border border-red-200 text-red-900";
    banner.textContent = `⚠️ Flagged for clinical revision by ${data.signed_by} (${data.clinician_id})${data.notes ? ` — Note: "${data.notes}"` : ""}`;
  }
}

document.getElementById("docApproveBtn").addEventListener("click", () => submitDoctorSignoff("approved"));
document.getElementById("docFlagBtn").addEventListener("click", () => submitDoctorSignoff("flagged"));

// =========================================================
// DOCTOR MODEL EVALUATION METRICS & BENCHMARK
// =========================================================

function renderCurrentRunMetrics(ev) {
  if (!ev) return;
  document.getElementById("metricEmptyHint").classList.add("hidden");
  document.getElementById("metricModelUsed").textContent = ev.model_used || "—";
  document.getElementById("metricLatency").textContent = `Latency: ${ev.latency_ms} ms (${ev.attempts} attempt${ev.attempts > 1 ? "s" : ""})`;
  document.getElementById("metricMedScore").textContent = `${ev.drug_match_score_pct}%`;
  document.getElementById("metricDoseRate").textContent = `Dose match: ${ev.dose_accuracy_pct}%`;
  document.getElementById("metricCitationRate").textContent = `${ev.citation_grounding_pct}%`;
  document.getElementById("metricCitationCounts").textContent = `${ev.grounded_citations} / ${ev.total_citations} cited lines`;
  document.getElementById("metricTotalTokens").textContent = String(ev.total_tokens || 0);
  document.getElementById("metricTokenSplit").textContent = `In: ${ev.input_tokens} / Out: ${ev.output_tokens}`;
  document.getElementById("metricCompressionBadge").textContent = `Ratio: ${ev.compression_ratio}x`;

  document.getElementById("barDrugLabel").textContent = `${ev.drug_match_score_pct}%`;
  document.getElementById("barDrugFill").style.width = `${Math.min(100, ev.drug_match_score_pct)}%`;
  document.getElementById("barDoseLabel").textContent = `${ev.dose_accuracy_pct}%`;
  document.getElementById("barDoseFill").style.width = `${Math.min(100, ev.dose_accuracy_pct)}%`;
  document.getElementById("barCitationLabel").textContent = `${ev.citation_grounding_pct}%`;
  document.getElementById("barCitationFill").style.width = `${Math.min(100, ev.citation_grounding_pct)}%`;
}

async function loadSessionMetrics() {
  if (!state.token || !state.user || state.user.role !== "doctor") return;
  try {
    const res = await fetch(`${API_BASE_URL}/api/doctor/metrics`, { headers: authHeaders() });
    if (!res.ok) return;
    const summary = await res.json();
    document.getElementById("sessionEvalSummaryText").textContent =
      `${summary.total_runs} run${summary.total_runs === 1 ? "" : "s"} • Avg latency ${summary.avg_latency_ms} ms • Avg drug score ${summary.avg_drug_score_pct}% • Avg citation grounding ${summary.avg_citation_grounding_pct}% • Total tokens ${summary.total_tokens_used}`;

    const tbody = document.getElementById("evalHistoryTableBody");
    tbody.innerHTML = "";
    if (!summary.runs || summary.runs.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="py-4 px-4 text-center text-slate-400">No evaluation runs recorded yet.</td></tr>`;
      return;
    }

    if (!state.lastApiResponse && summary.runs[0]) {
      renderCurrentRunMetrics(summary.runs[0]);
    }

    summary.runs.forEach((r) => {
      const loc = LOCALE[r.language] || { name: r.language };
      const tr = document.createElement("tr");
      tr.className = "hover:bg-slate-50";
      tr.innerHTML = `
        <td class="py-2.5 px-3 text-slate-500 font-mono">${escapeHtml(r.timestamp)}</td>
        <td class="py-2.5 px-3 font-medium text-slate-800">${escapeHtml(r.model_used)}</td>
        <td class="py-2.5 px-3">${escapeHtml(loc.name)}</td>
        <td class="py-2.5 px-3 font-mono">${r.latency_ms} ms</td>
        <td class="py-2.5 px-3 font-mono">${r.total_tokens}</td>
        <td class="py-2.5 px-3 font-semibold text-emerald-700">${r.drug_match_score_pct}%</td>
        <td class="py-2.5 px-3 font-semibold text-[#0F2342]">${r.citation_grounding_pct}%</td>
        <td class="py-2.5 px-3">${r.flagged_count > 0 ? `<span class="px-2 py-0.5 rounded bg-red-100 text-red-700 font-semibold">${r.flagged_count}</span>` : `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">0</span>`}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.warn("Could not load session metrics:", err);
  }
}

document.getElementById("refreshMetricsBtn").addEventListener("click", loadSessionMetrics);

document.getElementById("runBenchmarkBtn").addEventListener("click", async () => {
  const btn = document.getElementById("runBenchmarkBtn");
  btn.disabled = true;
  btn.textContent = "Running...";
  try {
    const res = await fetch(`${API_BASE_URL}/api/doctor/run-benchmark`, {
      method: "POST",
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Benchmark failed");

    const summaryEl = document.getElementById("benchmarkSummary");
    summaryEl.classList.remove("hidden");
    summaryEl.textContent = `✓ Guardrail Benchmark: ${data.passed_cases} / ${data.total_cases} cases passed (${data.pass_rate_pct}%) in ${data.elapsed_ms} ms`;

    const listEl = document.getElementById("benchmarkCasesList");
    listEl.innerHTML = "";
    data.cases.forEach((c) => {
      const row = document.createElement("div");
      row.className = "flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2";
      row.innerHTML = `
        <span class="font-medium text-slate-800">${escapeHtml(c.case)}</span>
        <span class="px-2 py-0.5 rounded font-semibold ${c.passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}">
          ${c.passed ? "PASS" : "FAIL"} (${c.score_pct}%)
        </span>
      `;
      listEl.appendChild(row);
    });
  } catch (err) {
    alert(err.message || "Benchmark error");
  } finally {
    btn.disabled = false;
    btn.textContent = "Run Benchmark";
  }
});

// =========================================================
// AUDIO PLAYER LOGIC
// =========================================================

function resetAudioPlayer() {
  ttsAudio.pause();
  ttsAudio.currentTime = 0;
  if (state.currentAudioUrl) {
    URL.revokeObjectURL(state.currentAudioUrl);
    state.currentAudioUrl = null;
  }
  state.audioLoadedForKey = null;
  audioSeekBar.value = 0;
  audioTimeDisplay.textContent = "0:00 / 0:00";
  playIcon.classList.remove("hidden");
  pauseIcon.classList.add("hidden");
}

function formatTime(secs) {
  if (!isFinite(secs) || secs < 0) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

document.querySelectorAll(".audio-rate-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const rate = Number(btn.dataset.rate);
    ttsAudio.playbackRate = rate;
    document.querySelectorAll(".audio-rate-btn").forEach((b) => {
      const active = Number(b.dataset.rate) === rate;
      b.className = active
        ? "audio-rate-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#0F2342] text-white"
        : "audio-rate-btn px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200";
    });
  });
});

playPauseBtn.addEventListener("click", async () => {
  if (!state.lastApiResponse) return;
  const exp = state.lastApiResponse.explanation;
  const lang = state.lastApiResponse.language || "kn";
  const summaryText = (exp.summary_lines || []).map((l) => l.text_regional).join(". ");
  const dangerText = (exp.danger_signs || []).map((d) => d.text_regional).join(". ");
  const combinedText = `${summaryText}. ${dangerText}`.trim();
  const cacheKey = `${lang}:${combinedText}`;

  if (!ttsAudio.paused) {
    ttsAudio.pause();
    return;
  }

  if (state.audioLoadedForKey !== cacheKey) {
    playPauseBtn.disabled = true;
    try {
      const res = await fetch(`${API_BASE_URL}/api/tts`, {
        method: "POST",
        headers: authHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ text: combinedText, language: lang }),
      });
      if (!res.ok) throw new Error("Audio generation failed");
      const blob = await res.blob();
      if (state.currentAudioUrl) URL.revokeObjectURL(state.currentAudioUrl);
      state.currentAudioUrl = URL.createObjectURL(blob);
      ttsAudio.src = state.currentAudioUrl;
      state.audioLoadedForKey = cacheKey;
    } catch (err) {
      alert("Could not generate audio: " + err.message);
      playPauseBtn.disabled = false;
      return;
    }
    playPauseBtn.disabled = false;
  }

  await ttsAudio.play();
});

ttsAudio.addEventListener("play", () => {
  playIcon.classList.add("hidden");
  pauseIcon.classList.remove("hidden");
});
ttsAudio.addEventListener("pause", () => {
  playIcon.classList.remove("hidden");
  pauseIcon.classList.add("hidden");
});
ttsAudio.addEventListener("ended", () => {
  playIcon.classList.remove("hidden");
  pauseIcon.classList.add("hidden");
  audioSeekBar.value = 0;
});
ttsAudio.addEventListener("loadedmetadata", () => {
  audioTimeDisplay.textContent = `${formatTime(ttsAudio.currentTime)} / ${formatTime(ttsAudio.duration)}`;
});
ttsAudio.addEventListener("timeupdate", () => {
  if (ttsAudio.duration) {
    audioSeekBar.value = (ttsAudio.currentTime / ttsAudio.duration) * 100;
    audioTimeDisplay.textContent = `${formatTime(ttsAudio.currentTime)} / ${formatTime(ttsAudio.duration)}`;
  }
});
audioSeekBar.addEventListener("input", () => {
  if (ttsAudio.duration) {
    ttsAudio.currentTime = (audioSeekBar.value / 100) * ttsAudio.duration;
  }
});

// Initialize
setLoginRole("patient");
restoreSession();
