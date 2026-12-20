// Highlight the current page in the desktop and mobile menus
(function () {
  var here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".mainNav a, .mobileNav a").forEach(function (a) {
    var raw = a.getAttribute("href") || "";
    if (!raw || raw.indexOf("tel:") === 0) return;
    var parts = raw.split("#");
    var target = parts[0] || "index.html";
    var hash = parts.length > 1 ? parts[1] : null;
    if (target === here && (!hash || hash === location.hash.slice(1))) {
      a.classList.add("navActive");
      a.setAttribute("aria-current", "page");
    }
  });
})();

// Shared data (mirrors the site's services)
const SERVICES = [
 {id:"driveway",name:"Driveway & Concrete Cleaning",icon:"car",bands:[["Single driveway","Fits 1 car","$149 – $199"],["Double driveway","Fits 2 cars","$199 – $279"],["Large or long","3+ cars or extra paths","$279 – $399"]]},
 {id:"sealing",name:"Driveway Sealing",icon:"roller",bands:[["Single driveway","Fits 1 car","$249 – $299"],["Double driveway","Fits 2 cars","$299 – $379"],["Large or long","3+ cars or extra paths","$379 – $499"]]},
 {id:"house",name:"House Washing",icon:"house",bands:[["Single-storey home","1 storey","$249 – $299"],["Two-storey home","2 storeys","$299 – $379"],["Large home","Large or complex","$379 – $499"]]},
 {id:"roof",name:"Roof Cleaning",icon:"roof",bands:[["Standard roof clean","Single storey","$499 – $649"],["Double-storey roof clean","2 storeys","$649 – $849"],["Large roof","Large or complex","Custom quote"]]},
 {id:"deck",name:"Deck & Timber Cleaning",icon:"fence",bands:[["Small deck","Compact","$179 – $229"],["Medium deck","Standard","$229 – $309"],["Large deck","Large or multi-level","$309 – $429"]]},
 {id:"patio",name:"Patio & Path Cleaning",icon:"waves",bands:[["Small patio","Compact","$159 – $209"],["Medium patio","Standard","$209 – $289"],["Large patio","Large or multi-level","$289 – $409"]]},
 {id:"commercial",name:"Commercial Properties",icon:"store",bands:null},
 {id:"gutter",name:"Gutter Cleaning",icon:"rain",bands:[["Single-storey gutters","1 storey","$129 – $179"],["Two-storey gutters","2 storeys","$179 – $259"],["Large home","Large or complex","$259 – $379"]]},
 {id:"solar",name:"Solar Panel Cleaning",icon:"solar",bands:[["Small system","Compact","$149 – $199"],["Medium system","Standard","$199 – $279"],["Large system","Large or multi-level","$279 – $399"]]}
];
const WINDOWS = ["Morning (7am–11am)","Midday (11am–2pm)","Afternoon (2pm–6pm)"];
const WEEKDAYS = ["Su","Mo","Tu","We","Th","Fr","Sa"];
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

// Mobile menu
const menuBtn = document.getElementById("menuToggle");
const mobileNav = document.getElementById("mobileNav");
if (menuBtn && mobileNav) {
  menuBtn.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
}

// FAQ accordion
document.querySelectorAll(".faqTrigger").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faqItem");
    const answer = item.querySelector(".faqAnswer");
    const open = !answer.hidden;
    document.querySelectorAll(".faqItem").forEach((other) => {
      other.querySelector(".faqAnswer").hidden = true;
      other.querySelector(".faqTrigger").setAttribute("aria-expanded", "false");
      const chev = other.querySelector(".faqTrigger svg");
      if (chev && chev.parentNode) chev.outerHTML = chev.outerHTML; // keep icon
    });
    answer.hidden = open;
    btn.setAttribute("aria-expanded", String(!open));
  });
});

