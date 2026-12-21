// TipTv website only. Basic consent mode prevents any Google request before opt-in.
(() => {
  const id = "G-5TQCTB92BH";
  if (location.origin !== "https://tiptv.pro") return;
  const prefs = document.getElementById("prefs");
  if (!prefs) return;
  const preferencePage = !!document.getElementById("choice");
  const key = "tiptv.analytics.v1";
  let started = false;
  function read() {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  let choice = read();
  const notice = document.createElement("aside");
  notice.className = "privacy-choice";
  notice.hidden = true;
  notice.setAttribute("aria-label", "Website analytics");
  notice.innerHTML =
    '<p>Allow Google Analytics cookies to measure visits and feature clicks? <a href="analytics.html">Details</a></p><div><button type="button" id="no">Decline</button><button type="button" id="yes">Allow</button></div>';
  document.body.append(notice);
  const no = notice.querySelector("#no");
  const yes = notice.querySelector("#yes");
  prefs.hidden = false;
  prefs.setAttribute("aria-expanded", "false");
  const view = (open) => {
    notice.hidden = !open;
    prefs.setAttribute("aria-expanded", String(open));
    if (preferencePage)
      document.getElementById("choice").textContent =
        choice === "yes"
          ? "You allow analytics on the homepage and guides."
          : "Google Analytics is off.";
  };
  const denyAds = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  };
  const disable = "ga-disable-" + id;
  function start() {
    if (choice !== "yes" || preferencePage || started) return;
    started = true;
    window[disable] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("consent", "default", { ...denyAds, analytics_storage: "denied" });
    gtag("consent", "update", { ...denyAds, analytics_storage: "granted" });
    gtag("js", new Date());
    let referrer = "";
    if (document.referrer) {
      try {
        const source = new URL(document.referrer);
        if (/^https?:$/.test(source.protocol)) referrer = source.origin + "/";
      } catch {}
    }
    gtag("config", id, {
      page_location: document.querySelector('link[rel="canonical"]').href,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: "tiptv.pro",
      cookie_flags: "SameSite=Lax;Secure",
      cookie_expires: 60 * 60 * 24 * 180,
      cookie_update: false,
      send_page_view: true,
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.referrerPolicy = "no-referrer";
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
  }
  function clearCookies() {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^_ga(?:_[a-zA-Z0-9_]+)?$/.test(name)) continue;
      for (const domain of ["", "; Domain=tiptv.pro"])
        document.cookie =
          name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax" + domain;
    }
  }
  function apply(value) {
    choice = value;
    view(!preferencePage && !["no", "yes"].includes(choice));
    if (choice === "yes") start();
    else {
      window[disable] = true;
      if (started)
        window.gtag("consent", "update", {
          ...denyAds,
          analytics_storage: "denied",
        });
      if (started || choice === "no") clearCookies();
      if (started) location.reload();
    }
  }
  function save(value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
    const restore = prefs.getBoundingClientRect().top < innerHeight;
    apply(value);
    if (restore) prefs.focus({ preventScroll: true });
  }
  prefs.addEventListener("click", () => {
    view(notice.hidden);
    if (!notice.hidden) no.focus({ preventScroll: true });
  });
  yes.addEventListener("click", () => save("yes"));
  no.addEventListener("click", () => save("no"));
  notice.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      view(false);
      prefs.focus({ preventScroll: true });
    }
  });
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) apply(read());
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) apply(read());
  });
  document.addEventListener(
    "click",
    (e) => {
      if (!started || choice !== "yes") return;
      const item = e.target.closest("button,a");
      if (!item) return;
      const event = (name, props) => window.gtag("event", name, props);
      if (item.hasAttribute("data-get")) {
        event("select_content", {
          content_type: "plan",
          content_id: item.dataset.get || "Free",
        });
      } else if (item.matches('a[href="#pro"],a[href="./#pro"]')) {
        event("view_pricing_click", {
          placement: item.closest("#home") ? "home" : "content",
        });
      } else if (item.matches(".tile,.choices button,.miniature")) {
        event("try_feature", {
          feature_name: item.matches(".tile")
            ? "multi_view"
            : item.matches(".miniature")
              ? "picture_in_picture"
              : "catch_up",
        });
      } else if (item.hasAttribute("data-lang")) {
        event("preview_language", { language_code: item.dataset.lang });
      } else if (item.matches("a[href^='mailto:']")) {
        event("support_click", { method: "email" });
      }
    },
    true,
  );
  apply(choice);
})();
