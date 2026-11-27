# Lab contract: Elements A (Stage 8, first half)

Base URL: `http://127.0.0.1:4320`. All pages work offline, link back to `/lab.html`, and use synthetic data.
Server module: `src/practice-app/labs/elements-a.ts`. Tests: `tests/practice-app/lab-elements-a.test.ts`.

## Common rules
- Every page loads `/api/flags` first (the active mutants for the request: header `x-mutant` or cookie `mutant`). Controls are wired only after that. When the page is ready, `<body data-lab-ready="true">` is set. Wait for it: `await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' })`. In frames, each child page has its own flag.
- Result text sits in elements with `data-testid` (listed below). Most are `role="status"`. Error text sits in `p[role=alert]` (empty when there is no error).
- Mutant ids start with `lab-`. Turn one on with `extraHTTPHeaders: { 'x-mutant': id }` on the context (also covers frames and fetch).
- State is in memory only (this lab keeps none on the server) and `POST /__reset` is safe to call.
- Do not search by CSS ids in lessons unless the contract says so. Use role, label or testid.

## API
| Method and path | Behaviour |
|---|---|
| `GET /api/lab/cities?q=ber` | Waits about 150 ms. Returns `{ query, cities }`. Case-insensitive "contains" match, up to 8. `q=ber` gives `Berlin, Bern, Bergen`. Mutant `lab-autocomplete-ignores-query`: always `Amsterdam, Berlin, Bern, Bergen, Boston`. |
| `GET /api/lab/cities-by-country?country=india` | About 150 ms delay. `india`: Chennai, Delhi, Mumbai. `germany`: Berlin, Hamburg, Munich. `canada`: Calgary, Toronto, Vancouver. Other: 404 `{error}`. |
| `GET /api/lab/download/report.csv` | `Content-Disposition: attachment; filename="report.csv"`, body exactly `id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n`. Mutant `lab-download-empty`: empty body (the page also adds `?variant=empty` to the link because browser downloads do not carry the test header; the server treats that query as the same defect). |

## 1. /lab-dropdowns.html  (topic s08-dropdowns-autocomplete)
Title "Dropdowns lab", h1 "Dropdowns and autocomplete".

| Control | Find with | Healthy behaviour |
|---|---|---|
| Native select, placeholder, disabled option | `getByLabel('Favourite fruit')`. Options: placeholder "Choose a fruit" (disabled, selected), Apple=`apple`, Banana=`banana`, "Cherry (sold out)" (disabled), "Dragon fruit"=`dragon` | Change shows `fruit-result`: `You picked: Banana (value: banana)` |
| Default value | `getByLabel('Size')`; Small `s`, Medium `m` (default), Large `l` | `size-result`: `Size value: m` at start, updates on change |
| Native multiple | `getByLabel(/Toppings/)`; Cheese `cheese`, Olives `olives`, Mushrooms `mushrooms`, Onions `onions` | `toppings-result`: `Toppings: cheese, onions` (or `none`) |
| Duplicate labels | `getByLabel('Home town')`; two options labelled "Springfield" with values `springfield-il` and `springfield-mo`; plus "Shelbyville" | `hometown-result`: `Home town value: springfield-mo`. Select by index or value, not label |
| Dynamic options | button `Add a new flavour`, select `getByLabel('Flavour')` (Vanilla, Mint) | Appends "New flavour N" (value `flavour-N`); `flavour-result`: `Flavours: 3` |
| Custom dropdown | `getByRole('combobox', { name: 'Colour' })` (a button), then `getByRole('option', { name: 'Green' })` (Red, Green, Blue). Listbox is hidden until opened | Click opens (`aria-expanded=true`). Picking closes it, sets button text, `colour-result`: `Colour: Green (value: green)`, option gets `aria-selected=true` |
| Autocomplete | `getByRole('combobox', { name: 'Search for a city' })`, suggestions in `getByRole('listbox', { name: 'City suggestions' })` | Typing fetches suggestions (about 150 ms). `city-count`: `3 suggestions`. Clicking an option fills the input, hides the list, `city-result`: `Selected city: Bern`. Empty input hides the list. A late answer for old text is ignored |
| Linked dropdowns | `getByLabel('Country')` (India `india`, Germany `germany`, Canada `canada`), `getByLabel('Destination')` | Destination is disabled until a country is chosen, then loads that country's towns (about 150 ms). `cascade-result`: `Trip to: Munich, Germany`. Changing country resets it to `No destination chosen` |

