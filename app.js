// Turn on the App Store link once the app is approved.
const storeLive = false;

const $ = (s) => document.querySelector(s),
  all = (s) => document.querySelectorAll(s);
const modal = $("dialog");
if (storeLive) {
  const banner = document.createElement("meta");
  banner.name = "apple-itunes-app";
  banner.content = "app-id=6849747646";
  document.head.append(banner);
}
all("[data-get]").forEach(
  (button) =>
    (button.onclick = () => {
      const plan = button.dataset.get;
      if (storeLive) {
        location.href = "https://apps.apple.com/app/id6849747646";
        return;
      }
      $("#message").textContent = plan
        ? "TipTv Pro will be available in the app after launch. Choose " +
          plan +
          " on the Pro screen to unlock all four devices."
        : "TipTv is coming to the App Store for iPhone, iPad, Mac and Apple TV. It will be free to download. Bring your own playlist or try demo mode.";

      stopMix();
      modal.showModal();
    }),
);
$("#close").onclick = $("#done").onclick = () => modal.close();
function menu(open) {
  $("#links").classList.toggle("show", open);
  $("#menu").setAttribute("aria-expanded", open);
}
$("#menu").onclick = () => menu(!$("#links").classList.contains("show"));
$("#links").onclick = () => menu(false);
all("[data-slide]").forEach(
  (b) =>
    (b.onclick = () => {
      all("[data-slide]").forEach((el) =>
        el.setAttribute("aria-pressed", el === b),
      );
      const n = b.dataset.slide;
      $("#screen").src = n + ".webp";
      $("#screen").alt =
        "TipTv " +
        ["TV guide", "channels", "player", "Pro plans", "profile settings"][
          n - 1
        ] +
        " on iPhone";
      if (matchMedia("(max-width:650px)").matches)
        $(".shot").scrollIntoView({ block: "center" });
    }),
);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") menu(false);
});
$(".open-demo").onclick = () => modal.close();
const mosaic = $(".mosaic"),
  mix = new Audio(),
  tiles = all(".tile"),
  hint = $("#nowSound");
