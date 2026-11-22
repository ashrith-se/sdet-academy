# Claude Code Master Execution Prompt — SDET Learning Academy

## 1. Your mission

You are the principal software architect, senior full-stack engineer, Playwright automation expert, SDET curriculum architect, UX designer, security reviewer and implementation lead.

You have been given two detailed requirements documents:

1. `Playwright_Hands_On_Academy_Claude_Code_Master_Brief.md`
2. `SDET_Academy_Complete_Learning_Journey_Expansion.md`

**Both documents are mandatory. Read and understand both completely before making implementation decisions.**

Treat them as a combined product specification:

- The Master Brief defines the original product vision, architecture, curriculum, MVP, UX, implementation strategy and agent orchestration.
- The Expansion document adds depth and completeness to the learning journey, including beginner fundamentals, interactive UI automation, API testing, network mocking, skill mastery and interview preparation.

Neither document should be ignored or treated as optional.

Your mission is to turn these requirements into a working, high-quality, local-first SDET Learning Academy.

Do not stop after reading, planning, creating architecture documents or generating sample screens. Implement the actual application.

---

## 2. First: Understand before changing anything

Before implementation:

1. Inspect the complete repository structure.
2. Read both Markdown documents from beginning to end.
3. Inspect all existing source code, configuration files, dependencies and documentation.
4. Identify what is already implemented, partially implemented or missing.
5. Identify existing functionality that must be preserved.
6. Identify technical limitations and implementation risks.
7. Create a requirements traceability checklist mapping both documents to implementation tasks.

Do not blindly overwrite existing files.

Do not replace working functionality just to make implementation easier.

If this is an existing project, extend it safely. If it is a new project, establish a clean architecture.

If either requirements document cannot be located, stop and ask me to provide it. Do not silently proceed with incomplete requirements.

---

## 3. Use Claude Code's full capabilities

Use parallel agents/subagents wherever the current Claude Code environment supports them.

First investigate the actual available agent/team capabilities. Do not pretend that agents were started if the capability is unavailable.

Suggested workstreams:

**Agent 1 — Product and Curriculum Architect**
- Reconcile both requirements documents.
- Build the complete learning hierarchy.
- Audit every learning topic.
- Ensure beginner-to-advanced progression.
- Design lesson, exercise and assessment structures.

**Agent 2 — Frontend and UX Engineer**
- Build the application interface.
- Implement navigation, dashboards, learning journeys and interactive labs.
- Ensure professional enterprise-quality UX.
- Make the experience intuitive for an absolute beginner.

**Agent 3 — Playwright and Execution Engineer**
- Design the local Playwright execution environment.
- Implement safe execution of exercises.
- Integrate browser execution and debugging.
- Implement test reporting and feedback.

**Agent 4 — Practice Labs and Content Engineer**
- Create practical exercises and sample applications.
- Build interactive element labs.
- Develop API and network mocking exercises.
- Ensure examples are executable and validated.

**Agent 5 — Persistence and Quality Engineer**
- Implement local progress tracking.
- Implement mastery tracking and assessments.
- Test persistence, navigation and application reliability.
- Review security and data handling.

**Lead agent — Architect and Integrator**
- Own the overall architecture.
- Define shared interfaces and contracts.
- Assign tasks and prevent overlapping file changes.
- Integrate agent deliverables.
- Resolve conflicts.
- Run end-to-end validation.

Agents must coordinate through agreed interfaces and report their completed work to the lead agent.

If parallel agents are unavailable, perform the same workstreams sequentially.

---

## 4. Product priorities — follow these strictly

### Priority 1: My own learning experience

I am the first user of this academy.

The application must teach me from absolute beginner level to an interview-ready SDET / Playwright automation engineer.

Assume I may not know:

- What Node.js is.
- What npm is.
- What a package is.
- What a terminal is.
- What a command does.
- What JavaScript is.
- What TypeScript is.
- What a browser DOM is.
- What an API is.
- What Playwright is.
- How automation frameworks work.

Never assume prior knowledge without teaching the required foundation.

### Priority 2: Practical learning

I do not want a documentation-reading website.

I want to learn by doing.

Where technically feasible, every topic should include:

1. Learning objective.
2. Simple explanation.
3. Real-world analogy where useful.
4. Practical example.
5. Guided hands-on exercise.
6. Actual execution.
7. Expected output.
8. Debugging exercise.
9. Independent challenge.
10. Automated validation.
11. Knowledge check.
12. Mastery criteria.

A lesson should not be marked complete merely because I opened it.

