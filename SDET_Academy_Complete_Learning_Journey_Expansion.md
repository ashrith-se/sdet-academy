# SDET Academy — Complete Learning Journey Expansion
## Beginner foundations, JavaScript, TypeScript, Playwright, UI elements, API testing, network mocking and skill mastery

**Purpose:** Add this scope to the existing Playwright Hands-On Academy. It is an additive brief, not a replacement for the original `Playwright_Hands_On_Academy_Claude_Code_Master_Brief.md`.

> **Claude Code: read both documents and inspect the repository before changing anything.** Preserve working features, routes, curriculum, code, styling and learner progress. Extend existing patterns; do not rebuild unnecessarily or silently remove earlier scope.

## 1. North-star outcome

The academy must take a learner from absolute beginner to capable, practical, interview-ready SDET / Playwright automation engineer. Start with “What is a terminal, Node.js and npm?” and progress to independently designing, building, debugging, explaining and maintaining a complete Playwright automation solution in JavaScript and TypeScript.

The learner must do real work: write code, execute tests against local sample applications/APIs, inspect results, debug deliberately broken tests, complete independent challenges, build projects and demonstrate skill through evidence. Reading lessons or watching demonstrations alone must never count as mastery.

The academy should prepare the learner for interviews but must not promise employment or guaranteed interview success.

## 2. Product constraints and implementation rules

- This document supplements the original master brief. Merge requirements and resolve overlap; do not create duplicate modules.
- Audit the current repository, app architecture, routes, lesson schema, editor, runtime, storage and tests before implementation.
- Reuse existing components, design patterns and data structures where practical.
- Do not reset or overwrite saved progress.
- No mandatory AI features, cloud APIs, cloud database, hosted backend, cloud authentication, analytics or telemetry.
- Keep curriculum, examples, exercises, sample apps and learner progress local.
- Core operation should work offline after approved dependencies and browser binaries are installed.
- Bind local development services to `127.0.0.1` where feasible.
- Use synthetic training data only. Never use organization/customer data.
- Do not bypass organization restrictions, endpoint protection, proxies or admin controls. Do not install tools or packages without required approval.
- No Docker requirement for the MVP.
- If Node.js or browser execution is blocked, allow access to static learning material but clearly disable real execution. Never fake a test result.
- Prefer a small, reliable MVP over commercial infrastructure. Do not build payments, multi-tenant hosting or cloud accounts in this phase.
- Use the actual APIs supported by the installed Playwright version; verify examples rather than inventing or relying on outdated syntax.

## 3. Required top-level navigation

Integrate with existing navigation; reuse equivalent sections rather than duplicating them:

1. Dashboard
2. Getting Started — computer, files, terminal, Node.js and npm
3. Programming Foundations — JavaScript and TypeScript
4. Web Foundations — HTML, CSS, DOM, browser and HTTP
5. Testing & SDET Foundations
6. Playwright Academy
7. Interactive Elements & UI Automation Lab
8. API Testing Academy
9. Network Mocking & Interception Lab
10. Framework Engineering
11. Debugging & Reliability Lab
12. CI/CD & Reporting
13. Projects & Capstone
14. Interview Centre
15. Skill Mastery Tracker
16. Knowledge Library
17. Settings

---

# PART A — BEGINNER-TO-SDET FOUNDATIONS

## 4. Stage 0: Computer, operating system and terminal basics

Assume the learner may be completely new to developer tooling. Define terms before using them.

### Computer and operating system
- What an operating system does; basic Windows, macOS and Linux differences.
- Files, folders, extensions, hidden files and file permissions.
- Absolute and relative paths; current working directory.
- Processes, applications, ports and localhost.
- Environment variables and PATH.
- ZIP archives and project folders.
- Text files versus executable files.
- How to stop a local process safely.

### Terminal and shell
- What a terminal, shell, command, argument and flag are.
- Open a terminal in a project directory.
- Navigate directories; list, create, view, copy, rename and remove files/folders.
- Explain OS differences: PowerShell commands are not always Linux commands.
- Understand stdout, stderr and exit codes.
- Run commands, interpret output and stop a process.
- Handle paths containing spaces.
- Basic environment variable inspection.
- Troubleshoot “command not found” / “not recognised”.
- Explain destructive commands before use; never recommend broad recursive deletion or privilege escalation casually.

### Web and browser foundations
- Internet, web application, browser, client and server.
- Frontend versus backend.
- URL: scheme, host, port, path, query and fragment.
- HTTP versus HTTPS; DNS at a basic conceptual level.
- Localhost and loopback.
- HTML, CSS and JavaScript roles.
- Browser developer tools: Elements, Console, Network and Storage/Application.
- What the DOM is and how it changes.

## 5. Stage 1: Node.js and npm — mandatory beginner module

### Node.js
- What Node.js is; why Playwright commonly uses it.
- Difference between JavaScript language and Node.js runtime.
- Browser JavaScript versus Node.js.
- What a runtime is.
- Check installation/version with `node --version`.
- Run a `.js` file with Node.
- `console.log`, errors, stack traces and process exit.
- Basic built-in modules and file/path concepts.
- Async operations in Node.
- What a local server is and how Node runs tools/test commands.

