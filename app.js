(function () {
  "use strict";

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Mobile Navigation Drawer & Sequential Scroll-Spy with Sliding Pill
  const headerEl = document.getElementById("top");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const navPill = document.getElementById("navPill");
  const navProgress = document.getElementById("navProgress");
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  const sectionOrder = ["home", "about", "work", "experiments", "honors", "contact"];
  const sectionEls = sectionOrder.map((id) => document.getElementById(id)).filter(Boolean);

  function moveNavPill(activeLink) {
    if (!navPill || !navLinks || !activeLink || window.innerWidth <= 720) {
      if (navPill) navPill.style.opacity = "0";
      return;
    }
    const left = activeLink.offsetLeft;
    const width = activeLink.offsetWidth;
    navPill.style.width = `${width}px`;
    navPill.style.transform = `translateX(${left}px)`;
    navPill.style.opacity = "1";
  }

  function setActiveSection(secId) {
    if (!secId) return;
    if (headerEl && headerEl.getAttribute("data-active-section") !== secId) {
      headerEl.setAttribute("data-active-section", secId);
    }
    let matched = null;
    navItems.forEach((link) => {
      const isMatch = (link.getAttribute("data-section") || link.getAttribute("href")?.slice(1)) === secId;
      link.classList.toggle("active", isMatch);
      if (isMatch) matched = link;
    });
    if (matched) moveNavPill(matched);
  }

  function updateScrollSpy() {
    const scrollTop = window.scrollY || window.pageYOffset || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (navProgress) {
      const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
      navProgress.style.width = `${pct.toFixed(2)}%`;
    }

    if (scrollTop < 36) {
      setActiveSection("home");
      return;
    }
    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 28) {
      setActiveSection("contact");
      return;
    }

    const markerY = 148;
    let currentId = sectionEls[0]?.id || "home";
    for (const sec of sectionEls) {
      if (sec.getBoundingClientRect().top <= markerY) {
        currentId = sec.id;
      }
    }
    setActiveSection(currentId);
  }

  let spyScheduled = false;
  window.addEventListener("scroll", () => {
    if (spyScheduled) return;
    spyScheduled = true;
    requestAnimationFrame(() => {
      spyScheduled = false;
      updateScrollSpy();
    });
  }, { passive: true });
  window.addEventListener("resize", () => updateScrollSpy());

  menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navItems.forEach((link) => {
    link.addEventListener("click", () => {
      const secId = link.getAttribute("data-section") || link.getAttribute("href")?.slice(1);
      if (secId) setActiveSection(secId);
      navLinks?.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateScrollSpy());
  }
  updateScrollSpy();

  // 2. Scroll Reveal Cards
  const revealCards = document.querySelectorAll(".reveal-card");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealCards.forEach((el) => el.classList.add("is-visible"));
  } else {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealCards.forEach((el) => obs.observe(el));
  }

  // 3. Modals & Clean Case Studies (Zero money figure, zero bracket placeholders!)
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
  }

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal.open").forEach((m) => closeModal(m.id));
    }
    if (document.getElementById("certModal")?.classList.contains("open")) {
      if (e.key === "ArrowLeft") showCert(certIdx - 1);
      if (e.key === "ArrowRight") showCert(certIdx + 1);
    }
  });

  const caseStudies = {
    ethiolearn: {
      kicker: "CASE STUDY // EDTECH & AI PLATFORM",
      title: "EthioLearn AI Study Platform",
      html: `
        <figure class="case-shot">
          <img src="assets/screenshots/ethiolearn-live.png" alt="Screenshot of live EthioLearn AI Ethiopian Secondary Curriculum Platform" />
          <figcaption>Live screenshot captured from nafkunasefa1-ethiolearn-paypal.static.hf.space</figcaption>
        </figure>
        <p><strong>The Need:</strong> Only ~12% of Ethiopian Grade 12 candidates qualify for university entrance across dense secondary textbooks whose concepts depend heavily across Grades 9&ndash;12.</p>
        <p><strong>What I Built:</strong> Founded and built EthioLearn solo over 6+ months on a 10+ year-old laptop with a dead battery over paid mobile data. Built &ldquo;Connected Topics,&rdquo; past entrance exam practice with KaTeX math solutions, and textbook-grounded AI study assistance deployed statically on Hugging Face, alongside applications to Y Combinator and Devpost/PayPal hackathons.</p>
        <p><strong>Iteration &amp; Humility:</strong> Early feedback (~20 testers) warned <em>&ldquo;There are too many features; I don&rsquo;t know where to start.&rdquo;</em> I rebuilt onboarding around clean Grade/Stream paths.</p>
        <p style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn-primary-nfk btn-sm" href="https://nafkunasefa1-ethiolearn-paypal.static.hf.space/" target="_blank" rel="noopener noreferrer">Open Live EthioLearn &nearr;</a>
          <a class="btn-outline-nfk btn-sm" href="https://github.com/nafkunasefa1-hub" target="_blank" rel="noopener noreferrer">GitHub (@nafkunasefa1-hub) &nearr;</a>
        </p>
      `
    },
    sitexam: {
      kicker: "CASE STUDY // INSTITUTIONAL EXAM SUITE (UNCOMMISSIONED PROTOTYPE)",
      title: "SIT Digital Exam & Proctoring Center",
      html: `
        <figure class="case-shot">
          <img src="assets/screenshots/sit-exam-live.png" alt="Screenshot of SIT Digital Exam Core Hub showing Student, Teacher, and Admin portals" />
          <figcaption>Live capture of sit-digital-exam.onrender.com displaying all 3 role-isolated exam portals</figcaption>
        </figure>
        <p><strong>Project Context &amp; Disclosure:</strong> Independently conceived and engineered as a self-initiated systems prototype featuring Ethiopia&rsquo;s <strong>Shegger Institute of Technology (SIT)</strong> workflows and structure. Built purely to demonstrate real institutional assessment architecture (not commissioned by, sold to, or officially affiliated with SIT).</p>
        <p><strong>Full-Stack Portal Architecture (<code>server/src/index.js</code>):</strong></p>
        <ul class="case-list">
          <li><strong>Main Portal Hub:</strong> <a href="https://sit-digital-exam.onrender.com" target="_blank" rel="noopener noreferrer">sit-digital-exam.onrender.com &nearr;</a></li>
          <li><strong>Student Exam Room:</strong> <a href="https://sit-digital-exam.onrender.com/student" target="_blank" rel="noopener noreferrer">/student &nearr;</a> &mdash; Kiosk fullscreen lockdown &amp; offline storage persistence.</li>
          <li><strong>Teacher &amp; Faculty Suite:</strong> <a href="https://sit-digital-exam.onrender.com/teacher" target="_blank" rel="noopener noreferrer">/teacher &nearr;</a> &mdash; AI Question Extractor (<code>.pdf</code>/<code>.doc</code>/<code>.txt</code>) &amp; Exam Builder.</li>
          <li><strong>Admin Command Center:</strong> <a href="https://sit-digital-exam.onrender.com/admin" target="_blank" rel="noopener noreferrer">/admin &nearr;</a> &mdash; Live Proctoring Radar &amp; quarantine control.</li>
        </ul>
        <p class="case-note"><strong>Deployment &amp; Offline Campus Mode:</strong> Hosted on Render&rsquo;s free plan (<code>render.yaml</code>), so the first visit after inactivity may take ~30&ndash;60s to wake. Also ships with local/offline Wi-Fi fallback via <code>start-exam-server.bat</code> (or <code>npm start</code>) at <code>http://localhost:4000</code>.</p>
        <p style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn-primary-nfk btn-sm" href="https://sit-digital-exam.onrender.com" target="_blank" rel="noopener noreferrer">Open Live Exam Hub &nearr;</a>
          <a class="btn-outline-nfk btn-sm" href="https://github.com/nafkunasefa1-hub/sit-digital-exam" target="_blank" rel="noopener noreferrer">View GitHub Source &nearr;</a>
        </p>
      `
    },
    nasa: {
      kicker: "CASE STUDY // NASA SPACE APPS 2026 (TEAM HORIZON-X)",
      title: "GADASpace — Deep-Space Radiation Shielding",
      html: `
        <figure class="case-shot">
          <img src="assets/screenshots/gadaspace-live.png" alt="Screenshot of GADASpace 2026 NASA Space Apps Team Horizon-X interface" />
          <figcaption>Live capture of tactile-beam-gk59uwp.shipstatic.com featuring Team Horizon-X &amp; Bokkuu Odaa Protocol</figcaption>
        </figure>
        <p><strong>Recognition:</strong> Earned the <strong>Galactic Problem Solver</strong> certificate at the Nov 14&ndash;15, 2026 NASA International Space Apps Challenge with Team Horizon-X.</p>
        <p><strong>System Architecture:</strong> Designed alongside Space Apps teammates under the <strong>BOKKUU &middot; ODAA PROTOCOL</strong> combining Oromo Gadaa consensus principles with aerospace dosimetry: <strong>Bio-Hybrid <sup>157</sup>Gd-MXene Shielding</strong> concepts, <strong>5-Detector Kalman Consensus</strong>, <strong>NASA-STD-3001</strong> dose-equivalent equations (<code>D &rarr; Q(LET) &rarr; H</code>), iron/lead attenuation layers, Flight Surgeon telemetry mode, and 3D digital-twin exploration. Served as team presenter and web contributor.</p>
        <p style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn-primary-nfk btn-sm" href="https://tactile-beam-gk59uwp.shipstatic.com" target="_blank" rel="noopener noreferrer">Open GADASpace App &nearr;</a>
          <a class="btn-outline-nfk btn-sm" href="assets/docs/NASA_Space_Apps_2026_Certificate.pdf" target="_blank" rel="noopener noreferrer">Official PDF Certificate &nearr;</a>
        </p>
      `
    },
    partition: {
      kicker: "CASE STUDY // COMBINATORICS & SOFTWARE",
      title: "Integer Partition Decomposition & reduce_fx",
      html: `
        <p><strong>Question:</strong> Can integer partitions <em>p</em>(<em>n</em>) be decomposed layer-by-layer by exact part count <em>P<sub>n</sub></em>(<em>x</em>) without storing cumulative prior lookup tables?</p>
        <p><strong>Execution:</strong> Wrote a 32-page mathematical derivation proving head-shifting reduction theorems plus explicit formulas for <em>P</em><sub>2</sub>, <em>P</em><sub>3</sub>, and exact parity-corrected <em>P</em><sub>4</sub>. Self-taught Python to write <code>reduce_fx</code> and built the React/TypeScript engine verified up to <em>p</em>(100) = 190,569,292.</p>
        <p><strong>Perspective:</strong> Revised papers add formal literature citations (Euler, Ramanujan, Rademacher, OEIS A000041) and cross-check equivalent classical recurrences.</p>
        <p style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn-primary-nfk btn-sm" href="https://drive.google.com/file/d/1msNMzgsTW8Kirvkx6NGUnGOqM_IY6A4e/view?usp=drive_link" target="_blank" rel="noopener noreferrer">Read 32-Page PDF &nearr;</a>
          <a class="btn-outline-nfk btn-sm" href="#experiments" onclick="document.querySelector('[data-close=caseModal]').click();">Open Lab &darr;</a>
        </p>
      `
    },
    divisibility: {
      kicker: "CASE STUDY // NUMBER THEORY & EXPLORATIONS",
      title: "Unified Divisibility Rules & Early Math Notebooks",
      html: `
        <p><strong>13-Page Framework:</strong> Created in boarding school when class rules stopped at 11. Classified divisors modulo 10 into coprime {1, 3, 7, 9}, {5}, even, and trailing-zero regimes&mdash;verifying divisibility while recovering exact quotients backward.</p>
        <p><strong>Broader Math Curiosity:</strong> Applied directly on the 2026 national exam, alongside Grade 7 &deg;F&harr;K challenges, self-discovering matrices for systems of equations, and independent explorations of the Collatz conjecture and odd perfect numbers.</p>
        <p style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap;">
          <a class="btn-primary-nfk btn-sm" href="https://drive.google.com/file/d/1FGuSwPROqGHJ1n5Av9j6wvorfP2S4yHp/view?usp=drive_link" target="_blank" rel="noopener noreferrer">Read 13-Page PDF &nearr;</a>
          <a class="btn-outline-nfk btn-sm" href="#experiments" onclick="document.querySelector('[data-close=caseModal]').click();">Test Quotient Tracer &darr;</a>
        </p>
      `
    },
    tutoring: {
      kicker: "CASE STUDY // MENTORING & RESILIENCE",
      title: "The \"Holes\" Method & Computer Center Rescue",
      html: `
        <p><strong>Age 13 (Gimbi Computer Center):</strong> Regularly underestimated for being a child while fixing documents and scans, I reformatted and repaired an urgent university proposal two hours before its submission deadline&mdash;forming lasting friendships with Master&rsquo;s and PhD instructors.</p>
        <p><strong>Tutoring Epiphany:</strong> When peers said my rapid explanations skipped basic steps, I began mapping each learner&rsquo;s missing prerequisite links (&ldquo;holes&rdquo;), helping ~7 voluntary Grade 12 peers crack biology topics like DNA replication ahead of entrance exams.</p>
      `
    },
    clientweb: {
      kicker: "CASE STUDY // HACKATHONS, WEB DELIVERY & CLUBS",
      title: "Client Builds, Hackathons & Campus Leadership",
      html: `
        <p><strong>Commercial Delivery:</strong> Collaborated with peers to design and deliver custom project websites for three paying clients within one week.</p>
        <p><strong>Competitions &amp; Clubs:</strong> Participated in Y Combinator startup application, Devpost/PayPal hackathon, and an Earth Science/Geology hackathon; earned MYSOROBAN Nationwide Maths 2025 Distinction (Regional #1 nominee) and IPhC Qualification Special Honour; led high school Science, Math/Tech, AIDS, and Top-Scorer lecturing groups.</p>
      `
    }
  };

  document.querySelectorAll(".open-case").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-case");
      const info = key ? caseStudies[key] : null;
      if (!info) return;
      document.getElementById("caseKicker").textContent = info.kicker;
      document.getElementById("caseTitle").textContent = info.title;
      document.getElementById("caseBody").innerHTML = info.html;
      openModal("caseModal");
    });
  });

  // 4. Verified Certificates in Lightbox (9 Image Certs + 1 Official NASA PDF = 10 Total Cards)
  const certs = [
    { src: "assets/certs/esslce-oromia-bureau.jpg", title: "Oromia Education Bureau — 585.34 / 600", caption: "Awarded for outstanding academic achievement in the 2018 E.C. (2026) Ethiopian Grade 12 Natural Sciences Examination." },
    { src: "assets/certs/iphc-2026.jpg", title: "IPhC 2026 Qualification Round — Special Honour", caption: "Awarded Nov 16, 2026 for digitally written submission. Verifiable at iphyc.org/verify (ID: QR-2026-104FEBFECA80).", verifyUrl: "https://iphyc.org/verify", verifyLabel: "Verify at iphyc.org ↗" },
    { src: "assets/certs/udacity-ai-fundamentals.jpg", title: "Udacity — Global Chapters: Ethiopia — AI Fundamentals", caption: "Verified Certificate of Completion issued Dec 10, 2026 through Udacity's Global Chapters Ethiopia Program (5 Million Ethiopian Coders Initiative).", verifyUrl: "https://confirm.udacity.com/lp/e2313009-d6ad-4168-84cc-f95db9dc6af9", verifyLabel: "Verify at Udacity ↗", pdfUrl: "assets/docs/Udacity_AI_Fundamentals_Certificate.pdf" },
    { src: "assets/certs/udacity-data-science.jpg", title: "Udacity — Data Science Fundamentals (Nanodegree)", caption: "Verified Certificate of Nanodegree Program Completion issued Nov 7, 2026 through Udacity & the 5 Million Ethiopian Coders Initiative.", verifyUrl: "https://www.udacity.com/certificate/e/08967d2c-d9e0-11f1-ae3a-4f36465e49f8", verifyLabel: "Verify at Udacity ↗", pdfUrl: "assets/docs/Udacity_Data_Science_Certificate.pdf" },
    { src: "assets/certs/mysoroban-2025.jpg", title: "MYSOROBAN Ethiopia Nationwide Maths Competition (2025)", caption: "Recognized for exceptional mathematics performance (English Certificate)." },
    { src: "assets/certs/innovation-recognition.jpg", title: "Certificate of Recognition — Innovation (2025)", caption: "Nejo Ifa Boru Special Boarding Secondary School — outstanding achievement, commitment, and innovation." },
    { src: "assets/certs/distinction-grades-9-11.jpg", title: "Academic Distinction — Grades 9–11 (2025)", caption: "Multi-year academic distinction across Grades 9 through 11 at Nejo Ifa Boru Special Boarding Secondary School." },
    { src: "assets/certs/distinction-grade-11.jpg", title: "Academic Distinction — Grade 11 Rank 1 (98.925%)", caption: "Awarded June 2017 E.C. / 2025 G.C. for top academic performance among Grade 11 students." },
    { src: "assets/certs/french-excellence.jpg", title: "Certificate of Excellence in French Language Studies", caption: "Issued 28/10/2018 E.C. for French language and Francophone culture proficiency." }
  ];

  let certIdx = 0;
  function showCert(idx) {
    certIdx = (idx + certs.length) % certs.length;
    const c = certs[certIdx];
    const img = document.getElementById("certImg");
    const t = document.getElementById("certTitle");
    const cap = document.getElementById("certCaption");
    const ext = document.getElementById("certExtLinks");
    if (img) { img.src = c.src; img.alt = c.title; }
    if (t) t.textContent = c.title;
    if (cap) cap.textContent = c.caption;
    if (ext) {
      const parts = [];
      if (c.verifyUrl) parts.push(`<a class="btn-primary-nfk btn-xs" href="${c.verifyUrl}" target="_blank" rel="noopener noreferrer">${c.verifyLabel || "Verify Online &nearr;"}</a>`);
      if (c.pdfUrl) parts.push(`<a class="btn-outline-nfk btn-xs" href="${c.pdfUrl}" target="_blank" rel="noopener noreferrer">Official PDF &nearr;</a>`);
      ext.innerHTML = parts.join("");
    }
  }

  document.querySelectorAll(".open-cert").forEach((btn) => {
    btn.addEventListener("click", () => {
      showCert(Number(btn.getAttribute("data-cert") || 0));
      openModal("certModal");
    });
  });

  document.getElementById("certPrev")?.addEventListener("click", () => showCert(certIdx - 1));
  document.getElementById("certNext")?.addEventListener("click", () => showCert(certIdx + 1));

  // 5. Experiments Tabs
  document.querySelectorAll(".exp-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-exp");
      document.querySelectorAll(".exp-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".exp-pane").forEach((p) => {
        p.classList.toggle("active", p.id === `exp-${target}`);
      });
    });
  });

  // 6. Experiment 1: Partition Canvas Engine (Exact BigInt)
  const memo = new Map();
  function reduceFx(x, p) {
    if (x === 1) return 1n;
    const key = `${x}_${p}`;
    if (memo.has(key)) return memo.get(key);
    let total = 0n;
    for (let q = 0; p - q * x >= x; q++) total += reduceFx(x - 1, p - 1 - q * x);
    memo.set(key, total);
    return total;
  }

  function formatBig(val) {
    return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function renderPart() {
    const inp = document.getElementById("partInput");
    const stats = document.getElementById("partStats");
    const canvas = document.getElementById("partitionCanvas");
    if (!inp || !stats || !canvas) return;
    const n = parseInt(inp.value, 10);
    if (!Number.isFinite(n) || n < 1 || n > 120) {
      stats.innerHTML = `<div class="exp-stat-box"><span>Error</span><strong>Enter 1&ndash;120</strong></div>`;
      return;
    }

    const t0 = performance.now();
    const layers = [];
    let total = 0n, maxVal = 1n;
    for (let x = 1; x <= n; x++) {
      const fx = reduceFx(x, n);
      layers.push({ x, fx });
      total += fx;
      if (fx > maxVal) maxVal = fx;
    }
    const ms = (performance.now() - t0).toFixed(2);
    const p2 = n >= 2 ? Math.floor(n / 2) : 0;
    const a = Math.floor(n / 3);
    const p3 = n >= 3 ? Math.round((2 * a * n - 3 * a * a) / 4) : 0;

    stats.innerHTML = `
      <div class="exp-stat-box"><span>Exact Partition p(${n})</span><strong>${formatBig(total)}</strong></div>
      <div class="exp-stat-box"><span>Formula Checks P<sub>2</sub> / P<sub>3</sub></span><strong>${n >= 2 ? p2 : "&mdash;"} / ${n >= 3 ? p3 : "&mdash;"}</strong></div>
      <div class="exp-stat-box"><span>Compute Time</span><strong>${ms} ms</strong></div>
    `;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath(); ctx.moveTo(30, H - 28); ctx.lineTo(W - 14, H - 28); ctx.stroke();

    const plotW = W - 48, plotH = H - 48;
    const bw = Math.max(2, plotW / n - 2);
    layers.forEach(({ x, fx }, idx) => {
      const ratio = Number((fx * 1000n) / maxVal) / 1000;
      const bh = Math.max(3, ratio * plotH);
      const bx = 34 + idx * (plotW / n);
      ctx.fillStyle = ratio > 0.75 ? "#B78D4B" : "#DB2777";
      ctx.fillRect(bx, H - 28 - bh, bw, bh);
      if (n <= 32 || x === 1 || x === n || x % 10 === 0) {
        ctx.fillStyle = "#64748B";
        ctx.font = "11px monospace";
        ctx.fillText(String(x), bx, H - 9);
      }
    });
  }

  document.getElementById("runPartBtn")?.addEventListener("click", renderPart);
  document.querySelectorAll("[data-part]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const inp = document.getElementById("partInput");
      if (inp) inp.value = btn.getAttribute("data-part");
      renderPart();
    });
  });

  // 7. GADASpace Cosmic Telemetry & NASA-STD-3001 Simulator
  const radCanvas = document.getElementById("radCanvas");
  const shieldMatEl = document.getElementById("shieldMat");
  const shieldThickEl = document.getElementById("shieldThick");
  const rayEnergyEl = document.getElementById("rayEnergy");
  const radStatsEl = document.getElementById("radStats");
  const safetyBadgeEl = document.getElementById("safetyBadge");

  const mats = {
    poly: { label: "Polyethylene", mu: 0.024, color: "#38BDF8", fill: "rgba(56,189,248,0.18)" },
    alu:  { label: "Aluminum Hull", mu: 0.030, color: "#94A3B8", fill: "rgba(148,163,184,0.22)" },
    iron: { label: "Iron Composite", mu: 0.044, color: "#C49B56", fill: "rgba(196,155,86,0.24)" },
    lead: { label: "Lead + Boron", mu: 0.064, color: "#A78BFA", fill: "rgba(167,139,250,0.22)" }
  };

  const stars = Array.from({ length: 48 }, () => ({
    x: Math.random() * 660, y: Math.random() * 340, r: 0.6 + Math.random() * 1.4, a: 0.25 + Math.random() * 0.55
  }));

  let particles = [], sparks = [], blocked = 0, passed = 0, frameTick = 0;

  function radParams() {
    const mat = mats[shieldMatEl?.value || "iron"] || mats.iron;
    const thickMm = Number(shieldThickEl?.value || 45);
    const energyMeV = Number(rayEnergyEl?.value || 76);
    const trans = Math.exp(-mat.mu * thickMm * (52 / energyMeV));
    const absorbedDoseD = trans * (energyMeV / 18);
    const qLet = 1.4 + (energyMeV / 40);
    const doseEquivH = absorbedDoseD * qLet;
    return { mat, thickMm, energyMeV, trans, absorbedDoseD, qLet, doseEquivH };
  }

  function updateRadStats() {
    const { thickMm, energyMeV, trans, absorbedDoseD, doseEquivH } = radParams();
    document.getElementById("thickVal").textContent = `${thickMm} mm`;
    document.getElementById("energyVal").textContent = `${energyMeV} MeV`;

    if (safetyBadgeEl) {
      if (doseEquivH < 1.2) { safetyBadgeEl.className = "safety-pill safety-nom"; safetyBadgeEl.textContent = "NOMINAL SHIELDING"; }
      else if (doseEquivH < 2.6) { safetyBadgeEl.className = "safety-pill safety-warn"; safetyBadgeEl.textContent = "ELEVATED DOSE"; }
      else { safetyBadgeEl.className = "safety-pill safety-alert"; safetyBadgeEl.textContent = "SOLAR FLARE ALERT"; }
    }

    if (radStatsEl) {
      radStatsEl.innerHTML = `
        <div class="exp-stat-box"><span>Blocked Flux</span><strong>${((1 - trans) * 100).toFixed(1)}%</strong></div>
        <div class="exp-stat-box"><span>Dose Eq. H = Q&middot;D</span><strong>${doseEquivH.toFixed(2)} mSv/d</strong></div>
        <div class="exp-stat-box"><span>Absorbed Dose D</span><strong>${absorbedDoseD.toFixed(2)} mGy/d</strong></div>
        <div class="exp-stat-box"><span>Stream Tally</span><strong>${blocked} stopped / ${passed} passed</strong></div>
      `;
    }
  }

  function spawnRays(count) {
    if (!radCanvas) return;
    const { trans, energyMeV } = radParams();
    for (let i = 0; i < count; i++) {
      particles.push({
        x: 6 + Math.random() * 24, y: 44 + Math.random() * (radCanvas.height - 88),
        vx: 3.4 + (energyMeV / 22) + Math.random() * 1.5,
        passes: Math.random() < trans, done: false, alpha: 1
      });
    }
  }

  function tickRad() {
    if (!radCanvas || !radCanvas.getContext) return;
    const ctx = radCanvas.getContext("2d");
    const { mat, thickMm, doseEquivH } = radParams();
    const W = radCanvas.width, H = radCanvas.height;

    frameTick++;
    if (!reducedMotion && frameTick % 14 === 0 && particles.length < 55) spawnRays(2);

    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#060a14"); bgGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      ctx.fillStyle = `rgba(248, 250, 252, ${s.a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)"; ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 40; gy < H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    const wx = 290, ww = Math.max(16, Math.round(thickMm * 1.15));
    const wallGrad = ctx.createLinearGradient(wx, 0, wx + ww, 0);
    wallGrad.addColorStop(0, mat.fill); wallGrad.addColorStop(0.5, "rgba(255,255,255,0.12)"); wallGrad.addColorStop(1, mat.fill);
    ctx.fillStyle = wallGrad; ctx.fillRect(wx, 38, ww, H - 76);
    ctx.strokeStyle = mat.color; ctx.lineWidth = 2; ctx.strokeRect(wx, 38, ww, H - 76);

    const habX = wx + ww + 55;
    ctx.strokeStyle = doseEquivH < 1.2 ? "rgba(52, 211, 153, 0.4)" : "rgba(251, 191, 36, 0.45)";
    ctx.setLineDash([4, 4]); ctx.strokeRect(habX, 58, W - habX - 24, H - 116); ctx.setLineDash([]);

    ctx.fillStyle = "#94A3B8"; ctx.font = "11px monospace";
    ctx.fillText("SOLAR / GCR FLUX IN ->", 18, 24);
    ctx.fillStyle = mat.color; ctx.fillText(`${mat.label.toUpperCase()} (${thickMm}mm)`, wx - 16, H - 14);
    ctx.fillStyle = doseEquivH < 1.2 ? "#34D399" : "#FBBF24";
    ctx.fillText("CREW MODULE // KALMAN SHIELD", habX + 12, 48);

    const nextSparks = [];
    for (const sp of sparks) {
      sp.r += 1.4; sp.a -= 0.08;
      if (sp.a > 0.04) {
        ctx.strokeStyle = `rgba(56, 189, 248, ${sp.a})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.stroke();
        nextSparks.push(sp);
      }
    }
    sparks = nextSparks;

    const nextParticles = [];
    for (const p of particles) {
      p.x += p.vx;
      if (!p.done && p.x >= wx) {
        p.done = true;
        if (p.passes) { passed++; updateRadStats(); }
        else { blocked++; p.vx = 0; sparks.push({ x: wx, y: p.y, r: 2, a: 0.9 }); updateRadStats(); }
      }
      if (!p.passes && p.done) p.alpha -= 0.07;

      if (p.alpha > 0.05 && p.x < W + 12) {
        ctx.strokeStyle = p.passes ? `rgba(245, 158, 11, ${p.alpha * 0.45})` : `rgba(56, 189, 248, ${p.alpha * 0.45})`;
        ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(p.x - (p.done && !p.passes ? 6 : 16), p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.fillStyle = p.passes ? `rgba(251, 191, 36, ${p.alpha})` : `rgba(56, 189, 248, ${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2); ctx.fill();
        nextParticles.push(p);
      }
    }
    particles = nextParticles;
    if (!reducedMotion) requestAnimationFrame(tickRad);
  }

  [shieldMatEl, shieldThickEl, rayEnergyEl].forEach((el) => {
    el?.addEventListener("input", () => { updateRadStats(); if (reducedMotion) tickRad(); });
  });
  document.getElementById("burstBtn")?.addEventListener("click", () => { spawnRays(36); if (reducedMotion) tickRad(); });
  document.getElementById("resetRadBtn")?.addEventListener("click", () => {
    particles = []; sparks = []; blocked = 0; passed = 0; updateRadStats(); tickRad();
  });

  // 8. Experiment 3: Divisibility Tracer
  let divTimer = null;
  function runDiv(animate = false) {
    if (divTimer) { clearInterval(divTimer); divTimer = null; }
    const nRaw = (document.getElementById("divN")?.value || "").trim();
    const dRaw = (document.getElementById("divD")?.value || "").trim();
    const out = document.getElementById("divOut");
    if (!out) return;
    if (!/^\d+$/.test(nRaw) || !/^\d+$/.test(dRaw)) {
      out.innerHTML = `<div class="div-banner div-no">Enter positive integers only.</div>`;
      return;
    }
    let N = BigInt(nRaw), D = BigInt(dRaw);
    if (N < 1n || D < 2n) {
      out.innerHTML = `<div class="div-banner div-no">Enter N &ge; 1 and D &ge; 2.</div>`;
      return;
    }
    const origN = N, origD = D, steps = [];
    while (D % 10n === 0n) {
      if (N % 10n !== 0n) { steps.push(`${formatBig(D)} ends in 0; ${formatBig(N)} does not &rarr; Stop.`); return paintDiv(origN, origD, false, null, steps, animate); }
      N /= 10n; D /= 10n; steps.push(`Cancel trailing zero &rarr; ${formatBig(N)} &divide; ${formatBig(D)}`);
    }
    while (D % 2n === 0n) {
      if (N % 2n !== 0n) { steps.push(`${formatBig(D)} even, ${formatBig(N)} odd &rarr; Stop.`); return paintDiv(origN, origD, false, null, steps, animate); }
      N /= 2n; D /= 2n; steps.push(`Divide both by 2 &rarr; ${formatBig(N)} &divide; ${formatBig(D)}`);
    }
    while (D % 5n === 0n) {
      if (N % 5n !== 0n) { steps.push(`${formatBig(N)} does not end in 0 or 5 &rarr; Stop.`); return paintDiv(origN, origD, false, null, steps, animate); }
      N /= 5n; D /= 5n; steps.push(`Divide both by 5 &rarr; ${formatBig(N)} &divide; ${formatBig(D)}`);
    }
    if (D === 1n) { steps.push(`Reached divisor 1 &rarr; Quotient = ${formatBig(N)}`); return paintDiv(origN, origD, true, N.toString(), steps, animate); }

    let cur = N, rev = [], guard = 0;
    while (cur > 0n && guard++ < 80) {
      const ld = Number(cur % 10n), d0 = Number(D % 10n);
      let q = 0;
      for (let k = 0; k < 10; k++) if ((d0 * k) % 10 === ld) { q = k; break; }
      const sub = D * BigInt(q), next = (cur - sub) / 10n;
      rev.push(q);
      steps.push(`Units ${ld}: q = ${q} &rarr; (${formatBig(cur)} &minus; ${formatBig(sub)}) / 10 = ${formatBig(next)}`);
      cur = next;
    }
    const ok = cur === 0n, quo = ok ? rev.slice().reverse().join("") : null;
    if (ok) steps.push(`Reached 0! Backward digits [${rev.join(", ")}] reversed = ${quo}`);
    else steps.push(`Dropped below zero (${formatBig(cur)} &ne; 0) &rarr; Not divisible.`);
    paintDiv(origN, origD, ok, quo, steps, animate);
  }

  function paintDiv(origN, origD, ok, quo, steps, animate) {
    const out = document.getElementById("divOut");
    if (!out) return;
    const rem = origN % origD;
    const render = (count) => {
      const done = count >= steps.length;
      const rows = steps.slice(0, count).map((s, i) => `<li class="step-row"><span>Step ${i + 1}</span><span>${s}</span></li>`).join("");
      out.innerHTML = `
        <div class="div-banner ${done ? (ok ? "div-ok" : "div-no") : "div-ok"}">
          ${!done ? `Tracing step ${count} / ${steps.length}...` : ok ? `Divisible! ${formatBig(origN)} &divide; ${formatBig(origD)} = ${formatBig(BigInt(quo))}` : `Not divisible! Remainder = ${formatBig(rem)}`}
        </div>
        <ol class="step-list">${rows}</ol>
      `;
    };
    if (!animate || reducedMotion || steps.length <= 1) { render(steps.length); return; }
    let i = 1; render(i);
    divTimer = setInterval(() => { i++; render(i); if (i >= steps.length) { clearInterval(divTimer); divTimer = null; } }, 460);
  }

  document.getElementById("runDivBtn")?.addEventListener("click", () => runDiv(false));
  document.getElementById("playDivBtn")?.addEventListener("click", () => runDiv(true));
  document.querySelectorAll("[data-div]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [n, d] = (btn.getAttribute("data-div") || "").split(",");
      document.getElementById("divN").value = n;
      document.getElementById("divD").value = d;
      runDiv(false);
    });
  });

  // 9. Copy Toast
  const toastEl = document.getElementById("toast");
  let tTimer = null;
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const v = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(v);
        if (toastEl) {
          toastEl.textContent = `Copied ${v}`;
          toastEl.classList.add("show");
          clearTimeout(tTimer);
          tTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
        }
      } catch {
        btn.textContent = v;
      }
    });
  });

  // 10. Experiment 4: Fluid Mechanics (Torricelli) & Conjecture Explorer (Collatz + sigma(n))
  function renderFluidLab() {
    const hEl = document.getElementById("fluidH");
    const gEl = document.getElementById("fluidG");
    const hValEl = document.getElementById("fluidHVal");
    const statsEl = document.getElementById("fluidStats");
    const canvas = document.getElementById("fluidCanvas");
    if (!hEl || !gEl || !statsEl || !canvas) return;

    const H = Number(hEl.value);
    const g = Number(gEl.value);
    if (hValEl) hValEl.textContent = `${H.toFixed(1)} m`;

    const orificeDepth = H * 0.65;
    const outletHeight = H - orificeDepth;
    const vEfflux = Math.sqrt(2 * g * orificeDepth);
    const kSpec = 0.5 * vEfflux * vEfflux;
    const xRange = 2 * Math.sqrt(orificeDepth * outletHeight);
    const atm2500 = 101.325 * Math.exp((-2500 * 9.80665) / (287.05 * 288));

    statsEl.innerHTML = `
      <div class="exp-stat-box"><span>Efflux Speed v</span><strong>${vEfflux.toFixed(2)} m/s</strong></div>
      <div class="exp-stat-box"><span>Jet Range x</span><strong>${xRange.toFixed(2)} m</strong></div>
      <div class="exp-stat-box"><span>Specific Energy</span><strong>${kSpec.toFixed(1)} J/kg</strong></div>
      <div class="exp-stat-box"><span>P(2500m) Iso.</span><strong>${atm2500.toFixed(1)} kPa</strong></div>
    `;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, Hc = canvas.height;
    ctx.clearRect(0, 0, W, Hc);

    // Floor & Tank
    const floorY = Hc - 24;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, floorY); ctx.lineTo(W - 20, floorY); ctx.stroke();

    const tankX = 46, tankW = 90, tankTop = 22, tankH = floorY - tankTop;
    const waterPx = (H / 5.0) * (tankH - 12);
    const waterTop = floorY - waterPx;
    const nozY = waterTop + orificeDepth / H * waterPx;

    ctx.fillStyle = "rgba(219, 39, 119, 0.14)";
    ctx.fillRect(tankX, waterTop, tankW, floorY - waterTop);
    ctx.strokeStyle = "#0f172a";
    ctx.strokeRect(tankX, tankTop, tankW, tankH);

    // Parabolic Jet Trajectory
    const scaleX = 52;
    ctx.strokeStyle = "#db2777";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tankX + tankW, nozY);
    for (let i = 1; i <= 36; i++) {
      const f = i / 36;
      const px = tankX + tankW + f * Math.min(270, xRange * scaleX);
      const py = nozY + f * f * (floorY - nozY);
      ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.fillStyle = "#be185d";
    ctx.font = "11px monospace";
    ctx.fillText(`H=${H.toFixed(1)}m | v=${vEfflux.toFixed(2)} m/s`, tankX + tankW + 18, Math.max(36, nozY - 12));
  }

  function sumDivisors(n) {
    let total = 0;
    for (let d = 1; d * d <= n; d++) {
      if (n % d === 0) {
        total += d;
        const o = Math.floor(n / d);
        if (o !== d) total += o;
      }
    }
    return total;
  }

  function renderConjectureLab() {
    const inp = document.getElementById("conjInput");
    const statsEl = document.getElementById("conjStats");
    const canvas = document.getElementById("conjCanvas");
    if (!inp || !statsEl || !canvas) return;
    const n = parseInt(inp.value, 10);
    if (!Number.isFinite(n) || n < 1 || n > 50000) {
      statsEl.innerHTML = `<div class="exp-stat-box"><span>Error</span><strong>Enter 1&ndash;50,000</strong></div>`;
      return;
    }

    const orbit = [n];
    let cur = n, peak = n, oddSteps = 0;
    while (cur !== 1 && orbit.length < 400) {
      if (cur % 2 === 0) cur /= 2;
      else { cur = 3 * cur + 1; oddSteps++; }
      orbit.push(cur);
      if (cur > peak) peak = cur;
    }
    const sig = sumDivisors(n);
    const ratio = (sig / n).toFixed(3);
    const cls = sig === 2 * n ? "Perfect" : sig > 2 * n ? (n % 2 === 1 ? "Odd Abundant!" : "Abundant") : "Deficient";

    statsEl.innerHTML = `
      <div class="exp-stat-box"><span>Collatz Steps</span><strong>${orbit.length - 1} (${oddSteps} odd)</strong></div>
      <div class="exp-stat-box"><span>Orbit Peak</span><strong>${peak.toLocaleString()}</strong></div>
      <div class="exp-stat-box"><span>&sigma;(${n}) Sum</span><strong>${sig.toLocaleString()} (${cls})</strong></div>
      <div class="exp-stat-box"><span>Ratio &sigma;(n)/n</span><strong>${ratio}</strong></div>
    `;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = canvas.width, Hc = canvas.height;
    ctx.clearRect(0, 0, W, Hc);
    ctx.strokeStyle = "#cbd5e1";
    ctx.beginPath(); ctx.moveTo(16, Hc - 18); ctx.lineTo(W - 14, Hc - 18); ctx.stroke();

    const plotW = W - 36, plotH = Hc - 42;
    ctx.strokeStyle = "#be185d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    orbit.forEach((v, idx) => {
      const px = 18 + (idx / Math.max(1, orbit.length - 1)) * plotW;
      const py = Hc - 20 - (Math.log10(v + 1) / Math.max(1, Math.log10(peak + 1))) * plotH;
      if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();

    ctx.fillStyle = "#64748b";
    ctx.font = "11px monospace";
    ctx.fillText(`Log-scale 3n+1 trajectory for n=${n} (peak=${peak.toLocaleString()})`, 18, 16);
  }

  document.getElementById("fluidH")?.addEventListener("input", renderFluidLab);
  document.getElementById("fluidG")?.addEventListener("change", renderFluidLab);
  document.getElementById("runConjBtn")?.addEventListener("click", renderConjectureLab);
  document.querySelectorAll("[data-conj]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const inp = document.getElementById("conjInput");
      if (inp) inp.value = btn.getAttribute("data-conj");
      renderConjectureLab();
    });
  });

  renderPart();
  updateRadStats();
  spawnRays(22);
  tickRad();
  runDiv(false);
  renderFluidLab();
  renderConjectureLab();
})();
