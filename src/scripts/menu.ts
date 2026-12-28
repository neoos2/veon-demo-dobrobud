// Mobile menu: native modal dialog (focus stays inside, Esc closes). Without scripts the anchors stay in the header row.
const dialog = document.querySelector<HTMLDialogElement>("#menu");
const openBtn = document.querySelector<HTMLButtonElement>(".menu-btn");
const closeBtn = document.querySelector<HTMLButtonElement>(".menu-close");

if (dialog && openBtn && typeof dialog.showModal === "function") {
  const setOpen = (open: boolean) => openBtn.setAttribute("aria-expanded", String(open));
  openBtn.addEventListener("click", () => {
    dialog.showModal();
    setOpen(true);
  });
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => setOpen(false));
  dialog.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t === dialog) dialog.close();
    const link = t.closest<HTMLAnchorElement>("a[href*='#']");
    if (!link) return;
    const id = link.hash.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target || link.pathname !== location.pathname) return;
    // close first, then move: the browser returns focus to the menu button, the page scrolls to the section
    e.preventDefault();
    dialog.close();
    history.pushState(null, "", "#" + id);
    target.scrollIntoView({ block: "start" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
  window.matchMedia("(min-width: 72rem)").addEventListener("change", (m) => {
    if (m.matches && dialog.open) dialog.close();
  });
}