### npm and package management
Teach explicitly:
- What npm is and how it differs from Node.js.
- What a package and dependency are.
- Runtime dependency versus development dependency.
- `package.json`: purpose and important fields.
- `package-lock.json`: purpose and reproducibility.
- `node_modules`: what it contains and why it is generated.
- `npm init`, `npm init -y`.
- `npm install`, installing a named package, `npm install --save-dev`.
- `npm uninstall`.
- `npm run` and package scripts.
- `npx` and how it differs from `npm`.
- Semantic versioning: major/minor/patch; version ranges.
- Local versus global package installation.
- What happens during package installation.
- Install failures, network/proxy/permission restrictions and approved installation.
- Why dependencies should be minimal and reviewed.

Create a small practice project in which the learner creates a package, reads `package.json`, adds a script and runs it. Do not assume package installation is allowed on the managed computer.

## 6. Stage 2: JavaScript foundations

Teach progressively, with a plain-language explanation, examples, guided exercises and independent tasks for every topic:

- Values, expressions and statements.
- `let`, `const`, `var`.
- Primitive types, conversion and coercion.
- Strings, template literals and methods.
- Numbers, booleans and comparisons.
- Conditional logic: `if`, `else`, `switch`.
- Loops: `for`, `while`, `for...of`.
- Functions, parameters, return values and scope.
- Arrow functions.
- Arrays and `map`, `filter`, `find`, `some`, `every`, `reduce`.
- Objects, destructuring and spread.
- Optional chaining and nullish coalescing.
- Modules: `import` / `export`.
- JSON parse/stringify.
- Exceptions: `try`, `catch`, `finally`, `throw`.
- Promises and `async` / `await`.
- Event loop and asynchronous execution at a practical level.
- Sequential versus parallel work; `Promise.all`.
- Error propagation and unhandled rejections.
- Closures and higher-order functions.
- Classes, constructors, inheritance and composition.
- Dates, regular expressions and debugging.
- Reading stack traces and diagnosing common errors.

Give special emphasis to async programming: missing `await`, confusing a Promise with its resolved value, race conditions, unhandled rejections and sequential versus parallel operations.

## 7. Stage 3: TypeScript foundations

Teach:
- What TypeScript is and how it relates to JavaScript.
- Compiler/transpilation concepts.
- Type inference and annotations.
- `string`, `number`, `boolean`, arrays and tuples.
- `any`, `unknown`, `never`, `void`.
- Union, intersection and literal types.
- Type aliases and interfaces.
- Optional and readonly properties.
- Function and object typing.
- Enums and alternatives where suitable.
- Type narrowing and guards.
- Generics.
- Utility types: `Partial`, `Pick`, `Omit`, `Record`.
- Classes, access modifiers and abstract classes.
- Type assertions and their risks.
- Modules and imports.
- `tsconfig.json`, strict mode and important compiler options.
- Typed async functions, Promises, API models and test data.
- Common compiler errors and how to fix them.

**JavaScript and TypeScript must be separate learning tracks.** Shared concepts can be taught once, but major exercises must have runnable examples and challenges in both languages. Track mastery separately.

## 8. Stage 4: HTML, CSS, DOM and browser fundamentals

Teach:
- HTML document structure, elements, tags, attributes and text.
- Parent/child/sibling relationships.
- Forms, input types, buttons, links, labels, tables and lists.
- CSS selectors: tag, class, ID, attributes, combinators.
- Basic XPath and when not to overuse it.
- DOM tree and dynamic DOM changes.
- Semantic HTML, accessible roles and accessible names.
- Browser events and event propagation basics.
- Shadow DOM concept.
- Cookies, localStorage and sessionStorage.
- Navigation, browser history, tabs, windows and frames.
- Developer tools for inspecting elements and network traffic.
- Responsive layouts and viewport sizes.

Practice: inspect a local page, understand its DOM and choose robust locators before writing automation.

## 9. Stage 5: Software testing and SDET foundations

Playwright alone does not make someone an SDET. Teach:

### Testing fundamentals
- QA, QC, testing and quality engineering.
- SDLC and STLC.
- Requirement analysis and acceptance criteria.
- Test scenario versus test case.
- Preconditions, test data, expected and actual results.
- Positive, negative and boundary testing.
- Equivalence partitioning, boundary value analysis.
- Decision tables and state transition testing.
- Exploratory testing and risk-based testing.
- Smoke, sanity, regression, functional, integration and acceptance testing.
- Unit, component, integration, system and end-to-end test distinctions.
- Defect lifecycle, severity and priority.
- Reproducible defect reports.
- Test coverage and its limitations.
- Test pyramid, shift-left and continuous testing.
- Accessibility, performance, security, compatibility and reliability awareness.

### Test design practice
Give requirements and ask learners to identify ambiguities, risks, positive/negative/boundary scenarios, test data and suitable test levels. Teach what should and should not be automated and how to avoid redundant end-to-end tests.

