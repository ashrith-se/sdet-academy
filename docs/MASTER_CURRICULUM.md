# Master Curriculum Inventory

_Generated from `content/inventory/*.json` by `npm run curriculum:doc`. Do not edit by hand: edit the JSON and regenerate._

This is the curriculum baseline. Every topic required by the Master Brief (MB), the Expansion (EX) and the Execution Prompt (EP) is listed here with its build phase. A topic is only "done" when a lesson attached to it exists at the stated depth; the **Built** column reflects the real lessons in `content/curriculum.json`.

**Totals:** 123 topics, 50 skills, 10 projects. Topics with a built lesson: 123. Topics not yet built: 0.

## Phase map

| Phase | Name | Topics |
|---|---|---|
| 2 | Foundations | 48 |
| 3 | Playwright Academy | 37 |
| 4 | Specialised labs | 25 |
| 5 | Skill Mastery | (see other sections) |
| 6 | Enterprise SDET and projects | 13 |
| 7 | Interview Centre | (see other sections) |
| 8 | Hardening | (see other sections) |

## Original Level 1-24 mapping (nothing dropped silently)

| Level | Title | Practical outcome | Topics mapping to it |
|---|---|---|---|
| 1 | Developer and tooling foundations | Create a Node project, install a package, run a script, and use Git. | 12 topics |
| 2 | JavaScript fundamentals | Write reusable asynchronous JavaScript functions and manipulate test data. | 14 topics |
| 3 | TypeScript fundamentals | Convert JavaScript utility code to strongly typed TypeScript and explain the type choices. | 9 topics |
| 4 | Web and browser fundamentals | Inspect a web page and identify robust ways to locate and interact with elements. | 9 topics |
| 5 | Playwright introduction and setup | Create and run a first Playwright test in both JavaScript and TypeScript. | 4 topics |
| 6 | Locators | Automate a complex form and data table using robust locators. | 4 topics |
| 7 | Browser interactions | Automate a multi-step form with different control types and file handling. | 10 topics |
| 8 | Assertions and synchronization | Replace fragile waits with reliable synchronization and assertions. | 3 topics |
| 9 | Browser, context, page and advanced browser features | Automate a workflow involving a popup, iframe, and multiple browser contexts. | 7 topics |
| 10 | Authentication and session management | Reuse authenticated state safely across tests and validate role-based behavior. | 4 topics |
| 11 | Network interception and mocking | Test UI behavior under successful, failed, and mocked API responses. | 6 topics |
| 12 | Playwright Test Runner advanced features | Build a maintainable test suite with fixtures, multiple projects, and controlled parallel execution. | 5 topics |
| 13 | API testing with Playwright | Create an API test suite and a UI/API end-to-end workflow. | 7 topics |
| 14 | Debugging, reporting and test analysis | Diagnose a failing test using trace, screenshot, logs, and error details. | 6 topics |
| 15 | Framework architecture and Page Object Model | Build a small reusable automation framework rather than a collection of unrelated test files. | 5 topics |
| 16 | Test design and data-driven automation | Design a data-driven suite with reliable test isolation. | 8 topics |
| 17 | Database and test data concepts | Set up synthetic test data and validate a workflow through UI and a test database where appropriate. | 1 topics |
| 18 | CI/CD and DevOps | Configure a sample pipeline to run Playwright tests and publish reports (no real organization pipeline). | 4 topics |
| 19 | Advanced testing practices | Build a cross-browser and accessibility-aware test suite. | 10 topics |
| 20 | Enterprise automation standards | Review an automation framework and propose measurable improvements. | 5 topics |
| 21 | End-to-end projects | Complete projects with requirements, starter tasks, milestones, test cases, failure scenarios and an independent assessment. | 3 topics |
| 22 | BDD and Cucumber | Implement a small BDD suite and explain the trade-offs. | EXCLUDED: Excluded by user decision on 2026-11-22: BDD and Cucumber are out of scope entirely (no content, no dependency). |
| 23 | Playwright Library and standalone automation | Write a standalone automation script and compare it with a Playwright Test suite. | 2 topics |
| 24 | Interview and job-readiness preparation | Complete timed coding, debugging, design, and verbal explanation assessments. | 1 topics |

## Skills registry (EX §30.2 plus audit additions)

| ID | # | Skill | Tracking | Covered by topics |
|---|---|---|---|---|
| computer-os-files | S1 | Computer, OS, files and paths | shared | 3 |
| terminal-shell | S2 | Terminal and shell | shared | 3 |
| nodejs | S3 | Node.js | shared | 4 |
| npm | S4 | npm and package management | shared | 2 |
| javascript | S5 | JavaScript | js | 14 |
| typescript | S6 | TypeScript | ts | 10 |
| html-css-dom | S7 | HTML, CSS and DOM | shared | 7 |
| web-http | S8 | Web and HTTP fundamentals | shared | 4 |
| git | S9 | Git and source control | shared | 2 |
| testing-test-design | S10 | Testing fundamentals and test design | shared | 7 |
| pw-setup | S11 | Playwright setup and fundamentals | per-language | 4 |
| locators | S12 | Locators | per-language | 3 |
| actions-assertions-sync | S13 | Actions, assertions and synchronisation | per-language | 5 |
| ui-dropdowns-autocomplete | S14a | UI: dropdowns and autocomplete | per-language | 1 |
| ui-calendars-date-pickers | S14b | UI: calendars and date pickers | per-language | 1 |
| ui-frames-iframes | S14c | UI: frames and iframes | per-language | 2 |
| ui-dialogs-modals-tabs | S14d | UI: dialogs, modals, tabs and windows | per-language | 2 |
| ui-forms-inputs | S14e | UI: forms and input controls | per-language | 1 |
| ui-file-operations | S14f | UI: file upload, download and drag-drop | per-language | 1 |
| ui-tables-grids | S14g | UI: tables and grids | per-language | 1 |
| ui-menus-widgets | S14h | UI: menus and common widgets | per-language | 1 |
| ui-advanced-elements | S14i | UI: advanced elements (shadow DOM, SVG, canvas, dynamic content) | per-language | 3 |
| frames-popups-windows | S15 | Frames, popups and windows | per-language | alias of ui-frames-iframes, ui-dialogs-modals-tabs |
| file-operations | S16 | File operations | per-language | alias of ui-file-operations |
| tables-dynamic-content | S17 | Tables and dynamic content | per-language | alias of ui-tables-grids, ui-advanced-elements |
| api-fundamentals | S18 | API fundamentals | shared | 1 |
| pw-api-testing | S19 | Playwright API testing | per-language | 4 |
| api-auth-test-data | S20 | API authentication and test data | per-language | 2 |
| network-monitoring | S21 | Network monitoring | per-language | 3 |
| network-mocking | S22 | Network mocking and interception | per-language | 5 |
| contexts-auth-state | S23 | Browser contexts and authentication state | per-language | 7 |
| fixtures-hooks | S24 | Fixtures and hooks | per-language | 3 |
| pom-framework | S25 | POM and framework architecture | per-language | 6 |
| config-environments | S26 | Configuration and environments | per-language | 4 |
| debugging-trace | S27 | Debugging and Trace Viewer | shared | 6 |
| flaky-diagnosis | S28 | Flaky-test diagnosis | shared | 4 |
| reporting | S29 | Reporting | shared | 3 |
| parallel-sharding | S30 | Parallel execution and sharding | shared | 4 |
| ci-cd-yaml | S31 | CI/CD and YAML | shared | 4 |
| a11y-compat | S32 | Accessibility and compatibility awareness | shared | 5 |
| performance-awareness | S33 | Performance awareness | shared | 3 |
| security-test-data | S34 | Security and test-data safety | shared | 8 |
| risk-test-strategy | S35 | Risk analysis and test strategy | shared | 5 |
| integrated-projects | S36 | Integrated projects | per-language | 3 |
| interview-communication | S37 | Interview readiness and technical communication | shared | 4 |
| database-sql | X1 | Database and SQL for test data | per-language | 1 |
| pw-library | X3 | Playwright Library and standalone automation | per-language | 2 |
| enterprise-standards | X4 | Enterprise automation standards | shared | 1 |
| test-data-management | X5 | Test data management and data-driven testing | per-language | 4 |
| visual-regression-i18n | X6 | Visual regression and internationalisation testing | per-language | 1 |

## Stage 0: Computer, operating system and terminal basics

Section: `getting-started` · Build phase: 2 · Source: EX §4

### s00-welcome-orientation: Welcome: how to play and learn here

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s00-welcome-how-to-play (hands-on)
- Skills: computer-os-files · Sources: EP §4, EX §31, MB §3.1
- Subtopics: How the academy is organised: sections, courses, chapters and lessons; The shape of a lesson: mission, concepts, quick wins, debug missions, boss challenges and the quiz; The editor, the Run button, reading results and using hints; XP, streaks and achievements: what they mean and why they come only from real practice; Getting unstuck: hints, revealing a solution, trying again (mistakes are information)
- Practice and assessment: A tiny first quick win: change one word, press Run, see green (no programming knowledge needed); Checkpoint questions about how the academy works

### s00-computer-os-files: Computer, operating system, files and paths

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s00-os-files-basics (hands-on), s00-files-permissions-zip (hands-on), s00-paths-cwd (hands-on)
- Skills: computer-os-files · Sources: EX §4, EP §4
- Subtopics: What an operating system does; Windows, macOS and Linux differences; Files, folders, extensions, hidden files, file permissions; Absolute and relative paths; current working directory; Text files versus executable files; ZIP archives and project folders
- Practice and assessment: Path-resolution exercises (given a cwd, resolve relative paths); Interpret a folder tree and identify hidden/executable files

### s00-processes-ports-env: Processes, ports, localhost, environment variables and PATH

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s00-processes-ports (hands-on), s00-env-path (hands-on)
- Skills: computer-os-files, terminal-shell · Sources: EX §4, MB L1
- Subtopics: Processes and applications; Ports and localhost; Environment variables and PATH; How to stop a local process safely
- Practice and assessment: Scenario: which process owns port 4320 and how to stop it safely; PATH troubleshooting scenario ('command not found')