Subtopics covered: native single/multiple, custom dropdown, searchable/autocomplete, async suggestions, cascading, disabled options/placeholders/defaults, select by label/value/index, verify selected value, duplicate labels, dynamic options.

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `lab-select-wrong-value` | Fruit select shows the right label but the reported value is the next option's value (Apple shows `value: banana`) | Assert the value part of `fruit-result` (or `toHaveValue`), not only the label |
| `lab-autocomplete-ignores-query` | Typing `ber` gives 5 unrelated cities including Amsterdam | Assert the suggestion list contents (all contain "ber"), not only that a list appears |

## 2. /lab-dates.html  (topic s08-calendars-date-pickers)
Title "Dates lab", h1 "Calendars and date pickers".

| Control | Find with | Healthy behaviour |
|---|---|---|
| Native inputs | `getByLabel('Birth date')` (date), `'Billing month'` (month), `'Alarm time'` (time), `'Meeting date and time'` (datetime-local). Use `fill('2024-02-29')`, `fill('2024-02')`, `fill('07:45')`, `fill('2024-02-29T07:45')` | `native-result`: `date=2024-02-29; month=; time=07:45; datetime=` (values always ISO) |
| Custom date picker | `getByRole('group', { name: 'Date picker' })`. Inside: buttons `Previous month`, `Next month`, selects `getByLabel('Month')` (January..December, option label), `getByLabel('Year')` (2024, 2025, 2026), title `cal-single-title` (`February 2024`), day buttons named like `29 February 2024` (use exact name; `1 February 2024` also matches `11 ...` without `exact`) | Opens on February 2024. Allowed dates: 2024-01-10 to 2026-12-31 (others disabled). Blackout (disabled): 2024-02-14, 2025-12-25, 2026-01-01. Previous disabled at Jan 2024, Next disabled at Dec 2026. Clicking a day sets `aria-pressed=true` and `picked-date`: `Selected date: 2024-02-29`, `picked-long`: `Long form: Thursday, 29 February 2024`. `days-in-month`: `Days in February 2024: 29` (updates when you navigate; Feb 2025 has 28) |
| Range picker | `getByRole('group', { name: 'Range picker' })`, same inner controls, title `cal-range-title`. Button `Clear range` | Opens on March 2024, no blackouts. First click: `range-result` = `Start: 2024-03-10 (choose an end day)`. Second click: `Range: 2024-03-10 to 2024-03-14 (5 days)` (end before start swaps them). Third click starts a new range. Days between get class `in-range` |
| Time slots | radios `getByLabel('09:30')`, group legend "Appointment time"; `10:00 (taken)` is disabled | `slot-result`: `Slot: 09:30`. When a date was also picked in the Date picker, `booking-result`: `Booking: 2025-12-31 at 09:30` |

Subtopics covered: native date/month/time, custom picker and range picker, month/year navigation, blackout and min/max, formats (ISO vs long form), leap year and month length, time slots/date-time, verify the selected value.

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `lab-date-off-by-one` | Clicking 29 February 2024 shows `2024-02-28` (picker only, not the range picker) | Assert the text of `picked-date`, not just that the click worked |
| `lab-date-blackout-selectable` | `14 February 2024` is enabled and can be selected | Assert the blackout day `toBeDisabled()` and that clicking is not possible |

## 3. /lab-frames.html  (topic s08-frames-iframes) plus /lab-frame-child.html and /lab-frame-nested.html
Title "Frames lab", h1 "Frames and iframes". The child pages are loaded in frames; they have their own `data-lab-ready`.

| Part | Find with | Healthy behaviour |
|---|---|---|
| Main frame | button `Main page button` | `main-result`: `Main button clicked` |
| Form in a frame | `page.frameLocator('iframe[title="Profile frame"]')` (or `getByTitle`). Inside: h1 "Profile frame page", `getByLabel('Nickname')`, button `Save nickname` | Submitting shows `save-result` (testid, inside the frame): `Saved nickname: Sam` |
| Nested frames (2 levels) | `frameLocator('iframe[title="Outer frame"]').frameLocator('iframe[title="Inner frame"]')`. Outer h1 "Outer frame page"; inner h1 "Inner frame page", button `Reveal secret` | `secret-result` (in inner frame): `Secret code: 4242` |
| Late frame | `iframe[title="Late frame"]` is added about 800 ms after the page is ready. Before that `late-note` says `The late frame is not here yet.`, after: `The late frame has arrived.` Inside: h1 "Late frame page", button `Say hello` | `hello-result`: `Hello from the late frame`. Wait for the iframe (locator auto-wait), do not sleep |
| Same-looking buttons | `iframe[title="Frame A"]` and `iframe[title="Frame B"]`, each with a button `Send` and `send-result` | Clicking Send in B shows `Sent from frame B` inside B only, and the main page `message-log` becomes `Last message: sent from frame B`. A stays empty. `page.getByRole('button', {name:'Send'})` finds nothing on the main page: the button is only inside the frames |
| Cross-origin note | text paragraph under "Frames from other websites" | Explains the concept. All frames here are same-origin |