### Git and source control
Teach repository, working tree, staging, commit, branch, merge, conflict, clone, pull, push, fetch, `.gitignore`, `git status`, `git add`, `git commit`, `git log`, `git diff`. Explain safe commits and never committing credentials or generated artifacts. Local Git practice must not require a remote account.

---

# PART B — PLAYWRIGHT ENGINEERING

## 10. Stage 6: Playwright fundamentals and setup

- What Playwright is and what problems it solves.
- Playwright Test versus Playwright Library.
- Supported browser engines and browser channels.
- Project setup and version awareness.
- Install/verify Playwright only in an approved environment.
- Project structure and generated files.
- `playwright.config` purpose.
- Test files, test discovery, `test`, `expect`, `test.describe`.
- Browser, BrowserContext and Page.
- Test isolation.
- `page.goto` and navigation.
- Run tests from CLI: one test, file, folder and filtered tests.
- Headed/headless mode, browser selection and projects.
- Understand command output, failures and exit codes.

Explain each command and generated file before asking the learner to use it.

## 11. Stage 7: Locators, actions and assertions

### Locators
- `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`, `getByAltText`, `getByTitle`, `getByTestId`.
- CSS and XPath strategies.
- Locator chaining and filtering.
- `has`, `hasText`, `first`, `last`, `nth` and risks of positional locators.
- Strictness and multiple matches.
- Locator re-evaluation.
- Accessible locator strategy.
- Stable versus brittle selectors.
- Dynamic and duplicate elements.

### Actions and assertions
- Click, double-click, right-click, fill, type, press.
- Check, uncheck, select option.
- Hover, focus, keyboard and modifier keys.
- Drag/drop, scroll and viewport.
- File chooser and download.
- Locator, page and response assertions.
- Soft assertions and appropriate use.
- Auto-waiting and actionability.
- Eventual consistency and polling.
- Timeouts and synchronisation.
- Why fixed sleeps are usually a poor solution.
- Diagnose race conditions and flaky waits.

## 12. Stage 8: Interactive Elements & UI Automation Lab

Create a dedicated top-level **Interactive Elements & UI Automation Lab**. It must use live local sample pages and real DOM elements, not screenshots or simulated code execution. Include multiple variants and difficulty levels.

### Dropdowns and autocomplete
- Native HTML select; single and multiple select.
- Custom JavaScript dropdown.
- Searchable dropdown and autocomplete.
- Async suggestions from a local API.
- Dependent/cascading dropdowns.
- Disabled options, placeholders and default values.
- Select by label/value/index when appropriate.
- Verify selected value and option state.
- Duplicate labels and dynamic options.

### Calendars and date pickers
- Native date, month and time inputs.
- Custom date picker and date-range picker.
- Month/year navigation.
- Select a date in another month/year.
- Disabled/blackout dates.
- Min/max dates.
- Date formats and locale.
- Leap years and month boundaries.
- Date-time pickers and time slots.
- Verify the actual selected date, not merely the click.

### Frames and iframes
- What frames and iframes are.
- Main frame versus child frame.
- `frameLocator`.
- Interact and assert inside frames.
- Nested iframe concepts.
- Frame attach/detach and waiting.
- Cross-origin limitations conceptually.
- Diagnose incorrect frame targeting.

### Dialogs, modals, tabs and windows
- JavaScript alert, confirm and prompt.
- Dialog event handling.
- HTML/custom modal, overlays, validation and confirmation.
- Popup and new-tab handling.
- `waitForEvent('popup')` patterns.
- Multiple pages and correct-page assertions.

### Forms and input controls
- Text, email, password, number, telephone, textarea and search.
- Labels and placeholders.
- Checkbox groups, radio buttons and toggles.
- Sliders, date/time/color inputs.
- Contenteditable.
- Required/optional, validation and inline errors.
- Disabled/readonly controls.
- Submit/reset and keyboard-driven forms.

### File operations
- Single/multiple upload.
- File chooser and input upload.
- Download event, save path, filename and content verification.
- Drag and drop.
- Type/size validation and failure scenarios.
- Safe cleanup of generated files.

### Tables and grids
- Static and dynamic tables.
- Locate rows by cell content.
- Row-specific actions.
- Sorting, filtering and pagination.
- Row selection and bulk actions.
- Nested tables, empty/loading states.
- Virtualised lists/grids.
- Verify data after operations.

### Menus and common widgets
- Navigation and nested menus.
- Hover/context menus.
- Tooltips, accordion, tabs, carousel.
- Expand/collapse, breadcrumbs and pagination.
- Keyboard navigation.

### Advanced elements
- Shadow DOM.
- SVG.
- Canvas limitations and suitable validation strategies; do not pretend canvas internals are normal DOM elements.
- Rich-text editors and contenteditable.
- Custom drag/drop.
- Infinite scroll and lazy loading.
- Transient notifications.
- Loading spinners and skeleton screens.
- Dynamic/asynchronous content.
- Responsive/mobile viewports.
- Keyboard shortcuts and touch interactions where supported.

