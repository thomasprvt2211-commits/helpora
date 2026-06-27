/**

 * Helpora — Main JavaScript

 * Tool switching, navbar, and all eleven tools.

 */



document.addEventListener("DOMContentLoaded", () => {

  initNavbar();

  initToolSwitcher();

  initTextCleaner();

  initStudyPlanner();

  initUnitConverter();

  initBudgetCalculator();

  initImageResizer();

  initMarketWatch();

  initQRGenerator();

  initPasswordGenerator();

  initLebanonCalculator();

  initPercentageCalculator();

  initTodoList();

  initFooterLinks();

  initAnchorScroll();

  setMinExamDate();

});



/* ─── Smooth anchor scroll (accounts for fixed navbar) ──────── */

function initAnchorScroll() {

  document.querySelectorAll('a[href^="#"]').forEach((link) => {

    link.addEventListener("click", (e) => {

      const id = link.getAttribute("href");

      if (!id || id === "#") return;

      const target = document.querySelector(id);

      if (!target) return;

      e.preventDefault();

      scrollToSection(target);

      closeMobileMenu();

    });

  });

}



function scrollToSection(el) {

  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h"), 10) || 72;

  const top = el.getBoundingClientRect().top + window.scrollY - navH - 16;

  window.scrollTo({ top, behavior: "smooth" });

}



function closeMobileMenu() {

  const links = document.getElementById("navLinks");

  const toggle = document.getElementById("menuToggle");

  if (!links || !toggle) return;

  links.classList.remove("open");

  toggle.classList.remove("active");

  toggle.setAttribute("aria-expanded", "false");

  toggle.setAttribute("aria-label", "Open menu");

}



/* ─── Navbar ────────────────────────────────────────────────── */

function initNavbar() {

  const navbar = document.getElementById("navbar");

  const toggle = document.getElementById("menuToggle");

  const links = document.getElementById("navLinks");



  window.addEventListener("scroll", () => {

    navbar.classList.toggle("scrolled", window.scrollY > 20);

  }, { passive: true });



  toggle.addEventListener("click", () => {

    const isOpen = links.classList.toggle("open");

    toggle.classList.toggle("active", isOpen);

    toggle.setAttribute("aria-expanded", String(isOpen));

    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

  });



  document.addEventListener("click", (e) => {

    if (!navbar.contains(e.target) && links.classList.contains("open")) {

      closeMobileMenu();

    }

  });



  window.addEventListener("resize", () => {

    if (window.innerWidth > 640) closeMobileMenu();

  });

}



/* ─── Tool switcher ─────────────────────────────────────────── */

function initToolSwitcher() {

  document.querySelectorAll(".tool-card").forEach((card) => {

    card.addEventListener("click", () => switchTool(card.dataset.tool));

  });

}



function switchTool(toolId) {

  document.querySelectorAll(".tool-card").forEach((c) => {

    const active = c.dataset.tool === toolId;

    c.classList.toggle("active", active);

    c.setAttribute("aria-selected", String(active));

  });

  document.querySelectorAll(".tool-view").forEach((v) => {

    v.classList.toggle("active", v.id === toolId);

  });

  if (toolId === "market-watch") ensureMarketWatchLoaded();

  if (toolId === "lebanon-calculator") {
    ensureMarketWatchLoaded();
    updateLebanonCalculator();
  }

}



function initFooterLinks() {

  document.querySelectorAll("[data-tool-link]").forEach((link) => {

    link.addEventListener("click", (e) => {

      e.preventDefault();

      switchTool(link.dataset.toolLink);

      const tools = document.getElementById("tools");

      if (tools) scrollToSection(tools);

      closeMobileMenu();

    });

  });

}



/* ─── Helpers ───────────────────────────────────────────────── */

function copyToClipboard(text) {

  if (navigator.clipboard && window.isSecureContext) {

    return navigator.clipboard.writeText(text);

  }

  return new Promise((resolve, reject) => {

    const ta = document.createElement("textarea");

    ta.value = text;

    ta.style.position = "fixed";

    ta.style.opacity = "0";

    document.body.appendChild(ta);

    ta.select();

    try {

      document.execCommand("copy") ? resolve() : reject();

    } catch (err) {

      reject(err);

    }

    document.body.removeChild(ta);

  });

}



function flashButton(btn, msg, duration = 1500) {

  const orig = btn.textContent;

  btn.textContent = msg;

  setTimeout(() => { btn.textContent = orig; }, duration);

}



function escapeHtml(str) {

  const d = document.createElement("div");

  d.textContent = str;

  return d.innerHTML;

}



function makeEmpty(title, sub) {

  const div = document.createElement("div");

  div.className = "empty-state";

  div.innerHTML = `

    <span class="empty-icon" aria-hidden="true">◈</span>

    <p><strong>${escapeHtml(title)}</strong></p>

    ${sub ? `<p class="empty-sub">${escapeHtml(sub)}</p>` : ""}`;

  return div;

}



function getActiveText(input, output) {

  return output.value.trim() ? output.value : input.value;

}



function setResult(output, text) {

  output.value = text;

  output.placeholder = "Your cleaned text will appear here...";

}



/* ─── Text Cleaner ──────────────────────────────────────────── */