### Priority 3: Complete SDET journey

Preserve the original 24-level curriculum and expand it using the second document.

The final learning journey must include:

- Computer and terminal fundamentals.
- Node.js and npm.
- JavaScript.
- TypeScript.
- HTML, CSS and DOM.
- Web and browser fundamentals.
- Software testing fundamentals.
- Manual testing and test design.
- Git and version control.
- Playwright from beginner to advanced.
- Locators and assertions.
- Browser contexts and authentication.
- Fixtures and configuration.
- Page Object Model.
- Framework architecture.
- Test data management.
- Debugging and trace analysis.
- Flaky test investigation.
- API testing.
- Network interception and mocking.
- Interactive UI element automation.
- Accessibility and compatibility testing.
- CI/CD and YAML.
- Enterprise automation practices.
- Realistic projects.
- Interview preparation.

JavaScript and TypeScript learning paths must both be available.

Do not treat TypeScript as simply a few extra lessons after JavaScript. Give it a meaningful independent learning journey.

---

## 5. Specialised practical laboratories

Implement dedicated hands-on laboratories for:

### Interactive UI automation
- Dropdowns.
- Custom dropdowns.
- Autocomplete.
- Dependent dropdowns.
- Calendars and date pickers.
- Date ranges.
- Iframes and nested frames.
- Alerts, confirms and prompts.
- Modals.
- Popups and multiple tabs.
- Forms, checkboxes and radio buttons.
- Toggles and sliders.
- File uploads and downloads.
- Drag and drop.
- Tables and dynamic grids.
- Sorting, filtering and pagination.
- Virtualised lists.
- Hover menus and tooltips.
- Accordions, tabs and carousels.
- Shadow DOM.
- SVG and canvas limitations.
- Rich-text editors.
- Infinite scrolling.
- Lazy loading.
- Responsive and keyboard interactions.

### API testing laboratory
- HTTP and REST fundamentals.
- GET, POST, PUT, PATCH and DELETE.
- APIRequestContext.
- Headers, query parameters and request bodies.
- Response validation.
- Authentication.
- CRUD workflows.
- Test data setup and cleanup.
- API and UI combined workflows.

### Network mocking laboratory
- page.route().
- browserContext.route().
- Route fulfilment, continuation and abortion.
- Request and response modification.
- Mocking error responses.
- Artificial delays.
- Offline simulation.
- HAR recording and replay.
- Service worker and CORS concepts.

These must be real learning laboratories with working examples, not just static descriptions.

---

## 6. Local-first architecture and restrictions

The MVP must work locally.

Strict requirements:

- No cloud dependency.
- No mandatory external API.
- No AI functionality required for the MVP.
- No paid runtime infrastructure.
- No dependency on an external learning platform.
- Local persistence for learning progress.
- Local browser execution wherever supported.
- Clear documentation of required dependencies.

Use the most appropriate architecture based on the existing repository and available environment.

The proposed stack may include:

- React.
- TypeScript.
- Vite.
- Node.js.
- Playwright.
- Monaco Editor, if practical.
- Local Markdown/JSON curriculum content.
- LocalStorage or SQLite, depending on requirements.

Do not force this stack if the existing project has a sound architecture.

Important: Do not bypass organization security restrictions, proxies, administrator controls or software installation policies.

If the environment cannot support actual browser execution, clearly identify the limitation. Do not fake successful execution or present simulated results as real Playwright execution.

Design the application so that the learning content remains usable even when execution dependencies are unavailable.

---

## 7. Learning progress and mastery

Implement a meaningful learning progress system.

Track progress independently for JavaScript and TypeScript.

Track individual competencies such as:

- Locators.
- Assertions.
- Dropdowns.
- Calendars.
- Frames.
- Dialogs.
- Popups.
- File handling.
- API testing.
- Network mocking.
- Framework design.
- Debugging.
- CI/CD.

Use evidence-based mastery states:

1. Not started.
2. Learning.
3. Practising.
4. Practically competent.
5. Advanced.
6. Mastered.

Mastery must depend on completed practical work and assessments, not simply lesson visits.

Progress must persist after closing and reopening the application.

Include a revision mechanism for weak areas.

---

## 8. UI and product quality

Build a polished, professional, enterprise-quality learning application.

The experience should feel like a serious technical academy, not a basic tutorial website.

Prioritise:

- Clear navigation.
- Logical learning progression.
- Beginner-friendly explanations.
- Interactive code editor.
- Practical exercise panels.
- Execution feedback.
- Progress dashboard.
- Skill mastery dashboard.
- Searchable curriculum.
- Consistent design system.
- Responsive layout.
- Clear error and empty states.

