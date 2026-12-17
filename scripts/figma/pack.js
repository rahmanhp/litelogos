// An instance of every variant, packed into frames of at most 4000×4000 so Figma exports them at 1:1.
// Keep W, H, GAP and ROW equal to PACK in scripts/extract-logos.ts.
const logos = figma.root.children.find((p) => p.name === "Logos");
await logos.loadAsync();
const variants = [];
let si = 0;
for (const f of logos.children) {
  if (f.name === "Logos / Overview") continue;
  for (const s of f.findAllWithCriteria({ types: ["COMPONENT_SET"] })) {
    for (const c of s.children)
      variants.push({ c, name: "V" + String(si).padStart(4, "0") + "-" + c.name.replace("Type=", "").toLowerCase() });
    si++;
  }
}
const page = figma.createPage();
page.name = "__claude-temp (boleh dihapus)";
await figma.setCurrentPageAsync(page);
const W = 4000, H = 4000, GAP = 16, ROW = 48;
const frames = [];
let fr = null, x = 0, y = 0;
const newFrame = () => {
  fr = figma.createFrame();
  fr.name = "pack" + frames.length;
  fr.fills = [];
  fr.clipsContent = false;
  fr.resize(W, H);
  fr.x = -50000 + frames.length * (W + 160);
  fr.y = -50000;
  frames.push(fr);
  x = 0;
  y = 0;
};
newFrame();
for (const v of variants) {
  const w = Math.ceil(v.c.width);
  if (x + w > W) {
    x = 0;
    y += ROW + GAP;
  }
  if (y + ROW > H) newFrame();
  const inst = v.c.createInstance();
  inst.name = v.name;
  fr.appendChild(inst);
  inst.x = x;
  inst.y = y;
  x += w + GAP;
}
return { pageId: page.id, frames: frames.map((f) => f.id), sets: si, variants: variants.length };
