/** Storage key of the theme picked in the header; with none saved, Light and Dark follow the system. */
export const THEME_KEY = "liteds:theme";

/** Runs before the first paint (inline in <head>) so a saved theme never flashes the other one. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * Applies a theme change with every transition switched off for that frame, so colors swap at once instead of
 * animating (hover and press transitions would otherwise fade the whole page between themes).
 */
export function withoutTransitions(change: () => void) {
  const style = document.createElement("style");
  style.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(style);
  change();
  void window.getComputedStyle(document.body).opacity;
  requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
}

/** Whether the page shows Dark now: the theme picked in the header, or the system setting when none is saved. */
export function isDarkTheme() {
  const picked = document.documentElement.dataset.theme;
  return picked ? picked === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}