function initTextCleaner() {

  const input = document.getElementById("textInput");

  const output = document.getElementById("textOutput");

  const copyBtn = document.getElementById("copyTextBtn");



  function fixSpacing(text) {

    return text

      .split("\n")

      .map((line) => line.trim().replace(/\s+/g, " "))

      .join("\n")

      .replace(/\n{3,}/g, "\n\n")

      .trim();

  }



  function toTitleCase(text) {

    return text.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());

  }



  function makeShorter(text) {

    const fillers = /\b(very|really|just|actually|basically|literally|simply|quite|rather|somewhat|extremely|totally|honestly)\b/gi;

    let result = text.replace(fillers, "").replace(/\s+/g, " ").trim();

    const sentences = result.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [result];

    if (sentences.length > 3) {

      result = sentences.slice(0, 3).join(" ").trim();

    }

    return result.replace(/\s{2,}/g, " ");

  }



  function makeProfessional(text) {

    const map = [

      [/\bu\b/gi, "you"],

      [/\bur\b/gi, "your"],

      [/\bpls\b/gi, "please"],

      [/\bplz\b/gi, "please"],

      [/\bthx\b/gi, "thank you"],

      [/\bty\b/gi, "thank you"],

      [/\bidk\b/gi, "I do not know"],

      [/\bimo\b/gi, "in my opinion"],

      [/\btbh\b/gi, "to be honest"],

      [/\bngl\b/gi, "to be honest"],

      [/\bcuz\b/gi, "because"],

      [/\bcause\b/gi, "because"],

      [/\bgonna\b/gi, "going to"],

      [/\bwanna\b/gi, "want to"],

      [/\bgotta\b/gi, "got to"],

    ];

    let result = text;

    map.forEach(([re, rep]) => { result = result.replace(re, rep); });

    return fixSpacing(result);

  }



  function applyTransform(fn) {

    const text = getActiveText(input, output);

    if (!text.trim()) {

      output.value = "";

      output.placeholder = "Nothing to transform — paste some text first.";

      return;

    }

    setResult(output, fn(text));

  }



  document.getElementById("fixSpacingBtn").addEventListener("click", () => applyTransform(fixSpacing));

  document.getElementById("uppercaseBtn").addEventListener("click", () => applyTransform((t) => t.toUpperCase()));

  document.getElementById("lowercaseBtn").addEventListener("click", () => applyTransform((t) => t.toLowerCase()));

  document.getElementById("titleCaseBtn").addEventListener("click", () => applyTransform(toTitleCase));

  document.getElementById("shorterBtn").addEventListener("click", () => applyTransform(makeShorter));

  document.getElementById("professionalBtn").addEventListener("click", () => applyTransform(makeProfessional));



  copyBtn.addEventListener("click", () => {

    const text = output.value.trim() || input.value.trim();

    if (!text) {

      flashButton(copyBtn, "Nothing to copy");

      return;

    }

    copyToClipboard(text)

      .then(() => flashButton(copyBtn, "Copied!"))

      .catch(() => flashButton(copyBtn, "Copy failed"));

  });



  document.getElementById("clearTextBtn").addEventListener("click", () => {

    input.value = "";

    output.value = "";

    output.placeholder = "Your cleaned text will appear here...";

  });

}



/* ─── Study Planner ─────────────────────────────────────────── */

let lastPlanText = "";



function setMinExamDate() {

  const el = document.getElementById("examDateInput");

  if (!el) return;

  const tomorrow = new Date();

  tomorrow.setDate(tomorrow.getDate() + 1);

  el.min = tomorrow.toISOString().split("T")[0];

}



function initStudyPlanner() {

  const results = document.getElementById("planResults");

  const copyBtn = document.getElementById("copyPlanBtn");



  document.getElementById("generatePlanBtn").addEventListener("click", () => {

    const examName = document.getElementById("examNameInput").value.trim() || "Exam";

    const examDateStr = document.getElementById("examDateInput").value;

    const topicsRaw = document.getElementById("topicsInput").value.trim();

    const hoursPerDay = parseFloat(document.getElementById("hoursPerDayInput").value) || 0;



    if (!examDateStr) {

      results.innerHTML = "";

      results.appendChild(makeEmpty("Pick an exam date.", "Choose when your exam takes place."));

      copyBtn.disabled = true;

      return;

    }

    if (!topicsRaw) {

      results.innerHTML = "";

      results.appendChild(makeEmpty("Add at least one topic.", "Enter chapters or topics to study."));

      copyBtn.disabled = true;

      return;

    }

    if (hoursPerDay <= 0 || hoursPerDay > 12) {

      results.innerHTML = "";

      results.appendChild(makeEmpty("Enter valid hours per day (0.5–12).", "How many hours can you study each day?"));

      copyBtn.disabled = true;

      return;

    }



    const topics = topicsRaw.split(/[\n,]+/).map((t) => t.trim()).filter(Boolean);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const examDate = new Date(examDateStr + "T00:00:00");

    const msDay = 86400000;

    const totalDays = Math.round((examDate - today) / msDay);



    if (totalDays < 1) {

      results.innerHTML = "";

      results.appendChild(makeEmpty("Exam date must be in the future.", "Pick a date after today."));

      copyBtn.disabled = true;

      return;

    }



    const reviewDays = Math.min(2, Math.max(0, totalDays - 1));

    const studyDays = totalDays - reviewDays;

    const planLines = [`Study Plan: ${examName}`, `Exam date: ${formatDate(examDate)}`, `Hours per day: ${hoursPerDay}`, ""];



    results.innerHTML = "";



    for (let d = 0; d < totalDays; d++) {

      const dayDate = new Date(today.getTime() + d * msDay);

      const isReview = d >= studyDays;

      const dayNum = d + 1;

      let topic, detail;



      if (isReview) {

        topic = "Review & Practice";

        detail = `Review all topics · Practice questions · ${hoursPerDay} hr`;

      } else {

        topic = topics[d % topics.length];

        detail = `Study: ${topic} · ${hoursPerDay} hr focus session`;

      }



      const card = document.createElement("div");

      card.className = "plan-card" + (isReview ? " plan-card-review" : "");

      card.innerHTML = `

        <span class="plan-card-num" aria-hidden="true">${dayNum}</span>

        <div class="plan-card-body">

          <h4>${formatDate(dayDate)} — ${escapeHtml(topic)}</h4>

          <p>${escapeHtml(detail)}</p>

        </div>`;

      results.appendChild(card);



      planLines.push(`Day ${dayNum} (${formatDate(dayDate)}): ${topic} — ${detail}`);

    }



    lastPlanText = planLines.join("\n");

    copyBtn.disabled = false;

  });



  copyBtn.addEventListener("click", () => {

    if (!lastPlanText) return;

    copyToClipboard(lastPlanText)

      .then(() => flashButton(copyBtn, "Copied!"))

      .catch(() => flashButton(copyBtn, "Copy failed"));

  });

}



