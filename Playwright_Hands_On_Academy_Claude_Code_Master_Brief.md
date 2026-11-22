# Playwright Hands-On Academy
## Master Build Brief for Claude Code — Local-First, Multi-Agent Implementation

**Purpose:** Use this document as the primary instruction file for Claude Code to plan, coordinate multiple agents, build, test, and document a local single-user Playwright learning web application.

**Immediate objective:** Build the first usable version locally on a organization-managed computer during the available two-day build window.

**Long-term objective:** Preserve a clean architecture so the application can later be expanded into an AI-powered, multi-user, production-grade learning platform. Do not build that future infrastructure now.

---

# 0. Instructions to Claude Code — Read This First

You are the **Lead Engineer and Multi-Agent Orchestrator** for this project. Do not behave like a single coding assistant that edits files sequentially without planning.

## 0.1 Required multi-agent approach

Use Claude Code's available agent/team/subagent capabilities to **fan out independent workstreams in parallel** wherever the work can be safely separated. First inspect the repository and the available Claude Code capabilities. Use the actual supported agent mechanism available in this environment; do not invent commands or claim agents were started if they were not.

If agent teams are supported, use a team with a lead and specialist teammates. If only subagents are supported, delegate focused tasks to subagents and integrate their results. If neither is available, state that limitation and use clearly separated workstreams yourself.

Create and coordinate these workstreams:

| Agent | Responsibility | Expected deliverables |
|---|---|---|
| Agent 1 — Product & Curriculum | Information architecture, navigation, lesson model, syllabus, lesson content | Curriculum structure, lesson data, learning flow |
| Agent 2 — UI/UX | Visual system, responsive layout, dashboard, lesson screens, editor layout | Reusable UI components and polished screens |
| Agent 3 — Playwright Runtime | Local execution service, test runner integration, result model, execution safety | Working local test execution and result reporting |
| Agent 4 — Practice Application & Exercises | Local sample web app, exercise scenarios, validators, broken-test scenarios | Practice website and real hands-on tasks |
| Agent 5 — Progress & Persistence | Local progress, attempts, completion, settings, persistence | Data model and progress services |
| Lead / Integrator | Architecture, task breakdown, shared contracts, integration, end-to-end tests, documentation | Coherent working application |

**AI features are a later workstream**, unless the core MVP is completed early. Do not allow an AI agent to create a dependency on a paid or remote API in the first release.

### Agent coordination rules

1. The lead must inspect the existing repository before assigning implementation tasks.
2. Create a short architecture plan and task board before parallel coding.
3. Define shared interfaces, file ownership, route contracts, data schemas, and API contracts before agents edit overlapping areas.
4. Give each agent a bounded task with:
   - Objective
   - Files/directories it owns
   - Files it must not modify
   - Interfaces it must follow
   - Acceptance criteria
   - Required tests
   - Expected summary of changes
5. Avoid having multiple agents edit the same file simultaneously.
6. Agents must not independently replace the overall architecture or add major dependencies without lead approval.
7. Ask agents to report completed work, changed files, commands run, tests passed/failed, known limitations, and integration notes.
8. The lead must review all agent output, resolve conflicts, integrate the work, and run the complete test suite.
9. Do not assume an agent's work is correct merely because it reports completion. Inspect the code and run tests.
10. If a workstream is blocked, the lead should reassign or implement the smallest necessary integration change.
11. Keep the project runnable after each major integration milestone.
12. Do not waste time spawning agents for trivial tasks. Use parallelism where tasks are genuinely independent.

### Recommended execution order

**Stage A — Reconnaissance and plan**
- Inspect the repository, package manager, existing code, and machine environment.
- Check Node.js, npm/pnpm, Git, and Playwright/browser availability.
- Read existing project instructions such as `CLAUDE.md`, README, and package scripts.
- Do not overwrite an existing project blindly.
- Produce `docs/BUILD_PLAN.md`, `docs/ARCHITECTURE.md`, and a task breakdown.
- Identify organization-system restrictions before installing packages or downloading browsers.

**Stage B — Parallel foundations**
- UI/UX agent builds the shell and reusable components.
- Curriculum agent creates the curriculum and lesson data model.
- Practice app agent builds the local practice website and exercise specifications.
- Runtime agent builds the local execution service against agreed contracts.
- Persistence agent builds local progress storage against agreed contracts.

**Stage C — Integration**
- Lead connects the UI, lesson data, runtime, exercises, and persistence.
- Run real end-to-end flows.
- Fix integration defects rather than leaving disconnected demo screens.

**Stage D — Hardening and handover**
- Run lint, typecheck, unit tests, integration tests, and end-to-end tests.
- Verify a clean startup from documented commands.
- Create a concise README and known-limitations list.
- Demonstrate the complete learner journey locally.

## 0.2 Work autonomously, but do not take risky actions

Use good engineering judgment and make reasonable low-risk decisions without repeatedly asking the user. However:

- Do not use administrator privileges or bypass organization endpoint controls.
- Do not install unapproved software, browser binaries, services, extensions, or system packages.
- Do not change organization proxy, firewall, antivirus, device-management, or security settings.
- Do not upload organization files, source code, credentials, or internal data to external AI services.
- Do not inspect unrelated organization directories or repositories.
- Do not use real organization/customer data in sample exercises.
- Do not expose a local execution server to the network.
- Do not run destructive commands, mass-delete files, or overwrite user work.
- If a required action is blocked by organization policy or permissions, stop that action and report the exact blocker with a safe alternative.

