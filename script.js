/* ==========================================================
   script.js
   Everything that makes the page interactive.
   Each section below is labeled and independent of the others.
   ========================================================== */

/* ==========================================================
   1. ROUTER: shows the home page or a case study page based on the # link in the address
   ========================================================== */
const home = document.getElementById("home"),
  pages = [...document.querySelectorAll(".page")];
function route(first) {
  const id = location.hash.slice(1),
    page = pages.find((p) => p.id === "p-" + id);
  home.hidden = !!page;
  pages.forEach((p) => (p.hidden = p !== page));
  if (page) {
    scrollTo({ top: 0, behavior: "instant" });
    if (first !== true) page.querySelector("h1").focus({ preventScroll: true });
  } else if (id)
    document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  else scrollTo({ top: 0, behavior: "instant" });
}
addEventListener("hashchange", route);
route(true);
if (
  matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches
)
  document
    .querySelectorAll("a.ticket,.portrait,.gallery figure")
    .forEach((t) => {
      t.onpointermove = (e) => {
        const r = t.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - 0.5,
          y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) scale(1.02)`;
      };
      t.onpointerleave = () => (t.style.transform = "");
    });

/* ==========================================================
   2. DARK MODE: the Dark mode button in the header
   ========================================================== */
const root = document.documentElement,
  btn = document.getElementById("theme");
function theme(t) {
  root.dataset.theme = t;
  btn.textContent = t === "dark" ? "Light mode" : "Dark mode";
  btn.setAttribute("aria-pressed", t === "dark");
}
let saved;
try {
  saved = localStorage.getItem("theme");
} catch (e) {}
theme(saved === "dark" ? "dark" : "light");
btn.onclick = () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  const go = () => {
    theme(next);
    btn.setAttribute("aria-pressed", next === "dark");
  };
  try {
    localStorage.setItem("theme", next);
  } catch (e) {}
  chosen = next;
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion:reduce)").matches
  )
    return go();
  const r = btn.getBoundingClientRect(),
    x = r.left + r.width / 2,
    y = r.top + r.height / 2;
  const end = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  document
    .startViewTransition(go)
    .ready.then(() =>
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${end}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 600,
          easing: "ease-in-out",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    .catch(() => {});
};
// the host page may set its own theme after load; the visitor's choice here wins
let chosen = root.dataset.theme;
new MutationObserver(() => {
  if (root.dataset.theme !== chosen) theme(chosen);
}).observe(root, { attributeFilter: ["data-theme"] });

/* ==========================================================
   3. SONG PLAYER
   ========================================================== */
(() => {
  // ============================================================
  const SPOTIFY_TRACK_ID = "58ZvuqZgeuZMCbpCsH9E76";
  // ============================================================

  const b = document.getElementById("play"),
    icon = document.getElementById("icon");
  let player;
  function set(on) {
    b.setAttribute("aria-pressed", on);
    b.setAttribute("aria-label", on ? "Pause song" : "Play song");
    icon.setAttribute("d", on ? "M2 2h8v8H2z" : "M2 1l9 5-9 5z");
  }
  if (!b || !SPOTIFY_TRACK_ID) return;

  window.onSpotifyIframeApiReady = (api) => {
    api.createController(
      document.getElementById("spotify-embed"),
      { uri: "spotify:track:" + SPOTIFY_TRACK_ID, width: 300, height: 80 },
      (controller) => {
        player = controller;
        controller.addListener("playback_update", (e) => set(!e.data.isPaused));
      },
    );
  };
  const script = document.createElement("script");
  script.src = "https://open.spotify.com/embed/iframe-api/v1";
  script.async = true;
  document.head.append(script);

  b.onclick = () => player && player.togglePlay();
  addEventListener("hashchange", () => player && player.pause());
})();

/* ==========================================================
   4. PORTRAIT
   ========================================================== */
// same deal-in as the project tickets, played when the portrait scrolls into view
(() => {
  const el = document.querySelector(".portrait");
  if (!el || !window.IntersectionObserver) return;
  new IntersectionObserver(
    (es, o) => {
      if (es[0].isIntersecting) {
        el.classList.add("dealt");
        o.disconnect();
      }
    },
    { threshold: 0.35 },
  ).observe(el);
})();

/* ==========================================================
   5. MEALY PROTOTYPE
   ========================================================== */
/* clickable Mealy prototype: screens, positions and links come from the Figma file (375 x 812 frames) */
(() => {
  const r = document.getElementById("proto");
  if (!r) return;
  const S = {
    welcome: {
      n: "Welcome",
      i: "01",
      s: [[32, 631, 311, 54, "Sign up", "signup"]],
    },
    signup: {
      n: "Sign up",
      i: "12",
      s: [[30, 406, 311, 45, "Create an account", "goals", "hd"]],
    },
    goals: {
      n: "Goals",
      i: "02",
      s: [
        [27, 721, 43, 43, "Previous step", "signup", "", 21],
        [29, 106, 20, 24, "Previous step", "signup", "", 6],
        [197, 714, 145, 50, "Next", "activity", "hn"],
      ],
      m: [
        [27, 261, 315, 41, "Gain Muscle"],
        [27, 310, 315, 41, "Change Diet"],
        [27, 361, 315, 41, "Track Nutrition"],
        [27, 411, 315, 41, "Manage Portion Size"],
        [27, 461, 315, 41, "Find New Recipes"],
        [27, 511, 315, 41, "Eat Healthier"],
        [27, 561, 315, 41, "Reduce Food Waste"],
        [27, 611, 315, 41, "Stay Consistent with Meals"],
      ],
    },
    activity: {
      n: "Activity level",
      i: "13",
      s: [
        [30, 721, 43, 43, "Previous step", "goals", "", 21],
        [29, 106, 20, 24, "Previous step", "goals", "", 6],
        [197, 714, 145, 50, "Next", "about", "hn"],
      ],
      o: [
        [30, 269, 315, 41, "Not very active"],
        [30, 319, 315, 41, "Lightly Active"],
        [30, 369, 315, 41, "Active"],
        [30, 419, 315, 41, "Very active"],
      ],
    },
    about: {
      n: "About you",
      i: "14",
      s: [
        [30, 721, 43, 43, "Previous step", "activity", "", 21],
        [29, 106, 20, 24, "Previous step", "activity", "", 6],
        [197, 714, 145, 50, "Next", "allergies", "hn"],
      ],
      o: [
        [30, 289, 148, 41, "Male"],
        [198, 289, 148, 41, "Female"],
      ],
    },
    allergies: {
      n: "Allergies",
      i: "15",
      s: [
        [30, 721, 43, 43, "Previous step", "about", "", 21],
        [29, 106, 20, 24, "Previous step", "about", "", 6],
        [197, 714, 145, 50, "Next", "diet", "hn"],
      ],
      m: [
        [30, 232, 315, 41, "None"],
        [30, 278, 315, 41, "Peanuts"],
        [30, 324, 315, 41, "Dairy"],
        [30, 370, 315, 41, "Eggs"],
        [30, 416, 315, 41, "Soy"],
        [30, 462, 315, 41, "Gluten"],
        [30, 508, 315, 41, "Fish"],
        [30, 554, 315, 41, "Shellfish"],
        [30, 600, 315, 41, "Sesame"],
      ],
    },
    diet: {
      n: "Dietary preferences",
      i: "03",
      s: [
        [30, 721, 43, 43, "Previous step", "allergies", "", 21],
        [29, 106, 20, 24, "Previous step", "allergies", "", 6],
        [197, 714, 145, 50, "Next", "planning", "hn"],
      ],
      m: [
        [30, 232, 315, 41, "None"],
        [30, 278, 315, 41, "Low Cholesterol"],
        [30, 324, 315, 41, "Low sodium"],
        [30, 370, 315, 41, "Heart Healthy"],
        [30, 416, 315, 41, "Vegan"],
        [30, 462, 315, 41, "Vegetarian"],
        [30, 508, 315, 41, "Pescatarian"],
        [30, 554, 315, 41, "Keto"],
        [30, 600, 315, 41, "Kosher"],
        [30, 646, 315, 41, "Halal"],
      ],
    },
    planning: {
      n: "Planning preferences",
      i: "16",
      s: [
        [31, 721, 43, 43, "Previous step", "diet", "", 21],
        [29, 106, 20, 24, "Previous step", "diet", "", 6],
        [197, 714, 145, 50, "Next", "ready", "hn"],
      ],
      m: [
        [31, 261, 315, 41, "I don't like tracking calories"],
        [31, 311, 315, 41, "I like knowing calorie count"],
        [31, 361, 315, 41, "I like finding new recipes"],
        [31, 411, 315, 41, "I like having consistent meals"],
        [31, 461, 315, 41, "I'd like a detailed plan to follow"],
        [31, 511, 315, 41, "I don't want to overthink my meals"],
        [31, 561, 315, 41, "Meal prepping feels tedious"],
        [31, 611, 315, 41, "I'd like an overview of my nutrition"],
      ],
    },
    ready: {
      n: "Plan ready",
      i: "04",
      s: [[40, 514, 226, 53, "See my meal plan", "home", "hg"]],
    },
    home: {
      n: "Dashboard",
      i: "dashboard-full",
      nav: 1,
      s: [
        [193, 260, 150, 96, "Lemon herb bowl", "recipe", "", 19],
        [30, 744, 311, 57, "Check my recipes", "shelf", "", 19],
        [30, 811, 311, 57, "Discover new recipes", "discover", "", 19],
        [30, 878, 311, 57, "Improve my recipes", "enter", "", 19],
      ],
      f: [[288, 10, 35, 35, "Recipe shelf", "shelf", "", 8]],
    },
    enter: {
      n: "Add a recipe",
      i: "06",
      s: [
        [32, 54, 36, 36, "Back", "home", "", 18],
        [32, 725, 311, 53, "Continue", "improve", "hg"],
      ],
      p: 1,
    },
    improve: {
      n: "Choose an improvement",
      i: "07",
      s: [
        [32, 54, 36, 36, "Back", "enter", "", 18],
        [32, 725, 311, 53, "Continue", "swaps", "hg"],
      ],
      g: 1,
    },
    swaps: {
      n: "Suggested changes",
      i: "08",
      s: [
        [32, 54, 36, 36, "Back", "improve", "", 18],
        [32, 725, 311, 53, "Continue", "option", "hg"],
      ],
      w: 1,
    },
    option: {
      n: "Option details",
      i: "17",
      s: [
        [32, 54, 36, 36, "Back", "swaps", "", 18],
        [32, 725, 311, 53, "Use this swap", "modified", "hg"],
      ],
    },
    modified: {
      n: "Modified recipe",
      i: "18",
      s: [
        [32, 54, 36, 36, "Back", "option", "", 18],
        [32, 725, 311, 53, "Use this recipe", "confirm", "hg"],
      ],
    },
    confirm: {
      n: "Confirm",
      i: "19",
      s: [
        [32, 54, 36, 36, "Back", "modified", "", 18],
        [32, 725, 311, 53, "Confirm and save", "saved", "hg"],
      ],
    },
    saved: {
      n: "Saved",
      i: "20",
      s: [
        [32, 666, 311, 53, "Browse more options", "discover", "hg"],
        [32, 727, 311, 53, "Back to home", "home", "hd"],
      ],
    },
    discover: {
      n: "Discover",
      i: "09",
      s: [
        [32, 324, 150, 96, "Lemon herb bowl", "recipe", "", 19],
        [32, 624, 150, 96, "Overnight Oats", "recipe", "", 19],
        [54, 764, 34, 34, "Home", "home", "", 8],
        [288, 764, 35, 35, "Recipe shelf", "shelf", "", 8],
      ],
    },
    recipe: {
      n: "Recipe details",
      i: "10",
      s: [
        [32, 64, 34, 34, "Back", "discover", "", 17],
        [32, 660, 311, 53, "Add recipe", "add", "hg"],
        [32, 725, 311, 53, "Adjust recipe", "improve", "hg"],
      ],
    },
    add: {
      n: "Add meal",
      i: "21",
      s: [
        [32, 54, 36, 36, "Close", "recipe", "", 18],
        [32, 662, 311, 53, "Save to my recipes", "shelf"],
        [32, 725, 311, 53, "Add today", "added", "hg"],
      ],
    },
    added: {
      n: "Meal added",
      i: "22",
      s: [
        [32, 54, 36, 36, "Close", "add", "", 18],
        [32, 493, 311, 98, "Lemon herb bowl, 2 servings", "shelf", "", 23],
        [32, 665, 311, 53, "View my recipes", "shelf", "hg"],
        [32, 726, 311, 53, "Back to home", "home", "hd"],
      ],
    },
    shelf: {
      n: "Recipe shelf",
      i: "11",
      s: [[54, 764, 34, 34, "Home", "home", "", 8]],
    },
  };
  const q = (c) => r.querySelector(c),
    phone = q(".phone"),
    view = q(".app-view"),
    img = q(".app-canvas>img"),
    spots = q(".app-spots"),
    nav = q(".app-nav"),
    label = q(".step b"),
    D = "img/proto/";
  let cur = "welcome",
    past = [],
    on = {},
    turn = 0;
  const src = (k) => D + S[k].i + ".jpg",
    box = ([x, y, w, h], rad = 20) =>
      `data-b style="--x:${x};--y:${y};--w:${w};--h:${h};--r:${rad}"`;
  const link = (s) =>
    `<button type="button" ${box(s, s[7] || 20)} class="${s[6] || ""} ${s[2] > 60 ? "big" : ""}" data-to="${s[5]}" aria-label="${s[4]}"></button>`;
  const pick = (id, b, name, rad, art) =>
    (on[id] ? art : "") +
    `<button type="button" class="big" ${box(b, rad)} data-id="${id}" aria-pressed="${!!on[id]}" aria-label="${name}"></button>`;
  const pic = (b, f) =>
    `<img class="st" ${box(b, 0)} alt="" src="${D}s/${f}.png">`;
  const draw = () => {
    const c = S[cur];
    let h = "";
    for (const [kind, rad] of [
      ["m", 6],
      ["o", 18],
    ])
      (c[kind] || []).forEach((b, i) => {
        const [x, y, w] = b,
          cx = x + w - 36,
          cy = y + 10;
        h += pick(
          cur + kind + i,
          b,
          b[4],
          rad,
          `<i class="tint" ${box(b, rad)}></i><svg class="st" ${box([cx, cy, 21, 21], 0)} viewBox="0 0 21 21" aria-hidden="true">${kind == "m" ? '<rect width="21" height="21" rx="5" fill="#212121"/><path d="M6.7 10.7l2.6 2.6 5-5.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="10.5" cy="10.5" r="5.5" fill="#212121"/>'}</svg>`,
        );
      });
    if (c.p) {
      const b = [34, 229, 311, 484];
      h += pick("recipe", b, "Paste a recipe", 26, pic(b, "recipe-filled"));
    }
    if (c.g)
      [
        "Lighter",
        "More protein",
        "Less sodium",
        "More fibre",
        "Something else",
      ].forEach((n, i) => {
        const b = [32, 284 + 75 * i, 311, 66];
        h += pick(
          "goal" + i,
          b,
          n,
          19,
          i < 4
            ? pic(b, "goal" + (i + 1))
            : pic(
                [32, 584, 311, 132],
                on.typed ? "goal5-filled" : "goal5-input",
              ),
        );
        if (i == 4 && on.goal4 && !on.typed)
          h += `<button type="button" class="big" ${box([49, 652, 277, 46], 12)} data-id="typed" aria-label="Type your own change"></button>`;
      });
    if (c.w)
      [
        "Swap the cream for yogurt",
        "Halve the oil, roast instead",
        "Add white beans",
      ].forEach((n, i) => {
        const b = [32, [204, 313, 423][i], 311, 100];
        h += pick("swap" + i, b, n, 19, pic(b, "swap" + (i + 1)));
      });
    spots.innerHTML = h + c.s.map(link).join("");
  };
  const show = async (k) => {
    const t = ++turn,
      n = new Image();
    n.src = src(k);
    try {
      await n.decode();
    } catch (e) {}
    if (t != turn) return;
    cur = k;
    const c = S[k];
    img.src = n.src;
    img.alt = "Mealy " + c.n.toLowerCase() + " screen";
    label.textContent = c.n;
    nav.hidden = !c.nav;
    nav.innerHTML = c.nav
      ? `<img src="${D}s/nav-home.png" alt="">` + c.f.map(link).join("")
      : "";
    draw();
    view.scrollTop = 0;
    c.s.forEach((s) => {
      new Image().src = src(s[5]);
    });
  };
  const go = (k) => {
    past.push(cur);
    show(k);
  };
  phone.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) {
      phone.classList.add("lit");
      clearTimeout(phone.t);
      phone.t = setTimeout(() => phone.classList.remove("lit"), 700);
      return;
    }
    if (b.dataset.to) {
      go(b.dataset.to);
      view.focus({ preventScroll: true });
      return;
    }
    const id = b.dataset.id,
      was = on[id];
    if (/o\d+$/.test(id))
      Object.keys(on).forEach((x) => {
        if (x.replace(/\d+$/, "") == id.replace(/\d+$/, "")) delete on[x];
      });
    on[id] = !was;
    if (id == "goal4") delete on.typed;
    draw();
    spots.querySelector(`[data-id="${id}"]`)?.focus({ preventScroll: true });
  });
  document.getElementById("app-back").onclick = () => {
    if (past.length) show(past.pop());
  };
  document.getElementById("app-restart").onclick = () => {
    past = [];
    on = {};
    show("welcome");
  };
  draw();
  phone.addEventListener(
    "pointerenter",
    () => {
      new Image().src = src("signup");
    },
    { once: true },
  );
})();

/* ==========================================================
   6. ZOOMABLE DIAGRAMS: the Mealy user flow, with the Zoom in button and drag to pan
   ========================================================== */
document.querySelectorAll(".flow-view").forEach((v) => {
  const b =
    v.nextElementSibling && v.nextElementSibling.querySelector("button");
  if (!b) return;
  const im = v.querySelector("img");
  let drag = null,
    moved = false;
  const zoom = (on, fx = 0, fy = 0.5) => {
    v.classList.toggle("zoomed", on);
    b.textContent = on ? "Zoom out" : "Zoom in";
    if (on) {
      v.scrollLeft = fx * im.offsetWidth - v.clientWidth / 2;
      v.scrollTop = fy * im.offsetHeight - v.clientHeight / 2;
    } else v.scrollLeft = v.scrollTop = 0;
  };
  b.onclick = () => zoom(!v.classList.contains("zoomed"));
  v.addEventListener("click", (e) => {
    if (moved || v.classList.contains("zoomed")) return;
    const r = im.getBoundingClientRect();
    zoom(true, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });
  v.addEventListener("keydown", (e) => {
    const on = v.classList.contains("zoomed");
    if (!on && e.key === "Enter") {
      e.preventDefault();
      zoom(true);
    } else if (on && e.key === "Escape") zoom(false);
  });
  v.addEventListener("pointerdown", (e) => {
    moved = false;
    if (e.pointerType !== "mouse" || !v.classList.contains("zoomed")) return;
    drag = [e.clientX, e.clientY, v.scrollLeft, v.scrollTop];
    v.setPointerCapture(e.pointerId);
  });
  v.addEventListener("pointermove", (e) => {
    if (!drag) return;
    moved = true;
    v.scrollLeft = drag[2] - (e.clientX - drag[0]);
    v.scrollTop = drag[3] - (e.clientY - drag[1]);
  });
  ["pointerup", "pointercancel"].forEach((t) =>
    v.addEventListener(t, () => {
      drag = null;
    }),
  );
});

/* ==========================================================
   7. IMAGE ENLARGE: click an image on the More Projects page to open it large, with arrows and Escape
   ========================================================== */
(function () {
  const g = document.querySelector(".gallery");
  if (!g) return;
  const figs = [...g.querySelectorAll("figure")];
  figs.forEach((f) => {
    const m = f.querySelector("img,video"),
      c = f.querySelector("figcaption");
    m.tabIndex = 0;
    m.setAttribute("role", "button");
    m.setAttribute(
      "aria-label",
      "Enlarge: " + c.textContent.trim().replace(/\s+/g, " "),
    );
  });
  let lb,
    holder,
    cap,
    xb,
    pv,
    nx,
    idx = 0,
    opener = null;
  function build() {
    lb = document.createElement("div");
    lb.className = "lb";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image viewer");
    const fig = document.createElement("figure");
    holder = document.createElement("div");
    cap = document.createElement("figcaption");
    fig.append(holder, cap);
    const mk = (c, l, t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = c;
      b.setAttribute("aria-label", l);
      b.textContent = t;
      return b;
    };
    xb = mk("x", "Close", "\u00d7");
    pv = mk("pv", "Previous image", "\u2039");
    nx = mk("nx", "Next image", "\u203a");
    lb.append(fig, xb, pv, nx);
    document.body.append(lb);
    xb.onclick = close;
    pv.onclick = () => show(idx - 1);
    nx.onclick = () => show(idx + 1);
    lb.addEventListener("click", (e) => {
      if (e.target === lb || e.target === fig || e.target === holder) close();
    });
  }
  function show(i) {
    idx = (i + figs.length) % figs.length;
    const f = figs[idx],
      m = f.querySelector("img,video");
    let el;
    if (m.tagName === "IMG") {
      el = new Image();
      el.src = m.currentSrc || m.src;
      el.alt = m.alt;
    } else {
      el = document.createElement("video");
      el.src = m.currentSrc || m.src;
      if (m.poster) el.poster = m.poster;
      el.controls = el.muted = el.loop = el.autoplay = el.playsInline = true;
      el.setAttribute("aria-label", m.getAttribute("aria-label") || "");
    }
    holder.replaceChildren(el);
    cap.innerHTML = f.querySelector("figcaption").innerHTML;
  }
  function open(i, from) {
    if (!lb) build();
    opener = from;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    show(i);
    xb.focus();
  }
  function close() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    holder.replaceChildren();
    document.body.style.overflow = "";
    if (opener && opener.focus) opener.focus();
  }
  g.addEventListener("click", (e) => {
    const f = e.target.closest("figure");
    if (f && g.contains(f)) {
      const m = f.querySelector("img,video");
      open(figs.indexOf(f), m);
    }
  });
  g.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches("img,video")) {
      e.preventDefault();
      open(figs.indexOf(e.target.closest("figure")), e.target);
    }
  });
  document.addEventListener("keydown", (e) => {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "Tab") {
      const f = [xb, pv, nx];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  addEventListener("hashchange", close);
})();

/* ==========================================================
   8. SCROLL HINTS: the "Scroll to see the full page" pill on scrollable frames
   ========================================================== */
(function () {
  let wires = 0;
  document.querySelectorAll(".tall,.pan").forEach((t) => {
    const isWire =
      /wireframe/i.test(t.getAttribute("aria-label") || "") &&
      !t.classList.contains("pan");
    if (isWire && wires++ > 0) return;
    const w = document.createElement("div");
    w.className = "tall-wrap";
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
    const h = document.createElement("span");
    h.className = "scroll-hint";
    h.setAttribute("aria-hidden", "true");
    h.innerHTML =
      '<span class="hint-text">' +
      (t.classList.contains("pan")
        ? "Scroll to explore"
        : "Scroll to see the full page") +
      '</span> <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 1.5v8M2.5 6.5L6 10l3.5-3.5"/></svg>';
    w.appendChild(h);
    t.addEventListener(
      "scroll",
      () => {
        if (t.scrollTop > 8 || t.scrollLeft > 8) w.classList.add("scrolled");
      },
      { passive: true },
    );
  });
})();