### Required lesson format for every element
1. What it is and real-world use case.
2. Common implementation variants.
3. Live local sample page.
4. DOM inspection and element identification.
5. Reliable locator strategy.
6. JavaScript implementation.
7. TypeScript implementation.
8. Guided exercise and actual execution.
9. Expected result and assertions.
10. Common failures and debugging.
11. Negative/boundary scenarios.
12. Independent challenge with solution hidden until requested/attempt policy.
13. Knowledge check, interview questions and mastery evidence.

Track each UI category separately in the mastery tracker.

## 13. Stage 9: Browser contexts, authentication and state

- Browser versus BrowserContext.
- Pages and multiple tabs.
- Context isolation.
- Cookies, localStorage and sessionStorage.
- Authentication state save/reuse.
- Session expiry and multiple users.
- Role-based scenarios.
- Browser permissions and geolocation concepts.
- Viewport/device emulation.
- Locale/timezone.
- Cross-browser projects.
- Lifecycle and cleanup.

## 14. Stage 10: Test runner, configuration and execution

- Playwright Test runner and CLI.
- `test.describe` and hooks: `beforeEach`, `afterEach`, `beforeAll`, `afterAll`.
- Config structure, projects and browser matrix.
- Grep/tags/annotations.
- Run one test/file/folder/project.
- Debug and headed modes.
- Retries and why they must not hide defects.
- Workers and parallelism.
- Serial execution and why it is usually avoided.
- Sharding.
- Test and expect timeouts.
- Global setup/teardown.
- Skip/fixme/slow and responsible use.
- Test output and exit codes.

## 15. Stage 11: Fixtures and reusable architecture

- What fixtures are and why they exist.
- Built-in and custom fixtures.
- Test-scoped and worker-scoped concepts.
- Fixture dependencies, setup and teardown.
- Extend test object.
- Reusable API/authenticated-user/data fixtures.
- Fixture composition and avoiding excessive abstraction.
- Type-safe fixtures in TypeScript and equivalent JavaScript examples.

## 16. Stage 12: Page Object Model and framework engineering

- Why framework architecture matters.
- POM principles, page classes and locators.
- Page actions and assertions.
- Reusable component objects.
- Base-page trade-offs.
- Fixtures and dependency management.
- Test data builders/factories.
- Utilities/helpers.
- Configuration and environments.
- Test organisation, naming and separation of test intent from implementation.
- Avoid giant page classes and over-abstraction.
- Framework code review and safe refactoring.
- Explain design decisions and trade-offs in interviews.

## 17. Stage 13: Test data, environments and configuration

- Static/generated data; unique data and collisions.
- Setup, cleanup and isolation.
- Data factories and JSON/CSV formats.
- Environment variables and base URLs.
- Development/test/staging/production concepts.
- Secrets management; never hardcode credentials or commit secrets.
- Synthetic data only.
- Environment validation and reproducibility.

## 18. Stage 14: Debugging, diagnostics and flaky tests

- Assertion failures and stack traces.
- Logging and breakpoints.
- Browser developer tools.
- Playwright Inspector and debug mode.
- Trace Viewer.
- Screenshots, video, HTML reports and attachments.
- Console messages, page errors and failed requests.
- Reproduce failures and distinguish product, test and environment defects.
- Flakiness causes: missing awaits, bad locators, races, shared data, fixed sleeps and unstable dependencies.
- Retry analysis and root-cause analysis.
- Deliberately broken tests for diagnosis and repair.

## 19. Stage 15: Reporting and quality metrics

- HTML report.
- JUnit output concepts.
- Allure concepts only if useful and approved.
- Result states, screenshots, traces and logs.
- Failure summaries.
- Pass rate limitations, flaky-test tracking and duration.
- Coverage versus quality.
- Stakeholder-friendly reporting.
- Never hide failures or use vanity metrics.

## 20. Stage 16: CI/CD and YAML

- What CI/CD means and why tests run in pipelines.
- Pipeline, job, step, runner and artifact.
- Git branch and pull-request workflow.
- YAML basics from beginner level.
- Environment variables and secrets.
- Install dependencies and browsers in an approved CI environment.
- Run Playwright, publish reports/artifacts and fail pipeline on test failure.
- Smoke versus regression.
- Parallel jobs and sharding.
- Retry/failure triage.
- GitHub Actions example and Jenkins concepts.
- Local pipeline concepts where feasible.
- Never connect to or modify a organization pipeline without explicit authorisation.

## 21. Stage 17: Playwright Library and adjacent tools

- Playwright Test versus Playwright Library.
- Launch browser, create context/page and cleanup.
- Standalone browser automation in Node applications.
- When to use Playwright Test and when not to.
- Awareness of Postman, k6, JMeter, accessibility tools and static analysis.
- Playwright UI tests are not a substitute for load testing.

---

# PART C — API TESTING AND NETWORK MOCKING

## 22. Stage 18: API Testing Academy

Create a dedicated top-level **API Testing** section. It must teach API testing from HTTP basics to advanced Playwright API workflows.