Use only synthetic sample data. Keep secrets out of source control and logs.

## 0.3 Definition of done

The project is not complete when the UI merely looks finished. It is complete when a learner can:

1. Open the local app.
2. Select a JavaScript or TypeScript learning path.
3. Open a lesson.
4. Read a concise explanation.
5. edit starter code in an editor.
6. Run a real Playwright test against a local practice application.
7. See the real pass/fail result and useful error output.
8. Complete a guided exercise.
9. Attempt an independent challenge.
10. See progress saved locally.
11. Refresh the app and retain progress.
12. Complete at least one end-to-end mini-project.

If a feature is not actually implemented, label it **Coming later** or **Not implemented**. Do not present a static mockup as working functionality.

---

# 1. Product vision

Build an interactive learning platform that teaches **Playwright automation using JavaScript and TypeScript** through practical, learn-by-doing experiences.

This must not be a static tutorial website. It should be a personal automation training lab where the learner:

1. Learns a concept in a short explanation.
2. Sees a practical demonstration.
3. Writes or completes code in an editor.
4. Runs the code against a real local practice application in a browser.
5. Sees the actual execution result.
6. Encounters intentionally designed failures.
7. Debugs and fixes those failures.
8. Completes an independent challenge.
9. Proves understanding through an assessment.
10. Applies the skill in realistic projects and interview scenarios.

> **Learn it. Write it. Run it. Break it. Debug it. Fix it. Build it independently.**

The learner must not be able to complete a module merely by reading content or clicking Next. Practical work and demonstrated understanding are essential.

## 1.1 Intended outcome

After completing the full curriculum and passing its practical assessments, a learner should be able to independently:

- Write Playwright tests in JavaScript and TypeScript.
- Select robust locators and interact with web applications.
- Use assertions, auto-waiting, browser contexts, fixtures, and hooks correctly.
- Automate UI and API workflows.
- Debug failed and flaky tests using logs, screenshots, traces, and the Playwright Inspector.
- Design and maintain a reusable Page Object Model (POM) framework.
- Manage test data, environments, authentication, and parallel execution.
- Integrate tests into CI/CD pipelines.
- Explain technical decisions in interviews.
- Build, run, troubleshoot, and maintain an automation framework without depending on AI to write every line.

The platform can help learners become interview-ready, but must not promise that completing a course guarantees a job or successful interview.

## 1.2 Product principles

1. Hands-on first; theory second.
2. Short explanations; detailed reference material available separately.
3. Real execution; no fabricated test results.
4. Progressive independence; hints reduce as skills improve.
5. JavaScript and TypeScript are both first-class learning paths.
6. Debugging is a core skill, not an optional extra.
7. AI is a mentor, not a replacement for learner effort.
8. Progress is evidence-based.
9. Local-first for the first release.
10. Safe execution; no unrestricted access to the host computer.
11. Modular architecture for future expansion.
12. No unnecessary infrastructure in the MVP.

---

# 2. Scope and delivery strategy

## 2.1 Phase 1 — Local single-user MVP

Build a usable local application that includes:

- Dashboard and learning progress.
- Structured curriculum for JavaScript, TypeScript, and Playwright.
- Lesson pages with concise explanations and demonstrations.
- Hands-on code editor.
- Local Playwright test execution.
- A local sample application used as the browser test target.
- Real browser execution feedback.
- Guided exercises and independent challenges.
- Debugging exercises with intentionally broken tests.
- Local progress persistence.
- Searchable reference/knowledge section.
- At least one realistic end-to-end mini-project.
- Modular AI integration points, without requiring AI for the core learning loop.

The first release is for one learner on one machine. Store progress locally using a simple persistence mechanism appropriate to the chosen stack.

## 2.2 Out of scope for Phase 1

Do not implement these unless the user explicitly approves a later scope change:

- Public hosting or internet-facing deployment.
- Multi-user accounts, registration, roles, or tenant management.
- Cloud databases or cloud storage.
- Kubernetes or distributed orchestration.
- Redis, queues, and remote worker pools.
- Payment or subscription features.
- Public course authoring or a marketplace.
- Social features, leaderboards, or community chat.
- Mobile applications.
- Production-grade voice AI.
- Automatic, unreviewed code repair.
- Arbitrary shell access from the browser editor.
- Unrestricted execution of code supplied by external users.

## 2.3 Future phases

Keep the design ready for these, but do not implement them prematurely:

- Phase 2: Better debugging, trace inspection, more projects, richer assessments.
- Phase 3: AI Tutor, AI Code Mentor, AI Test Healer, AI Tutorial Generator.
- Phase 4: Interview Centre, timed mock interviews, coding and debugging rounds.
- Phase 5: Learning analytics, adaptive learning plans, generated exercises.
- Phase 6: Multi-user deployment, isolated execution workers, authentication, cloud persistence, administration, and production observability.

---

# 3. Required learning experience

## 3.1 Standard lesson workflow

Every practical lesson should follow this structure:

