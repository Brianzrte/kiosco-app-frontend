## 1. Typography token foundation

- [x] 1.1 Add a minimal `--text-operational-body` token (14px) to the `@theme` block in `src/app/globals.css`, next to the existing `--text-workspace-title`/`--text-workspace-kpi` tokens, with a comment stating its scope is limited to this change (cart lines + POS search inputs) and that `refactor-erp-pos-visual-system` may reconcile/replace it later — inspection: token exists, value is `0.875rem`, does not rename or remove an existing token.
- [x] 1.2 Confirm no other component currently references a name that would collide with the new token — inspection: `grep` for the chosen token name across `src/`.

## 2. `ScanOmnibox.tsx` — label copy and alignment

- [x] 2.1 Replace the search field's label copy with "Buscá por nombre" (keeping the "(F3)" badge unchanged) at `ScanOmnibox.tsx:87-89` — inspection: copy matches exactly, badge markup untouched.
- [ ] 2.2 Manual verification: at 1366×768 (and at the `lg` breakpoint boundary), confirm the new label renders on a single line and the search input starts at the same vertical position as the barcode input — manual, DevTools responsive mode at 1366×768.
- [ ] 2.3 Manual verification: below the `lg` breakpoint, confirm the entry fields still stack into a single column and each label wraps normally within its own column — manual, at 320px and at a mid-size mobile/tablet width.

## 3. `ScanOmnibox.tsx` — search results dropdown width

- [x] 3.1 Move the search-results `<ul id="pos-search-results">` (`ScanOmnibox.tsx:120-186`) so it anchors to the grid container that wraps both entry fields (`ScanOmnibox.tsx:61`) instead of the `<div className="relative">` that wraps only the search field (`ScanOmnibox.tsx:81`), keeping its `absolute`/overlay positioning so it does not reflow the cart or other POS regions — inspection: dropdown markup is now a sibling positioned relative to the shared grid wrapper.
- [ ] 3.2 Manual verification: at 1366×768, type a search term with results and confirm the dropdown spans the full width of the box containing both entry fields, and may visually overlap the barcode field while open — manual, DevTools at 1366×768.
- [ ] 3.3 Manual verification: confirm existing keyboard behavior (ArrowUp/ArrowDown/Enter/Escape, `role="combobox"`/`aria-expanded`/`aria-activedescendant`) is unchanged after the anchor change — manual, keyboard-only pass.
- [ ] 3.4 Manual verification: confirm a long product name still truncates inside the widened dropdown instead of overflowing or wrapping — manual, with a seeded/test product with a long name.

## 4. `ScanOmnibox.tsx` — entry status region height

- [x] 4.1 Reduce the fixed reserved height of the entry status wrapper (`ScanOmnibox.tsx:190`, currently `min-h-12`/3rem) to the minimum needed for one line of `text-sm` message text plus its existing message padding, while keeping the height reserved unconditionally (present whether or not `entryStatusMessage` has a value) so the no-reflow guarantee is preserved — inspection: wrapper's reserved height is smaller than before and is not conditionally applied.
- [ ] 4.2 Manual verification: toggle between no message, a non-error status message, and an error message (`role="alert"`) and confirm the cart and rest of the POS never shift position — manual, at 1366×768.
- [ ] 4.3 Manual verification: at 1366×768 with the label fix (2.x) and the reduced reserved height (4.1) both applied, confirm the search column's combined label+input+status block is no taller than the scan column's — manual, DevTools at 1366×768.

## 5. `CartLines.tsx` — typography and scroll height

- [x] 5.1 Apply the `--text-operational-body` token (task 1.1) to the product-name text at `CartLines.tsx:180`, replacing its implicit default body size — inspection: the class/style used resolves to the new token, not a hardcoded Tailwind size class.
- [ ] 5.2 Manual verification: compare the cart's product-name text size side by side with the sidebar's nav-item labels (`Nav.tsx:176`) and confirm they visually match — manual, at 1366×768 and at a narrow mobile width (≥320px).
- [ ] 5.3 Confirm the cart's `EmptyState` message (`PosView.tsx:864`) keeps its current font size and is not affected by the new token — inspection: `EmptyState` is unchanged and the new token is applied only to `CartLines` product names. Manual visual check pending.
- [x] 5.4 Change `max-h-[28rem]` to `max-h-[22rem]` at `CartLines.tsx:58` as the starting estimate — inspection: class value updated.
- [ ] 5.5 Manual verification: in a real (non-maximized-assumption) browser window sized to 1366×768, add enough cart lines mixing unit-based and weighable products to exceed the container height, and confirm the cart's own list scrolls internally (not the whole page) before the page needs to scroll — manual, DevTools device toolbar AND, if available, an actual 1366×768 external/virtual display, per design.md Decisión 7 and Risk section. If the measured available height differs meaningfully from the `22rem` estimate, adjust the value in this same task and note the final value used.
- [ ] 5.6 Manual verification: with the cart scrolled away from the top, add or increment a line and confirm it scrolls into view within the cart's own container (existing `flash` scroll-into-view behavior) — manual, at 1366×768.
- [x] 5.7 Apply `--text-operational-body` to the cart-level summary beside the total in `CheckoutPanel.tsx`, preserving its text content, state, and non-typographic styles — inspection: the summary class resolves through the shared token rather than `text-sm`.

## 6. `ScanOmnibox.tsx` — input font size

- [x] 6.1 Add an explicit `text-base` (16px) class to the search-by-name input, matching the barcode input's existing explicit `text-base` (`ScanOmnibox.tsx:76`), so both inputs declare the same floor explicitly instead of one inheriting it implicitly — inspection: both inputs declare `text-base` in their className.
- [x] 6.2 Confirm no input in this component drops below 16px — inspection: no `text-sm`/`text-xs` applied to either `<input>` element.

## 7. `PosView.tsx` — composition check

- [ ] 7.1 After tasks 2–6, check whether the `Card` wrapping `ScanOmnibox` (`PosView.tsx:840`) or the cart section (`PosView.tsx:862-891`) needs any wrapper-level adjustment (e.g. padding) to keep the alignment and spacing intended by this change — inspection plus manual visual check; only touch `PosView.tsx` if a concrete misalignment is found.

## 8. Responsive and accessibility verification

- [ ] 8.1 Manual verification: from 320px up through 1366px, confirm the entry grid, dropdown, and cart remain usable and legible, with no regression in the stacked (single-column) layout below the `lg` breakpoint — manual, DevTools responsive mode at 320px, 375px, 768px, 1024px, 1366px.
- [ ] 8.2 Manual verification: confirm focus order, visible focus, and `autoFocus`/`F3` behavior for the scan and search inputs are unchanged — manual, keyboard-only pass.
- [ ] 8.3 Manual verification: confirm the cart's `role="group"` per-line accessible names and the combobox's `aria-*` attributes are unchanged after the layout adjustments — manual, inspect rendered DOM attributes.

## 9. Automated checks

- [ ] 9.1 Run `npm run lint` and fix any findings introduced by this change.
- [ ] 9.2 Run `npm test` as a safety net (no new automated tests are expected: every change in this plan is CSS/layout/copy, not pure logic testable under Vitest's `node` environment).

## 10. Sync and archive (requires explicit user decision — do not execute unprompted)

- [ ] 10.1 Once implementation and manual verification are complete and approved, sync the modified `ui-pos` requirements into `openspec/specs/ui-pos/spec.md` — only on explicit user request.
- [ ] 10.2 Archive this change once synced and merged — only on explicit user request.