### s00-terminal-shell: Terminal and shell

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s00-terminal-basics (hands-on), s00-terminal-files (hands-on), s00-terminal-output (hands-on)
- Skills: terminal-shell · Sources: EX §4, MB L1, EP §4
- Subtopics: Terminal, shell, command, argument, flag; Open a terminal in a project directory; Navigate; list, create, view, copy, rename, remove files and folders; PowerShell versus Linux/macOS command differences; stdout, stderr and exit codes; Run commands, interpret output, stop a process; Paths containing spaces; Inspect environment variables; Troubleshoot 'command not found' / 'not recognised'; Destructive commands: explain before use, no casual recursive delete or privilege escalation
- Practice and assessment: Scenario and output-interpretation exercises (a browser UI cannot safely give a shell; documented limitation); Command-builder exercise validated structurally

### s00-web-big-picture: How the web works: client, server, URL, HTTP

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s00-web-how-it-works (hands-on), s00-web-urls (hands-on), s00-web-http (hands-on)
- Skills: web-http · Sources: EX §4
- Subtopics: Internet, web application, browser, client, server; Frontend versus backend; URL: scheme, host, port, path, query, fragment; HTTP versus HTTPS; DNS conceptually; Localhost and loopback; Roles of HTML, CSS and JavaScript
- Practice and assessment: Dissect URLs into parts (validated); Trace a page load request/response scenario

### s00-devtools-ide: Browser developer tools and the editor/IDE

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1, 4 · Built: s00-devtools-ide (hands-on), s00-ide-vscode (hands-on), s00-devtools-network-evidence (hands-on)
- Skills: html-css-dom, web-http · Sources: EX §4, MB L1, MB L4
- Subtopics: DevTools: Elements, Console, Network, Storage/Application; What the DOM is and how it changes; IDE basics and VS Code workflow
- Practice and assessment: Inspect the local practice app and answer questions from real DOM/Network evidence


## Stage 1: Node.js and npm

Section: `getting-started` · Build phase: 2 · Source: EX §5

### s01-node-runtime: Node.js: what it is and how to run code

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s01-node-run (hands-on), s01-node-modules-async (hands-on), s01-node-async (hands-on), s01-exit-codes (hands-on)
- Skills: nodejs · Sources: EX §5, MB L1
- Subtopics: What Node.js is; why Playwright uses it; JavaScript language versus Node.js runtime; browser JS versus Node; What a runtime is; node --version; run a .js file; console.log, errors, stack traces, process exit; Built-in modules, file and path concepts; Async operations in Node; What a local server is; how Node runs tools and test commands
- Practice and assessment: Run learner JS in the real runner and inspect exit code and output; Predict-the-output tasks

### s01-npm-packages: npm and package management

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s01-npm-concepts (hands-on), s01-npm-commands (hands-on), s01-npm-versions (hands-on), s01-npm-install-safely (hands-on)
- Skills: npm · Sources: EX §5, MB L1
- Subtopics: npm versus Node.js; Package and dependency; runtime versus dev dependency; package.json purpose and key fields; package-lock.json and reproducibility; node_modules: contents and why generated; npm init / npm init -y; npm install, install named package, --save-dev, uninstall; npm run and package scripts; npx and how it differs from npm; Semantic versioning and version ranges; Local versus global installs; What happens during install; Install failures, network/proxy/permission restrictions, approved installation; Why dependencies should be minimal and reviewed
- Practice and assessment: Read and repair a package.json (validated structurally); Predict what npm run <script> executes

### s01-npm-practice-project: Practice project: create a package, add a script, run it

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s01-npm-practice-project (hands-on)
- Skills: npm, nodejs · Sources: EX §5, MB L1
- Subtopics: Project and folder structure; Create a package, read package.json, add a script, run it; Does not assume package installation is allowed on a managed computer
- Practice and assessment: Author package.json and a script file, validated by running them in the real runner

### s01-json-basics: JSON basics

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1, 2 · Built: s01-json-basics (hands-on)
- Skills: nodejs, javascript · Sources: MB L1, MB L2
- Subtopics: JSON syntax, objects, arrays, types; Common JSON mistakes (trailing commas, quotes)
- Practice and assessment: Fix invalid JSON; read a value from nested JSON

### s01-debugging-basics: Debugging basics: reading errors

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1, 2 · Built: s01-debugging-basics (hands-on), s01-debugging-logs (hands-on)
- Skills: nodejs, debugging-trace · Sources: MB L1, EX §6
- Subtopics: Read an error message and stack trace; console output debugging; Node inspector concept; Common error categories
- Practice and assessment: Diagnose three broken scripts from their stack traces


## Stage 2: JavaScript foundations

Section: `programming-foundations` · Build phase: 2 · Source: EX §6