### HTTP and API foundations
- What an API is and why frontend apps call APIs.
- REST and resource-oriented endpoints.
- Request/response lifecycle.
- GET, POST, PUT, PATCH and DELETE.
- Status codes and families.
- Headers, path/query parameters and body.
- JSON objects, arrays and types.
- Content-Type and Accept.
- Cookies and tokens.
- Authentication versus authorisation.
- Safe methods and idempotency.
- API documentation and contract basics.

### Playwright APIRequestContext
- What `APIRequestContext` is.
- Built-in `request` fixture.
- `playwright.request.newContext` where appropriate.
- GET/POST/PUT/PATCH/DELETE.
- Base URL, path and query parameters.
- Headers, authentication and JSON bodies.
- Form/multipart requests where supported.
- Status, headers, JSON and text response body.
- Context disposal and cleanup.
- Config and reusable API helpers.

### Assertions and validation
- Status code and response assertions.
- Required fields, types, values and nested JSON.
- Arrays, headers and content type.
- Schema/contract validation concepts.
- Created resource IDs.
- Error response validation.
- Pagination, sorting and filtering.
- Business rules and relationships.
- Negative and boundary testing.

### Authentication and authorisation
- Basic auth concepts, bearer tokens, API keys and cookies.
- Token acquisition/reuse and expiry.
- Invalid tokens.
- 401 versus 403.
- Role-based access testing.
- Synthetic credentials only; never hardcode real secrets.

### API data and workflows
- CRUD workflows.
- Chain requests using returned IDs.
- Setup/teardown and cleanup.
- Unique test data and isolation.
- Avoid order-dependent tests.
- Reusable fixtures and environment config.
- Negative, boundary and duplicate-submission scenarios.
- Pagination/filtering.
- Upload/download API scenarios where supported.

### API + UI integration
- Create data through API and verify in UI.
- Authenticate through API and reuse browser state where appropriate.
- Verify UI actions through API.
- Use API for preconditions/cleanup.
- Know when the UI journey itself must be tested.
- Separate UI and API validation responsibilities.

### API projects
Use local synthetic APIs for:
1. User registration and login.
2. Product catalogue and search.
3. Cart and order workflow.
4. Banking-style accounts and simulated transfers.
5. CRM CRUD.
6. Insurance-style policy and claim workflow.

All data must be fake and local. No real financial transactions or external services.

## 23. Stage 19: Network Mocking & Interception Lab

Create a separate top-level **Network Mocking & Interception Lab**.

Teach the distinction:
- API testing sends requests to validate service behaviour.
- Network mocking controls/simulates the responses and conditions the browser receives.
- They are complementary, not interchangeable.

### Network foundations
- Browser request/response lifecycle.
- Request methods, URLs, headers and payloads.
- Response status and timing.
- HTTP failure versus network-level failure.
- Browser Network panel.

### Playwright routing
Teach and practise, validating against the installed version:
- `page.route()`.
- `browserContext.route()`.
- Route matching.
- `route.fulfill()`.
- `route.continue()`.
- `route.abort()`.
- `route.fetch()`.
- Modify request/response headers and payloads.
- Overlapping routes and handler ordering.
- Remove/unroute handlers where appropriate.
- Scope a mock so unrelated requests are not affected.

### Mocking scenarios
- Successful GET/POST.
- Empty results and malformed payloads.
- 400, 401, 403, 404, 409, 429 and 500 responses.
- Slow responses and loading indicators.
- Intermittent failure and retries.
- Abort requests and offline/unavailable service behaviour.
- Authentication/authorisation outcomes.
- Pagination, search, filtering and feature flags.
- Dependent API calls.
- Verify loading, empty, error and retry UI states.
- Confirm a mocked request did not accidentally reach an external service.

### HAR and advanced topics
- What HAR files are.
- Record/replay using supported Playwright capabilities.
- Update versus strict replay concepts.
- Sanitise sensitive information in HAR files.
- WebSocket concepts and the actual supported routing/mocking capabilities of the installed version.
- Service worker, CORS and cache considerations.
- Mocking limitations and avoiding over-mocking end-to-end tests.

### Local network lab
Create sample apps for success, empty state, delayed response, spinner, server error, retry, unauthorised, rate limit, malformed data, offline failure, search suggestions and pagination. Learner implements routes, runs the UI test and validates visible behaviour.

---

# PART D — BROADER SDET COMPETENCIES

## 24. Stage 20: SDET test strategy and engineering

- Unit/component/integration/contract/end-to-end boundaries.
- API test strategy and service dependencies.
- Test doubles: mock, stub and fake.
- What to mock versus test against a real local service.
- Data/state management.
- Risk-based coverage and test selection.
- Test maintenance cost and automation ROI.
- Code review and readable tests.
- Logs, diagnostics and clear defect communication.

## 25. Stage 21: Accessibility, compatibility and security awareness

