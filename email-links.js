// Email links open the visitor's mail app. Many people only use webmail, and then the click does
// nothing at all. If the page keeps focus after the click (no app took over), offer to write the
// email in Gmail, Outlook or Yahoo Mail with the address filled in, or to copy it.
(() => {
  const webmail = [
    ["Gmail", (to) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`],
    ["Outlook", (to) => `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(to)}`],
    ["Yahoo Mail", (to) => `https://compose.mail.yahoo.com/?to=${encodeURIComponent(to)}`],
  ];
  let panel;

  function close() {
    if (panel) panel.remove();
    panel = null;
  }

  function button(label, onClick, primary) {
    const b = document.createElement(onClick.href ? "a" : "button");
    if (onClick.href) {
      b.href = onClick.href;
      b.target = "_blank";
      b.rel = "noopener";
      b.addEventListener("click", close);
    } else {
      b.type = "button";
      b.addEventListener("click", onClick);
    }
    b.textContent = label;
    Object.assign(b.style, {
      display: "inline-block", padding: "10px 16px", borderRadius: "999px", border: "0",
      background: primary ? "#cdb8ff" : "rgba(255,255,255,.1)", color: primary ? "#14102a" : "#fff",
      font: "600 15px/1.2 system-ui, sans-serif", textDecoration: "none", cursor: "pointer",
    });
    return b;
  }

  function offer(to) {
    close();
    panel = document.createElement("div");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Write an email to " + to);
    Object.assign(panel.style, {
      position: "fixed", left: "50%", bottom: "24px", transform: "translateX(-50%)",
      width: "min(440px, calc(100% - 32px))", padding: "18px", borderRadius: "20px",
      background: "#1d1a2e", color: "#fff", boxShadow: "0 12px 40px rgba(0,0,0,.45)",
      font: "400 15px/1.4 system-ui, sans-serif", zIndex: "1000",
    });
    const text = document.createElement("p");
    text.style.margin = "0 0 12px";
    text.textContent = `No email app opened? Write to ${to} in:`;
    const row = document.createElement("div");
    Object.assign(row.style, { display: "flex", flexWrap: "wrap", gap: "8px" });
    webmail.forEach(([name, url], i) => row.appendChild(button(name, { href: url(to) }, i === 0)));
    const copy = button("Copy address", () => {
      navigator.clipboard?.writeText(to).then(() => (copy.textContent = "Copied"), () => {});
    });
    row.appendChild(copy);
    const x = button("✕", close);
    x.setAttribute("aria-label", "Close");
    Object.assign(x.style, { position: "absolute", top: "8px", right: "8px", padding: "6px 10px", background: "transparent" });
    panel.append(text, row, x);
    document.body.appendChild(panel);
    panel.querySelector("a")?.focus();
  }

  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
  document.addEventListener("click", (e) => {
    const link = e.target.closest && e.target.closest("a[href^='mailto:']");
    if (!link) return;
    const to = decodeURIComponent(link.getAttribute("href").slice(7).split("?")[0]);
    // The mail app (or a browser handler such as Gmail) takes focus when it opens.
    let left = false;
    const away = () => (left = true);
    window.addEventListener("blur", away, { once: true });
    document.addEventListener("visibilitychange", away, { once: true });
    setTimeout(() => {
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", away);
      if (!left && document.hasFocus()) offer(to);
    }, 900);
  });
})();