// Instant estimate widget
const estChips = document.getElementById("estChips");
if (estChips) {
  const bandsBox = document.getElementById("estBands");
  const commercialNote = document.getElementById("estCommercial");
  const result = document.getElementById("estResult");
  const bookBtn = document.getElementById("estBook");
  let services = [];
  let sizes = {};
  const parseRange = (s) => { const m = s.match(/\$(\d[\d,]*)\s*[\u2013-]\s*\$(\d[\d,]*)/); return m ? [parseInt(m[1].replace(/,/g, ""), 10), parseInt(m[2].replace(/,/g, ""), 10)] : null; };

  const render = () => {
    estChips.querySelectorAll(".estChip").forEach((c) => c.classList.toggle("active", services.includes(c.dataset.service)));
    Object.keys(sizes).forEach((k) => { if (!services.includes(k)) delete sizes[k]; });
    const hasCommercial = services.some((id) => { const s = SERVICES.find((x) => x.id === id); return s && !s.bands; });
    if (commercialNote) commercialNote.hidden = !hasCommercial;
    bandsBox.innerHTML = "";
    if (!services.length) { result.textContent = "Pick a service"; bookBtn.href = "book.html"; return; }
    let mins = 0, maxs = 0, anyNum = false;
    services.forEach((id) => {
      const s = SERVICES.find((x) => x.id === id); if (!s) return;
      const row = document.createElement("div"); row.className = "bandRow";
      const lab = document.createElement("span"); lab.className = "bandRowLabel"; lab.textContent = s.name; row.appendChild(lab);
      if (s.bands) {
        if (!(id in sizes)) sizes[id] = 0;
        const grid = document.createElement("div"); grid.className = "bandGrid";
        s.bands.forEach(([name, detail, range], i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "band" + (sizes[id] === i ? " active" : "");
          b.innerHTML = '<span class="bandName">' + name + '</span><span class="bandDetail">' + detail + '</span><span class="bandPrice">' + range + '</span>';
          b.addEventListener("click", () => { sizes[id] = i; render(); });
          grid.appendChild(b);
        });
        row.appendChild(grid);
        const band = s.bands[sizes[id]];
        const r = parseRange(band[2]);
        if (r) { anyNum = true; mins += r[0]; maxs += r[1]; }
      } else {
        const note = document.createElement("span"); note.className = "bandRowNote"; note.textContent = "Quoted on inspection \u2014 we price this one when we see the job.";
        row.appendChild(note);
      }
      bandsBox.appendChild(row);
    });
    if (anyNum) {
      let tMin = mins, tMax = maxs, deal = "";
      if (services.includes("roof") && services.includes("gutter")) {
        const g = SERVICES.find((x) => x.id === "gutter");
        if (g.bands && parseRange(g.bands[sizes.gutter || 0][2])) { tMin -= 30; tMax -= 30; deal = " ($30 off gutter with your roof clean)"; }
      }
      result.textContent = "Combined: $" + tMin + " \u2013 $" + tMax + deal;
    } else {
      result.textContent = "Custom quote";
    }
    bookBtn.href = "book.html?service=" + services.join(",");
  };

  estChips.querySelectorAll(".estChip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const i = services.indexOf(chip.dataset.service);
      if (i === -1) services.push(chip.dataset.service); else services.splice(i, 1);
      render();
    });
  });
  render();
}

