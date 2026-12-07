/* ============================================================
   GAS GUARD — app logic
   Pages: index.html (welcome) -> login.html -> dashboard.html
   Storage: localStorage keys `gg_name`, `gg_ration`
   ============================================================ */

(function () {
  "use strict";

  /* ---------------- WELCOME PAGE ---------------- */
  const getStartedBtn = document.getElementById("getStartedBtn");
  if (getStartedBtn) {
    getStartedBtn.addEventListener("click", function () {
      getStartedBtn.style.transform = "scale(0.96)";
      setTimeout(function () {
        window.location.href = "login.html";
      }, 180);
    });
  }

  /* ---------------- LOGIN PAGE ---------------- */
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    const nameInput = document.getElementById("headName");
    const rationInput = document.getElementById("rationCard");
    const nameError = document.getElementById("nameError");
    const rationError = document.getElementById("rationError");
    const formAlert = document.getElementById("formAlert");
    const formAlertText = document.getElementById("formAlertText");

    const NAME_PATTERN = /^[a-z]+$/;
    const RATION_PATTERN = /^\d{12}$/;

    rationInput.addEventListener("input", function () {
      rationInput.value = rationInput.value.replace(/\D/g, "").slice(0, 12);
    });

    function toggleError(input, errorEl, show) {
      input.classList.toggle("invalid", show);
      errorEl.classList.toggle("show", show);
    }

    function validateName(requireValue) {
      const val = nameInput.value.trim();
      if (val === "") { toggleError(nameInput, nameError, requireValue); return false; }
      if (!NAME_PATTERN.test(val)) { toggleError(nameInput, nameError, true); return false; }
      toggleError(nameInput, nameError, false);
      return true;
    }

    function validateRation(requireValue) {
      const val = rationInput.value.trim();
      if (val === "") { toggleError(rationInput, rationError, requireValue); return false; }
      if (!RATION_PATTERN.test(val)) { toggleError(rationInput, rationError, true); return false; }
      toggleError(rationInput, rationError, false);
      return true;
    }

    nameInput.addEventListener("blur", function () { validateName(false); });
    rationInput.addEventListener("blur", function () { validateRation(false); });
    nameInput.addEventListener("input", function () { if (nameInput.classList.contains("invalid")) validateName(false); });
    rationInput.addEventListener("input", function () { if (rationInput.classList.contains("invalid")) validateRation(false); });

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const nameOk = validateName(true);
      const rationOk = validateRation(true);

      if (!nameOk || !rationOk) {
        formAlertText.textContent = "Please fix the errors below to continue.";
        formAlert.classList.add("show");
        return;
      }

      formAlert.classList.remove("show");

      localStorage.setItem("gg_name", nameInput.value.trim());
      localStorage.setItem("gg_ration", rationInput.value.trim());

      const submitBtn = loginForm.querySelector(".btn-submit");
      submitBtn.textContent = "Signing in…";
      submitBtn.style.opacity = "0.75";

      setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 400);
    });
  }

  /* ---------------- DASHBOARD PAGE ---------------- */
  const userNameEl = document.getElementById("userName");
  if (!userNameEl) return;

  const storedName = localStorage.getItem("gg_name");
  if (!storedName) {
    window.location.href = "login.html";
    return;
  }
  userNameEl.textContent = storedName;
  const avatarInitials = document.getElementById("avatarInitials");
  if (avatarInitials) avatarInitials.textContent = storedName.charAt(0);

  /* ---- toast notifications ---- */
  const toastStack = document.getElementById("toastStack");
  const TOAST_ICONS = { safe: "✅", warning: "⚠️", danger: "🚨" };

  function showToast(type, message, duration) {
    if (!toastStack) return;
    const toast = document.createElement("div");
    toast.className = "toast " + type;
    toast.innerHTML =
      '<span class="toast-icon">' + (TOAST_ICONS[type] || "🔔") + "</span>" +
      "<span>" + message + "</span>" +
      '<button class="toast-close" type="button" aria-label="Dismiss">✕</button>';
    toast.querySelector(".toast-close").addEventListener("click", function () { toast.remove(); });
    toastStack.appendChild(toast);
    setTimeout(function () { toast.remove(); }, duration || 5000);
  }

  /* ---- sidebar navigation: swap sections, no reload ---- */
  const navButtons = document.querySelectorAll(".nav-btn");
  const sections = document.querySelectorAll(".dash-section");
  const sectionTitle = document.getElementById("sectionTitle");
  const sectionSub = document.getElementById("sectionSub");

  const SECTION_META = {
    "gas-level": { title: "Gas Level", sub: "Live cylinder reading from your connected sensor" },
    "days-remaining": { title: "Days Remaining", sub: "Projected days left and your 1-year calendar view" },
    "leak-status": { title: "Leak Status", sub: "Live leak-sensor diagnostics" },
    "connection-status": { title: "Connection Status", sub: "Sensor device connectivity" },
    "repair-alert": { title: "Repair Alert", sub: "Maintenance recommendations" },
    "technicians": { title: "Technicians", sub: "Certified partners you can book directly" }
  };

  navButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.getAttribute("data-target");

      navButtons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");

      sections.forEach(function (sec) {
        sec.classList.toggle("active", sec.id === target);
      });

      const meta = SECTION_META[target];
      if (meta) {
        sectionTitle.textContent = meta.title;
        sectionSub.textContent = meta.sub;
      }

      closeSidebarOnMobile();
    });
  });

  /* ---- mobile sidebar toggle ---- */
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebarOverlay = document.getElementById("sidebarOverlay");

  function openSidebar() { sidebar.classList.add("open"); sidebarOverlay.classList.add("show"); }
  function closeSidebar() { sidebar.classList.remove("open"); sidebarOverlay.classList.remove("show"); }
  function closeSidebarOnMobile() { if (window.innerWidth <= 900) closeSidebar(); }

  if (sidebarToggle) sidebarToggle.addEventListener("click", openSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener("click", closeSidebar);

  /* ---- logout ---- */
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", function () {
      localStorage.removeItem("gg_name");
      localStorage.removeItem("gg_ration");
      window.location.href = "index.html";
    });
  }

  /* ---- simulated live state ---- */
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 82; // r = 82

  let state = {
    gasLevel: 44,          // 0–100, single source of truth for gauge + cylinder
    leakage: "SAFE",       // SAFE | DANGER
    valveClosed: false,    // auto shut-off valve state
    connected: true,
    disconnectedAt: null
  };

  let backupTimer = null;
  let alarmPlaying = false;

  const LEVEL_COLORS = { green: "#35d68a", orange: "#ffc247", red: "#ff5c5c" };

  function getLevelBand(level) {
    if (level >= 70) return "green";
    if (level >= 30) return "orange";
    return "red";
  }

  /* ---- gauge (circular) ---- */
  function renderGauge(level) {
    const gaugeFill = document.getElementById("gaugeFill");
    const offset = GAUGE_CIRCUMFERENCE * (1 - level / 100);
    gaugeFill.style.strokeDasharray = GAUGE_CIRCUMFERENCE.toFixed(1);
    gaugeFill.style.strokeDashoffset = offset.toFixed(1);
    gaugeFill.style.stroke = LEVEL_COLORS[getLevelBand(level)];
    document.getElementById("gasLevelValue").textContent = level;
  }

  /* ---- animated gas cylinder ---- */
  function renderCylinder(level) {
    const fill = document.getElementById("cylinderFill");
    const percent = document.getElementById("cylinderPercent");
    const glow = document.getElementById("cylinderGlow");
    if (!fill) return;

    const band = getLevelBand(level);
    const displayHeight = Math.max(level, 3); // keep a sliver visible near 0 so the wave still reads

    fill.style.height = displayHeight + "%";
    fill.classList.remove("level-green", "level-orange", "level-red");
    fill.classList.add("level-" + band);

    glow.classList.remove("level-green", "level-orange", "level-red");
    glow.classList.add("level-" + band);
    glow.style.background = "radial-gradient(circle, " + LEVEL_COLORS[band] + "55, transparent 70%)";

    percent.textContent = level + "%";
    percent.style.color = LEVEL_COLORS[band];
  }

  // Days Remaining = gas level / 10, per spec
  function renderDaysRemaining(level) {
    const days = Math.max(0, Math.round(level / 10));
    document.getElementById("daysRemaining").textContent = days;
    document.getElementById("daysCaption").textContent =
      "Calculated as gas level ÷ 10 → " + level + "% ÷ 10 = " + days + " days";

    const card = document.getElementById("daysAlertCard");
    const icon = document.getElementById("daysAlertIcon");
    const title = document.getElementById("daysAlertTitle");
    const text = document.getElementById("daysAlertText");

    card.classList.remove("ok", "danger");

    if (days <= 3) {
      title.textContent = "🚨 Refill immediately!";
      text.textContent = "Your cylinder is critically low. Order a refill today to avoid running out.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 9V13M12 17H12.01M10.29 3.86L1.82 18A2 2 0 003.54 21H20.46A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      card.classList.add("danger");
    } else if (days <= 5) {
      title.textContent = "⚠️ Cylinder will be empty soon";
      text.textContent = "Plan a refill within the next few days to stay ahead of running out.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 9V13M12 17H12.01M10.29 3.86L1.82 18A2 2 0 003.54 21H20.46A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    } else {
      title.textContent = "Comfortable buffer";
      text.textContent = "Your supply is in good shape — nothing to action yet.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      card.classList.add("ok");
    }

    return days;
  }

  /* ---- 1-year calendar ---- */
  const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DOW = ["S","M","T","W","T","F","S"];

  function sameDate(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function renderCalendar(daysRemaining) {
    const wrap = document.getElementById("yearCalendar");
    const sub = document.getElementById("calendarSub");
    if (!wrap) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const year = today.getFullYear();

    const depletionDate = new Date(today);
    depletionDate.setDate(today.getDate() + daysRemaining);

    if (sub) {
      sub.textContent = "Today is " + today.toLocaleDateString(undefined, { month: "short", day: "numeric" }) +
        " — projected empty on " + depletionDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    }

    let html = "";

    for (let m = 0; m < 12; m++) {
      const firstOfMonth = new Date(year, m, 1);
      const daysInMonth = new Date(year, m + 1, 0).getDate();
      const startOffset = firstOfMonth.getDay();

      html += '<div class="cal-month"><div class="cal-month-title">' + MONTH_NAMES[m] + "</div><div class=\"cal-grid\">";

      DOW.forEach(function (d) { html += '<div class="cal-dow">' + d + "</div>"; });

      for (let i = 0; i < startOffset; i++) {
        html += '<div class="cal-day empty"></div>';
      }

      for (let d = 1; d <= daysInMonth; d++) {
        const cellDate = new Date(year, m, d);
        const classes = ["cal-day"];

        if (sameDate(cellDate, today)) classes.push("today");
        if (sameDate(cellDate, depletionDate)) classes.push("depletion");
        else if (cellDate > today && cellDate < depletionDate) classes.push("remaining");

        html += '<div class="' + classes.join(" ") + '">' + d + "</div>";
      }

      html += "</div></div>";
    }

    wrap.innerHTML = html;
  }

  /* ---- simulated alarm sound (Web Audio beep pattern) ---- */
  function playAlarmSound() {
    if (alarmPlaying) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      alarmPlaying = true;
      let beeps = 0;

      function beep() {
        if (beeps >= 3) { ctx.close(); alarmPlaying = false; return; }
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
        beeps++;
        setTimeout(beep, 400);
      }
      beep();
    } catch (err) {
      alarmPlaying = false;
    }
  }

  /* ---- leak status + valve ---- */
  function renderValve() {
    const dot = document.getElementById("valveDot");
    const text = document.getElementById("valveStatusText");
    const btn = document.getElementById("emergencyActionBtn");
    if (!dot) return;

    if (state.valveClosed) {
      dot.classList.add("closed");
      text.textContent = "Valve: CLOSED (Auto Shut-off)";
      btn.disabled = true;
      btn.textContent = "✅ Valve Shut Off";
    } else {
      dot.classList.remove("closed");
      text.textContent = "Valve: OPEN";
      btn.disabled = false;
      btn.textContent = "🆘 Emergency Action";
    }
  }

  function renderLeakage(status) {
    const pill = document.getElementById("leakagePill");
    const text = document.getElementById("leakageText");
    const card = document.getElementById("leakAlertCard");
    const icon = document.getElementById("leakAlertIcon");
    const title = document.getElementById("leakAlertTitle");
    const desc = document.getElementById("leakAlertText");
    const emergencyBox = document.getElementById("emergencyBox");
    const toggleLabel = document.getElementById("leakToggleLabel");

    pill.classList.remove("pill-safe", "pill-danger");
    card.classList.remove("ok", "danger", "danger-blink");

    if (status === "SAFE") {
      pill.classList.add("pill-safe");
      text.textContent = "SAFE — No Leak Detected";
      card.classList.add("ok");
      title.textContent = "✅ SAFE – No Leak Detected";
      desc.textContent = "Sensor reading nominal — everything looks normal.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      emergencyBox.style.display = "none";
      if (toggleLabel) toggleLabel.textContent = "Trigger Leak (Test)";
    } else {
      pill.classList.add("pill-danger");
      text.textContent = "DANGER";
      card.classList.add("danger", "danger-blink");
      title.textContent = "🚨 DANGER – Gas Leak Detected";
      desc.textContent = "Turning OFF gas automatically.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 9V13M12 17H12.01M10.29 3.86L1.82 18A2 2 0 003.54 21H20.46A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      emergencyBox.style.display = "block";
      if (toggleLabel) toggleLabel.textContent = "Mark as Safe (Test)";
    }

    renderValve();
  }

  function setLeakage(newStatus, opts) {
    const fireSideEffects = !opts || opts.fireSideEffects !== false;
    state.leakage = newStatus;
    if (newStatus === "DANGER") {
      state.valveClosed = false;
      if (fireSideEffects) {
        playAlarmSound();
        showToast("danger", "🚨 Gas leak detected — auto shutoff simulated.", 6000);
      }
    }
    renderLeakage(newStatus);
  }

  /* ---- connection + GSM backup ---- */
  function formatTime(date) {
    return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function renderConnection(connected) {
    const pill = document.getElementById("connectionPill");
    const text = document.getElementById("connectionText");
    const card = document.getElementById("connectionAlertCard");
    const icon = document.getElementById("connectionAlertIcon");
    const title = document.getElementById("connectionAlertTitle");
    const desc = document.getElementById("connectionAlertText");
    const lastSynced = document.getElementById("lastSyncedTime");
    const reconnectBtn = document.getElementById("reconnectBtn");
    const backupBox = document.getElementById("backupBox");

    pill.classList.remove("pill-safe", "pill-warning");
    card.classList.remove("ok", "danger");

    if (connected) {
      pill.classList.add("pill-safe");
      text.textContent = "Connected";
      card.classList.add("ok");
      title.textContent = "Sensor Online";
      desc.textContent = "Connected — sensor reporting normally.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      lastSynced.textContent = "just now";
      reconnectBtn.style.display = "none";
      backupBox.style.display = "none";
    } else {
      pill.classList.add("pill-warning");
      text.textContent = "Device Offline";
      card.classList.add("danger");
      title.textContent = "Device Offline – Not Monitoring";
      desc.textContent = "Wi-Fi link lost. Attempting to fall back to the GSM backup module.";
      icon.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 9V13M12 17H12.01M10.29 3.86L1.82 18A2 2 0 003.54 21H20.46A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      lastSynced.textContent = state.disconnectedAt ? formatTime(state.disconnectedAt) : formatTime(new Date());
      reconnectBtn.style.display = "inline-flex";
    }
  }

  function setConnected(connected, opts) {
    const fireSideEffects = !opts || opts.fireSideEffects !== false;
    state.connected = connected;

    if (backupTimer) { clearTimeout(backupTimer); backupTimer = null; }

    if (!connected) {
      state.disconnectedAt = new Date();
      if (fireSideEffects) showToast("warning", "Device Offline – Not Monitoring.", 5000);

      // simulate GSM backup kicking in a moment after Wi-Fi drops
      backupTimer = setTimeout(function () {
        const backupBox = document.getElementById("backupBox");
        const smsLine = document.getElementById("backupSms");
        if (!state.connected && backupBox) {
          backupBox.style.display = "block";
          if (smsLine) smsLine.textContent = "📩 SMS alert sent to registered number at " + formatTime(new Date());
          if (fireSideEffects) showToast("warning", "Backup System Active (GSM) — SMS alert sent.", 6000);
        }
      }, 1400);
    } else {
      if (fireSideEffects) showToast("safe", "Connected — sensor back online.", 4000);
    }

    renderConnection(connected);
  }

  function renderAll(fireToasts) {
    renderGauge(state.gasLevel);
    renderCylinder(state.gasLevel);
    const days = renderDaysRemaining(state.gasLevel);
    renderCalendar(days);
    renderLeakage(state.leakage);
    renderConnection(state.connected);

    if (fireToasts) {
      if (days <= 3) {
        showToast("danger", "Refill immediately! Only " + days + " day(s) of gas left.", 6000);
      } else if (days <= 5) {
        showToast("warning", "Cylinder will be empty soon — " + days + " day(s) left.", 5000);
      }
    }
  }

  renderAll(false);

  /* ---- Gas Level test controls ---- */
  function setGasLevel(newLevel) {
    state.gasLevel = Math.max(0, Math.min(100, Math.round(newLevel)));
    renderGauge(state.gasLevel);
    renderCylinder(state.gasLevel);
    const days = renderDaysRemaining(state.gasLevel);
    renderCalendar(days);
  }

  const levelIncreaseBtn = document.getElementById("levelIncreaseBtn");
  const levelDecreaseBtn = document.getElementById("levelDecreaseBtn");
  const levelRandomBtn = document.getElementById("levelRandomBtn");

  if (levelIncreaseBtn) levelIncreaseBtn.addEventListener("click", function () { setGasLevel(state.gasLevel + 10); });
  if (levelDecreaseBtn) levelDecreaseBtn.addEventListener("click", function () { setGasLevel(state.gasLevel - 10); });
  if (levelRandomBtn) levelRandomBtn.addEventListener("click", function () { setGasLevel(Math.random() * 100); });

  /* ---- Leak Status test controls ---- */
  const leakToggleBtn = document.getElementById("leakToggleBtn");
  if (leakToggleBtn) {
    leakToggleBtn.addEventListener("click", function () {
      setLeakage(state.leakage === "SAFE" ? "DANGER" : "SAFE");
    });
  }

  const emergencyActionBtn = document.getElementById("emergencyActionBtn");
  if (emergencyActionBtn) {
    emergencyActionBtn.addEventListener("click", function () {
      state.valveClosed = true;
      renderValve();
      showToast("safe", "Emergency action complete — gas supply cut at the regulator.", 5000);
    });
  }

  /* ---- Connection test controls ---- */
  const connectionToggleBtn = document.getElementById("connectionToggleBtn");
  if (connectionToggleBtn) {
    connectionToggleBtn.addEventListener("click", function () {
      setConnected(!state.connected);
    });
  }

  const reconnectBtn = document.getElementById("reconnectBtn");
  if (reconnectBtn) {
    reconnectBtn.addEventListener("click", function () {
      reconnectBtn.disabled = true;
      reconnectBtn.textContent = "Reconnecting…";

      setTimeout(function () {
        const success = Math.random() < 0.75;
        if (success) {
          setConnected(true);
        } else {
          showToast("danger", "Reconnect attempt failed — staying on GSM backup.", 5000);
          renderConnection(false);
        }
        reconnectBtn.disabled = false;
        reconnectBtn.textContent = "Reconnect";
      }, 1400);
    });
  }

  /* ---- diagnostic (re-simulate a fresh full sensor reading) ---- */
  const diagnosticBtn = document.getElementById("diagnosticBtn");
  const diagnosticLabel = document.getElementById("diagnosticLabel");
  if (diagnosticBtn) {
    diagnosticBtn.addEventListener("click", function () {
      diagnosticBtn.disabled = true;
      diagnosticBtn.querySelector("svg").classList.add("spin");
      diagnosticLabel.textContent = "Scanning…";

      setTimeout(function () {
        setGasLevel(Math.max(2, Math.min(98, Math.round(Math.random() * 100))));
        setLeakage(Math.random() < 0.8 ? "SAFE" : "DANGER");
        setConnected(Math.random() < 0.9);

        const days = Math.max(0, Math.round(state.gasLevel / 10));
        if (days <= 3) {
          showToast("danger", "Refill immediately! Only " + days + " day(s) of gas left.", 6000);
        } else if (days <= 5) {
          showToast("warning", "Cylinder will be empty soon — " + days + " day(s) left.", 5000);
        }

        diagnosticBtn.disabled = false;
        diagnosticBtn.querySelector("svg").classList.remove("spin");
        diagnosticLabel.textContent = "Run Diagnostic";
      }, 850);
    });
  }

  /* ---- technician data (20 realistic Indian names) ---- */
  const TECHNICIANS = [
    { name: "Ravi Kumar",        age: 34, phone: "9876543210", status: "Available" },
    { name: "Suresh Babu",       age: 41, phone: "9845123467", status: "Available" },
    { name: "Anitha Raj",        age: 29, phone: "9962345871", status: "Booked" },
    { name: "Muthu Selvam",      age: 47, phone: "9123456780", status: "Available" },
    { name: "Lakshmi Narayanan", age: 38, phone: "9988776655", status: "Available" },
    { name: "Vijay Anand",       age: 26, phone: "9765432108", status: "Available" },
    { name: "Priya Dharshini",   age: 31, phone: "8901234567", status: "Booked" },
    { name: "Karthik Raja",      age: 44, phone: "9012345678", status: "Available" },
    { name: "Deepa Suresh",      age: 36, phone: "8765432109", status: "Available" },
    { name: "Manoj Prasad",      age: 52, phone: "9345678120", status: "Available" },
    { name: "Sathish Kumar",     age: 33, phone: "9654321870", status: "Available" },
    { name: "Kavitha Ramesh",    age: 28, phone: "8876543210", status: "Booked" },
    { name: "Arun Prakash",      age: 39, phone: "9234567891", status: "Available" },
    { name: "Meena Kumari",      age: 45, phone: "9789456123", status: "Available" },
    { name: "Senthil Kumar",     age: 30, phone: "9678123450", status: "Available" },
    { name: "Divya Bharathi",    age: 27, phone: "8912345670", status: "Available" },
    { name: "Gopal Krishnan",    age: 49, phone: "9456781230", status: "Available" },
    { name: "Saravana Kumar",    age: 35, phone: "9812345670", status: "Available" },
    { name: "Bhavani Shankar",   age: 42, phone: "8734561290", status: "Available" },
    { name: "Rajesh Kannan",     age: 37, phone: "9345126780", status: "Available" }
  ];

  function renderTechnicians(list) {
    const tbody = document.getElementById("techTableBody");
    if (!tbody) return;

    tbody.innerHTML = list.map(function (t, i) {
      const booked = t.status === "Booked";
      const badgeClass = booked ? "booked" : "available";
      const badgeLabel = booked ? "Booked ❌" : "Available";
      return "<tr>" +
        '<td class="tech-name-cell">' + t.name + "</td>" +
        "<td>" + t.age + "</td>" +
        "<td>" + t.phone + "</td>" +
        '<td><span class="status-badge ' + badgeClass + '">' + badgeLabel + "</span></td>" +
        '<td><button class="btn-book" data-index="' + t._index + '" ' + (booked ? "disabled" : "") + ">" +
          (booked ? "Booked" : "Book") + "</button></td>" +
        "</tr>";
    }).join("");

    tbody.querySelectorAll(".btn-book").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const idx = Number(btn.getAttribute("data-index"));
        const tech = TECHNICIANS[idx];
        if (!tech || tech.status === "Booked") return;
        tech.status = "Booked";
        showToast("safe", tech.name + " has been booked for your service request.", 4500);
        renderTechnicians(getFilteredTechnicians());
      });
    });
  }

  // tag each technician with a stable original index so filtering doesn't break bookings
  TECHNICIANS.forEach(function (t, i) { t._index = i; });

  function getFilteredTechnicians() {
    const q = (techSearchInput ? techSearchInput.value.trim().toLowerCase() : "");
    if (!q) return TECHNICIANS;
    return TECHNICIANS.filter(function (t) { return t.name.toLowerCase().includes(q); });
  }

  const techSearchInput = document.getElementById("techSearch");
  if (techSearchInput) {
    techSearchInput.addEventListener("input", function () {
      renderTechnicians(getFilteredTechnicians());
    });
  }

  renderTechnicians(TECHNICIANS);

})();
