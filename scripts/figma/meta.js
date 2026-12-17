// One rectangle per component set; its layer name carries the metadata (the SVG export keeps it as the id).
const logos = figma.root.children.find((p) => p.name === "Logos");
await logos.loadAsync();
const rows = [];
for (const f of logos.children) {
  if (f.name === "Logos / Overview") continue;
  const cat = f.name.replace("Logos / ", "");
  for (const s of f.findAllWithCriteria({ types: ["COMPONENT_SET"] })) {
    const chain = [];
    let p = s.parent;
    while (p && p !== f) {
      chain.unshift(p.name);
      p = p.parent;
    }
    const types = s.children.map((c) => c.name.replace("Type=", "")).join("+");
    rows.push([cat, s.name, s.description, types, chain.join(">")].join(" ¦ "));
  }
}
const page = figma.createPage();
page.name = "__claude-temp (boleh dihapus)";
await figma.setCurrentPageAsync(page);
const frame = figma.createFrame();
frame.name = "meta";
frame.x = -50000;
frame.y = -50000;
frame.resize(2000, Math.ceil(rows.length / 100) * 20 + 20);
rows.forEach((r, i) => {
  const rect = figma.createRectangle();
  rect.resize(10, 10);
  rect.x = (i % 100) * 20;
  rect.y = Math.floor(i / 100) * 20;
  rect.name = "M" + String(i).padStart(4, "0") + " ¦ " + r;
  frame.appendChild(rect);
});
return { pageId: page.id, frameId: frame.id, sets: rows.length };