Subtopics covered: main vs child frame, frameLocator, interact/assert in frames, nested iframes, attach timing and waiting, cross-origin (conceptual note), wrong-frame diagnosis.

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `lab-frame-save-never-confirms` | After `Save nickname`, `save-result` stays empty | Assert the confirmation text inside the frame (do not assert only that the click worked) |
| `lab-frame-nested-wrong-secret` | Inner frame shows `Secret code: 0000` | Assert the exact secret text in the inner frame |

## 4. /lab-dialogs.html  (topic s08-dialogs-modals-tabs) plus /lab-popup.html
Main title "Dialogs lab", h1 "Dialogs, modals and tabs". Popup title "Popup page", h1 "Popup page".

| Control | Find with | Healthy behaviour |
|---|---|---|
| Alert | button `Show alert` | Opens `alert` with message `Hello from the alert`. After it closes, `dialog-result`: `Alert closed` |
| Confirm | button `Delete report.txt` | `confirm` message `Delete report.txt?`. Accept: `file-state` becomes `report.txt deleted`, `dialog-result`: `Deleted report.txt`. Dismiss: `dialog-result`: `Delete cancelled`, `file-state` stays `report.txt exists` |
| Prompt | button `Ask my name` | `prompt` message `What is your name?`, default `Guest`. Accept with text: `Hello, Ada`. Dismiss or empty: `No name given` |
| Page modal | button `Open settings modal`; `getByRole('dialog', { name: 'Settings' })`; overlay `data-testid=overlay`; `getByLabel('Email for updates')`; buttons `Save settings`, `Cancel`; error in the modal `getByRole('alert')` | Opening shows modal and overlay (overlay covers the page). Empty save: alert `Email is required`. Bad email: `Enter a valid email address`. Valid: modal hides and `modal-result`: `Settings saved for: sam@example.test`. `Cancel` and Escape close it without saving |
| Native dialog | button `Open help dialog`; `getByRole('dialog', { name: 'Help' })`; button `Close` | `native-result`: `Help dialog open` / `Help dialog closed` |
| Popup window | button `Open popup window` (`window.open('/lab-popup.html?from=button')`) | Fires the `popup` event. Popup `popup-source`: `Opened from: button` |
| New tab | link `Open in new tab` (`target=_blank`, `?from=link`) | New page in the same context. `popup-source`: `Opened from: link` |
| Which page is which | main: title `Dialogs lab`; popup: title `Popup page`, heading `Popup page` | Assert title/heading on the right page object |

Dialog handler note: register `page.on('dialog')` or `page.once('dialog')` before the click that opens the dialog. Playwright dismisses dialogs by itself when no handler exists, so a confirm would be cancelled.

Subtopics covered: alert/confirm/prompt and dialog events, custom modal with overlay, validation and confirmation, popup and new tab, correct-page assertions.

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `lab-confirm-cancel-still-deletes` | Dismissing the confirm still deletes (`Deleted report.txt`) | Dismiss the dialog, then assert `Delete cancelled` and `report.txt exists` |
| `lab-modal-empty-email-saves` | Saving with an empty email closes the modal and says saved | Save empty and assert the `Email is required` alert and that the modal stays open |

## 5. /lab-forms.html  (topic s08-forms-inputs)
Title "Forms lab", h1 "Forms and input controls". One form (`novalidate`, name "Profile form"); the browser does not block submit, the page validates.

