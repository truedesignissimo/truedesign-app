# Configuratore 3D — Linea

Approved scope: twelve CAD variants, straight compositions with shared sides,
global frame/side finishes and optional local door overrides, nineteen True
swatches plus 215 digital RAL Classic entries, list prices excluding VAT,
local persistence, undo/redo, dimensioned PDF and 3DM export.

## Updated user requirements

- `/apps/configuratore-3d` is the product index; currently it lists Linea.
- `/apps/configuratore-3d/linea` is the direct product configurator.
- The product index is driven by `products.ts`. Product configurators keep
  their own direct URL and a return link to the index. The middleware still
  authorizes the root app entry for all nested product routes.
- The module catalog sits immediately below the 3D, in the same column.
  Its previews are static front elevation SVGs, all using RAL 6021; they are
  not 3D thumbnails. Names are centered; depth is omitted from this rail.
  New modules inherit the current global finishes. Copies preserve door overrides.
- Mouse/touch pointer dragging inserts catalog modules at the
  scene drop location. Click and keyboard activation append a module.
- "La tua composizione" is the final section: colored elevations on a technical
  grid, module widths/heights, overall dimensions, pointer/keyboard reordering,
  insertion gaps, removal and undo. Click in 2D/3D opens quick editing.
- No slogans. Prices in both the UI and PDF are list prices excluding VAT.
- Studio render uses neutral product tone mapping, neutral softbox/environment
  lighting, matte micro-textured lacquer without clearcoat, irregular oak grain,
  variance/contact shadows, screen-space ambient occlusion and slower orbit
  controls. The lens is fixed at 70 mm; the postprocessing output applies sRGB
  and neutral tone mapping once, preserving color management.
- Rounded panels follow the reference's 24 px radius; footer is centered True Design.
- Two direct header buttons: PDF and 3DM. No download menu, GLB or device-save label.
- The app-owned HSV spectrum has Cancel and OK; only OK applies the nearest RAL.
  Escape/outside click cancel, including within the quick-edit dialog.
- RAL data: `ral-colors` 1.0.1, https://github.com/ieskudero/ral-colors (MIT,
  attribution in data/RAL-LICENSE.txt). Closest digital match uses CIELAB Delta E
  1976. True's supplied 19 swatches override matching entries consistently.
- Tone-on-tone chooses a nearby shade with a visible lightness difference and
  applies two colors to frames/doors and all sides in one undoable transaction.

Implementation sequence:
- [x] Extract cached render meshes from the supplied Rhino 7 file, preserving
  original component geometry, millimetres and separate side/door/hardware roles.
- [x] Define catalog and pure composition rules; verify prices, 19 mm shared
  sides, mixed heights and finish persistence with domain tests.
- [x] Implement Three.js viewer with orbit, picking, preset cameras, shadows,
  selectable boundaries and lifecycle cleanup.
- [x] Build responsive Suisse interface, module catalog, finishes, ordering,
  local restore, undo/redo and PDF export using existing jsPDF.
- [x] Typecheck/build, domain tests, desktop/mobile browser checks and PDF review.

Files stay inside this app except dependency manifests (Three.js, rhino3dm) and
Next server external/tracing configuration for Rhino's server-only WASM engine.
Catalog registration SQL is supplied alongside the app; do not change DB schema.
Publication uses selective commits because the checkout contains unrelated work.

## Verification and release notes

- `npx vitest run src/app/apps/configuratore-3d/domain.test.ts`
- `npx tsc --noEmit`
- `npm run build` requires the existing platform's Supabase public environment
  variables because another app initializes Supabase during prerender. Compilation
  was verified with non-production placeholder URL/key, without contacting Supabase.
- Browser QA: desktop 1440x1100 and mobile 390x844; pointer catalog insertion,
  2D reordering, quick editing from both views, local door override, duplication,
  removal, tone-on-tone, custom RAL and real PDF/3DM downloads verified.
- CAD reflection transforms reverse triangle winding; regression tests check
  positive signed volumes of the mirrored side meshes.
- The 19 palette colors are sampled from the supplied image. Oak grain is a
  procedural visual approximation. All other product geometry comes from Rhino.
- Meshes are lazy-loaded through the app route with the catalog's public access.
  For a changed mesh asset, increment the viewer's mesh URL version.
- PDF uses the official logo, a white technical axonometry of CAD panel bounds,
  dimensioned colored elevations and plans (six modules per detail sheet), a
  perspective image, and paginated module/finish/price schedules. Helvetica is used for
  dependable PDF export; the app itself uses the existing Suisse web fonts.
- Demo configuration is browser-local, capped at 20 modules. Undo/redo stores
  up to 50 editing states; boundary finishes stay with composition positions
  when modules are reordered.
- 3DM uses official McNeel rhino3dm 8.35, millimetres, Z-up, named individual
  CAD meshes and object colors. It is not a NURBS/STEP production file. Duplicate
  shared sides are omitted; part IDs are preserved. Reopening a real download
  confirmed 97 parts and 5345 mm width.
- The app catalog was registered as public and active in the preceding release;
  publication checks must reverify the registry and assignments after deployment.
- A separate temporary Next harness at `/tmp/linea-preview.LUfDRx` was used for
  local QA without weakening the platform middleware. It serves the app at
  `http://localhost:3001/apps/configuratore-3d` while its dev process runs.
