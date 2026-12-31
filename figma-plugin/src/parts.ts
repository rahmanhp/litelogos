import { floatingScrollBars } from "../../src/lib/scroll-bars";
import { selectMenu } from "./select";

/** What `ui.html` takes from Lite: its select and its floating scroll bars. Bundled into the page by `scripts/build-plugin-ui.tsx`. */
export { selectMenu };

const bar = (axis: "x" | "y") => {
  const element = document.createElement("div");
  element.dataset.scrollBar = axis;
  element.setAttribute("aria-hidden", "true");
  return document.body.appendChild(element);
};
floatingScrollBars({ x: bar("x"), y: bar("y") });
