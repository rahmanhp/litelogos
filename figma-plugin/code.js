// Lite Logos for Figma — main thread. The UI (ui.html) sends finished SVGs; this file places them on the canvas.

figma.showUI(__html__, { width: 360, height: 640, themeColors: true });

/** Containers a logo can be dropped or inserted into. */
const CONTAINERS = ["FRAME", "COMPONENT", "COMPONENT_SET", "SECTION", "GROUP"];

function create(svg, name) {
  const node = figma.createNodeFromSvg(svg);
  node.name = name;
  return node;
}

/** Inserts into the selected frame (or next to the selection), otherwise at the center of the view. */
function place(node) {
  const sel = figma.currentPage.selection[0];
  if (sel && CONTAINERS.includes(sel.type) && sel.type !== "GROUP") {
    sel.appendChild(node);
    node.x = Math.max(0, (sel.width - node.width) / 2);
    node.y = Math.max(0, (sel.height - node.height) / 2);
    return;
  }
  figma.currentPage.appendChild(node);
  if (sel && "absoluteBoundingBox" in sel && sel.absoluteBoundingBox) {
    const b = sel.absoluteBoundingBox;
    node.x = b.x + b.width + 24;
    node.y = b.y;
    return;
  }
  const c = figma.viewport.center;
  node.x = Math.round(c.x - node.width / 2);
  node.y = Math.round(c.y - node.height / 2);
}

figma.ui.onmessage = (msg) => {
  if (msg && msg.type === "insert") {
    try {
      const node = create(msg.svg, msg.name);
      place(node);
      figma.currentPage.selection = [node];
      figma.notify(`${msg.name} inserted`, { timeout: 1200 });
    } catch {
      figma.notify("Couldn’t insert the logo. Please try again.", { error: true });
    }
  } else if (msg && msg.type === "notify") {
    figma.notify(String(msg.text), { error: Boolean(msg.error) });
  }
};

// Drag a logo from the panel onto the canvas.
// event.node is what the logo was dropped on, and event.x / event.y are relative to it. Dropped on the empty
// canvas, event.node is the page: use figma.currentPage (with "dynamic-page" access, that's the loaded one).
figma.on("drop", (event) => {
  const item = event.dropMetadata;
  if (!item || !item.svg) return false;
  try {
    const target = event.node;
    const intoFrame = target && target.type !== "PAGE" && CONTAINERS.includes(target.type) && target.type !== "GROUP";
    const node = create(item.svg, item.name);
    (intoFrame ? target : figma.currentPage).appendChild(node);
    node.x = Math.round(event.x - node.width / 2);
    node.y = Math.round(event.y - node.height / 2);
    figma.currentPage.selection = [node];
  } catch {
    figma.notify("Couldn’t place the logo. Try clicking it instead.", { error: true });
  }
  return false;
});