function formatDate(d) {

  return d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

}



/* ─── Unit Converter ────────────────────────────────────────── */

function initUnitConverter() {

  const typeEl = document.getElementById("convertType");

  const dirEl = document.getElementById("convertDirection");

  const valueEl = document.getElementById("convertValue");



  typeEl.addEventListener("change", updateDirectionLabels);

  updateDirectionLabels();



  function runConvert() {

    const val = parseFloat(valueEl.value);

    const type = typeEl.value;

    const reverse = dirEl.value === "reverse";

    const resultEl = document.getElementById("convertResultValue");



    if (isNaN(val)) {

      resultEl.textContent = "Enter a valid number";

      return;

    }



    let result, label;

    if (type === "length") {

      result = reverse ? val / 3.28084 : val * 3.28084;

      label = reverse ? `${result.toFixed(4)} m` : `${result.toFixed(4)} ft`;

    } else if (type === "weight") {

      result = reverse ? val / 2.20462 : val * 2.20462;

      label = reverse ? `${result.toFixed(4)} kg` : `${result.toFixed(4)} lb`;

    } else {

      result = reverse ? (val - 32) * 5 / 9 : val * 9 / 5 + 32;

      label = reverse ? `${result.toFixed(2)} °C` : `${result.toFixed(2)} °F`;

    }

    resultEl.textContent = label;

  }



  document.getElementById("convertBtn").addEventListener("click", runConvert);

  valueEl.addEventListener("keydown", (e) => { if (e.key === "Enter") runConvert(); });

}



function updateDirectionLabels() {

  const type = document.getElementById("convertType").value;

  const dir = document.getElementById("convertDirection");

  const labels = {

    length: ["Meters → Feet", "Feet → Meters"],

    weight: ["Kilograms → Pounds", "Pounds → Kilograms"],

    temp: ["Celsius → Fahrenheit", "Fahrenheit → Celsius"],

  };

  dir.options[0].text = labels[type][0];

  dir.options[1].text = labels[type][1];

}



/* ─── Budget Calculator ─────────────────────────────────────── */

const CURRENCIES = {

  USD: { symbol: "$", locale: "en-US", decimals: 2 },

  EUR: { symbol: "€", locale: "de-DE", decimals: 2 },

  LBP: { symbol: "LBP ", locale: "en-US", decimals: 0 },

};



function formatMoney(amount, code) {

  const c = CURRENCIES[code] || CURRENCIES.USD;

  const formatted = Math.abs(amount).toLocaleString(c.locale, {

    minimumFractionDigits: c.decimals,

    maximumFractionDigits: c.decimals,

  });

  const sign = amount < 0 ? "-" : "";

  if (code === "EUR") return `${sign}${c.symbol}${formatted}`;

  if (code === "LBP") return `${sign}${c.symbol}${formatted}`;

  return `${sign}${c.symbol}${formatted}`;

}



function initBudgetCalculator() {

  function runBudget() {

    const code = document.getElementById("currencySelect").value;

    const income = parseFloat(document.getElementById("incomeInput").value) || 0;

    const expenses = parseFloat(document.getElementById("expenseInput").value) || 0;

    const remaining = income - expenses;

    const box = document.getElementById("budgetResult");

    const valueEl = document.getElementById("budgetResultValue");

    const noteEl = document.getElementById("budgetNote");



    document.getElementById("budgetIncome").textContent =

      income > 0 ? formatMoney(income, code) : "—";

    document.getElementById("budgetExpenses").textContent =

      expenses > 0 ? formatMoney(expenses, code) : "—";



    box.classList.remove("success", "warning", "danger");



    if (income <= 0 && expenses <= 0) {

      valueEl.textContent = "—";

      noteEl.textContent = "Enter your monthly income and expenses to see your balance.";

      return;

    }



    valueEl.textContent = formatMoney(remaining, code);



    if (remaining > income * 0.2 && income > 0) {

      box.classList.add("success");

      noteEl.textContent = "Healthy surplus — you're saving well this month.";

    } else if (remaining >= 0) {

      box.classList.add("warning");

      noteEl.textContent = "Tight budget — consider tracking discretionary spending.";

    } else {

      box.classList.add("danger");

      noteEl.textContent = "Over budget — expenses exceed income. Review your spending.";

    }

  }



  document.getElementById("calcBudgetBtn").addEventListener("click", runBudget);

  document.getElementById("currencySelect").addEventListener("change", runBudget);

  ["incomeInput", "expenseInput"].forEach((id) => {

    document.getElementById(id).addEventListener("keydown", (e) => {

      if (e.key === "Enter") runBudget();

    });

  });

}



