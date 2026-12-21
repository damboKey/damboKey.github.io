// An email link does nothing when the visitor has no mail app set up (common with webmail).
// Copy the address too, and say so, so the click always does something useful.
(() => {
  let toast, timer;
  function show(text) {
    if (!toast) {
      toast = document.createElement("div");
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      Object.assign(toast.style, {
        position: "fixed", left: "50%", bottom: "24px", transform: "translateX(-50%)",
        maxWidth: "calc(100% - 32px)", padding: "10px 18px", borderRadius: "999px",
        background: "#1d1a2e", color: "#fff", font: "500 15px/1.35 system-ui, sans-serif",
        boxShadow: "0 6px 24px rgba(0,0,0,.35)", zIndex: "1000", textAlign: "center",
        opacity: "0", transition: "opacity .2s", pointerEvents: "none",
      });
      document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.style.opacity = "1";
    clearTimeout(timer);
    timer = setTimeout(() => (toast.style.opacity = "0"), 3500);
  }
  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest("a[href^='mailto:']");
    if (!link || !navigator.clipboard) return;
    const address = decodeURIComponent(link.getAttribute("href").slice(7).split("?")[0]);
    navigator.clipboard.writeText(address).then(
      () => show(`Copied ${address}. Paste it into your email app if none opened.`),
      () => {},
    );
  });
})();
