// The size of every variant in document order: "I" for a 48×48 icon, the width for a wordmark 32 tall.
const logos = figma.root.children.find((p) => p.name === "Logos");
await logos.loadAsync();
const out = [];
for (const f of logos.children) {
  if (f.name === "Logos / Overview") continue;
  for (const s of f.findAllWithCriteria({ types: ["COMPONENT_SET"] }))
    for (const c of s.children) {
      if (c.width === 48 && c.height === 48) out.push("I");
      else if (c.height === 32) out.push(String(Math.round(c.width * 100) / 100));
      else throw new Error(`${s.name} / ${c.name} is ${c.width}×${c.height}`);
    }
}
return out.join(",");
