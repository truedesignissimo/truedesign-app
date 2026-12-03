# Configuratore 3D — Linea

Approved scope: twelve CAD variants, straight compositions with shared sides,
independent frame/door/boundary finishes, nineteen RAL swatches and oak doors,
live indicative prices, local persistence, undo/redo and configuration PDF.

## Updated user requirements

- `/apps/configuratore-3d` is the product index; currently it lists Linea.
- `/apps/configuratore-3d/linea` is the direct product configurator.
- The product index is driven by `products.ts`. Product configurators keep
  their own direct URL and a return link to the index. The middleware still
  authorizes the root app entry for all nested product routes.
- The module catalog sits immediately below the 3D, in the same column.
  Its previews are static front elevation SVGs, all using RAL 6021; they are
  not 3D thumbnails. Newly inserted modules start with this single finish.
- Native drag/drop and touch pointer dragging insert catalog modules at the
  scene drop location. Click and keyboard activation append a module.
- "La tua composizione" is the final section after the workspace.
- No slogans. Prices in both the UI and PDF are list prices excluding VAT.
- Studio render uses RoomEnvironment reflections, matte lacquer, a small
  clearcoat layer, soft variance shadows and contact shadows.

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

Files stay inside this app except package.json/package-lock.json (Three.js).
Catalog registration SQL is supplied alongside the app; do not change DB schema.
Publication uses selective commits because the checkout contains unrelated work.

## Verification and release notes

- `npx vitest run src/app/apps/configuratore-3d/domain.test.ts`
- `npx tsc --noEmit`
- `npm run build` requires the existing platform's Supabase public environment
  variables because another app initializes Supabase during prerender. Compilation
  was verified with non-production placeholder URL/key, without contacting Supabase.
- Browser QA: desktop 1440x1080 and mobile 390x844, no horizontal page overflow;
  wood doors, independently colored shared side, tall locker insertion/reordering,
  camera presets, local restore and actual PDF download verified.
- CAD reflection transforms reverse triangle winding; regression tests check
  positive signed volumes of the mirrored side meshes.
- The 19 palette colors are sampled from the supplied image. Oak grain is a
  procedural visual approximation. All other product geometry comes from Rhino.
- Meshes are lazy-loaded through the authenticated app route; no raw CAD file is
  exposed. For a changed mesh asset, increment the viewer's mesh URL version.
- PDF uses the official logo, a perspective image, vector front elevation, and
  paginated module/finish/price schedules. Its built-in Helvetica is used for
  dependable PDF export; the app itself uses the existing Suisse web fonts.
- Demo configuration is browser-local, capped at 20 modules. Undo/redo stores
  up to 50 editing states; boundary finishes stay with composition positions
  when modules are reordered.
- Catalog SQL: `dashboard-record.sql` registers the internal app without schema
  changes. It has NOT been executed. No production publication or assignment
  checks are claimed: Supabase environment credentials are absent in this checkout.
- A separate temporary Next harness at `/tmp/linea-preview.LUfDRx` was used for
  local QA without weakening the platform middleware. It serves the app at
  `http://localhost:3001/apps/configuratore-3d` while its dev process runs.