- Semantic HTML, accessible roles/names and keyboard navigation.
- Basic accessibility testing and approved local tooling if included.
- Browser/viewport compatibility and responsive behaviour.
- Cross-browser test strategy.
- Authentication, authorisation, input validation, session handling and sensitive-data exposure.
- Safe secrets and synthetic data.
- Never test a system without permission.

## 26. Stage 22: Performance and reliability awareness

- Functional automation versus load/performance testing.
- Why Playwright UI tests are not load-testing tools.
- Basic performance observations and Web Vitals concepts.
- Response-time assertions only with justified thresholds and stable environments.
- Load/stress testing concepts; k6/JMeter awareness and optional local practice if allowed.
- Reliability, resilience and graceful degradation.

## 27. Stage 23: Professional communication

- Clear defect report: environment, steps, expected/actual, evidence.
- Root cause versus symptom.
- Code review and automation PR review.
- Explain framework architecture and trade-offs.
- Communicate coverage, risks and known gaps.
- Collaborate with developers, product owners and QA.
- Present test strategy and automation ROI.

---

# PART E — PROJECTS, CAPSTONE AND INTERVIEW

## 28. Progressive practical projects

Every project needs requirements, synthetic data, local app/API, starter tests, acceptance criteria, guided milestones, independent challenges, validation and review.

1. **Web fundamentals playground:** HTML pages, forms, links, buttons, lists, tables and locators.
2. **Interactive Elements application:** all dropdown, calendar, iframe, dialog, form, file, table, menu, shadow DOM and dynamic element categories.
3. **E-commerce UI automation:** registration, login, search, filters, product, cart, checkout, address, order confirmation/history.
4. **API testing:** authentication, CRUD, validation, negative tests, pagination, reusable helpers and cleanup.
5. **Network mocking:** success, empty, server errors, slow response, expired session, retry and failure simulation.
6. **Banking-style synthetic workflow:** fake accounts, login, roles, beneficiaries, simulated transfers, history, API/UI checks and audit-style display.
7. **CRM:** customer CRUD, search, filters, pagination, roles and API/UI validation.
8. **Insurance-style workflow:** synthetic onboarding, policy, dummy document upload, claims and status tracking.
9. **Enterprise Playwright framework:** JS and TS, config, environments, POM, components, fixtures, API helpers, factories, auth, logs, reporting, traces, parallelism, CI example and documentation.
10. **SDET capstone:** requirements analysis, risk/test strategy, UI/API tests, data setup/cleanup, network mocks, deliberate debugging, cross-browser/parallel execution, reporting, architecture explanation and limitations.

## 29. Interview Centre

Create beginner/intermediate/advanced questions and exercises for:
- Computer/terminal basics.
- Node.js and npm.
- JavaScript and async programming.
- TypeScript.
- HTML/CSS/DOM/browser.
- HTTP and testing fundamentals.
- Git.
- Playwright setup, locators, actions, assertions and UI elements.
- API testing and authentication.
- Network mocking.
- Fixtures, POM and framework design.
- Debugging/flaky tests.
- CI/CD and YAML.
- Real SDET scenarios and coding rounds.
- Framework architecture and communication.

For each question, explain the competency being assessed. Let the learner attempt before revealing a suggested answer. Include coding/reasoning tasks, explain why common wrong approaches fail, track performance and revisit weak areas with new questions. Memorising answers is not interview readiness.

### Interview readiness gates
Require evidence across JS, TS, Node/npm, test design, Playwright UI, interactive elements, API, network mocking, framework, debugging, CI/CD, integrated project and ability to explain trade-offs without copied answers. Show gaps honestly.

---

# PART F — SKILL MASTERY TRACKER

## 30. Dedicated Skill Mastery Tracker

Create a top-level **Skill Mastery** section. This is a core feature, not a decorative dashboard.

### 30.1 Distinguish learning states
- Not started.
- Learning — concept reviewed, practice incomplete.
- Practising — guided exercises attempted.
- Practically competent — independent challenge passed.
- Advanced — debugging/scenario challenge passed and skill demonstrated in a project.
- Mastered — assessment passed and learner can explain approach and trade-offs.

Never award mastery just because a lesson was opened or a quiz was passed.

### 30.2 Skills to track independently

At minimum:
1. Computer/OS/files/paths.
2. Terminal and shell.
3. Node.js.
4. npm/package management.
5. JavaScript.
6. TypeScript.
7. HTML/CSS/DOM.
8. Web/HTTP fundamentals.
9. Git/source control.
10. Testing fundamentals and test design.
11. Playwright setup/fundamentals.
12. Locators.
13. Actions/assertions/synchronisation.
14. Each Interactive Elements category separately.
15. Frames/popups/windows.
16. File operations.
17. Tables/dynamic content.
18. API fundamentals.
19. Playwright API testing.
20. API auth and test data.
21. Network monitoring.
22. Network mocking/interception.
23. Browser contexts/auth state.
24. Fixtures/hooks.
25. POM/framework architecture.
26. Config/environments.
27. Debugging/Trace Viewer.
28. Flaky-test diagnosis.
29. Reporting.
30. Parallel execution/sharding.
31. CI/CD/YAML.
32. Accessibility/compatibility awareness.
33. Performance awareness.
34. Security/test-data safety.
35. Risk analysis/test strategy.
36. Integrated projects.
37. Interview readiness/technical communication.

