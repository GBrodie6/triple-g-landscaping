import type Lenis from "lenis";

const locked = () =>
  document.body.style.overflow === "hidden" ||
  document.documentElement.style.overflow === "hidden" ||
  document.querySelector("dialog[open]") !== null;

/**
 * Glides the page for a mouse wheel or trackpad. It moves the real page scroll,
 * so sticky parts, links and the scroll bar work as usual. Phones and tablets
 * already glide by themselves, so nothing loads there, or with reduced motion.
 */
export function initSmooth() {
  if (!matchMedia("(any-pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
  let lenis: Lenis | undefined;
  let live = true;
  // A click or the back button takes over from a glide that is still going.
  const stop = () => lenis?.reset();
  import("lenis").then((kit) => {
    if (!live) return;
    // Menus, chats and lists that scroll on their own keep doing so, and the
    // page holds still while something is open on top of it.
    lenis = new kit.default({ autoRaf: true, lerp: 0.14, wheelMultiplier: 1.2, allowNestedScroll: true, prevent: locked });
    addEventListener("pointerdown", stop, true);
    addEventListener("click", stop, true);
    addEventListener("popstate", stop);
  }, () => {});
  return () => {
    live = false;
    removeEventListener("pointerdown", stop, true);
    removeEventListener("click", stop, true);
    removeEventListener("popstate", stop);
    lenis?.destroy();
  };
}