1. **Learning objective:** What the learner will be able to do, prerequisites, and estimated time.
2. **Concept introduction:** Concise beginner-friendly explanation and why it matters in real projects.
3. **Demonstration:** Small correct example with important lines explained.
4. **Guided exercise:** Starter code with TODOs and progressive hints.
5. **Run and observe:** Execute actual code; show pass/fail, duration, error output, and browser feedback.
6. **Debugging activity:** Include a realistic failure where appropriate; ask the learner to identify its cause.
7. **Independent challenge:** New task without giving away the solution.
8. **Automated validation:** Validate behavior, not merely the presence of keywords in source code.
9. **Knowledge check:** A few meaningful conceptual and interview-style questions.
10. **Mastery decision:** Save attempt history and complete the skill only when practical criteria are satisfied.

## 3.2 Learning modes

- **Learn mode:** Explanation plus guided example.
- **Practice mode:** Starter code, editor, and hints.
- **Challenge mode:** Minimal instructions and no immediate solution.
- **Debug mode:** Broken code and diagnostic evidence.
- **Project mode:** Multi-step realistic workflow.
- **Interview mode:** Timed questions, coding, explanation, and debugging.

## 3.3 Hands-on balance

Use these as design targets, not rigid quotas:

- 60–70% practical coding, execution, debugging, and projects.
- 15–20% explanation and demonstration.
- 10–15% quizzes, review, and interview preparation.

Every module must include practical work. Advanced modules should include larger tasks and design decisions, not just more reading.

## 3.4 Example lesson — Playwright locators

**Task:** Automate a login page.

Learner must:
- Locate the email field using `getByLabel()`.
- Enter an email address.
- Locate the password field.
- Enter a password.
- Click Login using `getByRole()`.
- Assert the success message.
- Then fix a deliberately broken version that uses a fragile CSS selector.

The platform should run this test against the local sample app and display the actual browser/test result.

---

# 4. Curriculum — complete learning map

Create curriculum data in a maintainable, structured format. Each topic should have a unique ID, title, level, prerequisites, language applicability (JavaScript, TypeScript, or both), lesson content, exercise references, validation criteria, and mastery criteria.

Do not try to write every lesson as a huge hard-coded UI component. Separate content from presentation.

## Level 1 — Developer and tooling foundations

- IDE and terminal basics.
- Node.js and npm.
- `node`, `npm`, `npx`.
- Project and folder structure.
- `package.json`, scripts, dependencies, dev dependencies.
- Installing packages.
- Git basics: clone, status, add, commit, branch, pull.
- JSON basics.
- Environment variables.
- Debugging basics.
- Browser developer tools.

**Practical outcome:** Create a Node project, install a package, run a script, and use Git.

## Level 2 — JavaScript fundamentals

- Variables: `let`, `const`, `var` and why to prefer `const`.
- Primitive types and reference values.
- Operators and comparisons.
- Conditions and loops.
- Functions and arrow functions.
- Scope and closures.
- Arrays and objects.
- Destructuring, spread, and rest.
- Array methods: `map`, `filter`, `find`, `some`, `every`, `reduce`.
- Template literals.
- Modules: import/export.
- Error handling: `try/catch/finally`.
- Callbacks.
- Promises.
- `async/await`.
- Event loop and asynchronous execution.
- Promise combinators.
- JSON parsing and serialization.

**Practical outcome:** Write reusable asynchronous JavaScript functions and manipulate test data.

## Level 3 — TypeScript fundamentals

- Why TypeScript.
- Type annotations and inference.
- `string`, `number`, `boolean`, `null`, `undefined`.
- Arrays, tuples, objects.
- Type aliases and interfaces.
- Optional and readonly properties.
- Union and intersection types.
- Literal types and enums.
- Narrowing and type guards.
- Functions and return types.
- Optional/default/rest parameters.
- Classes, constructors, access modifiers.
- Inheritance and composition.
- Static and abstract members.
- Generics.
- Utility types: `Partial`, `Pick`, `Omit`, `Record`, `Readonly`.
- `keyof`, `typeof`, indexed access types.
- Modules and namespaces.
- Type assertions and safe alternatives.
- `unknown` versus `any`.
- `never`.
- Strict compiler options.
- Introductory mapped, conditional, and template literal types.

**Practical outcome:** Convert JavaScript utility code to strongly typed TypeScript and explain the type choices.

## Level 4 — Web and browser fundamentals

- HTML structure and semantic elements.
- Forms and input types.
- CSS selectors and specificity.
- DOM tree and DOM interaction.
- Browser events.
- HTTP methods and status codes.
- Headers, request and response bodies.
- Cookies, local storage, session storage.
- Authentication basics.
- Browser architecture.
- Accessibility roles and accessible names.
- CSS selectors and XPath; when not to use XPath.

**Practical outcome:** Inspect a web page and identify robust ways to locate and interact with elements.

## Level 5 — Playwright introduction and setup

- What Playwright is and when to use it.
- Playwright versus Selenium and Cypress at a conceptual level.
- Playwright Test versus Playwright Library.
- Installation and project setup.
- Browser installation and browser engines.
- `playwright.config`.
- Test discovery.
- `test`, `expect`, and fixtures.
- Headed and headless execution.
- CLI commands.
- Test isolation and browser contexts.
- VS Code workflow and debugging.

**Practical outcome:** Create and run a first Playwright test in both JavaScript and TypeScript.

## Level 6 — Locators

- `getByRole`.
- `getByText`.
- `getByLabel`.
- `getByPlaceholder`.
- `getByAltText`.
- `getByTitle`.
- `getByTestId`.
- CSS and XPath locators.
- Chaining and nested locators.
- `filter`, `has`, and `hasText`.
- `and` and `or` where appropriate.
- `first`, `last`, `nth`, and `count`.
- Dynamic elements.
- Strictness and locator errors.
- Locator best practices and anti-patterns.

