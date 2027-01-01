"use strict";

const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const menuBtn = $("menuBtn");
const nav = $("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
});

const navLinks = [...nav.querySelectorAll("a[href^='#']")];
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const hash = "#" + entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === hash));
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
navLinks.forEach((a) => {
  const target = document.querySelector(a.getAttribute("href"));
  if (target) sectionObserver.observe(target);
});

const reveals = document.querySelectorAll(".reveal");
if (calm) {
  reveals.forEach((el) => el.classList.add("in"));
} else {
  const revObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  reveals.forEach((el) => revObserver.observe(el));
}

const loopObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const v = entry.target;
      if (!entry.isIntersecting) return v.pause();
      if (!v.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    });
  },
  { rootMargin: "160px" }
);
document.querySelectorAll("video.loop").forEach((v) => {
  v.muted = true;
  if (calm) {
    v.controls = true;
    v.src = v.dataset.src;
  } else {
    loopObserver.observe(v);
  }
});

const film = $("mainVideo");
const chaptersEl = $("chapters");
const chapters = [
  [10, "Virtual reality"],
  [36, "VR controllers"],
  [68, "Ghost cars"],
  [95, "Lap analysis"],
  [130, "Racing lines"],
  [135, "Telemetry"],
  [169, "Track walk"],
  [196, "Track designer"],
  [205, "Drift"],
];
const chapterButtons = chapters.map(([time, label]) => {
  const btn = document.createElement("button");
  btn.type = "button";
  const small = document.createElement("small");
  small.textContent = `${Math.floor(time / 60)}:${String(time % 60).padStart(2, "0")}`;
  btn.append(small, label);
  btn.addEventListener("click", () => {
    const seek = () => {
      film.currentTime = time;
      film.play().catch(() => {});
    };
    if (film.readyState) seek();
    else {
      film.addEventListener("loadedmetadata", seek, { once: true });
      film.load();
    }
    film.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  });
  chaptersEl.append(btn);
  return { time, btn };
});
film.addEventListener("timeupdate", () => {
  const t = film.currentTime;
  let activeIdx = -1;
  for (let i = 0; i < chapterButtons.length; i++) {
    if (t >= chapterButtons[i].time) activeIdx = i;
  }
  chapterButtons.forEach((c, i) => c.btn.classList.toggle("active", i === activeIdx));
});

const views = [
  {
    title: "Compare Laps",
    eyebrow: "TELEMETRY",
    vid: "clips/v2_telemetry.mp4",
    poster: "img/v2_telemetry.jpg",
    alt: "Two laps compared on the circuit map with live telemetry graphs",
    text: "Compare your laps against your personal best or another driver's. Analyse braking points, steering input and speed differences to see exactly where time is gained or lost.",
    legend: [
      ["#2563EB", "Your lap"],
      ["#D97706", "Comparison lap"],
    ],
  },
  {
    title: "Racing Lines",
    eyebrow: "OVERLAY",
    img: "img/lines.jpg",
    alt: "Racing line painted directly on the track",
    text: "Visualize your racing lines directly on the track. See how your driving changes from corner to corner, with colour-coded sections highlighting throttle, coasting and braking zones.",
    legend: [
      ["#1FA463", "Full throttle"],
      ["#F5C400", "Coasting"],
      ["#DE2B2B", "Braking"],
    ],
  },
  {
    title: "Panels",
    eyebrow: "IN-VIEW HUD",
    vid: "clips/v2_panels.mp4",
    poster: "img/v2_panels.jpg",
    alt: "Floating VR mod menu, minimap, lap list and live data panels above the track",
    text: "Keep essential information right in front of you. Display a track map, lap times, sector splits and live telemetry in floating panels that you can position and arrange freely inside your VR environment.",
    legend: [
      ["#FF7A00", "Track map"],
      ["#35C8E8", "Lap times"],
      ["#7ED957", "Live data"],
    ],
  },
];

const tabsEl = $("tabs");
const viewImg = $("view-img");
const viewVid = $("view-vid");
let dashVisible = false;

const dashObserver = new IntersectionObserver(
  (entries) => {
    dashVisible = entries[0].isIntersecting;
    if (!viewVid.hidden) {
      if (dashVisible && !calm) viewVid.play().catch(() => {});
      else viewVid.pause();
    }
  },
  { rootMargin: "120px" }
);
dashObserver.observe($("dashMedia"));