/* ─── Image Resizer ─────────────────────────────────────────── */

function initImageResizer() {

  const MAX_SIZE = 10 * 1024 * 1024;

  const ALLOWED = ["image/png", "image/jpeg", "image/webp"];

  const input = document.getElementById("imageInput");

  const zone = document.getElementById("uploadZone");

  const browseBtn = document.getElementById("browseBtn");

  const canvas = document.getElementById("resizeCanvas");

  const ctx = canvas.getContext("2d");

  const wrap = document.getElementById("canvasWrap");

  const resizeBtn = document.getElementById("resizeBtn");

  const downloadBtn = document.getElementById("downloadBtn");

  const statusEl = document.getElementById("uploadStatus");



  let originalImage = null;



  browseBtn.addEventListener("click", (e) => {

    e.stopPropagation();

    input.click();

  });



  zone.addEventListener("click", (e) => {

    if (e.target !== browseBtn) input.click();

  });



  zone.addEventListener("keydown", (e) => {

    if (e.key === "Enter" || e.key === " ") {

      e.preventDefault();

      input.click();

    }

  });



  zone.addEventListener("dragover", (e) => {

    e.preventDefault();

    zone.classList.add("dragover");

  });

  zone.addEventListener("dragleave", () => zone.classList.remove("dragover"));

  zone.addEventListener("drop", (e) => {

    e.preventDefault();

    zone.classList.remove("dragover");

    if (e.dataTransfer.files[0]) loadImage(e.dataTransfer.files[0]);

  });



  input.addEventListener("change", () => {

    if (input.files[0]) loadImage(input.files[0]);

  });



  function setStatus(msg, isError) {

    statusEl.textContent = msg;

    statusEl.classList.toggle("error", !!isError);

  }



  function loadImage(file) {

    if (!ALLOWED.includes(file.type)) {

      setStatus("Please use PNG, JPG, or WebP.", true);

      return;

    }

    if (file.size > MAX_SIZE) {

      setStatus("File is too large. Maximum size is 10 MB.", true);

      return;

    }



    const reader = new FileReader();

    reader.onload = (e) => {

      const img = new Image();

      img.onload = () => {

        originalImage = img;

        document.getElementById("resizeWidth").value = img.width;

        document.getElementById("resizeHeight").value = img.height;

        resizeBtn.disabled = false;

        drawPreview(img, img.width, img.height);

        setStatus(`Loaded: ${file.name} (${img.width}×${img.height}px)`);

      };

      img.onerror = () => setStatus("Could not load this image. Try another file.", true);

      img.src = e.target.result;

    };

    reader.readAsDataURL(file);

  }



  function drawPreview(img, w, h) {

    if (w < 1 || h < 1) return;

    canvas.width = w;

    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    ctx.drawImage(img, 0, 0, w, h);

    wrap.classList.add("has-image");

    downloadBtn.disabled = false;

  }



  resizeBtn.addEventListener("click", () => {

    if (!originalImage) return;

    const w = Math.max(1, parseInt(document.getElementById("resizeWidth").value, 10) || 800);

    const h = Math.max(1, parseInt(document.getElementById("resizeHeight").value, 10) || 600);

    drawPreview(originalImage, w, h);

    setStatus(`Resized to ${w}×${h}px`);

  });



  downloadBtn.addEventListener("click", () => {

    if (!wrap.classList.contains("has-image") || canvas.width === 0) return;

    const link = document.createElement("a");

    link.download = "helpora-resized.png";

    link.href = canvas.toDataURL("image/png");

    link.click();

    flashButton(downloadBtn, "Downloaded!");

  });

}



/* ─── Market Watch ──────────────────────────────────────────── */

const FX_API_URL = "https://open.er-api.com/v6/latest/USD";
const FX_CACHE_KEY = "helpora_fx_rates";
const FX_CACHE_TTL = 60 * 60 * 1000; // 1 hour

const FX_QUICK = ["EUR", "GBP", "AED", "SAR", "TRY", "LBP"];

const FX_SYMBOLS = {
  LBP: "LBP ",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
  SAR: "SAR ",
  TRY: "₺",
  CAD: "C$",
  AUD: "A$",
};

let fxRates = null;
let fxLoaded = false;
let commodityData = null;
let commoditiesLoaded = false;

const COMMODITY_API = "/api/market";
const COMMODITY_CACHE_KEY = "helpora_commodity_rates";
const COMMODITY_CACHE_TTL = 60 * 60 * 1000;

function ensureMarketWatchLoaded() {
  if (!fxLoaded) {
    fxLoaded = true;
    fetchFxRates(false);
  }
  if (!commoditiesLoaded) {
    commoditiesLoaded = true;
    fetchCommodities(false);
  }
}