**Practical outcome:** Automate a complex form and data table using robust locators.

## Level 7 — Browser interactions

- Click and double-click.
- Fill and clear.
- Keyboard and mouse.
- Hover.
- Select options.
- Checkboxes and radio buttons.
- Upload and download.
- Drag and drop.
- Focus and blur.
- Scroll.
- Read text, input values, and attributes.
- Screenshots.
- Browser-side evaluation and its limitations.

**Practical outcome:** Automate a multi-step form with different control types and file handling.

## Level 8 — Assertions and synchronization

- `expect`.
- Text, visibility, count, URL, title, attribute, value, and state assertions.
- Soft assertions.
- Polling and retrying assertions.
- Custom assertion messages.
- Auto-waiting and actionability.
- Test and expect timeouts.
- `waitFor`, `waitForURL`, response and event waits.
- Load states and navigation.
- Why fixed sleeps are fragile.
- Diagnosing timing failures.

**Practical outcome:** Replace fragile waits with reliable synchronization and assertions.

## Level 9 — Browser, context, page, and advanced browser features

- Browser, BrowserContext, Page, and Locator.
- Multiple tabs and pages.
- Popups.
- Frames and iframes.
- Dialogs.
- Shadow DOM.
- Cookies and storage.
- Geolocation and permissions.
- Device emulation.
- Locale, timezone, color scheme.
- Offline mode.
- HTTP authentication.
- HTTPS and certificate settings.
- Page and context lifecycle.

**Practical outcome:** Automate a workflow involving a popup, iframe, and multiple browser contexts.

## Level 10 — Authentication and session management

- UI-based login.
- API-based login.
- Storage state.
- Cookies and tokens.
- Multiple user roles.
- Expired sessions and logout.
- MFA test strategies using safe test environments.
- Setup projects and dependencies.
- Secure handling of storage-state files.

**Practical outcome:** Reuse authenticated state safely across tests and validate role-based behavior.

## Level 11 — Network interception and mocking

- Request and response events.
- `page.route`.
- Modify requests.
- Fulfill and mock responses.
- Abort or block requests.
- HAR recording and replay.
- Network failures.
- Response validation.
- WebSocket awareness.

**Practical outcome:** Test UI behavior under successful, failed, and mocked API responses.

## Level 12 — Playwright Test Runner advanced features

- `test`, `describe`, and hooks.
- Built-in and custom fixtures.
- Fixture scope and dependencies.
- Configuration.
- Projects and project dependencies.
- Annotations, tags, and filtering.
- Conditional tests and skips.
- Parameterization.
- Parallel and serial execution.
- Retries and timeouts.
- Global setup and teardown.
- `TestInfo`.
- Custom fixture options.

**Practical outcome:** Build a maintainable test suite with fixtures, multiple projects, and controlled parallel execution.

## Level 13 — API testing with Playwright

- REST fundamentals.
- API request fixture and APIRequestContext.
- GET, POST, PUT, PATCH, DELETE.
- Headers, query parameters, path parameters, and request bodies.
- Response status and JSON validation.
- Authentication.
- Chained API workflows.
- Test data setup and cleanup.
- UI plus API combined workflows.
- Schema validation.
- Negative and boundary tests.
- Mocking APIs.

**Practical outcome:** Create an API test suite and a UI/API end-to-end workflow.

## Level 14 — Debugging, reporting, and test analysis

- Playwright Inspector.
- `PWDEBUG`.
- VS Code breakpoints.
- Codegen and its limitations.
- Trace Viewer.
- Screenshots and videos.
- HTML, list, JSON, and JUnit reporters.
- Custom reporters overview.
- Attachments and `TestInfo`.
- Error stack interpretation.
- Flaky-test diagnosis.
- Failure triage.

**Practical outcome:** Diagnose a failing test using trace, screenshot, logs, and error details.

## Level 15 — Framework architecture and Page Object Model

- Framework design principles.
- Project folder structure.
- Page Object Model.
- Page classes and component objects.
- Base page: benefits and trade-offs.
- Inheritance versus composition.
- Custom fixtures.
- Reusable utilities.
- Test data management.
- Environment configuration.
- Secrets and configuration separation.
- Logging and error handling.
- Custom assertions.
- API service classes.
- Naming and coding standards.
- ESLint and Prettier.
- SOLID principles and useful design patterns.
- Documentation and onboarding.

**Practical outcome:** Build a small reusable automation framework rather than a collection of unrelated test files.

## Level 16 — Test design and data-driven automation

- Data-driven testing.
- JSON, CSV, and spreadsheet input concepts.
- Dynamic test generation.
- Test categorization.
- Dependencies and isolation.
- Repeatability.
- Parallel-safe data.
- Test data cleanup.
- Negative and boundary testing.
- Equivalence partitioning.
- Pairwise testing.
- Risk-based testing.

**Practical outcome:** Design a data-driven suite with reliable test isolation.

## Level 17 — Database and test data concepts

- SQL basics.
- Relational database concepts.
- PostgreSQL/MySQL concepts.
- Node database clients.
- UI versus database validation.
- Data seeding and cleanup.
- Transactions.
- Test isolation.
- Synthetic data and privacy.
- Why Playwright is not a database testing tool.

