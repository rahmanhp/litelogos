# Figma snippets for `npm run logos:extract`

Run each snippet with the Figma MCP `use_figma` tool on the Lite Logos Community file (`TIDSrxh8JPtbFbaQ7eI5Ug`).
No Figma token is needed. The steps are in DEVELOPMENT.md, "Adding or changing logos".

| Snippet | Makes | Export it as |
|---|---|---|
| `meta.js` | A temp page with one rectangle per component set, its metadata in the layer name | `meta.svg` (the `meta` frame) |
| `pack.js` | A temp page with an instance of every variant, packed into 4000×4000 frames | `pack0.svg`, `pack1.svg` … (each `pack` frame) |
| `sizes.js` | Nothing: returns the size of every variant | `sizes.txt` (the returned string) |

Export frames with `download_assets` (`defaultFormat: "svg"`) and download the URLs with `curl`. Delete each temp
page (by its ID) when the export is saved. `PACK` in `scripts/extract-logos.ts` must match the values in `pack.js`.