// Book page
const bookChips = document.getElementById("bookChips");
if (bookChips) {
  const serviceInput = document.getElementById("serviceInput");
  const dateInput = document.getElementById("dateInput");
  const windowInput = document.getElementById("windowInput");
  const windowChips = document.getElementById("windowChips");
  const windowHint = document.getElementById("windowHint");
  const calGrid = document.getElementById("calGrid");
  const monthLabel = document.getElementById("monthLabel");
  const params = new URLSearchParams(location.search);
  let services = params.get("service") ? params.get("service").split(",").filter((id) => SERVICES.some((s) => s.id === id)) : [];
  let date = null, win = null;
  const now = new Date();
  let month = new Date(now.getFullYear(), now.getMonth(), 1);
  const todayIso = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;

  const priceBox = document.getElementById("bookPrice");
  const fromPrice = (id) => {
    const s = SERVICES.find((x) => x.id === id);
    if (!s || !s.bands) return null;
    const m = s.bands[0][2].match(/\$(\d[\d,]*)/);
    return m ? parseInt(m[1].replace(/,/g, ""), 10) : null;
  };
  const bandsBox = document.getElementById("bookBands");
  const sizeInput = document.getElementById("sizeInput");
  let sizes = {};
  const parseRange = (s) => { const m = s.match(/\$(\d[\d,]*)\s*[\u2013-]\s*\$(\d[\d,]*)/); return m ? [parseInt(m[1].replace(/,/g, ""), 10), parseInt(m[2].replace(/,/g, ""), 10)] : null; };
  const bandOf = (id) => { const s = SERVICES.find((x) => x.id === id); return s && s.bands ? s.bands[sizes[id] || 0] : null; };
  const renderBands = () => {
    if (!bandsBox) return;
    bandsBox.innerHTML = "";
    services.forEach((id) => {
      const s = SERVICES.find((x) => x.id === id); if (!s) return;
      const row = document.createElement("div"); row.className = "bandRow";
      const lab = document.createElement("span"); lab.className = "bandRowLabel"; lab.textContent = s.name; row.appendChild(lab);
      if (s.bands) {
        if (!(id in sizes)) sizes[id] = 0;
        const grid = document.createElement("div"); grid.className = "bandGrid";
        s.bands.forEach(([name, detail, range], i) => {
          const b = document.createElement("button"); b.type = "button";
          b.className = "band" + (sizes[id] === i ? " active" : "");
          b.innerHTML = '<span class="bandName">' + name + '</span><span class="bandDetail">' + detail + '</span><span class="bandPrice">' + range + '</span>';
          b.addEventListener("click", () => { sizes[id] = i; syncChips(); });
          grid.appendChild(b);
        });
        row.appendChild(grid);
      } else {
        const note = document.createElement("span"); note.className = "bandRowNote"; note.textContent = "Quoted on inspection \u2014 we price this one when we see the job.";
        row.appendChild(note);
      }
      bandsBox.appendChild(row);
    });
  };
  const renderPrice = () => {
    if (!priceBox) return;
    if (!services.length) { priceBox.hidden = true; priceBox.textContent = ""; return; }
    let mins = 0, maxs = 0, anyNum = false;
    const parts = [];
    services.forEach((id) => {
      const s = SERVICES.find((x) => x.id === id); if (!s) return;
      const band = bandOf(id);
      if (!band) { parts.push(s.name + ": quoted on inspection"); return; }
      const r = parseRange(band[2]);
      if (r) { anyNum = true; mins += r[0]; maxs += r[1]; parts.push(s.name + " (" + band[0] + "): " + band[2]); }
      else { parts.push(s.name + " (" + band[0] + "): custom quote"); }
    });
    let line = parts.join(" \u00b7 ");
    if (anyNum) {
      let tMin = mins, tMax = maxs, deal = "";
      if (services.includes("roof") && services.includes("gutter")) {
        const g = SERVICES.find((x) => x.id === "gutter");
        if (g.bands && parseRange(g.bands[sizes.gutter || 0][2])) { tMin -= 30; tMax -= 30; deal = " ($30 off gutter with your roof clean)"; }
      }
      line += " \u2014 combined $" + tMin + " \u2013 $" + tMax + deal;
    }
    priceBox.textContent = line + ". Final price confirmed before we start.";
    priceBox.hidden = false;
  };
  const syncChips = () => {
    bookChips.querySelectorAll(".bookChip").forEach((c) => c.classList.toggle("active", services.includes(c.dataset.service)));
    Object.keys(sizes).forEach((k) => { if (!services.includes(k)) delete sizes[k]; });
    serviceInput.value = services.map((id) => (SERVICES.find((s) => s.id === id) || {}).name || id).join(" + ");
    if (sizeInput) sizeInput.value = services.map((id) => { const s = SERVICES.find((x) => x.id === id); const b = bandOf(id); return s ? (b ? s.name + ": " + b[0] : s.name + ": custom") : ""; }).filter(Boolean).join("; ");
    renderBands();
    renderPrice();
  };
  bookChips.querySelectorAll(".bookChip").forEach((c) => c.addEventListener("click", () => {
    const i = services.indexOf(c.dataset.service);
    if (i === -1) services.push(c.dataset.service); else services.splice(i, 1);
    syncChips();
  }));

  const renderWindows = () => {
    windowChips.innerHTML = "";
    if (!date) { windowHint.hidden = false; windowInput.value = ""; win = null; return; }
    windowHint.hidden = true;
    WINDOWS.forEach((w, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (win === i ? " active" : "");
      b.textContent = w;
      b.addEventListener("click", () => { win = i; windowInput.value = w; renderWindows(); });
      windowChips.appendChild(b);
    });
  };

  const renderCal = () => {
    monthLabel.textContent = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
    calGrid.innerHTML = "";
    WEEKDAYS.forEach((w) => {
      const s = document.createElement("span");
      s.className = "weekday"; s.textContent = w; calGrid.appendChild(s);
    });
    const year = month.getFullYear(), m = month.getMonth();
    const days = new Date(year, m + 1, 0).getDate();
    for (let i = 0; i < new Date(year, m, 1).getDay(); i++) calGrid.appendChild(document.createElement("span"));
    for (let d = 1; d <= days; d++) {
      const iso = `${year}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
      const b = document.createElement("button");
      b.type = "button"; b.className = "day" + (date === iso ? " active" : "");
      const wd = new Date(`${iso}T00:00:00Z`).getUTCDay();
      // Jake works Friday to Sunday: block Monday (1) to Thursday (4).
      b.textContent = d; b.disabled = iso < todayIso || (wd >= 1 && wd <= 4);
      b.addEventListener("click", () => { date = iso; dateInput.value = iso; win = null; windowInput.value = ""; renderCal(); renderWindows(); });
      calGrid.appendChild(b);
    }
  };
  document.getElementById("prevMonth").addEventListener("click", () => {
    const floor = new Date(now.getFullYear(), now.getMonth(), 1);
    const next = new Date(month.getFullYear(), month.getMonth() - 1, 1);
    if (next >= floor) { month = next; renderCal(); }
  });
  document.getElementById("nextMonth").addEventListener("click", () => {
    month = new Date(month.getFullYear(), month.getMonth() + 1, 1); renderCal();
  });

  syncChips(); renderCal(); renderWindows();

  const form = document.getElementById("bookingForm");
  const errorBox = document.getElementById("bookError");
  form.addEventListener("submit", (e) => {
    errorBox.hidden = true;
    if (!services.length) { e.preventDefault(); errorBox.textContent = "Pick at least one service."; errorBox.hidden = false; window.scrollTo({top: 0, behavior: "smooth"}); return; }
    const btn = document.getElementById("bookSubmit");
    btn.disabled = true; btn.textContent = "Sending...";
    e.preventDefault();
    const data = new FormData(form);
    const firstName = ((data.get("name") || "") + "").split(" ")[0];
    const showDone = () => {
      document.getElementById("bookForm").hidden = true;
      if (firstName) document.getElementById("doneText").textContent = "Thanks " + firstName + "! We'll call or text you shortly to confirm details and lock in your booking.";
      document.getElementById("bookDone").hidden = false;
      window.scrollTo({top: 0, behavior: "smooth"});
      btn.disabled = false; btn.textContent = "Request appointment";
    };
    // Send the booking to the booking system (database + admin page + emails).
    const payload = { json: {
      name: ((data.get("name") || "") + "").trim(),
      phone: ((data.get("phone") || "") + "").trim(),
      email: ((data.get("email") || "") + "").trim().toLowerCase(),
      service: ((data.get("service") || "") + "").trim(),
      preferredDate: [data.get("preferred_date"), data.get("arrival_window")].map((v) => ((v || "") + "").trim()).filter(Boolean).join(" ") || undefined,
      address: ((data.get("address") || "") + "").trim(),
      notes: [data.get("size_details"), data.get("notes")].map((v) => ((v || "") + "").trim()).filter(Boolean).join(" | ") || undefined
    }};
    // Honeypot filled in: pretend it worked without sending anything.
    if (((data.get("company") || "") + "").trim()) { showDone(); return; }
    // Mirror the enquiry into the jobs tracker app (best effort, never blocks the booking).
    fetch("https://werribee-jobs.floot.app/_api/leads", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    }).catch(() => {});
    fetch("https://werribee-pressure-cleaning.floot.app/_api/bookings", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    }).then((r) => r.json()).then((d) => {
      const out = d && d.json ? d.json : d;
      if (!out.ok) throw new Error(out.error || "send failed");
      showDone();
    }).catch(() => {
      errorBox.textContent = "Something went wrong sending your request. Please try again, or call 0435 162 218.";
      errorBox.hidden = false;
      btn.disabled = false; btn.textContent = "Request appointment";
    });
  });

  if (params.get("sent") === "1") {
    document.getElementById("bookForm").hidden = true;
    const done = document.getElementById("bookDone");
    done.hidden = false;
    const name = (params.get("name") || "").split(" ")[0];
    if (name) document.getElementById("doneText").textContent = `Thanks ${name}! We'll call or text you shortly to confirm details and lock in your booking.`;
    window.scrollTo({top: 0});
  }
}

// Water-drop logo: always load the homepage; on the homepage already, refresh it
document.querySelectorAll('a.brand').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var path = window.location.pathname;
    var onHome = path === '/' || path.endsWith('/') || /\/index\.html?$/.test(path);
    if (!onHome) return; // let the link navigate to index.html normally
    e.preventDefault();
    if (window.location.hash) history.replaceState(null, '', path + window.location.search);
    window.location.reload();
  });
});


// Scroll reveal (Apple-style)
(function () {
  var els = Array.prototype.slice.call(document.querySelectorAll(
    ".sectionHead,.serviceCard,.priceCard,.estimateCard,.stepItem,.whyItem,.figure,.ctaCard,.galleryPreviewHead,.pageWrap > *,.bookCard,.factsGrid,.contactCards,.galleryGrid .baCard"
  ));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.style.opacity = "1"; });
    return;
  }
  els.forEach(function (el) { el.setAttribute("data-reveal", ""); });
  document.querySelectorAll("section, .galleryHero, .galleryWrap").forEach(function (sec) {
    var kids = sec.querySelectorAll("[data-reveal]");
    kids.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i * 70, 420) + "ms";
      el.addEventListener("transitionend", function clear() {
        el.style.transitionDelay = "";
        el.removeEventListener("transitionend", clear);
      });
    });
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("revealed"); io.unobserve(en.target); }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
  els.forEach(function (el) { io.observe(el); });
})();