### 30.3 Separate JavaScript and TypeScript evidence
A learner can be advanced in JavaScript but still learning TypeScript. Never combine both into one score. Shared Playwright concepts can be tracked once, but JS and TS implementation evidence must be separate.

### 30.4 Evidence stored per skill
- Skill ID/category.
- Related lessons and prerequisites.
- Language: shared, JavaScript or TypeScript.
- Exercise attempts, passes and failures.
- Independent challenge result.
- Debugging challenge result.
- Assessment score and threshold.
- Project evidence.
- Last practice date.
- Current mastery level.
- Next recommended practice.
- Optional learner notes.

For coding skills, require real execution and validation when runtime is available. For conceptual skills, require scenario-based assessment and explanation.

### 30.5 Tracker views
- Overall SDET readiness.
- JS and TS proficiency separately.
- Playwright proficiency.
- UI element mastery matrix.
- API and network proficiency.
- Framework, debugging and project evidence.
- Interview preparation status.
- Skills needing revision.
- Last practiced/stale skills.

Explain score calculations. Do not imply a percentage objectively measures professional competence.

### 30.6 Retention and persistence
- Allow revision flags.
- Suggest practice for skills not used recently.
- Re-test mastered skills with fresh challenges.
- Do not automatically erase mastery just because time passed.
- Persist locally across refresh and restart.
- Use versioned data/migrations if required.
- Provide local export/backup if practical.
- Never reset existing learner progress during an upgrade.
- Test persistence and migrations.

---

# PART G — LESSON AND EXERCISE QUALITY

## 31. Standard lesson template

Every substantive lesson must include:
1. Why it matters and a real SDET use case.
2. Prerequisites and links to foundational lessons.
3. Plain-language explanation; define acronyms and terms.
4. Local demonstration where useful.
5. Code walkthrough with important lines explained.
6. JavaScript example.
7. TypeScript example.
8. Guided practice.
9. Real execution against local app/API when available.
10. Expected result and assertion.
11. Failure lab with deliberately broken code.
12. Debugging task.
13. Independent challenge without immediate solution.
14. Knowledge check.
15. Interview connection.
16. Mastery evidence.

### Beginner teaching rules
- Define every acronym on first use.
- Explain commands before asking the learner to run them.
- Explain each important file and dependency.
- Show expected terminal output.
- Explain common errors and what they mean.
- Never assume basics are obvious.
- Use small examples before framework abstractions.
- Move from guided work to independent work.
- Do not paste large unexplained code blocks.

### Exercise schema/quality
Every exercise needs a unique ID, objective, prerequisites, starter code/files, task instructions, acceptance criteria, validation method, expected behaviour, progressive hints, reset, JS/TS variant where relevant and skill mapping.

Validation must test behaviour and outcomes, not merely search for a particular code string. Solutions should be hidden until requested or the defined attempt policy is met.

---

# PART H — IMPLEMENTATION AND VERIFICATION

## 32. Safe implementation sequence

### Phase 0 — Audit
- Read original master brief and inspect repository.
- Map current pages/modules to this expansion.
- Identify runtime, storage, editor, sample apps and tests.
- Produce a gap matrix: existing, missing, partial, conflicting, deferred.
- Agree on schemas and ownership before parallel agent work.

### Phase 1 — Foundations and curriculum
- Add computer/terminal, Node/npm, JS, TS, web and testing foundations.
- Preserve existing Playwright curriculum and map existing 24-level journey into the new staged structure; do not delete or shorten existing levels.

### Phase 2 — Interactive Elements Lab
- Build local sample pages.
- Add each element category, JS/TS exercises, debugging and validators.

### Phase 3 — API Testing
- Add local synthetic endpoints and API lessons.
- Add request/response assertions, auth, test data, setup/cleanup and JS/TS exercises.

### Phase 4 — Network Mocking
- Add local network scenarios and route interception/mock exercises.
- Verify actual browser behaviour and user-visible outcomes.

### Phase 5 — Skill Mastery
- Add evidence model, separate JS/TS mastery, per-element/API/network skills, persistence and migration tests.

### Phase 6 — Projects and interviews
- Add integrated projects, capstone, scenario questions and assessment mapping.

### Phase 7 — Quality/offline verification
- Run unit/integration tests and actual Playwright tests where supported.
- Verify progress survives refresh/restart.
- Verify local sample apps/APIs.
- Verify no cloud/external runtime dependency.
- Verify old routes/features/data remain intact.
- Document limitations.

## 33. Parallel agent work (only if supported)

Use Claude Code agents/subagents only if the current environment actually supports them. Never claim an agent started if it did not.

