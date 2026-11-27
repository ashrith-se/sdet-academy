# Lab contract: Stage 8 Interactive Elements, second half (elements-b)

Owner: practice-app agent. Code: `src/practice-app/labs/elements-b.ts` and `src/practice-app/public/lab-*.{html,js,css}`. Tests: `tests/practice-app/lab-elements-b.test.ts` (40 checks, real Chromium).
Base URL `http://127.0.0.1:4320`. Every page links back to `/lab.html` ("Back to labs"). No external resources. Synthetic data only.

## Rules that apply to every page

- A planted defect is switched on with the header `x-mutant: <id>` (use `test.use({ extraHTTPHeaders: { 'x-mutant': id } })`) or the cookie `mutant=<id>`.
- Each page loads `/api/flags` first and only then wires its behaviour. When it is ready it sets `data-ready="true"` on `<body>`. A test can wait for it with `await expect(page.locator('body')).toHaveAttribute('data-ready', 'true')`. Playwright's normal auto-waiting also works because controls respond once the page is ready.
- `POST /__reset` clears the workflow sessions (see lab-workflow).
- Locators: use role plus name unless a `data-testid` is listed.

## 1. Tables and grids: `/lab-tables.html`

Topic `s08-tables-grids`. Subtopics covered: static and dynamic tables; find rows by cell text and row actions; sorting, filtering, pagination; row selection and bulk actions; nested table, empty and loading states; virtualised list; verify data after operations.

Data: `GET /api/lab/people?page=1&sort=name&q=london`. 25 people, 5 per page. `sort` is a field (`name`, `city`, `role`, `age`, `id`), with a leading `-` for descending. `q` matches name, email, city and role (case-insensitive). Reply: `{ rows, page, pageSize, total, totalPages }`. The server waits about 150 ms, so the "Loading" state is real. Default order is by id: Ada Lovelace, Grace Hopper, Alan Turing, Katherine Johnson, Linus Torvalds (page 1). London has 4 people (Ada Lovelace, Alan Turing, Tim Berners-Lee, Joan Clarke).

| Control | How to find it | Healthy behaviour |
|---|---|---|
| Filter box | `getByLabel('Filter people')` | Typing reloads the table from page 1. |
| Clear filter | button "Clear filter" | Empties the filter and reloads. |
| Reload rows | button "Reload rows" | Fetches the current page again. Deleted rows come back. |
| Sort buttons | `getByRole('button', { name: 'Name', exact: true })`, also "City" and "Age" | First click is ascending, next is descending. The header `getByRole('columnheader', { name: 'Name' })` gets `aria-sort` = `ascending`, `descending` or `none`. Sorting returns to page 1. |
| Table | `getByTestId('people-table')` or `getByRole('table', { name: 'People' })` | Header row plus up to 5 data rows. |
| A row | `getByRole('row', { name: /Grace Hopper/ })` | Row name is its cell text. |
| Row checkbox | `getByRole('checkbox', { name: 'Select Grace Hopper' })` | Adds or removes the row from the selection. |
| Select all | `getByLabel('Select all rows')` | Checks every row on this page. |
| Selected count | `getByTestId('selected-count')` | Text `N selected`. |
| Edit | in the row: `getByRole('button', { name: 'Edit' })` (aria-label `Edit <name>`) | Name and City become textboxes (`getByRole('textbox', { name: 'Name' })`, `'City'`). The button becomes "Save". Save writes the new text and sets the status `Saved changes for <name>.`. |
| Delete | in the row: `getByRole('button', { name: 'Delete' })` (aria-label `Delete <name>`) | Removes that row from the page. Status: `Deleted <name>. N people on this page.` |
| Details | in the row: button "Details" / "Hide details" | Adds a nested table `getByRole('table', { name: 'Orders for <name>' })` under the row. |
| Delete selected | button "Delete selected" | Removes the selected rows. Status `Deleted N selected person.` / `people.` or `Nothing is selected.` |
| Status | `getByTestId('people-status')` (also role status) | `Loading people...`, then `Showing N of TOTAL people.` or `No people found.` |
| Empty state | `getByTestId('empty-state')` | Visible with text `No people match your filter.` only when there are no rows. |
| Paging | buttons "Previous page", "Next page"; `getByTestId('page-info')` | Text `Page N of M`. Buttons are disabled at the ends. Filter `london` gives `Page 1 of 1`. |
| Div grid | `getByRole('grid', { name: 'Product grid' })`, rows `role=row`, cells `role=gridcell` (Keyboard $40 12, Mouse $20 0, Monitor $180 3) | Clicking a cell (or Enter) selects it (`aria-selected=true`) and `getByTestId('grid-status')` reads `Selected cell: $180 (Monitor, Price)`. |
| Long list | `getByRole('list', { name: 'Long list' })`, items `role=listitem` | 1000 items, only the visible ones are in the DOM. `getByTestId('virtual-count')` reads `Drawn N of 1000 items.` Item 500 exists only after the list is scrolled (`el.scrollTop = 25 * 499`). |

