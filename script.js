/**
 * Helpora — Main JavaScript
 * Tool switching, navbar, and all five tools.
 */

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initToolSwitcher();
  initTextCleaner();
  initStudyPlanner();
  initUnitConverter();
  initBudgetCalculator();
  initImageResizer();
  initFooterLinks();
  initAnchorScroll();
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
  links.classList.remove("open");
  toggle.classList.remove("active");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
}

/* ─── Navbar: sticky blur + mobile menu ─────────────────────── */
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
}

/* Footer tool links — switch tool + scroll to tools section */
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

/* ─── Clipboard helper (works on file:// too) ───────────────── */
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

/* ─── Text Cleaner ──────────────────────────────────────────── */
function initTextCleaner() {
  const input = document.getElementById("textInput");
  const output = document.getElementById("textOutput");
  const copyBtn = document.getElementById("copyTextBtn");

  document.getElementById("cleanTextBtn").addEventListener("click", () => {
    const text = input.value;
    if (!text.trim()) {
      output.value = "";
      output.placeholder = "Nothing to clean — paste some text first.";
      return;
    }
    output.value = text
      .split("\n")
      .map((line) => line.trim().replace(/\s+/g, " "))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    output.placeholder = "Your cleaned text will appear here...";
  });

  copyBtn.addEventListener("click", () => {
    if (!output.value) {
      flashButton(copyBtn, "Nothing to copy");
      return;
    }
    copyToClipboard(output.value)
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
function initStudyPlanner() {
  const results = document.getElementById("planResults");

  document.getElementById("generatePlanBtn").addEventListener("click", () => {
    const subjectsRaw = document.getElementById("subjectsInput").value.trim();
    const hours = parseFloat(document.getElementById("hoursInput").value) || 0;

    if (!subjectsRaw) {
      results.innerHTML = "";
      results.appendChild(makeEmpty("Enter at least one subject.", "Try: Math, History, Biology"));
      return;
    }
    if (hours <= 0 || hours > 24) {
      results.innerHTML = "";
      results.appendChild(makeEmpty("Enter a valid number of hours (1–24).", "How many hours can you study today?"));
      return;
    }

    const subjects = subjectsRaw.split(",").map((s) => s.trim()).filter(Boolean);
    const perSubject = (hours / subjects.length).toFixed(1);
    const mins = Math.round((hours / subjects.length) * 60);

    results.innerHTML = "";
    subjects.forEach((subject, i) => {
      const card = document.createElement("div");
      card.className = "plan-card";
      card.innerHTML = `
        <span class="plan-card-num" aria-hidden="true">${i + 1}</span>
        <div class="plan-card-body">
          <h4>${escapeHtml(subject)}</h4>
          <p>${perSubject} hr (${mins} min) · Focus session</p>
        </div>`;
      results.appendChild(card);
    });
  });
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

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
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
function initBudgetCalculator() {
  function runBudget() {
    const income = parseFloat(document.getElementById("incomeInput").value) || 0;
    const expenses = parseFloat(document.getElementById("expenseInput").value) || 0;
    const remaining = income - expenses;
    const box = document.getElementById("budgetResult");
    const valueEl = document.getElementById("budgetResultValue");
    const noteEl = document.getElementById("budgetNote");

    box.classList.remove("success", "warning", "danger");

    if (income <= 0 && expenses <= 0) {
      valueEl.textContent = "—";
      noteEl.textContent = "Enter your monthly income and expenses to see your balance.";
      return;
    }

    valueEl.textContent = `$${remaining.toFixed(2)}`;

    if (remaining > income * 0.2 && income > 0) {
      box.classList.add("success");
      noteEl.textContent = "Great! You have a healthy surplus this month.";
    } else if (remaining >= 0) {
      box.classList.add("warning");
      noteEl.textContent = "You're breaking even or have a small buffer. Watch your spending.";
    } else {
      box.classList.add("danger");
      noteEl.textContent = "You're spending more than you earn. Consider cutting expenses.";
    }
  }

  document.getElementById("calcBudgetBtn").addEventListener("click", runBudget);
  ["incomeInput", "expenseInput"].forEach((id) => {
    document.getElementById(id).addEventListener("keydown", (e) => {
      if (e.key === "Enter") runBudget();
    });
  });
}

/* ─── Image Resizer ─────────────────────────────────────────── */
function initImageResizer() {
  const MAX_SIZE = 10 * 1024 * 1024;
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
    if (!file.type.startsWith("image/")) {
      setStatus("Please choose a valid image file (PNG, JPG, GIF).", true);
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