| Control | Find with | Notes |
|---|---|---|
| Full name (required) | `getByLabel('Full name')` | Error `p[role=alert]#err-name`: `Full name is required` |
| Email (required) | `getByLabel('Email address')` | `#err-email`: `Email is required` or `Enter a valid email address` |
| Password (required, min 8) | `getByLabel('Password')` | `#err-password`: `Password is required` or `Password must be at least 8 characters` |
| Age (optional number 0 to 120) | `getByLabel('Age (optional)')` | `#err-age`: `Age must be between 0 and 120` |
| Phone (optional tel) | `getByLabel('Phone (optional)')` | |
| Nickname (label and placeholder) | `getByLabel('Nickname')` or `getByPlaceholder('For example: Sam')` | |
| Search | `getByRole('searchbox', { name: 'Search help topics' })` | |
| Message textarea | `getByLabel('Message')` | |
| Disabled / read only | `getByLabel('Account ID (cannot change)')` (disabled, `ACC-001`), `getByLabel('Username (read only)')` (readonly, `sam_test`) | Not included in the result |
| Interests checkboxes | `getByLabel('Music')`, `'Sports'`, `'Coding'` (group legend "Interests") | none ticked by default |
| Contact radios | `getByRole('radio', { name: 'Email' })` (default), `'Phone'`, `'No contact'` | |
| Toggle switch | `getByRole('switch', { name: 'Email notifications' })` | `aria-checked` false at start; `toBeChecked()` works |
| Range slider | `getByLabel(/Volume/)` (0 to 10, default 5) | `fill('8')`; `volume-out` shows the value |
| Date, time, colour | `getByLabel('Start date')`, `'Start time'`, `'Favourite colour'` (default `#3366cc`) | `fill('2024-02-29')`, `fill('09:15')`, `fill('#ff0000')` |
| Contenteditable | `getByRole('textbox', { name: 'Short bio' })` | `fill('text')` works |
| Submit / Reset | buttons `Submit form`, `Reset form` | |

Healthy submit with errors: `form-result` says `Form has errors. Nothing was submitted.` and each bad field has its alert text. Valid submit: `form-result` (`data-testid=form-result`) contains `Form submitted` and one list line per field, exactly: `Full name: ...`, `Email: ...`, `Age: ...` (`not given` when empty), `Phone`, `Nickname`, `Search`, `Message`, `Interests: music, coding` (or `none`), `Contact: email|phone|none`, `Notifications: on|off`, `Volume: 8`, `Start date`, `Start time`, `Colour: #ff0000`, `Bio`. Errors clear on the next submit. Reset clears all fields, errors, bio, switch, and the result back to `Nothing submitted yet`.

Subtopics covered: text/email/password/number/tel/textarea/search, labels vs placeholders, checkbox groups, radios, toggles, sliders, date/time/colour, contenteditable, required/optional and inline errors, disabled/readonly, submit/reset and keyboard use (Tab order follows the page; Enter in a text field submits).

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `lab-form-required-not-enforced` | Empty Full name submits fine (`Form submitted`, no error) | Submit with name empty and assert the error `Full name is required` |
| `lab-form-checkbox-last-dropped` | With Music and Coding ticked, result says `Interests: music` | Assert the whole `Interests:` line in the result |

## 6. /lab-files.html  (topic s08-file-operations)
Title "Files lab", h1 "File upload, download and drag and drop".

| Control | Find with | Healthy behaviour |
|---|---|---|
| Single upload | `getByLabel('Choose one file')` (`accept=.txt,.csv,.png`), list `single-list`, error `single-error` | `setInputFiles` shows `notes.txt (100 bytes)` as a list item. Over 20 KB (20480 bytes is allowed, 20481 is not): error `too-big.txt: file is too large. The limit is 20 KB.` Wrong type: `virus.exe: file type not allowed. Use .txt, .csv or .png.` Each selection replaces the previous list |
| Multiple upload | `getByLabel('Choose several files')` (`multiple`, no `accept`), list `multi-list`, error `multi-error` | Valid files are listed as `name (N bytes)` in order; invalid ones add messages to `multi-error` (joined by spaces) |
| Download link | `getByRole('link', { name: 'Download report (CSV)' })` | `waitForEvent('download')`: suggested name `report.csv`, content `id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n`. `download-result`: `Download started: report.csv` |
| Button download | button `Create and download notes` | Download `notes.txt`, content `Notes from the practice app\nLine two\n`. `download-result`: `Download started: notes.txt` |
| Drop zone | `getByTestId('drop-zone')` (group "File drop zone") | Dispatch `dragover` and `drop` with a `DataTransfer` holding files. `drop-result`: `Dropped: dropped.txt, second.csv`. See `tests/practice-app/lab-elements-a.test.ts` for the `evaluateHandle` + `dispatchEvent('drop', { dataTransfer })` pattern |

Subtopics covered: single/multiple upload, file chooser (`waitForEvent('filechooser')` works because the inputs are real file inputs), download event/filename/content, drag and drop, type and size validation, cleanup (the test deletes nothing: Playwright removes its own temp downloads when the context closes).

Mutants:
| id | Symptom | A test must |
|---|---|---|
| `lab-upload-accepts-exe` | `virus.exe` is listed as accepted, with no error | Upload an `.exe` and assert the type error and an empty accepted list |
| `lab-download-empty` | `report.csv` downloads with 0 bytes | Read the downloaded file and assert its content, not only the filename |
