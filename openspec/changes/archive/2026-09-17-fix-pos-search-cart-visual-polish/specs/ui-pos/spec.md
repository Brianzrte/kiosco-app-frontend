## ADDED Requirements

### Requirement: Scan and search entry fields start at the same vertical position
On viewports at or above the `lg` breakpoint, where the scan-by-barcode
field and the search-by-name field sit side by side, the search field's
label SHALL fit on a single line so both fields' inputs start at the same
vertical position. This SHALL NOT change the column proportions of the
entry grid or the font size of either label.

#### Scenario: Search input aligns with the barcode input at 1366px
- **WHEN** a cashier opens Ventas at 1366×768 or another viewport at or above the `lg` breakpoint
- **THEN** the search-by-name input starts at the same vertical position as the barcode input, with neither label wrapping to a second line

#### Scenario: Label wrap under the `lg` breakpoint is unaffected
- **WHEN** the entry fields stack into a single column below the `lg` breakpoint
- **THEN** each label continues to wrap normally within its own full-width column, since there is no side-by-side alignment to preserve

### Requirement: Search results dropdown spans the full entry width
The search-results dropdown SHALL span the full width of the box that
contains both entry fields (the barcode column, the gap, and the
search-by-name column), instead of only the width of the search field's own
column. It MAY visually overlap the barcode field's area while open. This
requirement changes only the dropdown's width and anchor point; it does not
change the "Search results do not reflow the POS" requirement, which keeps
governing its overlay behavior and keyboard interaction.

#### Scenario: Dropdown spans both entry columns at 1366px
- **WHEN** the cashier types a search term at 1366×768 and results appear
- **THEN** the dropdown's width matches the full width of the box containing both entry fields, not just the search field's column

#### Scenario: Dropdown may overlap the barcode field while open
- **WHEN** the widened dropdown is open
- **THEN** it is allowed to visually overlap the barcode field's area, and closing the dropdown (by selection, Escape, or clicking away) restores the barcode field's full visibility

#### Scenario: Long product names still truncate as a safety net
- **WHEN** a product name is long enough to exceed the widened dropdown's available width
- **THEN** the name still truncates instead of overflowing or wrapping

## MODIFIED Requirements

### Requirement: Entry status region shows one prioritized message without reflow
The area beneath the scan and search inputs SHALL reserve a fixed height of `2rem`, even when it has no text, so showing or clearing a one-line message does not change the layout position of the cart or other POS regions. One-line informational and error messages SHALL use that same outer height. It SHALL show at most one message at a time, chosen by this priority from highest to lowest: an unknown-barcode error, an inactive-product error, a stock-limit message, a search-catalog loading error, then a search-status message (searching, or no match). A lower-priority message SHALL NOT be shown while a higher-priority one is active.

#### Scenario: Unknown barcode outranks a stale search message
- **WHEN** an unknown-barcode error and a search-status message are both pending at once
- **THEN** only the unknown-barcode error is shown

#### Scenario: Stock-limit message outranks the search catalog error
- **WHEN** a stock-limit message and a search-catalog loading error are both pending at once
- **THEN** only the stock-limit message is shown

#### Scenario: Showing or clearing an entry message preserves the cart position
- **WHEN** the entry status region changes between empty and a one-line search or barcode message
- **THEN** the cart and other POS regions remain in the same layout position

#### Scenario: The empty state reserves only one line's worth of space
- **WHEN** no entry status message is pending
- **THEN** the reserved height beneath the entry fields is no taller than what one line of message text needs, not the larger fixed height used before this requirement changed

### Requirement: Cart list scrolls within its own container
When the cart's line list grows taller than the space available to it, the list SHALL scroll within its own container instead of pushing the rest of the screen down. Adding or incrementing a line SHALL bring that line into view within the cart's own scroll container. The container's fixed maximum height SHALL be `29rem`, calibrated in a real browser window at 1366×768 with a mix of unit-based and weighable lines.

#### Scenario: A long cart scrolls internally
- **WHEN** the cart has more lines than fit in the available height
- **THEN** the line list scrolls within its own container and the rest of the screen layout does not shift

#### Scenario: Adding a line scrolls it into view
- **WHEN** a new line is added or an existing line is incremented while the cart list is scrolled away from it
- **THEN** the affected line is brought into view within the cart's own scroll container

#### Scenario: Internal scroll activates reliably at 1366×768 with mixed line types
- **WHEN** the cart holds a mix of unit-based and weighable lines that together exceed the container's maximum height, viewed in a real browser window at 1366×768
- **THEN** the cart's own container scrolls internally before the surrounding page needs to scroll

### Requirement: Cart summary shows lines and real quantity sold
The cart-level summary text SHALL render at a font size drawn from a shared, reusable typography token rather than a size hardcoded per component. At the `xl` breakpoint and above, each cart line's product name, unit price, quantity, and subtotal SHALL render at `text-xs` for the calibrated 1366×768 POS layout; below `xl`, those line fields SHALL use the shared operational typography token. This requirement does not change the amount, unit-count, or weight information a line or the summary already shows — only the font size used to render it.

#### Scenario: Multiple units of one product show the real unit count
- **WHEN** the cashier adds the same unit-based product more than once
- **THEN** the summary shows 1 line and 3 units, not just "1 producto"

#### Scenario: A weighable line shows its weight in the summary
- **WHEN** the cart contains a `pesable` line with a weight entered
- **THEN** the summary includes the total weight in kilograms for weighed lines, shown separately from the unit count

#### Scenario: Cart line text is compact on the calibrated desktop layout
- **WHEN** a cart line is rendered at the `xl` breakpoint or wider
- **THEN** its product name, unit price, quantity, and subtotal use `text-xs`, while the cart-level summary continues to use the shared typography token

#### Scenario: The empty-cart message is unaffected
- **WHEN** the cart is empty and its empty-state message is shown
- **THEN** that message keeps its existing font size, unchanged by the token introduced for cart lines

### MODIFIED Requirement: Cart editing
The cart SHALL allow changing a line's quantity (for `unitario` products) or weight (for `pesable` products, in kilograms with up to 3 decimals) and removing a line before confirmation. Each line's effective price SHALL be its edited real price when one was entered, or its calculated price otherwise (`unit_price × quantity` for `unitario`; `peso × price_per_kg` rounded to 2 decimals for `pesable`). The running total SHALL be the decimal-safe sum of every line's effective price (never floating point on price strings) and SHALL be displayed at all times. Each `pesable` line SHALL carry its own weight-validation error independently of every other line. A weighable line with no weight entered, or an invalid weight, SHALL show no valid subtotal and SHALL be excluded from the running total while invalid. Its validation error SHALL be shown immediately below its owning cart line, with an accessible association to the weight field, rather than in the scan-error region.

#### Scenario: Invalid weight feedback stays with its cart line
- **WHEN** a cashier enters an invalid weight for a weighable product
- **THEN** its validation message appears below that product's cart line and remains associated with its weight input
