/** Theme, scroll reveals, and pointer tilt. Motion bails out when requested. */
export function init() {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;

  document.querySelector<HTMLButtonElement>("#theme")?.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* private mode */
    }
  });

  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  scheme.addEventListener("change", (event) => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem("theme");
    } catch {
      stored = "set";
    }
    if (!stored) root.dataset.theme = event.matches ? "dark" : "light";
  });

  document.querySelectorAll<HTMLAnchorElement>("a[data-keep-hash]").forEach((link) => {
    link.addEventListener("click", () => {
      if (location.hash) link.hash = location.hash;
    });
  });

  if (!reduce) {
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    if (nodes.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        },
        { threshold: 0.16, rootMargin: "0px 0px -6% 0px" },
      );
      nodes.forEach((node) => io.observe(node));
    } else {
      nodes.forEach((node) => node.classList.add("is-in"));
    }
  }

  if (!reduce && fine) {
    document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
      const max = Number(el.dataset.tilt) || 7;
      el.addEventListener("pointermove", (event) => {
        const rect = el.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(px * max).toFixed(2)}deg)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }
}