**Practical outcome:** Set up synthetic test data and validate a workflow through UI and a test database where appropriate.

## Level 18 — CI/CD and DevOps

- CI/CD concepts.
- YAML basics.
- GitHub Actions concepts.
- Pipeline triggers.
- Dependency installation and lockfiles.
- Browser installation in CI.
- Test execution.
- Environment secrets.
- Artifacts and reports.
- Caching.
- Matrix execution and sharding.
- Retries and flaky tests in CI.
- Docker concepts.
- Linux command-line essentials.
- Pull request quality gates.
- Nightly execution.
- Azure DevOps and Jenkins concepts.

**Practical outcome:** Configure a sample pipeline to run Playwright tests and publish reports. Do not require a real organization pipeline.

## Level 19 — Advanced testing practices

- Cross-browser testing.
- Responsive testing and device emulation.
- Visual regression testing.
- Accessibility testing and WCAG concepts.
- Internationalization and localization.
- Security testing concepts.
- Performance metrics and Web Vitals.
- Network resilience.
- File and download testing.
- WebSockets.
- Multi-user workflows.
- Role-based access.
- End-to-end strategy.
- Use dedicated tools such as k6 or JMeter for load testing; do not present Playwright as a load-testing replacement.

**Practical outcome:** Build a cross-browser and accessibility-aware test suite.

## Level 20 — Enterprise automation standards

- Governance and standards.
- Naming conventions.
- Code review.
- Reusability and maintainability.
- Framework scalability.
- Ownership and support.
- Quality gates.
- Flaky-test quarantine and remediation.
- Execution optimization.
- Reporting and metrics.
- Documentation and onboarding.
- Version and dependency management.
- Secrets management.
- Observability.
- Failure triage and root-cause analysis.

**Practical outcome:** Review an automation framework and propose measurable improvements.

## Level 21 — End-to-end projects

Build projects using synthetic local applications and data:

1. **E-commerce:** Registration, login, search, cart, checkout, order history.
2. **Banking-style demo:** Login, accounts, beneficiaries, simulated transfer, transaction history, role permissions. Use fake accounts and fake money only.
3. **CRM:** Create, read, update, delete, search, API validation, and data cleanup.
4. **Enterprise framework:** POM, fixtures, API helpers, environment config, parallel execution, CI, and reports.
5. **Insurance-style workflow:** Customer onboarding, policy details, document upload, simulated claims, and audit history.

Each project must have requirements, starter tasks, milestones, test cases, failure scenarios, and a final independent assessment.

## Level 22 — BDD and Cucumber

- BDD concepts.
- Gherkin.
- Feature, Scenario, Scenario Outline, Examples.
- Step definitions.
- Hooks, Background, and tags.
- Data tables.
- TypeScript and Playwright integration.
- POM integration.
- Reporting and CI.
- When BDD helps and when it adds unnecessary complexity.

**Practical outcome:** Implement a small BDD suite and explain the trade-offs.

## Level 23 — Playwright Library and standalone automation

- Test Runner versus Playwright Library.
- BrowserType, Browser, Context, Page, Locator, Frame.
- APIRequestContext.
- Lifecycle management.
- Standalone Node scripts.
- Event-driven automation.
- Reusable automation services.
- CLI automation.
- Browser automation integrations and AI/MCP concepts.

**Practical outcome:** Write a standalone automation script and compare it with a Playwright Test suite.

## Level 24 — Interview and job-readiness preparation

- JavaScript and TypeScript fundamentals.
- Playwright concepts and architecture.
- Practical coding tasks.
- Locator and assertion design.
- Debugging scenarios.
- API testing.
- Framework architecture.
- CI/CD.
- Flaky-test diagnosis.
- Real-world scenario questions.
- Code review and trade-off discussions.
- Mock technical interviews.

Experience bands:
- Junior: 0–2 years.
- Intermediate: 2–5 years.
- Senior: 5–8 years.
- Lead: 8+ years.

**Practical outcome:** Complete timed coding, debugging, design, and verbal explanation assessments.

---

# 5. Application information architecture

Use a clear, professional, modern enterprise-style interface. It should feel like a polished developer learning product, not a generic admin template.

Suggested primary navigation:

1. Dashboard
2. Academy
3. Practice Lab
4. Debugging Lab
5. Projects
6. Interview Centre
7. Knowledge Library
8. Skill Analytics
9. Settings

For Phase 1, implement only the sections that have real working functionality. Hide or clearly mark later-phase sections rather than creating empty pages that look finished.

## 5.1 Dashboard

Show:
- Continue learning.
- Current learning path.
- Progress by topic.
- Recent attempts.
- Skills mastered.
- Skills needing practice.
- Current project.
- Suggested next lesson.
- Local-only status.

## 5.2 Academy

Show:
- Curriculum levels and topics.
- Prerequisites.
- JavaScript/TypeScript path selection.
- Lesson completion.
- Practical exercise status.
- Search and filtering.
- Continue lesson.

## 5.3 Practice Lab

Provide:
- Monaco Editor or another maintained code editor if compatible with the local environment.
- Language selection: JavaScript or TypeScript.
- Starter code.
- Reset code.
- Run action.
- Actual execution result.
- Output and error panels.
- Exercise instructions.
- Hints.
- Validation feedback.
- Browser preview or browser-run feedback.