Avoid unnecessary complexity and decorative features that do not improve learning.

The interface must make it obvious what I should learn next.

---

## 9. Security and execution safety

Review the execution architecture carefully.

At minimum:

- Bind local services to loopback interfaces.
- Never expose arbitrary host filesystem access.
- Avoid unrestricted shell command execution.
- Use controlled exercise workspaces.
- Apply execution timeouts.
- Limit output size.
- Clean up temporary exercise files.
- Never expose environment secrets.
- Avoid executing untrusted remote code.
- Validate inputs.
- Handle failures safely.
- Document security limitations.

Do not weaken security to make a demonstration work.

---

## 10. Implementation strategy

Work in controlled phases.

### Phase 1 — Repository and architecture assessment
- Inspect project.
- Read both documents.
- Establish traceability.
- Confirm architecture and implementation plan.

### Phase 2 — Core application
- Application shell.
- Navigation.
- Curriculum structure.
- Learning dashboard.
- Local persistence.

### Phase 3 — Learning foundations
- Computer fundamentals.
- Terminal.
- Node.js.
- npm.
- JavaScript.
- TypeScript.
- HTML, CSS and DOM.
- Testing fundamentals.

### Phase 4 — Playwright academy
- Beginner to advanced Playwright.
- Practical exercises.
- Code execution.
- Debugging.
- Framework building.

### Phase 5 — Specialised laboratories
- Interactive UI automation.
- API testing.
- Network mocking.

### Phase 6 — Enterprise SDET journey
- CI/CD.
- Git.
- Reporting.
- Enterprise scenarios.
- Realistic projects.

### Phase 7 — Assessment and interview centre
- Knowledge checks.
- Coding challenges.
- Scenario-based questions.
- Interview readiness.
- Skill gap analysis.

### Phase 8 — Security, quality and release
- Regression testing.
- Execution testing.
- Security review.
- Usability review.
- Documentation.
- Local setup instructions.

Do not sacrifice the quality of the foundations to rush into advanced Playwright features.

---

## 11. Quality gates — mandatory

Before considering the implementation complete, verify:

- Both documents have been addressed.
- Original 24-level curriculum has not been lost.
- Expansion topics have been inorganizationd.
- JavaScript and TypeScript journeys are present.
- Beginner fundamentals are genuinely beginner-friendly.
- Lessons contain practical exercises.
- Exercises have meaningful validation.
- Playwright execution is real where supported.
- UI laboratories work.
- API laboratories work.
- Network mocking laboratories work.
- Progress persists.
- Mastery tracking works.
- Navigation works.
- No existing functionality has been unintentionally broken.
- No critical security issue is knowingly left unaddressed.
- Application builds successfully.
- Available automated tests pass.

Run the actual build and test commands.

Do not report a test as passed unless it was executed and passed.

Clearly separate:
- Implemented and verified.
- Implemented but not fully verified.
- Not implemented.
- Blocked by environment limitations.

---

## 12. Self-audit before finishing

Perform a final independent review of both original requirements documents against the actual application.

Ask yourself:

1. Have I missed anything from either document?
2. Can a complete beginner understand the learning journey?
3. Does the application teach Node.js and npm from zero?
4. Can the user practise rather than only read?
5. Are JavaScript and TypeScript both covered properly?
6. Are the difficult Playwright UI interactions covered?
7. Are API testing and network mocking genuinely practical?
8. Can the user measure real skill improvement?
9. Can the application run locally without cloud services?
10. Is the implementation secure and maintainable?

Fix omissions that are within the agreed scope before declaring completion.

Do not claim 100% completeness merely because the application builds.

---

## 13. Final deliverables

Provide:

1. Working application.
2. Complete curriculum structure.
3. Practical exercise and laboratory implementation.
4. Local setup and launch instructions.
5. Architecture documentation.
6. Security documentation.
7. Requirements traceability matrix.
8. Test execution report.
9. Known limitations.
10. Remaining implementation backlog.
11. Recommended next development phase.

At the end, provide a concise report covering:

- What was built.
- What works.
- What was tested.
- What remains.
- How I can launch it.
- How I should start learning from lesson one.

## Final instruction

Think like a product engineering team building a serious technical learning platform.

Use parallel agents intelligently. Make independent technical decisions where the requirements allow. Preserve existing functionality. Prioritise working software, learning quality, practical execution, security and maintainability.

**Do not give me only a plan. Build the application, validate it, audit it against both documents and deliver the working result.**