function initMarketWatch() {
  const refreshBtn = document.getElementById("refreshRatesBtn");
  const usdInput = document.getElementById("usdAmountInput");
  const currencySelect = document.getElementById("targetCurrencySelect");
  const toolCard = document.querySelector('[data-tool="market-watch"]');

  if (!refreshBtn) return;

  refreshBtn.addEventListener("click", () => {
    fetchFxRates(true);
    fetchCommodities(true);
  });
  usdInput.addEventListener("input", updateFxConversion);
  currencySelect.addEventListener("change", updateFxConversion);

  if (toolCard) {
    toolCard.addEventListener("click", ensureMarketWatchLoaded);
  }
}

function getCachedFxRates() {
  try {
    const raw = localStorage.getItem(FX_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (!cached.data || !cached.timestamp) return null;
    if (Date.now() - cached.timestamp > FX_CACHE_TTL) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function setCachedFxRates(data) {
  try {
    localStorage.setItem(FX_CACHE_KEY, JSON.stringify({
      data,
      timestamp: Date.now(),
    }));
  } catch {
    /* storage full or disabled */
  }
}

function setMarketStatus(type, message) {
  const el = document.getElementById("marketStatus");
  if (!el) return;
  el.hidden = !message;
  el.className = "market-status" + (type ? ` market-status-${type}` : "");
  el.textContent = message || "";
}

function setFxLoading(loading) {
  const hero = document.getElementById("mwHeroCard");
  const overlay = document.getElementById("mwHeroLoading");
  const refreshBtn = document.getElementById("refreshRatesBtn");
  if (hero) hero.classList.toggle("is-loading", loading);
  if (overlay) overlay.hidden = !loading;
  if (refreshBtn) refreshBtn.disabled = loading;
}

function formatFxRate(code, rate) {
  if (rate == null || isNaN(rate)) return "—";
  if (code === "LBP") {
    return `${FX_SYMBOLS.LBP}${Math.round(rate).toLocaleString("en-US")}`;
  }
  const sym = FX_SYMBOLS[code] || "";
  return `${sym}${rate.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`;
}

function formatFxAmount(code, amount) {
  if (amount == null || isNaN(amount)) return "—";
  if (code === "LBP") {
    return `${FX_SYMBOLS.LBP}${Math.round(amount).toLocaleString("en-US")}`;
  }
  const sym = FX_SYMBOLS[code] || `${code} `;
  return `${sym}${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function updateFxDisplay(data) {
  const rates = data.rates;
  if (!rates) return;

  fxRates = rates;

  document.getElementById("lbpMainRate").textContent = formatFxRate("LBP", rates.LBP);

  FX_QUICK.forEach((code) => {
    const el = document.getElementById(`rate${code}`);
    if (el) el.textContent = formatFxRate(code, rates[code]);
  });

  const updatedEl = document.getElementById("ratesUpdated");
  if (updatedEl) {
    const when = data.time_last_update_unix
      ? new Date(data.time_last_update_unix * 1000)
      : new Date();
    updatedEl.textContent = `Last updated: ${when.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    })}`;
  }

  updateFxConversion();
  setMarketStatus("", "");
  updateLebanonCalculator();
}

function updateFxConversion() {
  const usd = parseFloat(document.getElementById("usdAmountInput").value);
  const code = document.getElementById("targetCurrencySelect").value;
  const resultEl = document.getElementById("convertedAmount");

  if (!fxRates || isNaN(usd) || usd < 0) {
    resultEl.textContent = "—";
    return;
  }

  const rate = fxRates[code];
  if (rate == null) {
    resultEl.textContent = "—";
    return;
  }

  resultEl.textContent = formatFxAmount(code, usd * rate);
}

async function fetchFxRates(forceRefresh) {
  if (!forceRefresh) {
    const cached = getCachedFxRates();
    if (cached) {
      updateFxDisplay(cached);
      return;
    }
  }

  setFxLoading(true);
  setMarketStatus("loading", "Fetching latest rates…");

  try {
    const res = await fetch(FX_API_URL);
    if (!res.ok) throw new Error("Network error");
    const data = await res.json();
    if (data.result !== "success" || !data.rates) throw new Error("Invalid response");

    setCachedFxRates(data);
    updateFxDisplay(data);
  } catch {
    if (fxRates) {
      setMarketStatus("warning", "Could not refresh. Showing last loaded rates.");
    } else {
      const cached = getCachedFxRates();
      if (cached && !forceRefresh) {
        updateFxDisplay(cached);
        setMarketStatus("warning", "Live fetch failed. Showing cached rates.");
      } else if (cached && forceRefresh) {
        updateFxDisplay(cached);
        setMarketStatus("warning", "Could not refresh. Showing cached rates.");
      } else {
        setMarketStatus("error", "Rates could not load. Please try again later.");
        document.getElementById("lbpMainRate").textContent = "—";
        FX_QUICK.forEach((code) => {
          const el = document.getElementById(`rate${code}`);
          if (el) el.textContent = "—";
        });
        document.getElementById("convertedAmount").textContent = "—";
        document.getElementById("ratesUpdated").textContent = "Last updated: —";
      }
    }
  } finally {
    setFxLoading(false);
  }
}

function getCachedCommodities() {
  try {
    const raw = localStorage.getItem(COMMODITY_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (!cached.data || !cached.timestamp) return null;
    if (Date.now() - cached.timestamp > COMMODITY_CACHE_TTL) return null;
    return cached.data;
  } catch {
    return null;
  }
}

function setCachedCommodities(data) {
  try {
    localStorage.setItem(COMMODITY_CACHE_KEY, JSON.stringify({
      data,
      timestamp: Date.now(),
    }));
  } catch {
    /* storage full or disabled */
  }
}

function setCommodityStatus(type, message) {
  const el = document.getElementById("commodityStatus");
  if (!el) return;
  el.hidden = !message;
  el.className = "market-status commodity-status" + (type ? ` market-status-${type}` : "");
  el.textContent = message || "";
}

function setCommodityLoading(loading) {
  document.querySelectorAll(".mw-commodity-card").forEach((card) => {
    card.classList.toggle("is-loading", loading);
  });
}

function formatCommodityPrice(value) {
  if (value == null || isNaN(value)) return "—";
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatCommodityUpdated(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (isNaN(parsed.getTime())) return value;
  return parsed.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function updateCommodityDisplay(data) {
  if (!data) return;

  const items = [
    { key: "gold", priceId: "goldPrice", metaId: "goldMeta", cardId: "commodityGold" },
    { key: "silver", priceId: "silverPrice", metaId: "silverMeta", cardId: "commoditySilver" },
    { key: "wti", priceId: "wtiPrice", metaId: "wtiMeta", cardId: "commodityWti" },
    { key: "brent", priceId: "brentPrice", metaId: "brentMeta", cardId: "commodityBrent" },
  ];

  items.forEach(({ key, priceId, metaId, cardId }) => {
    const item = data[key];
    const priceEl = document.getElementById(priceId);
    const metaEl = document.getElementById(metaId);
    const cardEl = document.getElementById(cardId);

    if (!priceEl || !metaEl || !cardEl) return;

    if (item && item.price != null) {
      priceEl.textContent = formatCommodityPrice(item.price);
      metaEl.textContent = item.unit || metaEl.textContent;
      cardEl.classList.add("has-data");
      cardEl.classList.remove("is-error");
    } else {
      priceEl.textContent = "—";
      cardEl.classList.remove("has-data");
      cardEl.classList.add("is-error");
    }
  });

  const updatedEl = document.getElementById("commodityUpdated");
  if (updatedEl) {
    const stamp = data.fetchedAt || data.gold?.updated || data.silver?.updated;
    updatedEl.textContent = `Commodities last updated: ${formatCommodityUpdated(stamp)}`;
  }

  commodityData = data;
  setCommodityStatus("", "");
  updateLebanonCalculator();
}

async function fetchCommodities(forceRefresh) {
  if (!forceRefresh) {
    const cached = getCachedCommodities();
    if (cached) {
      updateCommodityDisplay(cached);
      return;
    }
  }

  setCommodityLoading(true);
  setCommodityStatus("loading", "Fetching gold, silver, and oil prices…");

  const url = forceRefresh ? `${COMMODITY_API}?refresh=1` : COMMODITY_API;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok || data.error && !data.gold && !data.silver && !data.wti && !data.brent) {
      throw new Error(data.error || "Commodity prices could not load.");
    }

    if (data.error && (data.gold || data.silver || data.wti || data.brent)) {
      updateCommodityDisplay(data);
      setCommodityStatus("warning", data.error);
      return;
    }

    setCachedCommodities(data);
    updateCommodityDisplay(data);
  } catch (err) {
    if (commodityData) {
      setCommodityStatus("warning", "Could not refresh commodities. Showing last loaded values.");
    } else {
      const cached = getCachedCommodities();
      if (cached) {
        updateCommodityDisplay(cached);
        setCommodityStatus("warning", "Live fetch failed. Showing cached commodity prices.");
      } else {
        setCommodityStatus(
          "error",
          err.message || "Commodity prices could not load. Please try again later."
        );
        document.getElementById("goldPrice").textContent = "—";
        document.getElementById("silverPrice").textContent = "—";
        document.getElementById("wtiPrice").textContent = "—";
        document.getElementById("brentPrice").textContent = "—";
        document.getElementById("commodityUpdated").textContent = "Commodities last updated: —";
      }
    }
  } finally {
    setCommodityLoading(false);
  }
}



/* ─── QR Code Generator ─────────────────────────────────────── */

function initQRGenerator() {
  const generateBtn = document.getElementById("generateQrBtn");
  const downloadBtn = document.getElementById("downloadQrBtn");
  const copyBtn = document.getElementById("copyQrTextBtn");
  const input = document.getElementById("qrInput");
  const canvas = document.getElementById("qrCanvas");
  const wrap = document.getElementById("qrPreviewWrap");

  if (!generateBtn) return;

  generateBtn.addEventListener("click", async () => {
    const text = input.value.trim();
    if (!text) {
      flashButton(generateBtn, "Enter text first");
      return;
    }
    if (typeof QRCode === "undefined") {
      flashButton(generateBtn, "QR library missing");
      return;
    }
    try {
      await QRCode.toCanvas(canvas, text, {
        width: 240,
        margin: 2,
        color: { dark: "#0f172a", light: "#ffffff" },
      });
      wrap.classList.add("has-qr");
      downloadBtn.disabled = false;
    } catch {
      flashButton(generateBtn, "Could not generate");
    }
  });

  downloadBtn.addEventListener("click", () => {
    if (!wrap.classList.contains("has-qr")) return;
    const link = document.createElement("a");
    link.download = "helpora-qrcode.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    flashButton(downloadBtn, "Downloaded!");
  });

  copyBtn.addEventListener("click", () => {
    const text = input.value.trim();
    if (!text) {
      flashButton(copyBtn, "Nothing to copy");
      return;
    }
    copyToClipboard(text)
      .then(() => flashButton(copyBtn, "Copied!"))
      .catch(() => flashButton(copyBtn, "Copy failed"));
  });
}



/* ─── Password Generator ────────────────────────────────────── */

const PW_UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const PW_LOWER = "abcdefghijklmnopqrstuvwxyz";
const PW_NUMBERS = "0123456789";
const PW_SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";

function initPasswordGenerator() {
  const lengthEl = document.getElementById("passwordLength");
  const lengthVal = document.getElementById("passwordLengthVal");
  const output = document.getElementById("passwordOutput");
  const strengthEl = document.getElementById("passwordStrength");
  const generateBtn = document.getElementById("generatePwBtn");
  const copyBtn = document.getElementById("copyPwBtn");

  if (!generateBtn) return;

  lengthEl.addEventListener("input", () => {
    lengthVal.textContent = lengthEl.value;
  });

  function buildCharset() {
    let chars = "";
    if (document.getElementById("pwUpper").checked) chars += PW_UPPER;
    if (document.getElementById("pwLower").checked) chars += PW_LOWER;
    if (document.getElementById("pwNumbers").checked) chars += PW_NUMBERS;
    if (document.getElementById("pwSymbols").checked) chars += PW_SYMBOLS;
    return chars;
  }

  function scorePassword(pw, opts) {
    let score = 0;
    if (pw.length >= 12) score++;
    if (pw.length >= 16) score++;
    if (opts.upper) score++;
    if (opts.lower) score++;
    if (opts.numbers) score++;
    if (opts.symbols) score++;
    return score;
  }

  function setStrength(pw) {
    const opts = {
      upper: document.getElementById("pwUpper").checked,
      lower: document.getElementById("pwLower").checked,
      numbers: document.getElementById("pwNumbers").checked,
      symbols: document.getElementById("pwSymbols").checked,
    };
    const score = scorePassword(pw, opts);
    strengthEl.className = "strength-badge";
    if (score <= 2) {
      strengthEl.textContent = "Weak";
      strengthEl.classList.add("strength-weak");
    } else if (score <= 4) {
      strengthEl.textContent = "Good";
      strengthEl.classList.add("strength-good");
    } else {
      strengthEl.textContent = "Strong";
      strengthEl.classList.add("strength-strong");
    }
  }

  generateBtn.addEventListener("click", () => {
    const chars = buildCharset();
    if (!chars) {
      flashButton(generateBtn, "Select options");
      return;
    }
    const len = parseInt(lengthEl.value, 10);
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    let pw = "";
    for (let i = 0; i < len; i++) {
      pw += chars[arr[i] % chars.length];
    }
    output.value = pw;
    setStrength(pw);
  });

  copyBtn.addEventListener("click", () => {
    if (!output.value) {
      flashButton(copyBtn, "Generate first");
      return;
    }
    copyToClipboard(output.value)
      .then(() => flashButton(copyBtn, "Copied!"))
      .catch(() => flashButton(copyBtn, "Copy failed"));
  });
}



/* ─── Lebanon Price Calculator ──────────────────────────────── */

const TROY_OZ_GRAMS = 31.1034768;

function getLbpRate() {
  if (fxRates?.LBP) return fxRates.LBP;
  const cached = getCachedFxRates();
  return cached?.rates?.LBP ?? null;
}

function getGoldSpotPrice() {
  if (commodityData?.gold?.price != null) return commodityData.gold.price;
  const cached = getCachedCommodities();
  return cached?.gold?.price ?? null;
}

function updateLebanonCalculator() {
  const rateEl = document.getElementById("lebanonRateDisplay");
  const rate = getLbpRate();

  if (rateEl) {
    rateEl.textContent = rate
      ? `LBP ${Math.round(rate).toLocaleString("en-US")}`
      : "Not loaded — open Market Watch or refresh";
  }

  const usd = parseFloat(document.getElementById("usdToLbpInput")?.value);
  const lbp = parseFloat(document.getElementById("lbpToUsdInput")?.value);
  const lbpOut = document.getElementById("lbpResult");
  const usdOut = document.getElementById("usdResult");

  if (lbpOut) {
    lbpOut.value = rate && !isNaN(usd) && usd >= 0
      ? `LBP ${Math.round(usd * rate).toLocaleString("en-US")}`
      : "";
  }
  if (usdOut) {
    usdOut.value = rate && !isNaN(lbp) && lbp >= 0
      ? `$${(lbp / rate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : "";
  }

  const goldPrice = getGoldSpotPrice();
  const goldEl = document.getElementById("goldGramValue");
  const goldNote = document.getElementById("goldGramNote");
  if (goldEl) {
    if (goldPrice != null) {
      const perGram = goldPrice / TROY_OZ_GRAMS;
      goldEl.textContent = `$${perGram.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      if (goldNote) goldNote.textContent = "Estimate from live gold spot price (USD per troy oz ÷ 31.1 g).";
    } else {
      goldEl.textContent = "—";
      if (goldNote) goldNote.textContent = "Open Market Watch first to load gold prices.";
    }
  }
}

function initLebanonCalculator() {
  const refreshBtn = document.getElementById("refreshLebanonBtn");
  const usdInput = document.getElementById("usdToLbpInput");
  const lbpInput = document.getElementById("lbpToUsdInput");

  if (!usdInput) return;

  usdInput.addEventListener("input", updateLebanonCalculator);
  lbpInput.addEventListener("input", updateLebanonCalculator);

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      ensureMarketWatchLoaded();
      fetchFxRates(true);
      fetchCommodities(true);
      setTimeout(updateLebanonCalculator, 1500);
    });
  }

  updateLebanonCalculator();
}



/* ─── Percentage Calculator ───────────────────────────────────── */

function initPercentageCalculator() {
  document.getElementById("calcPctOfBtn")?.addEventListener("click", () => {
    const pct = parseFloat(document.getElementById("pctOfPercent").value);
    const num = parseFloat(document.getElementById("pctOfNumber").value);
    const card = document.getElementById("pctOfResult");
    const valEl = card.querySelector(".result-value");
    if (isNaN(pct) || isNaN(num)) {
      valEl.textContent = "Enter valid numbers";
      return;
    }
    valEl.textContent = (num * pct / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
  });

  document.getElementById("calcDiscountBtn")?.addEventListener("click", () => {
    const original = parseFloat(document.getElementById("discountOriginal").value);
    const pct = parseFloat(document.getElementById("discountPercent").value);
    const card = document.getElementById("discountResult");
    const valEl = card.querySelector(".result-value");
    const noteEl = document.getElementById("discountSavings");
    if (isNaN(original) || isNaN(pct)) {
      valEl.textContent = "Enter valid numbers";
      noteEl.textContent = "";
      return;
    }
    const finalPrice = original * (1 - pct / 100);
    const saved = original - finalPrice;
    valEl.textContent = `$${finalPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    noteEl.textContent = `You save $${saved.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${pct}% off)`;
  });

  document.getElementById("calcChangeBtn")?.addEventListener("click", () => {
    const original = parseFloat(document.getElementById("changeOriginal").value);
    const pct = parseFloat(document.getElementById("changePercent").value);
    const card = document.getElementById("changeResult");
    const valEl = card.querySelector(".result-value");
    const noteEl = document.getElementById("changeDiff");
    if (isNaN(original) || isNaN(pct)) {
      valEl.textContent = "Enter valid numbers";
      noteEl.textContent = "";
      return;
    }
    const newPrice = original * (1 + pct / 100);
    const diff = newPrice - original;
    valEl.textContent = `$${newPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    noteEl.textContent = diff >= 0
      ? `+$${diff.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} increase`
      : `-$${Math.abs(diff).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} decrease`;
  });
}



/* ─── To-Do List ────────────────────────────────────────────── */

const TODO_KEY = "helpora_todos";
let todos = [];

function loadTodos() {
  try {
    const raw = localStorage.getItem(TODO_KEY);
    todos = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(todos)) todos = [];
  } catch {
    todos = [];
  }
}

function saveTodos() {
  try {
    localStorage.setItem(TODO_KEY, JSON.stringify(todos));
  } catch {
    /* storage full */
  }
}

function renderTodos() {
  const list = document.getElementById("todoList");
  const empty = document.getElementById("todoEmpty");
  const countEl = document.getElementById("todoCount");
  if (!list) return;

  list.innerHTML = "";
  todos.forEach((task) => {
    const li = document.createElement("li");
    li.className = "todo-item" + (task.done ? " done" : "");
    li.innerHTML = `
      <input type="checkbox" class="todo-check" ${task.done ? "checked" : ""} aria-label="Mark complete">
      <span class="todo-text">${escapeHtml(task.text)}</span>
      <button type="button" class="todo-delete" aria-label="Delete task">×</button>`;

    li.querySelector(".todo-check").addEventListener("change", (e) => {
      task.done = e.target.checked;
      saveTodos();
      renderTodos();
    });
    li.querySelector(".todo-delete").addEventListener("click", () => {
      todos = todos.filter((t) => t.id !== task.id);
      saveTodos();
      renderTodos();
    });
    list.appendChild(li);
  });

  if (empty) empty.classList.toggle("hidden", todos.length > 0);
  if (countEl) {
    const done = todos.filter((t) => t.done).length;
    countEl.textContent = todos.length
      ? `${todos.length} task${todos.length !== 1 ? "s" : ""} · ${done} done`
      : "0 tasks";
  }
}

function initTodoList() {
  const input = document.getElementById("todoInput");
  const addBtn = document.getElementById("addTodoBtn");
  const clearBtn = document.getElementById("clearDoneBtn");

  if (!input) return;

  loadTodos();
  renderTodos();

  function addTask() {
    const text = input.value.trim();
    if (!text) return;
    todos.unshift({ id: Date.now(), text, done: false });
    input.value = "";
    saveTodos();
    renderTodos();
  }

  addBtn.addEventListener("click", addTask);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addTask();
  });
  clearBtn.addEventListener("click", () => {
    todos = todos.filter((t) => !t.done);
    saveTodos();
    renderTodos();
  });
}