Do not claim that a browser preview exists if the execution architecture only returns terminal output. Make the distinction clear.

## 5.4 Debugging Lab

Provide:
- Broken test scenario.
- Error output and relevant evidence.
- Step-by-step hints.
- Fix-and-rerun workflow.
- Explanation of root cause after submission.
- Track whether the learner solved it independently or used hints.

## 5.5 Projects

Provide:
- Project brief.
- Requirements.
- Milestones.
- Tasks.
- Starter repository/workspace.
- Automated checks.
- Final project review checklist.

## 5.6 Knowledge Library

Provide searchable:
- Quick references.
- Locator guide.
- Assertion guide.
- CLI cheat sheet.
- Common errors.
- Framework patterns.
- Interview notes.

---

# 6. AI feature vision — future-ready, not a Phase 1 blocker

Keep AI integrations behind a provider/service abstraction. The app must continue to work if no AI key is configured or the AI provider is unavailable. Do not hard-code a provider-specific implementation throughout the UI.

## 6.1 AI Personal Tutor

- Understands the current lesson and learner's current task.
- Explains concepts in beginner, intermediate, or advanced language.
- Gives examples in JavaScript and TypeScript.
- Answers questions in context.
- Offers hints before revealing solutions.
- Can quiz the learner.

## 6.2 AI Code Mentor

- Reviews learner code.
- Identifies syntax and logic problems.
- Detects missing `await`.
- Flags fragile locators and weak assertions.
- Explains flaky-test risks.
- Suggests improvements.
- Explains why the change is better.

## 6.3 AI Test Healer

- Receives failed test output and permitted diagnostic artifacts.
- Analyses error, trace, screenshot, and logs when available.
- Suggests likely root cause.
- Proposes a patch with explanation.
- Shows a diff.
- Requires learner review and approval.
- Reruns validation after approval.

**Never silently change tests or make a test pass by weakening/removing assertions.** Never blindly update locators without verifying intended behavior.

## 6.4 AI Tutorial Generator

For a requested topic, generate:
- Learning objectives.
- Prerequisites.
- Concise explanation.
- JavaScript example.
- TypeScript example.
- Real-world example.
- Common mistakes.
- Guided exercise.
- Independent challenge.
- Interview questions.
- Answer explanations.

Generated content must be checked against the selected Playwright/TypeScript version and reliable documentation. Clearly identify generated content; do not treat unverified output as authoritative.

## 6.5 AI Exercise Generator

- Generate progressive tasks.
- Generate debugging tasks.
- Generate interview challenges.
- Provide deterministic validators or trusted expected behavior.
- Avoid tasks that cannot be objectively assessed.

## 6.6 AI Interview Coach

- Ask one question at a time.
- Support beginner through lead-level tracks.
- Include coding, debugging, framework design, API, and CI/CD scenarios.
- Score correctness, understanding, practical application, and clarity.
- Provide specific feedback and follow-up questions.

## 6.7 AI Learning Gap Analyzer

- Analyse attempts and skill results.
- Identify weak areas.
- Recommend targeted revision.
- Avoid marking a skill mastered from a single lucky multiple-choice answer.

## 6.8 AI Bug Simulator

Inject controlled defects such as:
- Missing `await`.
- Incorrect locator.
- Weak assertion.
- Fixed sleep.
- Wrong timeout.
- Incorrect fixture scope.
- Shared data causing parallel failures.
- Wrong API endpoint or payload.

Learners must diagnose and fix the defect.

---

# 7. Technical architecture — local-first

The lead agent should inspect the machine and repository before choosing the final implementation. Prefer a simple, conventional stack that can run without Docker or external services.

Suggested starting point, subject to repository and environment inspection:

- Frontend: React + TypeScript + Vite.
- Styling: Tailwind CSS or a consistent lightweight component system.
- Code editor: Monaco Editor if installation and bundle size are acceptable; otherwise use a simpler editor for the first working version.
- Backend: Node.js with a small local API service.
- Automation: Playwright Test running in a separate child process with controlled inputs.
- Curriculum: versioned local JSON/TypeScript content files.
- Persistence: SQLite if a reliable local package is available; otherwise use a simple local database or file-backed store with a clean repository interface.
- Validation: unit and integration tests plus real Playwright end-to-end tests.

Do not add a heavyweight backend framework unless the project genuinely needs it.

## 7.1 Suggested logical modules

Separate these responsibilities:

- `app-shell`: navigation and application layout.
- `curriculum`: levels, lessons, topics, prerequisites.
- `lesson-player`: lesson content and progression.
- `editor`: code editing and starter templates.
- `execution`: test execution orchestration.
- `practice-app`: local target application.
- `exercise-engine`: task definitions and validators.
- `debug-lab`: broken tests and diagnostic workflow.
- `progress`: attempts, mastery, and history.
- `knowledge`: reference content and search.
- `ai`: future provider abstraction and AI feature services.
- `shared`: shared types, schemas, and utilities.

These are logical boundaries, not a requirement to create many packages. Avoid overengineering.

## 7.2 Execution architecture

The learner's code must be executed by a local Node/Playwright process, not by evaluating arbitrary code in the frontend browser.

Preferred flow:

1. Learner edits a known exercise in the UI.
2. Frontend submits the exercise ID and code to the local backend.
3. Backend validates the exercise ID and allowed execution mode.
4. Backend creates a temporary isolated workspace under the application's own working directory.
5. Backend writes only permitted exercise files.
6. Backend invokes the local Playwright runner using a fixed command and controlled arguments.
7. Execution has a strict timeout and output-size limit.
8. Backend captures exit code, stdout, stderr, duration, and permitted artifacts.
9. Backend cleans temporary files.
10. Frontend displays the actual result.

### Execution safety — mandatory

Even though the app is local and single-user:

- Bind the local server to loopback (`127.0.0.1`) only.
- Do not expose it on the LAN.
- Use fixed, allowlisted commands and exercise IDs.
- Do not concatenate untrusted learner input into shell commands.
- Avoid shell execution where a process API with argument arrays is available.
- Set a maximum execution duration.
- Limit output size.
- Use a controlled working directory.
- Do not mount or expose the user's home directory or organization workspace to exercise code.
- Do not provide unrestricted filesystem or network access.
- Do not pass environment secrets into learner processes.
- Do not allow learner code to modify application source files.
- Clean temporary workspaces after execution.
- Handle process termination and cleanup reliably.
- Do not execute code received from a remote user; the MVP is local-only.
- Document the remaining risk: local process execution is not equivalent to a hardened hostile-code sandbox.

If the organization device policy prohibits this execution model, do not bypass the restriction. Offer a safe alternative such as fixed, pre-authored exercises or a user-approved isolated environment.

## 7.3 Local data and privacy

- Use synthetic exercise data only.
- Keep progress and settings on the local machine.
- Do not collect telemetry or send analytics externally.
- Do not require login.
- Do not store API keys in the frontend or source control.
- If AI is added later, make external data sharing explicit and opt-in.
- Provide a way to reset local learning progress, with confirmation.

---

# 8. UX and visual design direction

Create a polished, professional developer-learning experience:

- Clean enterprise-quality visual language.
- Clear typography and spacing.
- Consistent color tokens.
- Strong code-editor and results layout.
- Responsive enough for normal laptop and desktop usage.
- Dark and light theme if feasible without delaying core functionality.
- Clear progress indicators.
- Accessible controls and keyboard navigation.
- Useful empty, loading, error, and success states.
- No decorative charts with fabricated data.
- No buttons that do nothing.
- Avoid excessive gradients, oversized cards, and generic template appearance.

Prioritize the desktop/laptop experience because coding is central.

---

# 9. Progress, assessment, and mastery

Track locally:

- Lessons opened and completed.
- Exercise attempts.
- Code execution outcomes.
- Challenge outcomes.
- Hint usage.
- Quiz answers.
- Time spent, where measured reliably.
- Skill mastery state.
- Project milestones.
- Recent activity.

A skill should not be marked mastered just because a learner opened a lesson.

Suggested mastery criteria:
- Complete the lesson.
- Pass the guided exercise.
- Pass an independent challenge.
- Demonstrate debugging competence where relevant.
- Pass the knowledge check.

Use configurable thresholds. Avoid overcomplicated scoring in the MVP.

## 9.1 Suggested graduation evidence

For the eventual full course, require:
- JavaScript fundamentals assessment.
- TypeScript fundamentals assessment.
- Playwright locator and interaction exercises.
- Assertions and synchronization exercises.
- Authentication and network exercises.
- API test suite.
- Framework build using POM and fixtures.
- Debugging of broken tests.
- Parallel execution and CI/CD exercise.
- At least three mock interviews.
- A capstone project.
- Ability to explain design choices without relying on AI.

A readiness indicator is evidence of practice, not a guarantee of interview success.

---

# 10. Two-day build strategy

The two-day window is a time-box, not permission to compromise safety or claim unfinished features work. Prioritize a coherent working vertical slice over a large set of superficial pages.

## Day 1 — Working foundation

**Milestone 1: Inspect and plan**
- Inspect the machine and repo.
- Confirm permitted tools and package installation.
- Create build plan and architecture.
- Agree shared contracts across agents.

**Milestone 2: Application shell**
- Create the local app.
- Build dashboard, navigation, curriculum list, and lesson layout.
- Add consistent styling and responsive desktop layout.

**Milestone 3: Curriculum and practice target**
- Add curriculum data model.
- Add first lessons for JavaScript, TypeScript, and Playwright.
- Build local practice application with login form and a few realistic pages.
- Define exercise format and deterministic validators.

**Milestone 4: Execution**
- Implement safe local execution orchestration.
- Run one actual JavaScript Playwright test.
- Run one actual TypeScript Playwright test if the environment supports it.
- Display real test output.

## Day 2 — Learning loop and hardening

**Milestone 5: Hands-on experience**
- Integrate editor.
- Add starter code, reset, run, output, and validation.
- Add guided and independent challenges.
- Add at least one deliberately broken test and debugging exercise.

**Milestone 6: Progress**
- Persist attempts and progress locally.
- Restore progress after refresh/restart.
- Add next-lesson recommendations based on incomplete skills.

**Milestone 7: End-to-end project**
- Complete one realistic mini-project, preferably a synthetic e-commerce or login-and-account workflow.
- Ensure tasks run against the local practice app.

**Milestone 8: Verification and handover**
- Run lint, typecheck, unit tests, integration tests, and end-to-end tests.
- Fix critical issues.
- Verify startup and shutdown.
- Document commands, architecture, known limitations, and next steps.

### Priority if time becomes tight