Suggested ownership:
1. Foundations & curriculum: computer, terminal, Node/npm, JS/TS, web and testing basics.
2. Interactive Elements: local sample pages, lessons, JS/TS exercises and validators.
3. API Testing: local APIs, APIRequestContext, assertions, test data.
4. Network Mocking: route interception, mocks, failure simulations, HAR concepts.
5. Skill Mastery: evidence model, tracker, local persistence and tests.
6. Projects & Interview: integrated projects, capstone and question mapping.
7. Lead/integrator: architecture, contracts, file ownership, integration, review and regression.

Before parallel work:
- Define shared lesson, exercise and skill schemas.
- Agree navigation and validation contracts.
- Assign file ownership to avoid conflicting edits.
- Integrate incrementally and review outputs.
- Do not let agents independently redesign shared architecture.

Do not stop at a plan; implement and verify. At the same time, stage future scope honestly rather than creating placeholders that look complete.

## 34. Required final implementation report

Claude Code must report:
1. Existing functionality discovered.
2. Features added and files changed.
3. Curriculum stages implemented.
4. Topics with real lessons and exercises.
5. Exercises that execute real Playwright code.
6. Local sample apps and APIs created.
7. Content-only pages and placeholders.
8. What works offline.
9. Approved installations/dependencies required.
10. Tests actually run and real results.
11. Known defects and limitations.
12. Deferred scope with reasons.
13. Exact local launch instructions.
14. How to back up learner progress.

Never report a feature implemented merely because a navigation link or placeholder page exists.

---

# PART I — CROSS-CHECK AGAINST THE ORIGINAL MASTER BRIEF

## 35. Earlier scope preservation matrix

| Earlier master brief requirement | Required treatment |
|---|---|
| Complete Playwright learning platform | Preserved and expanded into SDET Academy |
| JavaScript and TypeScript paths | Explicit separate foundations and practical evidence |
| Original 24-level curriculum | Preserve all levels; map into staged journey, do not delete |
| Short concepts and guided exercises | Preserved in lesson template |
| Actual browser execution | Preserved; never fake execution |
| Debugging and independent challenges | Expanded with failure labs and mastery evidence |
| Dashboard and continue learning | Preserve; add mastery signals |
| Academy/curriculum navigation | Preserve and extend |
| Practice Lab/editor | Preserve and reuse |
| Debugging Lab | Preserve and expand |
| Projects | Preserve and expand to integrated SDET projects |
| Interview Centre | Preserve and expand to full SDET skills |
| Knowledge Library | Preserve and extend |
| Skill Analytics | Strengthen into evidence-based Skill Mastery Tracker |
| AI Tutor, Code Mentor, Test Healer, generators | Intentionally excluded from this learning-first MVP |
| React/TypeScript/Vite direction | Preserve if already implemented and compatible |
| Monaco editor suggestion | Reuse if present; avoid heavy dependency without need |
| Node.js and Playwright runtime | Explicit beginner lessons and real local execution |
| LocalStorage/SQLite/file-backed persistence options | Preserve suitable existing storage; avoid unnecessary migration |
| Localhost sample apps | Preserved and expanded |
| Local execution safety | Preserved and strengthened |
| Two-day MVP/timebox | Keep first release focused; stage features without sacrificing curriculum quality |
| Lead and specialist agents | Preserved with explicit ownership and integration |
| README, CLAUDE.md, architecture/security docs | Preserve and update when architecture changes |
| managed-device restrictions | Respect; no bypasses or unapproved installations |
| Offline operation after approved setup | Explicit acceptance criterion |

## 36. Additional omissions this expansion explicitly closes

These are mandatory because an SDET journey must begin at the beginning:
- Computer/OS, files, folders, paths and process basics.
- Terminal and shell usage.
- Node.js and what a runtime is.
- npm, packages, dependencies, package scripts, `npx`, lockfiles and `node_modules`.
- JavaScript fundamentals and asynchronous programming.
- TypeScript fundamentals and strict typing.
- HTML, CSS, DOM and browser developer tools.
- HTTP and web application architecture.
- Git and version control.
- Software testing fundamentals and test design.
- Dedicated Interactive Elements & UI Automation Lab.
- Full API Testing Academy.
- Separate Network Mocking & Interception Lab.
- Evidence-based Skill Mastery Tracker with separate JS/TS records.
- Accessibility, compatibility, security and performance awareness.
- Defect reporting and professional SDET communication.
- Integrated capstone and honest interview readiness.

## 37. Final self-audit requirement

Before declaring the academy complete, compare:
1. The original master brief.
2. This expansion document.
3. The actual repository.
4. The actual lessons, code examples, exercises and validators.

Produce a traceability matrix with one row per requirement and one of these statuses:
- Implemented and verified.
- Implemented but not verified.
- Content only.
- Placeholder.
- Deferred with reason.
- Not implemented.

Do not mark the journey complete while a foundational or core SDET topic is silently missing. Explicitly identify gaps and recommend the smallest safe next implementation step.

---

**Final product principle:** The learner should be able to start with “What is Node.js?” and progress to “I can independently design, implement, debug, explain and maintain a complete Playwright-based SDET automation solution in JavaScript and TypeScript.” The academy earns trust through real practice and evidence, not a large-looking course catalogue.