Mutants:

| id | Symptom | A test must assert |
|---|---|---|
| `lab-table-sort-reversed` | Name header says `ascending` but the first row is Yukihiro Matsumoto (the Z end). | After one click on "Name", the first Name cell is `Ada Lovelace` (the data order, not only the `aria-sort` attribute). |
| `lab-table-delete-wrong-row` | Delete on Grace Hopper removes Alan Turing (the next row). The last row removes the previous row. | After deleting Grace, her row has count 0, Alan's row is still visible, and the status names Grace. |
| `lab-table-select-all-misses-last` | "Select all rows" checks every row except the last one. | `Select all rows` then `N selected` equals the row count, and the last row checkbox is checked. |

## 2. Menus and widgets: `/lab-menus.html`

Topic `s08-menus-widgets`. Subtopics covered: navigation and nested menus; hover and context menus; tooltips, accordion, tabs, carousel; expand/collapse, breadcrumbs, pagination; keyboard navigation. Also covers transient toast and progress bar.

`getByTestId('menu-choice')` shows the last choice from any menu: `You have not chosen anything yet.` then `You chose: <label>`. Choosing an item closes all menus.

| Widget | How to find it | Healthy behaviour |
|---|---|---|
| Hover menu | `getByRole('navigation', { name: 'Main menu' })`, items `getByRole('menuitem', { name: 'Products' })` | Hovering Products shows `getByRole('menu', { name: 'Products' })` with Laptops, Phones, Accessories. Hovering Accessories shows `getByRole('menu', { name: 'Accessories' })` with Cables, Chargers. Leaving the item hides the menus (they are `hidden`, not removed). Click on Products or Accessories also toggles. Home and Help are plain items. |
| Keyboard | focus the Products menuitem, then keys | ArrowDown opens the menu and focuses Laptops. Up/Down move and wrap. ArrowRight on Accessories opens its submenu and focuses Cables. ArrowLeft or Escape closes a submenu and returns focus to its parent. Left/Right on the top bar move between Home, Products, Help. Enter on an item chooses it. Tab closes menus. |
| Click menu | button "Actions" (`aria-expanded`) | Click shows `getByRole('menu', { name: 'Actions menu' })` with Rename, Duplicate, Archive. Outside click closes it. |
| Context menu | `getByTestId('context-area')`, right-click: `click({ button: 'right' })` | Shows `getByRole('menu', { name: 'Context menu' })` at the pointer with Copy, Paste, Delete. Escape closes it. |
| Tabs | `getByRole('tablist', { name: 'Account sections' })`, tabs Profile, Security, Billing | Click selects (`aria-selected=true`) and shows only its `getByRole('tabpanel')`. Panel texts: `Profile panel: your name and photo.`, `Security panel: your password and sign-in checks.`, `Billing panel: your cards and invoices.` ArrowLeft/ArrowRight move and select. |
| Accordion | buttons "What is a locator?", "What is an assertion?", "What is auto-waiting?" (`aria-expanded`) | Each opens or closes its own panel (several can be open). Example panel text: `A locator is a way to find one thing on the page.` |
| Tooltip | button "Help" | Hover or focus shows `getByRole('tooltip')` with `Saves your changes to the list.`. Leave, blur or Escape hides it. |
| Breadcrumbs | `getByRole('navigation', { name: 'Breadcrumb' })` | Links Home, Shop, Shoes. Shoes has `aria-current="page"`. |
| Pagination | `getByRole('navigation', { name: 'Pagination' })`: buttons "Previous", "Next" (use `exact: true`), "Page 1", "Page 2", "Page 3"; `getByTestId('pager-status')` | Text `Showing page N of 3`. The current page button has `aria-current="page"`. Previous is disabled on 1, Next on 3. |
| Toast | button "Save settings"; `getByTestId('toast')` (role status) | Shows `Settings saved.` and hides itself after about 3 seconds. |
| Progress | button "Start progress"; `getByRole('progressbar', { name: 'Download progress' })`; `getByTestId('progress-text')` | `aria-valuenow` goes 0 to 100 in steps of 10 every 200 ms (about 2 seconds). Text ends `Progress: 100% (done)`. |
| Carousel | `getByRole('region', { name: 'Photo carousel' })`; buttons "Previous slide", "Next slide"; `getByTestId('carousel-status')` | One slide visible. Text `Slide N of 3`. Wraps around. Slides: red fox, green frog, blue whale. |
| Stepper | list `getByRole('list', { name: 'Steps' })` (Details, Address, Review); buttons "Back", "Next step"; `getByTestId('stepper-status')` | Text `Step N of 3: <name>`. The current step has `aria-current="step"`. Back is disabled on step 1, Next step on step 3. |