1. App starts reliably.
2. Curriculum and lesson navigation work.
3. Editor works.
4. Actual Playwright execution works.
5. At least one guided exercise passes.
6. At least one broken test can be debugged and fixed.
7. Progress persists.
8. One mini-project works.
9. Visual polish.
10. Future AI placeholders and advanced modules.

Do not spend the two days building a beautiful dashboard while the learner cannot execute a test.

---

# 11. Quality and testing requirements

The lead must ensure:

## Functional
- App starts using documented commands.
- Navigation works.
- Curriculum loads.
- Lesson content renders correctly.
- JS and TS paths are clearly distinguished.
- Editor can edit and reset code.
- Run action invokes actual Playwright execution.
- Result status matches the process exit code.
- Error output is visible and useful.
- Exercise validators work.
- Progress survives refresh and app restart.
- At least one project workflow is completable.

## Technical
- TypeScript typecheck passes.
- Lint passes or known baseline exceptions are documented.
- No obvious console errors.
- No hard-coded fake success responses.
- No secrets in source code.
- No uncontrolled child processes left running.
- Temporary files are cleaned up.
- Local server binds to loopback.
- Dependencies are justified and documented.
- Error states are handled.

## Security and device security
- No administrator elevation.
- No bypassing organization controls.
- No real organization/customer data.
- No public network binding.
- No unrestricted shell execution from the UI.
- No external telemetry.
- No external AI calls unless explicitly enabled by the user and permitted by organization policy.

---

# 12. Repository and documentation expectations

Create or update these documents as appropriate:

- `README.md` — install/start/stop/use instructions.
- `CLAUDE.md` — concise project-specific instructions for future Claude Code sessions.
- `docs/BUILD_PLAN.md` — milestones, agent ownership, and status.
- `docs/ARCHITECTURE.md` — architecture and execution flow.
- `docs/CURRICULUM.md` — complete curriculum overview.
- `docs/SECURITY.md` — local execution safety, limitations, and data handling.
- `docs/KNOWN_LIMITATIONS.md` — honest list of incomplete features.
- `docs/NEXT_PHASES.md` — future expansion roadmap.

Use the actual package manager and scripts chosen by the project. Keep documentation accurate.

---

# 13. How Claude Code should start

When this file is supplied to Claude Code, follow this sequence:

1. Read this entire document.
2. Read the repository's existing `CLAUDE.md`, README, and relevant project instructions.
3. Inspect the current directory and identify existing work. Do not overwrite it.
4. Inspect the available agent/team capabilities.
5. Inspect the local development environment and organization-device constraints without attempting to bypass them.
6. Create a concise implementation plan and architecture.
7. Create a task breakdown with owners and dependencies.
8. Fan out the independent workstreams using available agent capabilities.
9. Have agents implement their bounded tasks in parallel.
10. Integrate continuously and keep the app runnable.
11. Run real tests; do not rely only on code review.
12. Report what is complete, what is incomplete, exact commands to run, and any organization-policy blockers.

Before major implementation, give the user a short summary of:
- Detected stack/environment.
- Proposed architecture.
- Agent workstreams and ownership.
- Any required installation or permission that may need user approval.

Do not stop after producing a plan unless there is a genuine blocker. Continue into implementation autonomously within the approved local scope.

## 13.1 Suggested initial agent prompts

Use these as task briefs; adapt them to the repository and shared contracts.

### Product/Curriculum agent
"Own the curriculum data model and initial lesson content. Build a structured curriculum for JavaScript, TypeScript, and Playwright based on the master brief. Ensure each lesson has objectives, prerequisites, concise explanation, guided exercise, independent challenge, validation criteria, and mastery criteria. Do not build UI components. Coordinate schema changes with the lead."

### UI/UX agent
"Own the frontend shell and learning experience UI. Build a polished desktop-first dashboard, curriculum navigation, lesson player, editor/results layout, and reusable components using the agreed shared contracts. Do not invent backend behavior or fake execution results. Clearly show loading, empty, error, and success states. Avoid editing curriculum data or runtime files."

### Playwright Runtime agent
"Own the local Playwright execution service. Implement controlled local execution for known exercise workspaces, strict timeouts, output limits, cleanup, loopback-only API assumptions, and structured results. Do not expose arbitrary shell commands or host filesystem access. Coordinate the execution contract with the lead and add tests."

### Practice App/Exercise agent
"Own the synthetic local practice application and exercise definitions. Build realistic pages and accessible controls that Playwright learners can automate. Add deterministic exercise validators and at least one intentionally broken debugging task. Use synthetic data only. Do not modify the main app shell or runtime service."

### Progress/Persistence agent
"Own local progress persistence. Store lesson completion, attempts, results, hints used, and project milestones behind a clean repository/service interface. Make it resilient to app refresh and restart. Do not add accounts, cloud sync, telemetry, or external services."

---

# 14. Final instruction

Build a **working local hands-on learning product**, not a slide deck, not a static documentation portal, and not a collection of disconnected mock screens.

Use multiple agents to accelerate genuinely parallel work, but keep one lead responsible for architecture, integration, safety, and final verification.

The most important success measure is:

> A learner can open the application, learn one Playwright concept, write code, run it in a real browser, see a genuine result, debug a deliberately broken test, solve a new challenge independently, and have that progress saved locally.

Start with a small but complete learning journey. Make it reliable. Then expand the curriculum and AI capabilities in later phases.