const selectView = (index) => {
  const v = views[index];
  $("dashEyebrow").textContent = v.eyebrow;
  $("view-title").textContent = v.title;
  $("view-text").textContent = v.text;

  if (v.vid) {
    viewImg.hidden = true;
    viewVid.hidden = false;
    viewVid.poster = v.poster;
    viewVid.setAttribute("aria-label", v.alt);
    if (viewVid.dataset.src !== v.vid) {
      viewVid.dataset.src = v.vid;
      viewVid.src = v.vid;
    }
    if (calm) {
      viewVid.controls = true;
    } else if (dashVisible) {
      viewVid.play().catch(() => {});
    }
  } else {
    viewVid.pause();
    viewVid.hidden = true;
    viewImg.hidden = false;
    viewImg.src = v.img;
    viewImg.alt = v.alt;
  }

  const leg = document.createElement("div");
  leg.className = "legend";
  v.legend.forEach(([color, label]) => {
    const item = document.createElement("span");
    const swatch = document.createElement("i");
    swatch.style.setProperty("--sw", color);
    item.append(swatch, label);
    leg.append(item);
  });
  $("under").replaceChildren(leg);

  [...tabsEl.children].forEach((b, k) => {
    b.setAttribute("aria-selected", String(k === index));
    b.tabIndex = k === index ? 0 : -1;
  });
};

views.forEach((v, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = v.title;
  btn.setAttribute("role", "tab");
  btn.setAttribute("aria-controls", "view");
  btn.addEventListener("click", () => selectView(i));
  btn.addEventListener("keydown", (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (dir) {
      const next = (i + dir + views.length) % views.length;
      selectView(next);
      tabsEl.children[next].focus();
    }
  });
  tabsEl.append(btn);
});
selectView(0);

document.querySelectorAll("[data-slider]").forEach((slider) => {
  const slides = [...slider.querySelectorAll(".slide")];
  const dotsWrap = slider.querySelector(".slide-dots");
  let idx = 0;
  const dots = slides.map((_, i) => {
    const dot = document.createElement("i");
    dot.addEventListener("click", () => go(i));
    dotsWrap.append(dot);
    return dot;
  });
  const go = (next) => {
    idx = (next + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === idx));
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
  };
  slider.querySelector(".prev").addEventListener("click", () => go(idx - 1));
  slider.querySelector(".next").addEventListener("click", () => go(idx + 1));
  go(0);
});

const shots = [
  ["gal_workshop", "Inside the workshop"],
  ["bench", "On the pit bench"],
  ["gal_pittable", "Trackside pit table"],
  ["gal_suspension", "Close-up suspension detail"],
  ["gal_wheels", "Spare wheels on the bench"],
  ["gal_paddock", "Paddock atmosphere"],
  ["chassis", "Inspecting the chassis in VR"],
  ["fearfarm", "Racing lines on Fear Farm"],
  ["panels", "Immersive telemetry panels in VR"],
];
const galleryGrid = $("galleryGrid");
const lightbox = $("lightbox");
let currentShot = 0;

const showShot = (idx) => {
  currentShot = (idx + shots.length) % shots.length;
  const [file, caption] = shots[currentShot];
  $("lbImg").src = `img/${file}.jpg`;
  $("lbImg").alt = caption;
  $("lbCap").textContent = `${caption} (${currentShot + 1} / ${shots.length})`;
  if (!lightbox.open) lightbox.showModal();
};

shots.forEach(([file, caption], idx) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "g-item";
  btn.setAttribute("aria-label", `Enlarge: ${caption}`);
  const img = new Image();
  img.loading = "lazy";
  img.src = `img/${file}.jpg`;
  img.alt = "";
  const label = document.createElement("span");
  label.textContent = caption;
  btn.append(img, label);
  btn.addEventListener("click", () => showShot(idx));
  galleryGrid.append(btn);
});

$("lbPrev").addEventListener("click", () => showShot(currentShot - 1));
$("lbNext").addEventListener("click", () => showShot(currentShot + 1));
$("lbClose").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.close();
});
lightbox.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") showShot(currentShot + 1);
  if (e.key === "ArrowLeft") showShot(currentShot - 1);
});

const copyBtn = $("copyEmail");
copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    copyBtn.textContent = "Copied!";
  } catch {
    copyBtn.textContent = email;
  }
  setTimeout(() => {
    copyBtn.textContent = "Copy email";
  }, 2000);
});