### s02-values-types-variables: Values, types, variables and operators

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-values-variables (hands-on), s02-strings-operators (hands-on), s02-logical-operators (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: Values, expressions, statements; let, const, var (prefer const); Primitive types and reference values; Type conversion and coercion; Strings, template literals, string methods; Numbers, booleans, operators and comparisons
- Practice and assessment: Predict coercion results; Fix var/const bugs; String manipulation tasks (validated by hidden tests)

### s02-control-flow: Conditions and loops

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-control-flow (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: if / else / switch; for, while, for...of
- Practice and assessment: Implement classification and iteration functions validated by hidden tests

### s02-functions-scope-closures: Functions, scope, closures and higher-order functions

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-functions-scope (hands-on), s02-closures-hof (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: Functions, parameters, return values; Arrow functions; Scope; Closures; Higher-order functions; Callbacks
- Practice and assessment: Closure counter/factory tasks; Refactor loops into higher-order calls

### s02-arrays-objects: Arrays, objects and modern syntax

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-arrays (hands-on), s02-objects-modern (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: Arrays; map, filter, find, some, every, reduce; Objects; Destructuring, spread and rest; Optional chaining and nullish coalescing
- Practice and assessment: Transform and aggregate test-data arrays; Safe nested access tasks

### s02-modules-json: Modules and JSON in code

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-modules-json (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: import / export; CommonJS versus ES modules awareness; JSON.parse / JSON.stringify
- Practice and assessment: Split a script into modules; round-trip data through JSON

### s02-errors-debugging: Exceptions, stack traces and debugging

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-errors (hands-on), s02-stack-traces (hands-on)
- Skills: javascript, debugging-trace · Sources: EX §6, MB L2
- Subtopics: try / catch / finally / throw; Reading stack traces; Diagnosing common errors; Debugging techniques
- Practice and assessment: Add error handling to a function; diagnose broken snippets

### s02-callbacks-event-loop: Callbacks and the event loop

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-event-loop (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: Callbacks; Event loop and asynchronous execution at a practical level; Ordering of sync, microtask and timer work
- Practice and assessment: Predict execution order puzzles (validated by running)

### s02-promises-async-await: Promises and async/await

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-promises (hands-on), s02-async-await (hands-on)
- Skills: javascript · Sources: EX §6, MB L2
- Subtopics: Promises; async / await; Sequential versus parallel work; Promise.all and other combinators; Error propagation
- Practice and assessment: Write reusable async functions; Convert callback code to async/await

### s02-async-pitfalls: Async pitfalls (special emphasis)

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-async-pitfalls-await (hands-on), s02-async-pitfalls-races (hands-on)
- Skills: javascript, flaky-diagnosis · Sources: EX §6, EP §4
- Subtopics: Missing await; Confusing a Promise with its resolved value; Race conditions; Unhandled rejections; Sequential versus parallel operations
- Practice and assessment: Debug five deliberately broken async snippets; Independent challenge: fix a flaky async utility

### s02-classes-oop: Classes, inheritance and composition

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-classes (hands-on)
- Skills: javascript · Sources: EX §6
- Subtopics: Classes and constructors; Inheritance; Composition over inheritance
- Practice and assessment: Model a small page-object-like class; Refactor inheritance to composition

### s02-dates-regex: Dates and regular expressions

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-dates (hands-on), s02-regex (hands-on)
- Skills: javascript · Sources: EX §6
- Subtopics: Date objects and pitfalls; Regular expressions for validation and extraction
- Practice and assessment: Parse dates and match patterns (validated)

### s02-js-assessment: JavaScript fundamentals assessment

- Phase 2 · target depth: hands-on · tracks: js · original levels: 2 · Built: s02-js-assessment (hands-on)
- Skills: javascript · Sources: MB §9.1, EX §30
- Subtopics: Graduation evidence: JavaScript fundamentals assessment
- Practice and assessment: Multi-part coding assessment validated by hidden tests; explain-your-approach response


## Stage 3: TypeScript foundations

Section: `programming-foundations` · Build phase: 2 · Source: EX §7

### s03-ts-intro-compiler: What TypeScript is; compiler and tooling

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-ts-why-compiler (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Why TypeScript; Relationship to JavaScript; Compiler / transpilation concepts; Running TypeScript in this academy (tsc --noEmit, strict)
- Practice and assessment: Run tsc on a snippet and read the diagnostics

### s03-types-basics: Types: annotations, inference and primitives

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-types-annotations (hands-on), s03-special-types (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Type annotations and inference; string, number, boolean, null, undefined; Arrays and tuples; any, unknown, never, void
- Practice and assessment: Add types to untyped snippets; fix compiler errors

### s03-object-types-unions: Object types, unions, literals and enums

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-object-shapes (hands-on), s03-unions-literals (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Type aliases and interfaces; Optional and readonly properties; Function and object typing; Union, intersection and literal types; Enums and alternatives
- Practice and assessment: Model API and test-data shapes

### s03-narrowing-guards: Narrowing and type guards

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-narrowing-guards (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Type narrowing; Type guards; unknown versus any in practice
- Practice and assessment: Narrow an unknown API response safely

### s03-generics-utility: Generics, utility types and type operators

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-generics (hands-on), s03-utility-types (hands-on), s03-advanced-types (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Generics; Partial, Pick, Omit, Record, Readonly; keyof, typeof, indexed access types; Introductory mapped, conditional and template literal types
- Practice and assessment: Write a typed data-builder using generics and utility types

### s03-classes-modules: Classes, modules and assertions in TypeScript

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-classes (hands-on), s03-modules-assertions (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Classes, constructors, access modifiers; Inheritance and composition; Static and abstract members; Modules and namespaces; imports; Type assertions, their risks and safer alternatives
- Practice and assessment: Typed page-object skeleton

### s03-tsconfig-strict: tsconfig, strict mode and common compiler errors

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-tsconfig-strict (hands-on), s03-compiler-errors (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: tsconfig.json; Strict mode and important compiler options; Common compiler errors and fixes
- Practice and assessment: Fix a project that fails strict mode

### s03-typed-async-test-data: Typed async code, API models and test data

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-typed-async (hands-on), s03-js-to-ts (hands-on), s03-typed-test-data (hands-on)
- Skills: typescript · Sources: EX §7, MB L3
- Subtopics: Typed async functions and Promises; API models and test data; Convert JavaScript utility code to TypeScript and explain type choices
- Practice and assessment: Convert the JS utility library from Stage 2 to strict TS

### s03-ts-assessment: TypeScript fundamentals assessment

- Phase 2 · target depth: hands-on · tracks: ts · original levels: 3 · Built: s03-ts-assessment (hands-on)
- Skills: typescript · Sources: MB §9.1, EX §30
- Subtopics: Graduation evidence: TypeScript fundamentals assessment
- Practice and assessment: Typed coding assessment plus explain-your-type-choices response


## Stage 4: HTML, CSS, DOM and browser fundamentals

Section: `web-foundations` · Build phase: 2 · Source: EX §8

### s04-html-structure-forms: HTML structure, forms, tables and lists

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s04-html-anatomy (hands-on), s04-html-forms-semantic (hands-on), s04-read-real-page-html (hands-on)
- Skills: html-css-dom · Sources: EX §8, MB L4
- Subtopics: Document structure, elements, tags, attributes, text; Parent, child, sibling relationships; Forms, input types, buttons, links, labels, tables, lists; Semantic HTML
- Practice and assessment: Read real HTML from the practice app and answer structure questions

### s04-css-selectors-xpath: CSS selectors, specificity and basic XPath

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s04-css-selectors (hands-on), s04-specificity-xpath (hands-on)
- Skills: html-css-dom · Sources: EX §8, MB L4
- Subtopics: Selectors: tag, class, ID, attribute, combinators; Specificity; Basic XPath; when not to overuse it
- Practice and assessment: Write selectors validated by running them against a real DOM

### s04-dom-events-shadow: DOM, events and shadow DOM concept

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s04-dom-events-propagation (hands-on), s04-shadow-dom (hands-on)
- Skills: html-css-dom · Sources: EX §8, MB L4
- Subtopics: DOM tree and dynamic DOM changes; Browser events and propagation basics; Shadow DOM concept
- Practice and assessment: Observe DOM mutations on a live page

### s04-http-storage-auth: HTTP in the browser, storage and authentication basics

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s04-http-requests (hands-on), s04-http-headers-bodies (hands-on), s04-cookies-storage (hands-on), s04-auth-basics (hands-on)
- Skills: web-http · Sources: EX §8, MB L4
- Subtopics: HTTP methods and status codes; Headers, request and response bodies; Cookies, localStorage, sessionStorage; Authentication basics
- Practice and assessment: Inspect requests, cookies and storage on the practice app login

### s04-browser-navigation-viewport: Browser architecture, navigation, frames and responsive layout

- Phase 2 · target depth: content · tracks: shared · original levels: 4 · Built: s04-browser-navigation-viewport (hands-on)
- Skills: html-css-dom, web-http · Sources: EX §8, MB L4
- Subtopics: Browser architecture; Navigation, history, tabs, windows, frames; Responsive layouts and viewport sizes
- Practice and assessment: Scenario questions; viewport inspection on the practice app

### s04-accessibility-basics: Accessibility roles and accessible names

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s04-accessibility-roles-names (hands-on)
- Skills: html-css-dom, a11y-compat · Sources: EX §8, MB L4
- Subtopics: Semantic HTML and ARIA roles; Accessible names; Why this drives getByRole
- Practice and assessment: Identify role and name for elements in a live page

### s04-inspect-and-choose-locators: Practice: inspect a local page and choose robust locators

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 4 · Built: s04-locator-detective (hands-on)
- Skills: html-css-dom · Sources: EX §8, EX §28, MB L4
- Subtopics: Project 1: web fundamentals playground (HTML pages, forms, links, buttons, lists, tables, locators)
- Practice and assessment: Rank candidate selectors by robustness for several elements; justified answers


## Stage 5: Software testing, SDET foundations and Git

Section: `testing-foundations` · Build phase: 2 · Source: EX §9

### s05-testing-fundamentals: Testing, QA and requirements fundamentals

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 16 · Built: s05-what-is-testing (hands-on), s05-requirements-cases (hands-on)
- Skills: testing-test-design · Sources: EX §9, EP §4
- Subtopics: QA, QC, testing and quality engineering; SDLC and STLC; Requirement analysis and acceptance criteria; Test scenario versus test case; Preconditions, test data, expected and actual results
- Practice and assessment: Turn a requirement into acceptance criteria and test cases

### s05-test-types-levels: Test types and levels

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 16 · Built: s05-test-types (hands-on), s05-test-levels (hands-on)
- Skills: testing-test-design, risk-test-strategy · Sources: EX §9
- Subtopics: Positive, negative and boundary testing; Smoke, sanity, regression, functional, integration, acceptance; Unit, component, integration, system and end-to-end; Test pyramid, shift-left, continuous testing
- Practice and assessment: Classify scenarios by type and level; justify the level

### s05-test-design-techniques: Test design techniques

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 16 · Built: s05-equivalence-boundaries (hands-on), s05-decisions-states (hands-on), s05-explore-risk-pairwise (hands-on)
- Skills: testing-test-design, risk-test-strategy · Sources: EX §9, MB L16
- Subtopics: Equivalence partitioning; Boundary value analysis; Decision tables; State transition testing; Exploratory testing; Risk-based testing; Pairwise testing
- Practice and assessment: Generate test data sets by technique, checked against expected partitions

### s05-defects-reporting: Defects, severity, priority and defect reports

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 16 · Built: s05-defect-triage (hands-on), s05-defect-reports (hands-on)
- Skills: testing-test-design, interview-communication · Sources: EX §9
- Subtopics: Defect lifecycle; Severity and priority; Reproducible defect reports; Test coverage and its limitations
- Practice and assessment: Write a defect report from a failing run; rubric-checked

### s05-test-design-practice: Test design practice: from requirement to automation decision

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 16 · Built: s05-design-practice (hands-on)
- Skills: testing-test-design, risk-test-strategy · Sources: EX §9, EP §4
- Subtopics: Identify ambiguities and risks in a requirement; Positive/negative/boundary scenarios and data; Choose the test level; What should and should not be automated; Avoid redundant end-to-end tests; Manual testing and exploratory sessions
- Practice and assessment: Scenario-based design tasks scored against rubric, not keywords

### s05-quality-awareness-intro: Accessibility, performance, security, compatibility and reliability awareness (intro)

- Phase 2 · target depth: content · tracks: shared · original levels: 19 · Built: s05-quality-awareness (content)
- Skills: a11y-compat, performance-awareness, security-test-data · Sources: EX §9
- Subtopics: What each quality attribute means and who owns it; Where Playwright helps and where other tools are needed
- Practice and assessment: Scenario classification questions

### s05-git-basics: Git basics (local, no remote account required)

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s05-git-basics-commits (hands-on), s05-git-remotes-gitignore (hands-on)
- Skills: git · Sources: EX §9, MB L1
- Subtopics: Repository, working tree, staging, commit; git status, add, commit, log, diff; Clone, pull, push, fetch (conceptual with local remote-free practice); .gitignore
- Practice and assessment: Git scenario and output-interpretation exercises (no host shell); validated structurally

### s05-git-branching-safety: Branches, merges, conflicts and safe commits

- Phase 2 · target depth: hands-on · tracks: shared · original levels: 1 · Built: s05-git-branches-merges (hands-on), s05-git-safe-commits (hands-on)
- Skills: git, security-test-data · Sources: EX §9, MB L1
- Subtopics: Branch and merge; Merge conflicts and resolution; Safe commits: never commit credentials or generated artifacts
- Practice and assessment: Resolve a conflict in a supplied file; spot secrets in a diff

### s05-mini-project-shop-inspector: Mini-project: Shop Inspector, build a tiny test robot

- Phase 2 · target depth: hands-on · tracks: both · original levels: 21, 16 · Built: s05-mini-project-shop-inspector (hands-on)
- Skills: integrated-projects, testing-test-design, javascript, typescript · Sources: MB §0.3 item 12, MB §10 Milestone 7, EX §28
- Subtopics: A small, playful end-to-end project using only Stage 0-5 skills: write a plain JS/TS script that logs in to the practice shop API, searches products and checks the cart; Design the checks with boundary and equivalence thinking from Stage 5; Use async/await, fetch, JSON and error handling from Stages 1-3; Hunt two planted bugs: the robot must pass on the healthy app and FAIL when a bug is switched on; Celebrate: earn the Test Robot badge, then see the same checks rebuilt with Playwright in Phase 3
- Practice and assessment: Three short missions (login check, search check, cart check) plus a final independent mission; validated by running the robot against the real practice app and against its planted bugs; Satisfies MB Definition of Done item 12 (small end-to-end mini-project)


## Stage 6: Playwright fundamentals and setup

Section: `playwright-academy` · Build phase: 3 · Source: EX §10

### s06-what-is-playwright: What Playwright is and where it fits

- Phase 3 · target depth: content · tracks: both · original levels: 5 · Built: s06-what-is-playwright (content)
- Skills: pw-setup · Sources: EX §10, MB L5
- Subtopics: What Playwright is and which problems it solves; Playwright versus Selenium and Cypress (conceptual); Playwright Test versus Playwright Library; Supported browser engines and browser channels
- Practice and assessment: Choose-the-tool scenarios

### s06-install-project-setup: Installation, project structure and configuration

- Phase 3 · target depth: hands-on · tracks: both · original levels: 5 · Built: s06-install-project-setup (hands-on), s06-config-and-discovery (hands-on)
- Skills: pw-setup, config-environments · Sources: EX §10, MB L5
- Subtopics: Project setup and version awareness; Install/verify Playwright only in an approved environment; Browser installation and browser engines (never download without approval); Generated files and project structure; playwright.config purpose; Test discovery
- Practice and assessment: Read and repair a playwright.config; explain each generated file

### s06-first-test: Your first Playwright test (JavaScript and TypeScript)

- Phase 3 · target depth: hands-on · tracks: both · original levels: 5 · Built: s06-first-test (hands-on), s06-browser-context-page (hands-on)
- Skills: pw-setup · Sources: EX §10, MB L5
- Subtopics: test, expect, test.describe; Browser, BrowserContext and Page; Test isolation; page.goto and navigation; test and expect fixtures introduced
- Practice and assessment: Guided: write and run a first test in JS and in TS against the practice app; Debug a failing first test

### s06-cli-running: Running tests from the CLI and reading output

- Phase 3 · target depth: hands-on · tracks: both · original levels: 5 · Built: s06-cli-running (hands-on), s06-cli-output-debugging (hands-on)
- Skills: pw-setup · Sources: EX §10, MB L5
- Subtopics: Run one test, a file, a folder, filtered tests; Headed versus headless; browser selection and projects; Command output, failures and exit codes; VS Code workflow and debugging; CLI cheat sheet
- Practice and assessment: Command-builder and output-interpretation exercises; real runs show exit codes


## Stage 7: Locators, actions and assertions

Section: `playwright-academy` · Build phase: 3 · Source: EX §11

### s07-locators-user-facing: User-facing locators: role, label, text, placeholder, alt, title, test id

- Phase 3 · target depth: hands-on · tracks: both · original levels: 6 · Built: locators-login (hands-on), s07-locators-more-getby (hands-on)
- Skills: locators · Sources: EX §11, MB L6, MB §3.4
- Subtopics: getByRole; getByLabel; getByPlaceholder; getByText; getByAltText; getByTitle; getByTestId; Accessible locator strategy; Stable versus brittle selectors
- Practice and assessment: Existing: Locators: automate a login page (guided, debug fragile CSS, challenge)

### s07-locators-css-xpath-chaining: CSS/XPath, chaining and filtering

- Phase 3 · target depth: hands-on · tracks: both · original levels: 6 · Built: s07-css-xpath-locators (hands-on), s07-chaining-filtering (hands-on)
- Skills: locators · Sources: EX §11, MB L6
- Subtopics: CSS and XPath locators and when to use them; Locator chaining and nesting; filter, has, hasText; and / or where appropriate; first, last, nth, count and positional-locator risks
- Practice and assessment: Locate row-scoped elements in a data table

### s07-locators-dynamic-strictness: Strictness, dynamic elements and locator anti-patterns

- Phase 3 · target depth: hands-on · tracks: both · original levels: 6 · Built: s07-strictness-dynamic (hands-on), s07-locator-best-practices (hands-on)
- Skills: locators · Sources: EX §11, MB L6
- Subtopics: Strictness and multiple matches; Locator re-evaluation; Dynamic and duplicate elements; Best practices and anti-patterns; Practical outcome: automate a complex form and data table
- Practice and assessment: Fix strict-mode violations; automate a complex form and table

### s07-actions-basic: Actions: click, fill, type, press, check, select, hover, focus

- Phase 3 · target depth: hands-on · tracks: both · original levels: 7 · Built: s07-actions-click-fill (hands-on), s07-actions-form-controls (hands-on), s07-actions-keyboard-mouse (hands-on)
- Skills: actions-assertions-sync · Sources: EX §11, MB L7
- Subtopics: Click, double-click, right-click; Fill, clear, type, press; Check, uncheck, select option; Hover and focus/blur; Keyboard and modifier keys; Mouse
- Practice and assessment: Automate a form with mixed controls

### s07-actions-advanced: Actions: drag, scroll, files, screenshots, reading values, evaluate

- Phase 3 · target depth: hands-on · tracks: both · original levels: 7 · Built: s07-actions-files-values (hands-on), s07-actions-drag-scroll-evaluate (hands-on)
- Skills: actions-assertions-sync · Sources: EX §11, MB L7
- Subtopics: Drag and drop, scroll, viewport; File chooser and download; Screenshots; Read text, input values, attributes; Browser-side evaluation and its limitations
- Practice and assessment: Multi-step form including file handling

### s07-assertions: Assertions

- Phase 3 · target depth: hands-on · tracks: both · original levels: 8 · Built: s07-assertions-core (hands-on), s07-assertions-retry-soft (hands-on)
- Skills: actions-assertions-sync · Sources: EX §11, MB L8
- Subtopics: expect: text, visibility, count, URL, title, attribute, value, state; Locator, page and response assertions; Soft assertions and appropriate use; Polling and retrying assertions; eventual consistency; Custom assertion messages; Weak versus strong assertions
- Practice and assessment: Strengthen weak assertions (mutant-validated)

### s07-sync-autowaiting: Auto-waiting, timeouts and synchronisation

- Phase 3 · target depth: hands-on · tracks: both · original levels: 8 · Built: s07-sync-autowaiting (hands-on), s07-sync-explicit-waits (hands-on)
- Skills: actions-assertions-sync, flaky-diagnosis · Sources: EX §11, MB L8
- Subtopics: Auto-waiting and actionability; Test and expect timeouts; waitFor, waitForURL, response and event waits; Load states and navigation; Why fixed sleeps are fragile; Diagnose race conditions and flaky waits
- Practice and assessment: Replace fragile waits with reliable synchronisation (practical outcome)


## Stage 8: Interactive Elements and UI Automation Lab

Section: `interactive-elements` · Build phase: 4 · Source: EX §12

### s08-dropdowns-autocomplete: Dropdowns and autocomplete

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7 · Built: s08-dropdowns-autocomplete (hands-on)
- Skills: ui-dropdowns-autocomplete · Sources: EX §12, EP §5
- Subtopics: Native select: single and multiple; Custom JavaScript dropdown; Searchable dropdown and autocomplete; Async suggestions from a local API; Dependent / cascading dropdowns; Disabled options, placeholders, default values; Select by label, value or index; Verify selected value and option state; Duplicate labels and dynamic options
- Practice and assessment: 13-step element lesson with live local page, guided exercise, debug task, negative/boundary scenarios and independent challenge

### s08-calendars-date-pickers: Calendars and date pickers

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7 · Built: s08-calendars-date-pickers (hands-on)
- Skills: ui-calendars-date-pickers · Sources: EX §12, EP §5
- Subtopics: Native date, month and time inputs; Custom date picker and date-range picker; Month/year navigation; select a date in another month/year; Disabled/blackout dates; min/max dates; Date formats and locale; Leap years and month boundaries; Date-time pickers and time slots; Verify the actual selected date, not merely the click
- Practice and assessment: 13-step element lesson with validators that check the selected value

### s08-frames-iframes: Frames and iframes

- Phase 4 · target depth: hands-on · tracks: both · original levels: 9 · Built: s08-frames-iframes (hands-on)
- Skills: ui-frames-iframes · Sources: EX §12, MB L9, EP §5
- Subtopics: Main frame versus child frame; frameLocator; Interact and assert inside frames; Nested iframes; Frame attach/detach and waiting; Cross-origin limitations conceptually; Diagnose incorrect frame targeting
- Practice and assessment: 13-step element lesson including nested frames and a wrong-frame debug task

### s08-dialogs-modals-tabs: Dialogs, modals, popups and tabs

- Phase 4 · target depth: hands-on · tracks: both · original levels: 9 · Built: s08-dialogs-modals-tabs (hands-on), s08-dialogs-modals-tabs-popups (hands-on)
- Skills: ui-dialogs-modals-tabs · Sources: EX §12, MB L9, EP §5
- Subtopics: JavaScript alert, confirm, prompt; Dialog event handling; HTML/custom modals, overlays, validation, confirmation; Popup and new-tab handling; waitForEvent('popup'); Multiple pages and correct-page assertions
- Practice and assessment: 13-step element lesson; handler-registered-too-late debug task

### s08-forms-inputs: Forms and input controls

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7 · Built: s08-gaps-keyboard-forms-accordion (hands-on), s08-forms-inputs (hands-on)
- Skills: ui-forms-inputs · Sources: EX §12, MB L7, EP §5
- Subtopics: Text, email, password, number, telephone, textarea, search; Labels and placeholders; Checkbox groups, radio buttons, toggles; Sliders; date, time and colour inputs; Contenteditable; Required/optional, validation and inline errors; Disabled and readonly controls; Submit/reset and keyboard-driven forms
- Practice and assessment: 13-step element lesson with validation-message assertions

### s08-file-operations: File upload, download and drag-and-drop

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7 · Built: s08-file-operations (hands-on)
- Skills: ui-file-operations · Sources: EX §12, MB L7, EP §5
- Subtopics: Single and multiple upload; File chooser and input upload; Download event, save path, filename and content verification; Drag and drop; Type and size validation and failure scenarios; Safe cleanup of generated files
- Practice and assessment: 13-step element lesson; validator reads real downloaded content

### s08-tables-grids: Tables and grids

- Phase 4 · target depth: hands-on · tracks: both · original levels: 6, 7 · Built: s08-gaps-tables-download-frames (hands-on), s08-tables-grids (hands-on)
- Skills: ui-tables-grids · Sources: EX §12, MB L6, EP §5
- Subtopics: Static and dynamic tables; Locate rows by cell content; row-specific actions; Sorting, filtering, pagination; Row selection and bulk actions; Nested tables; empty and loading states; Virtualised lists and grids; Verify data after operations
- Practice and assessment: 13-step element lesson; wrong-row mutant

### s08-menus-widgets: Menus and common widgets

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7 · Built: s08-menus-widgets (hands-on)
- Skills: ui-menus-widgets · Sources: EX §12, EP §5
- Subtopics: Navigation and nested menus; Hover and context menus; Tooltips, accordion, tabs, carousel; Expand/collapse, breadcrumbs, pagination; Keyboard navigation
- Practice and assessment: 13-step element lesson

### s08-advanced-shadow-svg-canvas: Advanced: Shadow DOM, SVG and canvas

- Phase 4 · target depth: hands-on · tracks: both · original levels: 9 · Built: s08-advanced-shadow-svg-canvas (hands-on)
- Skills: ui-advanced-elements · Sources: EX §12, MB L9, EP §5
- Subtopics: Shadow DOM; SVG; Canvas limitations and suitable validation strategies (canvas internals are not normal DOM)
- Practice and assessment: 13-step element lesson; honest statement of canvas limits

### s08-advanced-rich-text-drag: Advanced: rich-text editors, contenteditable and custom drag-and-drop

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7 · Built: s08-advanced-rich-text-drag (hands-on)
- Skills: ui-advanced-elements · Sources: EX §12, EP §5
- Subtopics: Rich-text editors and contenteditable; Custom drag and drop
- Practice and assessment: 13-step element lesson

### s08-advanced-dynamic-content: Advanced: dynamic content, infinite scroll, lazy loading, responsive and touch

- Phase 4 · target depth: hands-on · tracks: both · original levels: 7, 8 · Built: s08-advanced-dynamic-content (hands-on)
- Skills: ui-advanced-elements, actions-assertions-sync · Sources: EX §12, EP §5
- Subtopics: Infinite scroll and lazy loading; Transient notifications; Loading spinners and skeleton screens; Dynamic/asynchronous content; Responsive/mobile viewports; Keyboard shortcuts and touch interactions where supported
- Practice and assessment: 13-step element lesson

### s08-popup-iframe-context-workflow: Workflow: popup, iframe and multiple browser contexts together

- Phase 4 · target depth: hands-on · tracks: both · original levels: 9 · Built: s08-popup-iframe-context-workflow (hands-on)
- Skills: ui-frames-iframes, ui-dialogs-modals-tabs, contexts-auth-state · Sources: MB L9, EX §28
- Subtopics: Practical outcome of Level 9: a workflow involving a popup, an iframe and multiple contexts
- Practice and assessment: Integrated challenge; project 2 Interactive Elements application


## Stage 9: Browser contexts, authentication and state

Section: `playwright-academy` · Build phase: 3 · Source: EX §13

### s09-browser-context-page: Browser, BrowserContext, Page and Locator; tabs and isolation

- Phase 3 · target depth: hands-on · tracks: both · original levels: 9 · Built: s09-browser-context-page (hands-on)
- Skills: contexts-auth-state · Sources: EX §13, MB L9
- Subtopics: Browser versus BrowserContext; Pages and multiple tabs; Context isolation; Page and context lifecycle and cleanup
- Practice and assessment: Prove isolation: two contexts, separate cookies

### s09-cookies-storage: Cookies, localStorage and sessionStorage in tests

- Phase 3 · target depth: hands-on · tracks: both · original levels: 9, 10 · Built: s09-cookies-storage (hands-on)
- Skills: contexts-auth-state · Sources: EX §13, MB L9
- Subtopics: Cookies; localStorage and sessionStorage; Inspect, set and clear state
- Practice and assessment: Seed state and assert behaviour

### s09-auth-ui-api-login: Authentication: UI login, API login and storage state

- Phase 3 · target depth: hands-on · tracks: both · original levels: 10 · Built: s09-auth-ui-api-login (hands-on), s09-auth-storage-state (hands-on)
- Skills: contexts-auth-state, security-test-data · Sources: EX §13, MB L10
- Subtopics: UI-based login; API-based login; Storage state save and reuse; Cookies and tokens; Setup projects and dependencies; Secure handling of storage-state files (never commit)
- Practice and assessment: Create a setup project that saves state and reuse it

### s09-auth-roles-sessions: Roles, expired sessions, logout and MFA strategies

- Phase 3 · target depth: hands-on · tracks: both · original levels: 10, 19 · Built: s09-storage-state-per-role (hands-on), s09-auth-roles-sessions (hands-on)
- Skills: contexts-auth-state, security-test-data · Sources: EX §13, MB L10, MB L19
- Subtopics: Multiple user roles; role-based scenarios; Expired sessions and logout; MFA test strategies using safe test environments; Multi-user workflows; Role-based access
- Practice and assessment: Reuse authenticated state across roles and validate role-based behaviour (practical outcome)

### s09-emulation-permissions: Emulation, permissions, locale, offline, HTTP auth and certificates

- Phase 3 · target depth: hands-on · tracks: both · original levels: 9, 19 · Built: s09-emulation-permissions (hands-on), s09-emulation-network (hands-on)
- Skills: contexts-auth-state, a11y-compat · Sources: EX §13, MB L9
- Subtopics: Geolocation and permissions; Viewport and device emulation; Locale, timezone, colour scheme; Offline mode; HTTP authentication; HTTPS and certificate settings; Cross-browser projects
- Practice and assessment: Assert locale/timezone-dependent UI under emulation


## Stage 10: Test runner, configuration and execution

Section: `playwright-academy` · Build phase: 3 · Source: EX §14

### s10-structure-hooks-tags: Test structure: describe, hooks, annotations, tags, parameterisation

- Phase 3 · target depth: hands-on · tracks: both · original levels: 12 · Built: s10-hooks-after-cleanup (hands-on), s10-structure-hooks (hands-on), s10-tags-annotations (hands-on)
- Skills: fixtures-hooks · Sources: EX §14, MB L12
- Subtopics: test.describe; beforeEach, afterEach, beforeAll, afterAll; Annotations, tags, grep and filtering; skip, fixme, slow and conditional tests; responsible use; Parameterised tests
- Practice and assessment: Restructure a flat file using hooks and tags

### s10-config-projects: Configuration, projects and browser matrix

- Phase 3 · target depth: hands-on · tracks: both · original levels: 12 · Built: s10-config-projects (hands-on)
- Skills: config-environments, parallel-sharding · Sources: EX §14, MB L12
- Subtopics: Config structure; Projects and browser matrix; Project dependencies; Run one test, file, folder, project; Debug and headed modes
- Practice and assessment: Add a project and a project dependency

### s10-parallel-retries-timeouts: Parallelism, retries, timeouts, sharding and global setup

- Phase 3 · target depth: hands-on · tracks: both · original levels: 12 · Built: s10-parallel-retries-timeouts (hands-on), s10-global-setup-testinfo (hands-on)
- Skills: parallel-sharding, flaky-diagnosis · Sources: EX §14, MB L12
- Subtopics: Workers and parallelism; Serial execution and why it is usually avoided; Retries and why they must not hide defects; Test and expect timeouts; Sharding; Global setup and teardown; TestInfo; Output and exit codes
- Practice and assessment: Make a shared-data suite parallel-safe


## Stage 11: Fixtures and reusable architecture

Section: `framework-engineering` · Build phase: 3 · Source: EX §15

### s11-fixtures-basics: Fixtures: built-in, custom, scope and dependencies

- Phase 3 · target depth: hands-on · tracks: both · original levels: 12 · Built: s11-fixtures-basics (hands-on), s11-fixtures-scope-options (hands-on)
- Skills: fixtures-hooks · Sources: EX §15, MB L12
- Subtopics: What fixtures are and why they exist; Built-in and custom fixtures; Test-scoped versus worker-scoped; Fixture dependencies, setup and teardown; Extend the test object; Custom fixture options; Type-safe fixtures in TS and equivalent JS
- Practice and assessment: Write a custom fixture with teardown; fix a wrong-scope fixture

### s11-fixtures-practical: Practical fixtures: authenticated user, API and data

- Phase 3 · target depth: hands-on · tracks: both · original levels: 12 · Built: s11-fixtures-practical (hands-on)
- Skills: fixtures-hooks, parallel-sharding · Sources: EX §15, MB L12
- Subtopics: Reusable API / authenticated-user / data fixtures; Fixture composition and avoiding excessive abstraction; Practical outcome: maintainable suite with fixtures, multiple projects and controlled parallelism
- Practice and assessment: Build a fixture-based suite and run it in parallel


## Stage 12: Page Object Model and framework engineering

Section: `framework-engineering` · Build phase: 3 · Source: EX §16

### s12-pom-basics: Page Object Model principles

- Phase 3 · target depth: hands-on · tracks: both · original levels: 15 · Built: s12-pom-basics (hands-on)
- Skills: pom-framework · Sources: EX §16, MB L15
- Subtopics: Why framework architecture matters; POM principles, page classes and locators; Page actions and assertions
- Practice and assessment: Refactor a flat test into page objects

### s12-components-composition: Component objects, base pages, inheritance versus composition

- Phase 3 · target depth: hands-on · tracks: both · original levels: 15 · Built: s12-solid-patterns (hands-on), s12-components-composition (hands-on)
- Skills: pom-framework · Sources: EX §16, MB L15
- Subtopics: Reusable component objects; Base-page benefits and trade-offs; Inheritance versus composition; Avoid giant page classes and over-abstraction; SOLID principles and useful design patterns
- Practice and assessment: Replace a base-page hierarchy with composition

### s12-framework-structure: Framework structure, utilities, logging, standards and documentation

- Phase 3 · target depth: hands-on · tracks: both · original levels: 15 · Built: s12-lint-format-dependencies (hands-on), p09-framework-structure-config (hands-on), p09-framework-fixtures-pom-api (hands-on), p09-framework-quality-ci-docs (hands-on), s12-framework-structure (hands-on), s12-framework-standards (hands-on)
- Skills: pom-framework, config-environments · Sources: EX §16, MB L15
- Subtopics: Project folder structure; Fixtures and dependency management; Reusable utilities; Logging and error handling; Custom assertions; API service classes; Test organisation, naming and coding standards; ESLint and Prettier; Secrets and configuration separation; Documentation and onboarding; Practical outcome: small reusable framework
- Practice and assessment: Build a small framework from a starter workspace; validated by running its suite and mutants

### s12-framework-review: Framework code review, safe refactoring and explaining trade-offs

- Phase 3 · target depth: hands-on · tracks: both · original levels: 15, 20 · Built: s12-explain-your-framework (hands-on), s12-framework-review (hands-on)
- Skills: pom-framework, interview-communication · Sources: EX §16
- Subtopics: Framework code review; Safe refactoring; Separate test intent from implementation; Explain design decisions and trade-offs in interviews
- Practice and assessment: Review a flawed framework; written explanation rubric-assessed

### s12-ecommerce-ui-project: E-commerce UI automation project (Playwright)

- Phase 6 · target depth: hands-on · tracks: both · original levels: 21 · Built: p03-ecommerce-brief-register-search (hands-on), p03-ecommerce-cart-checkout (hands-on), p03-ecommerce-history-assessment (hands-on)
- Skills: integrated-projects, pom-framework · Sources: EX §28, MB L21
- Subtopics: Registration, login, search, filters, product, cart, checkout, address, order confirmation and history; Rebuilds the Shop Inspector checks with Playwright, fixtures and page objects
- Practice and assessment: Project 3: requirements, milestones, starter tests, failure scenarios and a final independent assessment


## Stage 13: Test data, environments and configuration

Section: `framework-engineering` · Build phase: 3 · Source: EX §17

### s13-test-data-basics: Test data: static, generated, unique, factories

- Phase 3 · target depth: hands-on · tracks: both · original levels: 16 · Built: s13-builders-pairwise (hands-on), s13-test-data-basics (hands-on)
- Skills: test-data-management · Sources: EX §17, MB L16
- Subtopics: Static versus generated data; Unique data and collisions; Setup, cleanup and isolation; Data factories and builders; JSON, CSV and spreadsheet input concepts; Synthetic data and privacy
- Practice and assessment: Write a data factory; fix a collision bug

### s13-data-driven: Data-driven and dynamically generated tests

- Phase 3 · target depth: hands-on · tracks: both · original levels: 16 · Built: s13-data-driven (hands-on)
- Skills: test-data-management, testing-test-design · Sources: EX §17, MB L16
- Subtopics: Data-driven testing; Dynamic test generation; Test categorisation; Dependencies and isolation; repeatability; Parallel-safe data and cleanup; Negative and boundary testing; Equivalence partitioning and pairwise applied
- Practice and assessment: Design a data-driven suite with reliable isolation (practical outcome)

### s13-environments-secrets: Environments, base URLs and secrets

- Phase 3 · target depth: hands-on · tracks: both · original levels: 15 · Built: s13-environments-secrets (hands-on)
- Skills: config-environments, security-test-data · Sources: EX §17, MB L15
- Subtopics: Environment variables and base URLs; Development / test / staging / production concepts; Secrets management; never hard-code or commit credentials; Environment validation and reproducibility
- Practice and assessment: Parameterise a suite by environment; spot a leaked secret

### s13-database-sql: Databases and SQL for test data

- Phase 3 · target depth: hands-on · tracks: both · original levels: 17 · Built: s13-database-sql (hands-on), s13-database-ui-checks (hands-on)
- Skills: database-sql, test-data-management · Sources: MB L17
- Subtopics: SQL basics; Relational database concepts; PostgreSQL / MySQL concepts (conceptual; no server installs); Node database clients; UI versus database validation; Data seeding and cleanup; Transactions; Test isolation; Synthetic data and privacy; Why Playwright is not a database testing tool
- Practice and assessment: Seed, query and clean a local node:sqlite database; validate a workflow via UI and DB (practical outcome)


## Stage 14: Debugging, diagnostics and flaky tests

Section: `debugging-reliability` · Build phase: 3 · Source: EX §18

### s14-failure-reading: Reading failures: assertions, stack traces, logging, breakpoints

- Phase 3 · target depth: hands-on · tracks: both · original levels: 14 · Built: s14-failure-reading (hands-on), s14-logging-breakpoints (hands-on)
- Skills: debugging-trace · Sources: EX §18, MB L14
- Subtopics: Assertion failures and stack traces; Error stack interpretation; Logging and breakpoints; Browser developer tools; VS Code breakpoints
- Practice and assessment: Diagnose supplied failure output

### s14-inspector-trace-viewer: Playwright Inspector, codegen, Trace Viewer, screenshots and video

- Phase 3 · target depth: hands-on · tracks: both · original levels: 14 · Built: s14-inspector-codegen (hands-on), s14-trace-screenshots (hands-on)
- Skills: debugging-trace · Sources: EX §18, MB L14
- Subtopics: Playwright Inspector and PWDEBUG/debug mode; Codegen and its limitations; Trace Viewer (downloadable trace plus show-trace command); Screenshots, video, attachments; Practical outcome: diagnose a failure with trace, screenshot, logs and error details
- Practice and assessment: Diagnose a broken test from a real captured trace and screenshot

### s14-console-network-diagnostics: Console messages, page errors and failed requests

- Phase 3 · target depth: hands-on · tracks: both · original levels: 14 · Built: s14-console-network-diagnostics (hands-on)
- Skills: debugging-trace, network-monitoring · Sources: EX §18, MB L14
- Subtopics: Console messages and page errors; Failed requests; Attachments and TestInfo
- Practice and assessment: Surface a hidden page error with listeners

### s14-flaky-diagnosis: Flaky tests, root cause and the Bug Simulator catalogue

- Phase 3 · target depth: hands-on · tracks: both · original levels: 14 · Built: p10-capstone-debug-run (hands-on), s14-flaky-diagnosis (hands-on), s14-bugsim-code (hands-on), s14-bugsim-setup (hands-on)
- Skills: flaky-diagnosis, debugging-trace · Sources: EX §18, MB L14, MB §6.8, MB §5.4
- Subtopics: Reproduce failures; product versus test versus environment defects; Flakiness causes: missing awaits, bad locators, races, shared data, fixed sleeps, unstable dependencies; Retry analysis and root-cause analysis; Failure triage; Authored defect catalogue: missing await, incorrect locator, weak assertion, fixed sleep, wrong timeout, wrong fixture scope, shared data in parallel, wrong API endpoint/payload
- Practice and assessment: One broken-test exercise per defect type; track independent solve versus hint usage


## Stage 15: Reporting and quality metrics

Section: `cicd-reporting` · Build phase: 3 · Source: EX §19

### s15-reporters: Reporters and result artefacts

- Phase 3 · target depth: hands-on · tracks: both · original levels: 14 · Built: s15-reporters (hands-on)
- Skills: reporting · Sources: EX §19, MB L14
- Subtopics: HTML, list, JSON and JUnit reporters; Custom reporters overview; Allure concepts only if useful and approved; Result states, screenshots, traces, logs
- Practice and assessment: Configure reporters and read the generated JSON/JUnit

### s15-quality-metrics: Quality metrics and honest reporting

- Phase 3 · target depth: content · tracks: shared · original levels: 14, 20 · Built: s15-quality-metrics (content)
- Skills: reporting, interview-communication · Sources: EX §19, MB L20
- Subtopics: Failure summaries; Pass-rate limitations, flaky-test tracking, duration; Coverage versus quality; Stakeholder-friendly reporting; Never hide failures or use vanity metrics
- Practice and assessment: Critique a misleading dashboard


## Stage 16: CI/CD and YAML

Section: `cicd-reporting` · Build phase: 6 · Source: EX §20

### s16-ci-concepts: CI/CD concepts and pipeline vocabulary

- Phase 6 · target depth: content · tracks: shared · original levels: 18 · Built: s16-ci-concepts (content)
- Skills: ci-cd-yaml · Sources: EX §20, MB L18
- Subtopics: What CI/CD means and why tests run in pipelines; Pipeline, job, step, runner, artifact; Git branch and pull-request workflow; Pipeline triggers; Smoke versus regression; nightly execution; Pull request quality gates; Never connect to or modify a organization pipeline without explicit authorisation
- Practice and assessment: Scenario questions; pipeline-reading exercises

### s16-yaml-basics: YAML from beginner level

- Phase 6 · target depth: hands-on · tracks: shared · original levels: 18 · Built: s16-yaml-basics (hands-on)
- Skills: ci-cd-yaml · Sources: EX §20, MB L18
- Subtopics: YAML syntax: scalars, maps, lists, indentation; Common YAML mistakes; Environment variables and secrets in YAML
- Practice and assessment: Fix invalid YAML; validate structure by parsing it

### s16-github-actions-pipeline: GitHub Actions sample pipeline for Playwright

- Phase 6 · target depth: hands-on · tracks: both · original levels: 18 · Built: s16-gha-workflow-basics (hands-on), s16-gha-practical-outcome (hands-on), s16-gha-scale-matrix-shard (hands-on), s16-gha-flaky-secrets (hands-on)
- Skills: ci-cd-yaml, parallel-sharding, reporting · Sources: EX §20, MB L18
- Subtopics: Dependency installation and lockfiles; Browser installation in an approved CI environment; Run Playwright; fail the pipeline on test failure; Publish reports and artifacts; Caching; Matrix execution, parallel jobs and sharding; Retries and flaky tests in CI; failure triage; Environment secrets; Practical outcome: sample pipeline (no real organization pipeline)
- Practice and assessment: Author a workflow YAML validated structurally; no real pipeline is run

### s16-other-ci-docker-linux: Jenkins, Azure DevOps, Docker and Linux essentials (concepts)

- Phase 6 · target depth: content · tracks: shared · original levels: 18 · Built: s16-other-ci-docker-linux (content), s16-docker-linux-essentials (content)
- Skills: ci-cd-yaml, terminal-shell · Sources: EX §20, MB L18
- Subtopics: Jenkins concepts; Azure DevOps concepts; Docker concepts (no Docker required); Linux command-line essentials; Local pipeline concepts where feasible
- Practice and assessment: Concept questions and config-reading exercises; limitation documented (no Docker/admin)


## Stage 17: Playwright Library and adjacent tools

Section: `playwright-academy` · Build phase: 3 · Source: EX §21

### s17-library-standalone: Playwright Library: standalone automation

- Phase 3 · target depth: hands-on · tracks: both · original levels: 23 · Built: s17-library-first-script (hands-on), s17-library-services (hands-on)
- Skills: pw-library · Sources: EX §21, MB L23
- Subtopics: Test Runner versus Library; BrowserType, Browser, Context, Page, Locator, Frame; APIRequestContext; Launch browser, create context/page, cleanup (lifecycle); Standalone Node scripts; Event-driven automation; Reusable automation services and CLI automation; When to use Playwright Test and when not to; Practical outcome: standalone script compared with a Test suite
- Practice and assessment: Write and run a standalone script through the real runner

### s17-adjacent-tools-ai: Adjacent tools and AI/MCP concepts

- Phase 3 · target depth: content · tracks: shared · original levels: 23 · Built: s17-adjacent-tools-ai (content)
- Skills: pw-library, performance-awareness · Sources: EX §21, MB L23
- Subtopics: Postman, k6, JMeter, accessibility tools, static analysis awareness; UI tests are not a substitute for load testing; Browser automation integrations and AI/MCP concepts (concept only; no AI dependency)
- Practice and assessment: Tool-selection scenarios


## Stage 18: API Testing Academy

Section: `api-testing` · Build phase: 4 · Source: EX §22

### s18-http-api-foundations: HTTP and API foundations

- Phase 4 · target depth: hands-on · tracks: shared · original levels: 13 · Built: s18-http-api-foundations (hands-on)
- Skills: api-fundamentals · Sources: EX §22, MB L13
- Subtopics: What an API is; why frontends call APIs; REST and resource-oriented endpoints; Request/response lifecycle; GET, POST, PUT, PATCH, DELETE; Status codes and families; Headers, path and query parameters, body; JSON objects, arrays, types; Content-Type and Accept; Cookies and tokens; Authentication versus authorisation; Safe methods and idempotency; API documentation and contract basics
- Practice and assessment: Read and predict responses from the local synthetic API

### s18-apirequestcontext: Playwright APIRequestContext

- Phase 4 · target depth: hands-on · tracks: both · original levels: 13 · Built: s18-apirequestcontext (hands-on)
- Skills: pw-api-testing · Sources: EX §22, MB L13
- Subtopics: APIRequestContext and the request fixture; playwright.request.newContext; GET, POST, PUT, PATCH, DELETE; Base URL, path and query parameters; Headers, authentication, JSON bodies; Form and multipart requests where supported; Status, headers, JSON and text bodies; Context disposal and cleanup; Config and reusable API helpers
- Practice and assessment: Guided API test against the local API, validated against mutated API behaviour

### s18-api-assertions-validation: API assertions, schemas and negative/boundary tests

- Phase 4 · target depth: hands-on · tracks: both · original levels: 13 · Built: s18-api-assertions-validation (hands-on)
- Skills: pw-api-testing · Sources: EX §22, MB L13
- Subtopics: Status and response assertions; Required fields, types, values, nested JSON; Arrays, headers, content type; Schema / contract validation; Created resource IDs; Error response validation; Pagination, sorting, filtering; Business rules and relationships; Negative and boundary tests
- Practice and assessment: Write contract and negative tests that must catch API mutants

### s18-api-auth-authz: API authentication and authorisation

- Phase 4 · target depth: hands-on · tracks: both · original levels: 13, 10 · Built: s18-api-auth-authz (hands-on)
- Skills: api-auth-test-data, security-test-data · Sources: EX §22, MB L13
- Subtopics: Basic auth, bearer tokens, API keys, cookies; Token acquisition, reuse and expiry; Invalid tokens; 401 versus 403; Role-based access testing; Synthetic credentials only
- Practice and assessment: Test 401/403 matrix across roles

### s18-api-data-workflows: API data, CRUD workflows and cleanup

- Phase 4 · target depth: hands-on · tracks: both · original levels: 13 · Built: s18-api-data-workflows (hands-on)
- Skills: api-auth-test-data, test-data-management · Sources: EX §22, MB L13
- Subtopics: CRUD workflows; Chain requests using returned IDs; Setup, teardown and cleanup; Unique test data and isolation; Avoid order-dependent tests; Reusable fixtures and environment config; Duplicate-submission scenarios; Upload/download API scenarios where supported; Mocking APIs (cross-reference to Network lab)
- Practice and assessment: CRUD chain with guaranteed cleanup

### s18-api-ui-integration: API plus UI integration

- Phase 4 · target depth: hands-on · tracks: both · original levels: 13 · Built: s18-api-ui-integration (hands-on)
- Skills: pw-api-testing, contexts-auth-state · Sources: EX §22, MB L13
- Subtopics: Create data through the API and verify in the UI; Authenticate through the API and reuse browser state; Verify UI actions through the API; Use API for preconditions and cleanup; Know when the UI journey itself must be tested; Separate UI and API validation responsibilities
- Practice and assessment: UI/API end-to-end workflow (practical outcome)

### s18-api-projects: API projects on local synthetic APIs

- Phase 4 · target depth: hands-on · tracks: both · original levels: 13, 21 · Built: p06-bank-api-milestones (hands-on), p06-bank-assessment (hands-on), p07-crm-api-milestones (hands-on), p07-crm-assessment (hands-on), p08-insurance-api-milestones (hands-on), p08-insurance-assessment (hands-on), s18-api-projects (hands-on)
- Skills: pw-api-testing, integrated-projects · Sources: EX §22, EX §28
- Subtopics: Registration and login; Product catalogue and search; Cart and order workflow; Banking-style accounts and simulated transfers; CRM CRUD; Insurance-style policy and claim workflow
- Practice and assessment: Project 4 API testing; banking/CRM/insurance APIs may be depth-marked if time-boxed


## Stage 19: Network Mocking and Interception Lab

Section: `network-mocking` · Build phase: 4 · Source: EX §23

### s19-network-foundations: Network foundations in the browser

- Phase 4 · target depth: hands-on · tracks: both · original levels: 11 · Built: s19-network-foundations (hands-on)
- Skills: network-monitoring · Sources: EX §23, MB L11
- Subtopics: API testing versus network mocking: complementary, not interchangeable; Browser request/response lifecycle; Methods, URLs, headers, payloads; Response status and timing; HTTP failure versus network-level failure; Browser Network panel; Request and response events
- Practice and assessment: Capture and assert real requests with page.on('request'/'response')

### s19-routing-core: Routing: route, fulfill, continue, abort, fetch

- Phase 4 · target depth: hands-on · tracks: both · original levels: 11 · Built: s19-routing-core (hands-on)
- Skills: network-mocking · Sources: EX §23, MB L11, EP §5
- Subtopics: page.route(); browserContext.route(); Route matching; route.fulfill(); route.continue(); route.abort(); route.fetch(); Modify request/response headers and payloads; Overlapping routes and handler ordering; unroute / remove handlers; Scope a mock so unrelated requests are unaffected; Verified against the installed Playwright version
- Practice and assessment: Implement each route action; mutant checks that unmocked calls still reach the app

### s19-mock-scenarios: Mocking scenarios and UI-state verification

- Phase 4 · target depth: hands-on · tracks: both · original levels: 11 · Built: s19-mock-more-statuses (hands-on), s19-mock-scenarios (hands-on)
- Skills: network-mocking · Sources: EX §23, MB L11
- Subtopics: Successful GET/POST; Empty results and malformed payloads; 400, 401, 403, 404, 409, 429, 500; Slow responses and loading indicators; Intermittent failure and retries; Abort and offline/unavailable service; Authentication and authorisation outcomes; Pagination, search, filtering, feature flags; Dependent API calls; Verify loading, empty, error and retry UI states; Confirm a mocked request did not reach an external service; Avoid over-mocking end-to-end tests
- Practice and assessment: Test UI under successful, failed and mocked responses (practical outcome)

### s19-har: HAR record and replay

- Phase 4 · target depth: hands-on · tracks: both · original levels: 11 · Built: s19-har (hands-on)
- Skills: network-mocking, security-test-data · Sources: EX §23, MB L11
- Subtopics: What HAR files are; Record and replay with supported Playwright capabilities; Update versus strict replay; Sanitise sensitive information in HAR files
- Practice and assessment: Record a HAR from the local app and replay it

### s19-websocket-sw-cors: WebSockets, service workers, CORS and caching

- Phase 4 · target depth: content · tracks: both · original levels: 11, 19 · Built: s19-websocket-service-workers (hands-on), s19-cors-and-caching (hands-on)
- Skills: network-mocking, network-monitoring · Sources: EX §23, MB L11, MB L19, EP §5
- Subtopics: WebSocket awareness and the routing/mocking capabilities actually supported by the installed version; Service worker considerations; CORS; Cache considerations; Mocking limitations
- Practice and assessment: Verify capability claims against the installed version; scenario questions

### s19-network-lab-apps: Local network lab scenario apps

- Phase 4 · target depth: hands-on · tracks: both · original levels: 11 · Built: s19-network-lab-apps (hands-on)
- Skills: network-mocking · Sources: EX §23, EX §28
- Subtopics: Success, empty state, delayed response, spinner, server error, retry, unauthorised, rate limit, malformed data, offline failure, search suggestions, pagination
- Practice and assessment: Learner implements routes, runs the UI test, validates visible behaviour; Project 5 network mocking


## Stage 20: SDET test strategy and engineering

Section: `testing-foundations` · Build phase: 6 · Source: EX §24

### s20-test-strategy: Test strategy, test doubles and automation ROI

- Phase 6 · target depth: hands-on · tracks: shared · original levels: 19, 20 · Built: p10-capstone-requirements-strategy (hands-on), p10-capstone-build-suite (hands-on), p10-capstone-report-explain (hands-on), s20-test-pyramid-doubles (hands-on), s20-risk-strategy-roi (hands-on), iv-round-js-ts-coding (hands-on), iv-round-playwright-coding (hands-on), iv-round-api-coding (hands-on), iv-round-debugging (hands-on), iv-round-design-verbal (hands-on)
- Skills: risk-test-strategy · Sources: EX §24
- Subtopics: Unit, component, integration, contract and end-to-end boundaries; API test strategy and service dependencies; Test doubles: mock, stub, fake; What to mock versus test against a real local service; Data and state management; Risk-based coverage and test selection; Test maintenance cost and automation ROI; Code review and readable tests
- Practice and assessment: Write a risk-based test strategy for a supplied app; rubric assessed

### s20-enterprise-standards: Enterprise automation standards

- Phase 6 · target depth: hands-on · tracks: shared · original levels: 20 · Built: s20-standards-practice (hands-on), s20-standards-governance (hands-on), s20-framework-review (hands-on)
- Skills: enterprise-standards, pom-framework · Sources: MB L20
- Subtopics: Governance and standards; Naming conventions; Code review; Reusability and maintainability; Framework scalability; Ownership and support; Quality gates; Flaky-test quarantine and remediation; Execution optimisation; Reporting and metrics; Documentation and onboarding; Version and dependency management; Secrets management; Observability; Failure triage and root-cause analysis; Practical outcome: review a framework and propose measurable improvements
- Practice and assessment: Review a supplied framework and propose improvements with measures

### s20-e2e-strategy: End-to-end strategy and multi-user workflows

- Phase 6 · target depth: content · tracks: shared · original levels: 19 · Built: s20-e2e-strategy (content)
- Skills: risk-test-strategy · Sources: MB L19
- Subtopics: End-to-end strategy; Multi-user workflows; Network resilience; Choosing what E2E should cover
- Practice and assessment: Scenario design tasks


## Stage 21: Accessibility, compatibility and security awareness

Section: `testing-foundations` · Build phase: 6 · Source: EX §25

### s21-accessibility: Accessibility testing

- Phase 6 · target depth: hands-on · tracks: both · original levels: 19 · Built: s21-a11y-semantics-keyboard (hands-on), s21-a11y-wcag-tooling (hands-on)
- Skills: a11y-compat · Sources: EX §25, MB L19
- Subtopics: Semantic HTML, accessible roles and names, keyboard navigation; WCAG concepts; Basic accessibility testing with Playwright semantics and keyboard tests; Approved local tooling (axe only if approved)
- Practice and assessment: Keyboard and role/name tests against an accessible and an inaccessible page variant

### s21-compatibility-i18n-visual: Cross-browser, responsive, i18n and visual regression

- Phase 6 · target depth: hands-on · tracks: both · original levels: 19 · Built: s21-suite-plan-practical (hands-on), s21-cross-browser-responsive (hands-on), s21-i18n-testing (hands-on), s21-visual-regression (hands-on)
- Skills: a11y-compat, visual-regression-i18n · Sources: EX §25, MB L19
- Subtopics: Cross-browser test strategy; Browser/viewport compatibility and responsive behaviour; Device emulation; Internationalisation and localisation testing; Visual regression testing (toHaveScreenshot): setup, baselines, platform variance, masking; Practical outcome: cross-browser and accessibility-aware suite
- Practice and assessment: Cross-browser project run; visual baseline workflow in an isolated workspace

### s21-security-awareness: Security awareness for testers

- Phase 6 · target depth: content · tracks: shared · original levels: 19 · Built: s21-security-login-access (content), s21-security-data-secrets (content)
- Skills: security-test-data · Sources: EX §25, MB L19
- Subtopics: Authentication, authorisation, input validation, session handling; Sensitive-data exposure; Safe secrets and synthetic data; Never test a system without permission; Security testing concepts
- Practice and assessment: Spot-the-vulnerability scenarios on synthetic data


## Stage 22: Performance and reliability awareness

Section: `testing-foundations` · Build phase: 6 · Source: EX §26

### s22-performance-reliability: Performance and reliability awareness

- Phase 6 · target depth: content · tracks: shared · original levels: 19 · Built: s22-performance-basics (content), s22-timing-reliability (content)
- Skills: performance-awareness · Sources: EX §26, MB L19
- Subtopics: Functional automation versus load/performance testing; Why Playwright UI tests are not load-testing tools (use k6 or JMeter); Basic performance observations and Web Vitals concepts; Response-time assertions only with justified thresholds in stable environments; Load/stress concepts; k6/JMeter awareness; Reliability, resilience, graceful degradation
- Practice and assessment: Measure and critique timing assertions; scenario questions


## Stage 23: Professional communication

Section: `testing-foundations` · Build phase: 6 · Source: EX §27

### s23-professional-communication: Professional communication

- Phase 6 · target depth: hands-on · tracks: shared · original levels: 20, 24 · Built: s23-present-roi (hands-on), s23-defect-reports-rca (hands-on), s23-review-and-present (hands-on)
- Skills: interview-communication · Sources: EX §27
- Subtopics: Clear defect report: environment, steps, expected/actual, evidence; Root cause versus symptom; Code review and automation PR review; Explain framework architecture and trade-offs; Communicate coverage, risks and known gaps; Collaborate with developers, product owners and QA; Present test strategy and automation ROI
- Practice and assessment: Written communication tasks scored against rubrics (not keywords)

## Projects (EX §28; Master Brief Level 21 projects mapped)

| # | Project | MB project | Phase | Depth target | Scope |
|---|---|---|---|---|---|
| 1 | Web fundamentals playground | - | 2 | hands-on | HTML pages, forms, links, buttons, lists, tables and locators |
| 2 | Interactive Elements application | - | 4 | hands-on | All dropdown, calendar, iframe, dialog, form, file, table, menu, shadow DOM and dynamic element categories |
| 3 | E-commerce UI automation | 1 | 6 | hands-on | Registration, login, search, filters, product, cart, checkout, address, order confirmation and history |
| 4 | API testing project | - | 4 | hands-on | Authentication, CRUD, validation, negative tests, pagination, reusable helpers, cleanup |
| 5 | Network mocking project | - | 4 | hands-on | Success, empty, server errors, slow response, expired session, retry and failure simulation |
| 6 | Banking-style synthetic workflow | 2 | 6 | hands-on | Fake accounts, login, roles, beneficiaries, simulated transfers, history, API/UI checks, audit-style display. Fake money only (If time-boxed, mark depth honestly (content/outline) rather than hide) |
| 7 | CRM | 3 | 6 | hands-on | Customer CRUD, search, filters, pagination, roles, API/UI validation, data cleanup |
| 8 | Insurance-style workflow | 5 | 6 | hands-on | Synthetic onboarding, policy details, dummy document upload, simulated claims, status tracking and audit history |
| 9 | Enterprise Playwright framework | 4 | 6 | hands-on | JS and TS, config, environments, POM, components, fixtures, API helpers, factories, auth, logs, reporting, traces, parallelism, CI example, documentation |
| 10 | SDET capstone | - | 6 | hands-on | Requirements analysis, risk/test strategy, UI/API tests, data setup/cleanup, network mocks, deliberate debugging, cross-browser/parallel execution, reporting, architecture explanation, limitations |

Every project needs: requirements, synthetic data, local app/API, starter tests, acceptance criteria, guided milestones, independent challenges, automated validation, final independent assessment, failure scenarios, review checklist.

## Graduation evidence (MB §9.1)

| ID | Evidence | Phase |
|---|---|---|
| g01 | JavaScript fundamentals assessment | 2 |
| g02 | TypeScript fundamentals assessment | 2 |
| g03 | Playwright locator and interaction exercises | 3 |
| g04 | Assertions and synchronisation exercises | 3 |
| g05 | Authentication and network exercises | 4 |
| g06 | API test suite | 4 |
| g07 | Framework build using POM and fixtures | 3 |
| g08 | Debugging of broken tests | 3 |
| g09 | Parallel execution and CI/CD exercise | 6 |
| g10 | At least three mock interviews | 7 |
| g11 | Capstone project | 6 |
| g12 | Explain design choices without relying on AI | 7 |

## Interview readiness gates (EX §29)

- JavaScript
- TypeScript
- Node.js and npm
- Test design
- Playwright UI
- Interactive elements
- API testing
- Network mocking
- Framework
- Debugging
- CI/CD
- Integrated project
- Explaining trade-offs without copied answers

## Interview Centre scope

Bands: Junior (0-2 years); Intermediate (2-5 years); Senior (5-8 years); Lead (8+ years).

Areas:
- Computer/terminal basics
- Node.js and npm
- JavaScript and async programming
- TypeScript
- HTML/CSS/DOM/browser
- HTTP and testing fundamentals
- Git
- Playwright setup, locators, actions, assertions and UI elements
- API testing and authentication
- Network mocking
- Fixtures, POM and framework design
- Debugging and flaky tests
- CI/CD and YAML
- Real SDET scenarios and coding rounds
- Framework architecture and communication

Required behaviour:
- Competency being assessed shown per question
- Attempt before revealing a suggested answer
- Coding and reasoning tasks reusing the runner
- Why common wrong approaches fail
- Performance tracking and new questions for weak areas
- Timed mock interviews: coding, debugging, design, verbal
- Honest readiness gaps; no job guarantee

## Learning-experience requirements (user decision 2026-11-22)

- Interactive lessons: short explanations, visual diagrams, relatable analogies, real-world scenarios
- A small challenge after every concept, with instant feedback and an explanation of why
- Progressive difficulty: quick win, guided, debug mission, independent challenge
- Debugging missions and practical puzzles in every phase
- Visible execution results for all code, with real pass/fail
- Encouraging, specific feedback; mistakes framed as information, never as failure; real output is never hidden
- Achievements earned only from real evidence (validated runs, hint-free challenges, debug missions solved, bounce-backs)
- Streaks and skill milestones that reflect real practice days and real mastery states
- Realistic projects that connect concepts (Shop Inspector in Phase 2, then larger projects)
- Gamification never replaces technical depth: every activity teaches and validates a genuine skill

## Cross-cutting content requirements

- Learning modes (MB §3.2): Learn, Practice, Challenge, Debug, Project, Interview
- Knowledge Library collections (MB §5.6): Quick references, Locator guide, Assertion guide, CLI cheat sheet, Common errors, Framework patterns, Interview notes
- Authored defect catalogue (MB §6.8, no AI needed): Missing await; Incorrect locator; Weak assertion; Fixed sleep; Wrong timeout; Incorrect fixture scope; Shared data causing parallel failures; Wrong API endpoint or payload
- Lesson template sections (EX §31): Why it matters and real SDET use case; Prerequisites and links; Plain-language explanation with acronyms defined; Local demonstration; Code walkthrough; JavaScript example; TypeScript example; Guided practice; Real execution; Expected result and assertion; Failure lab; Debugging task; Independent challenge; Knowledge check; Interview connection; Mastery evidence