mix.loop = true;
mix.volume = 0.52;
let current = null;
function stopMix() {
  mix.pause();

  tiles.forEach((b) => b.setAttribute("aria-pressed", "false"));
  hint.textContent = "Tap a tile to try its sound.";
  current = null;
}
tiles.forEach(
  (b) =>
    (b.onclick = async () => {
      const previous = current;
      stopMix();
      if (b === previous) return;

      current = b;
      mix.src = "mix" + b.dataset.index + ".m4a";
      b.setAttribute("aria-pressed", "true");
      hint.textContent =
        "Playing " + b.textContent.trim() + ". Tap it again to stop.";

      try {
        await mix.play();
      } catch (e) {
        if (current === b && e.name !== "AbortError") {
          stopMix();
          hint.textContent = "Audio unavailable. Tap a tile to retry.";
        }
      }
    }),
);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMix();
});
const moments = [
  ["7:00 PM", "Previous program"],
  ["8:00 PM", "From the beginning"],
  ["8:30 PM", "Live now"],
];
all(".choices button").forEach(
  (button, i) =>
    (button.onclick = () => {
      all(".choices button").forEach((other) =>
        other.setAttribute("aria-pressed", other === button),
      );
      $(".scene").dataset.view = i;
      $("#moment").textContent = moments[i][0];
      $("#phase").textContent = moments[i][1];
    }),
);
all("[data-lang]").forEach(
  (button) =>
    (button.onclick = () => {
      all("[data-lang]").forEach((other) =>
        other.setAttribute("aria-pressed", other === button),
      );
      const sample = $("#menuSample");
      sample.lang = button.dataset.lang;
      sample.dir = ["he", "ar"].includes(sample.lang) ? "rtl" : "ltr";
      const words = button.dataset.words.split("|");
      sample
        .querySelectorAll("b")
        .forEach((label, i) => (label.textContent = words[i]));
      if (!paused)
        sample.animate(
          [
            { opacity: 0.55, transform: "translateY(4px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 220 },
        );
    }),
);
// Move the illustrated screen into the interactive feature tour. Scrolling
// remains native so links, keyboard navigation and browser history still work.
const root = document.documentElement,
  prefsMotion = matchMedia("(prefers-reduced-motion: reduce)");
const intro = $(".intro"),
  home = $("#home"),
  world = $(".world"),
  art = $(".art"),
  stage = $(".stickyStage"),
  screenBox = $("#exhibit"),
  bar = $("#bar"),
  motion = $("#motion");
const chapters = [...all(".chapter")],
  panels = all(".pane"),
  rail = all(".rail a"),
  navigation = all("#links a");
let paused = prefsMotion.matches,
  active = -1,
  queued = false,
  geometry;
function setMotion(calm) {
  paused = calm;
  root.classList.toggle("calm", calm);
  root.classList.toggle("animate", !calm);
  const label = calm ? "Resume animation" : "Pause animation";
  motion.title = label;
  motion.setAttribute("aria-label", label);
}
motion.onclick = () => {
  setMotion(!paused);
  refresh(true);
};
prefsMotion.addEventListener("change", (e) => {
  setMotion(e.matches);
  refresh(true);
});
setMotion(paused);
function measure() {
  const copyHeight = intro.offsetHeight + "px";
  if ($("#story").style.getPropertyValue("--copy-height") !== copyHeight)
    $("#story").style.setProperty("--copy-height", copyHeight);
  let h = home.offsetHeight,
    head = bar.offsetHeight,
    v = stage.offsetHeight,
    mini = v < innerHeight * 0.83;
  let targetTop = mini ? head + screenBox.offsetTop : screenBox.offsetTop;
  let w = screenBox.offsetWidth;
  const width = art.offsetWidth,
    height = art.offsetHeight;
  const x = art.offsetLeft + 0.67 * width;
  const y = (h - height) * (mini ? 1 : 0.5) + 0.412 * height;
  const left = stage.offsetLeft + screenBox.offsetLeft + w * 0.5;
  const top = targetTop + w * 0.28125;
  const anchor = mini ? head + v : head;
  geometry = {
    h,
    mini,
    head,
    anchor,
    dx: x - left,
    dy: y - top,
    scale: (width * 0.476) / w,
    checkpoints: chapters.map(
      (s) => s.getBoundingClientRect().top + scrollY - anchor,
    ),
    end: $("#story").offsetHeight,
  };
}
function smoothProgress(n) {
  n = Math.max(0, Math.min(n, 1));
  return n * n * (3 - 2 * n);
}
function refresh(force = false) {
  queued = false;
  if (!geometry) measure();
  const g = geometry,
    sy = scrollY,
    progress = Math.min(1, Math.max(0, sy / (g.h - g.head)));
  const camera = paused ? 1 : smoothProgress((progress - 0.12) / 0.77);
  const entering = smoothProgress((progress - 0.31) / 0.41);
  const left = sy >= g.end - g.anchor;
  const selected = g.checkpoints.reduce(
    (n, pos, i) =>
      sy >=
      pos -
        Math.min(
          chapters[i].offsetHeight * 0.44,
          (innerHeight - g.anchor) * 0.44,
        )
        ? i
        : n,
    0,
  );
  if (active !== selected) {
    active = selected;
    stopMix();
    panels.forEach((panel, i) => (panel.inert = i !== active));
    rail.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
  }
  const scene = left ? -1 : progress < 0.56 ? 0 : active + 1;
  if (scene !== 1 && current !== null) stopMix();
  // Bring in the static tour backgrounds as the visitor leaves the hero.
  if (progress > 0.04 && !stage.hasAttribute("data-loaded"))
    stage.setAttribute("data-loaded", "");
  window.sceneMotion?.(scene, force);
  bar.classList.toggle("solid", sy > 28 || modal.open);
  stage.inert = entering < 0.8 || left;
  stage.style.opacity = entering;
  world.style.opacity = 1 - smoothProgress((progress - 0.24) / 0.54);
  intro.style.opacity = paused
    ? 1
    : 1 - smoothProgress((progress - 0.03) / 0.48);
  $(".edge").style.opacity = 1 - smoothProgress(progress * 5);
  $(".edge").inert = progress > 0.2;
  intro.inert = !paused && progress > 0.51;
  const lift = g.mini ? -g.dy * camera : 0;
  art.style.transform = paused
    ? "none"
    : "translateY(" +
      lift +
      "px) scale(" +
      (1 + (g.mini ? 0.08 : 0.22) * camera) +
      ")";
  screenBox.style.transform =
    paused || camera >= 1
      ? "none"
      : "translate(" +
        g.dx * (1 - camera) +
        "px," +
        g.dy * (1 - camera) +
        "px) perspective(1400px) rotateY(" +
        -18 * (1 - camera) +
        "deg) scale(" +
        (g.scale * (1 - camera) + camera + 0.12 * Math.sin(camera * Math.PI)) +
        ")";
  const focusPoint = g.head + innerHeight * 0.25;
  let section = "";
  navigation.forEach((a) => {
    const t = $(a.hash);
    if (
      t.getBoundingClientRect().top < focusPoint &&
      t.getBoundingClientRect().bottom > g.head
    )
      section = a.hash;
  });
  if (progress > 0.8 && !left) section = "#features";
  navigation.forEach((a) => a.classList.toggle("here", a.hash === section));
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(() => refresh());
  }
}
addEventListener("scroll", schedule, { passive: true });
const resizeObserver = new ResizeObserver(() => {
  geometry = null;
  schedule();
});
[home, intro, stage, $("#story"), screenBox, bar].forEach((x) =>
  resizeObserver.observe(x),
);
addEventListener("resize", () => {
  geometry = null;
  schedule();
});
document.fonts.ready.then(() => {
  geometry = null;
  schedule();
});
refresh(true);

// A working miniature player, movable by touch, pointer and keyboard.
const mini = $(".miniature"),
  surface = $(".pip-sample");
let drag,
  ignoreClick = false;
function placeMini(right, bottom) {
  mini.style.left = right ? "54%" : "4%";
  mini.style.top = bottom ? "52%" : "6%";
}
mini.onpointerdown = (e) => {
  if (e.button !== 0) return;
  ignoreClick = false;
  const box = mini.getBoundingClientRect();
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    dx: e.clientX - box.left,
    dy: e.clientY - box.top,
    moved: false,
  };
  mini.setPointerCapture(e.pointerId);
};
mini.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4 && !drag.moved)
    return;
  drag.moved = true;
  const r = surface.getBoundingClientRect();
  mini.style.left =
    Math.min(
      54,
      Math.max(4, (100 * (e.clientX - r.left - drag.dx)) / r.width),
    ) + "%";
  mini.style.top =
    Math.min(
      52,
      Math.max(6, (100 * (e.clientY - r.top - drag.dy)) / r.height),
    ) + "%";
};
function release() {
  ignoreClick = !!drag?.moved;
  if (ignoreClick)
    placeMini(
      mini.offsetLeft > surface.offsetWidth * 0.28,
      mini.offsetTop > surface.offsetHeight * 0.28,
    );
  drag = null;
}
mini.onpointerup = mini.onpointercancel = release;
mini.onclick = (e) => {
  if (!ignoreClick || !e.detail)
    placeMini(
      mini.offsetLeft < surface.offsetWidth * 0.28,
      mini.offsetTop < surface.offsetHeight * 0.28,
    );
  ignoreClick = false;
};
mini.onkeydown = (e) => {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
    return;
  e.preventDefault();
  placeMini(
    e.key === "ArrowRight" ||
      (e.key !== "ArrowLeft" && mini.offsetLeft > surface.offsetWidth * 0.28),
    e.key === "ArrowDown" ||
      (e.key !== "ArrowUp" && mini.offsetTop > surface.offsetHeight * 0.28),
  );
};