Mutants:

| id | Symptom | A test must assert |
|---|---|---|
| `lab-menu-submenu-no-hover` | Hover on Products opens its menu, but hovering Accessories does not open the Accessories submenu. Click and keyboard still open it. | After hovering Accessories, `getByRole('menu', { name: 'Accessories' })` is visible (and Chargers can be clicked). |
| `lab-tabs-panel-not-switching` | The clicked tab becomes selected but the Profile panel stays visible. | After clicking Security, the visible `tabpanel` has the text `Security panel: ...`, not only `aria-selected`. |

## 3. Shadow DOM, SVG and canvas: `/lab-shadow-svg-canvas.html`

Topic `s08-advanced-shadow-svg-canvas`. Subtopics covered: Shadow DOM; SVG; canvas limitations and what to check instead.

| Part | How to find it | Healthy behaviour |
|---|---|---|
| Custom element | `getByTestId('contact-card')` (the `<contact-card>` host). It has an OPEN shadow root. Playwright locators go inside open shadow roots, so `card.getByLabel('Your name')`, `card.getByRole('button', { name: 'Greet' })` work. | Click Greet with a name `Sam`: the alert inside the card (`card.getByRole('alert')`) reads `Hello, Sam!`. With an empty name it reads `Please type your name first.` |
| Nested shadow root | `getByRole('button', { name: 'Like' })` (inside `<like-badge>`, which lives inside the card's shadow root) and `getByText('Likes: 0')` | Each click on Like adds 1: `Likes: 1`, `Likes: 2`. |
| SVG bars | `getByRole('button', { name: 'Thu: 9 sales' })` (each `<rect>` has `role=button`, `aria-label` and a `<title>`). Bars: Mon 5, Tue 8, Wed 3, Thu 9, Fri 6. Also `locator('#sales-chart rect[data-day]')` (5 bars). | Clicking a bar (or Enter) turns it red and sets `getByTestId('chart-status')` to `Selected bar: Thu (9 sales)`. |
| Canvas | `getByLabel('Colour canvas with three regions')`, 300 x 150 pixels, regions Red x 0-99, Green 100-199, Blue 200-299 | Click at a position: `canvas.click({ position: { x: 150, y: 75 } })`. `getByTestId('canvas-status')` reads `Clicked at x=150, y=75 in the Green region`. |

Honest limits: the shapes and words drawn inside the canvas are NOT in the DOM (the canvas has no children). A locator cannot read them. A test can only click at coordinates and check the text the page writes, or compare screenshots. The lesson must say this.

Mutant:

| id | Symptom | A test must assert |
|---|---|---|
| `lab-shadow-button-dead` | The Greet button inside the shadow root does nothing. | After typing a name and clicking Greet, the alert inside the card has the text `Hello, <name>!`. |

## 4. Rich text and drag and drop: `/lab-rich-drag.html`

Topic `s08-advanced-rich-text-drag`. Subtopics covered: rich-text editors and contenteditable; custom drag and drop.

| Part | How to find it | Healthy behaviour |
|---|---|---|
| Editor | `getByRole('textbox', { name: 'Note editor' })` (contenteditable). Type with `click()` then `keyboard.type(...)` (`fill` also works on contenteditable). | Empty at start. |
| Counter | `getByTestId('char-count')` | `Characters: N`, updated on every input. |
| Toolbar | buttons "Bold", "Italic", "Clear text", "Show HTML" | Bold and Italic format the selected text (select with `Control+A`). Bold wraps it in `<b>`, Italic in `<i>`. The buttons do not take focus away from the editor. Clear text empties it (`Characters: 0`). Show HTML reveals `getByTestId('html-output')` with the editor's HTML. |
| Sortable list | `getByRole('list', { name: 'Task order' })`, items Write tests, Run tests, Fix bugs, Ship it (`draggable=true`). Use `item.dragTo(otherItem)`. `getByTestId('order-text')` | Dropping on another item puts the dragged item in that item's place: dragging down lands after it, dragging up lands before it. Example: drag "Write tests" onto "Fix bugs" gives `Order: Run tests, Fix bugs, Write tests, Ship it`. |
| Drag slider (mouse events) | `getByRole('slider', { name: 'Volume' })` (`aria-valuenow`); `getByTestId('volume-text')` | Starts at 50. Use `mouse.move` to the knob centre, `mouse.down()`, `mouse.move(x + 60, y, { steps: 5 })`, `mouse.up()`. The track is 300 px wide, so 60 px gives `Volume: 70`. Arrow keys change it by 5. Scroll the knob into view first (`scrollIntoViewIfNeeded`) because it is low on the page. |
| Two-column board | regions `getByRole('region', { name: 'To do' })` and `'Done'`; headings `To do (2)` and `Done (1)` update; `getByTestId('kanban-status')` | Start: To do has "Write login test" and "Review report"; Done has "Set up project". `card.dragTo(getByRole('region', { name: 'Done' }))` moves it to the end of that column. Status: `Moved "Write login test" to Done.` |

Mutants:

| id | Symptom | A test must assert |
|---|---|---|
| `lab-rich-bold-dead` | Bold does nothing. | After selecting text and clicking Bold, the editor contains a `b` element (`editor.locator('b')`), or Show HTML contains `<b>`. |
| `lab-drag-wrong-drop` | In the sortable list, every dropped item lands at the END of the list. | Drag "Write tests" onto "Run tests": `order-text` must be `Order: Run tests, Write tests, Fix bugs, Ship it`. (Healthy result: that exact text. Mutant: `Run tests, Fix bugs, Ship it, Write tests`.) |

## 5. Dynamic content: `/lab-dynamic.html`

Topic `s08-advanced-dynamic-content`. Subtopics covered: infinite scroll and lazy loading; transient notifications; loading spinners and skeleton screens; dynamic/async content; responsive/mobile viewports; keyboard shortcuts and touch.

Data: `GET /api/lab/feed?cursor=0` returns `{ items: [{ id, title }], nextCursor }`. 10 items per call, 5 calls (items `Feed item 1` to `Feed item 50`). `nextCursor` is a string (`"10"`, `"20"`, ...) and `null` after the fifth call. A bad cursor gives status 400. The server waits about 150 ms.

| Part | How to find it | Healthy behaviour |
|---|---|---|
| Responsive nav | `getByRole('navigation', { name: 'Site' })`, links Home, About, Contact, button "Menu" (`aria-expanded`), `getByTestId('layout-mode')` | Viewport 600 px wide or more: links visible, Menu button hidden, `Layout: wide`. Below 600 px (use `page.setViewportSize`): links hidden, Menu visible, `Layout: narrow`. Clicking Menu shows the links and sets `aria-expanded=true`. |
| Daily tip (skeleton) | `getByTestId('daily-tip')` | At first it has `aria-busy="true"` and the text `Loading tip...` plus a grey skeleton bar. After about 1.2 s it reads `Tip: write one check for each thing you want to prove.` and `aria-busy="false"`. |
| Report with spinner | button "Load report"; `getByTestId('spinner')` (role status, text `Loading report...`); `getByRole('heading', { name: 'Report ready' })` and `getByTestId('report')` | The spinner shows for about 1 s, then it hides and the report shows `The report has 42 rows.` The button is disabled while loading. |
| Toast | button "Show message"; `getByTestId('toast')` | Shows `Message sent.` and hides itself after about 3 s. |
| Tap area | `getByTestId('tap-area')` (role button, name "Tap area"); `getByTestId('tap-message')` | Needs `hasTouch: true` for `locator.tap()`. A touch tap writes `Tapped with touch`. A mouse click writes `Tapped with mouse`. Enter or Space on the focused area writes `Tapped with keyboard`. |
| Keyboard shortcut | `getByLabel('Search')`, `getByTestId('shortcut-message')` | Pressing `/` (when not typing in a field) focuses Search and shows `Shortcut used: jumped to the search box.` |
| Infinite scroll | `getByRole('region', { name: 'Feed' })` (a 260 px high scroll box), list `getByRole('list', { name: 'Feed items' })`, `getByTestId('feed-count')`, `getByTestId('feed-loading')`, `getByTestId('feed-end')` | Starts with `Showing 10 items`. Scrolling the box to the bottom loads 10 more each time (`el.scrollTop = el.scrollHeight`). After 50 items `getByTestId('feed-end')` is visible with `No more items`. |
| Lazy section | `getByTestId('lazy-placeholder')` (text `Scroll down to load this section.`), heading `Lazy section loaded`, `getByTestId('lazy-content')` | The section is not loaded until the placeholder scrolls into view (`scrollIntoViewIfNeeded`). About 0.4 s later the heading appears and the placeholder hides. |

Mutant:

| id | Symptom | A test must assert |
|---|---|---|
| `lab-scroll-stops-page2` | The feed ends after 20 items: `No more items` appears too early. | After scrolling until the end text shows, `feed-count` is `Showing 50 items` and `Feed item 50` exists. |

## 6. Popup, iframe and contexts workflow: `/lab-workflow.html` (+ `/lab-pay-window.html`, `/lab-card-frame.html`)

Topic `s08-popup-iframe-context-workflow`.

Flow: main page button "Open payment window" opens a popup (`window.open`, `/lab-pay-window.html`, heading "Payment window"). The popup holds an iframe titled "Card form" (`/lab-card-frame.html`) with the label "Card number" and the button "Pay now". On success the iframe tells the popup, the popup tells the opener (`postMessage`) and closes itself. The main page then confirms with the server and shows the result.

Main page controls:
- Button "Open payment window". Status `getByTestId('payment-status')` (role status): `No payment yet.` at first, `Waiting for payment...` after the popup opens, then `Payment confirmed: ORD-1001`. If the browser blocks the popup it says so.
- Playwright: `const popupP = page.waitForEvent('popup'); await page.getByRole('button', { name: 'Open payment window' }).click(); const popup = await popupP;`
- Frame: `popup.frameLocator('iframe[title="Card form"]')`, then `getByLabel('Card number')` and `getByRole('button', { name: 'Pay now' })`.
- Valid test card: `4242 4242 4242 4242` (spaces are ignored). Any other number is declined: the frame shows an alert `The card was declined. Use the test card 4242 4242 4242 4242.` and the popup stays open. The main page stays on `Waiting for payment...`.
- After a good payment the popup closes by itself. The popup may close before a test starts waiting, so check `popup.isClosed()` or use `expect.poll(() => popup.isClosed()).toBe(true)`; do not rely only on `waitForEvent('close')`.
- Order ids: `ORD-1001` for the first payment in a session, `ORD-1002` for the next, and so on.
- Session state: the server sets a cookie `labwf` when `/lab-workflow.html` is first loaded. Confirmed payments are stored in memory per cookie. Reloading the main page in the same browser context still shows `Payment confirmed: ORD-1001`. A second browser context has its own cookie, so it starts with `No payment yet.` and its first order is also `ORD-1001`. `POST /__reset` clears all sessions.
- API (for reference): `GET /api/lab/workflow/state` gives `{ confirmed }`. `POST /api/lab/workflow/pay` with `{ card }` gives `{ orderId }` or 402. `POST /api/lab/workflow/confirm` with `{ orderId }` gives `{ confirmed }` or 409.

Mutant:

| id | Symptom | A test must assert |
|---|---|---|
| `lab-pay-no-confirm` | The popup closes after paying, but never tells the main page. | After the popup closes, `payment-status` must read `Payment confirmed: ORD-1001`. The mutant leaves it at `Waiting for payment...` (and after a reload, `No payment yet.`). |

## All mutants

`lab-table-sort-reversed`, `lab-table-delete-wrong-row`, `lab-table-select-all-misses-last`, `lab-menu-submenu-no-hover`, `lab-tabs-panel-not-switching`, `lab-shadow-button-dead`, `lab-rich-bold-dead`, `lab-drag-wrong-drop`, `lab-scroll-stops-page2`, `lab-pay-no-confirm`.

## Files

`labs/elements-b.ts` (APIs, workflow state, mutant registry); `public/lab-b-common.js`, `lab-b.css` (shared); `lab-tables.{html,js,css}`, `lab-menus.{html,js,css}`, `lab-shadow-svg-canvas.{html,js}`, `lab-rich-drag.{html,js,css}`, `lab-dynamic.{html,js,css}`, `lab-workflow.{html,js}`, `lab-pay-window.{html,js}`, `lab-card-frame.{html,js}`.
