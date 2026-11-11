# Adding more libraries (diagrams, charts, whiteboards, mind maps)

The workspace is a Next.js (App Router) app whose panels open as tabs. `src/panels/extensions.ts` is the extension point:
register a component and it appears in the Tools menu and works with tiling, Layouts and persistence.

## Pattern
1. Install the package(s): `npm i <package>`.
2. Create `src/extensions/<name>/index.tsx` (a client component receiving `{ tab }`).
3. Register it:
   ```ts
   // src/panels/extensions.ts
   import dynamic from "next/dynamic"
   whiteboard: { title: "Whiteboard", component: dynamic(() => import("@/extensions/whiteboard"), { ssr: false }), menu: "tools" },
   ```
4. Persist its data per tab in `tab.props` (use `useStore().updateTab`) or in its own store, like `src/editors/storage/*`.

## Rules that matter in Next.js
* **Always `ssr: false`** for libraries that touch `window`, `document`, canvas or WebGL (all of the ones below).
* Import library CSS in the extension module (global CSS may be imported from any client component in the App Router).
* Large packages: load them only inside the extension (dynamic import) so they do not enlarge the main bundle.
* ESM-only packages that fail to resolve: add them to `transpilePackages` in `next.config.ts`.
* Web workers / WASM: keep them inside the dynamically imported module; check the library's Next.js notes.
* Keep the panel root `display:flex; flex:1; min-height:0` so it fills the tile (see `.sw-editor-host` in `src/editors/editors.scss`).

## Libraries you listed
| Library | Notes |
|---|---|
| tldraw, excalidraw, drawnix | Whiteboards. Client-only, import their CSS, store the document JSON in `tab.props` or an IndexedDB store. Check tldraw's licence terms for production use. |
| G6, G2, billboard.js, vega (vega-embed), d3 | Graph/chart renderers. Create inside `useEffect`, destroy on unmount, feed from `loadFactbook()` / the original-language engine (`src/orig/engine.ts`). d3 is already used by the Atlas, Timeline and Knowledge Graph. |
| markxmind / xmind, ideon, flat | Mind-map / canvas / editor sources. Wrap in a panel the same way; if the source is a full app, mount only its component, not its router. |

Send the source and I will wire each one through this pattern.
