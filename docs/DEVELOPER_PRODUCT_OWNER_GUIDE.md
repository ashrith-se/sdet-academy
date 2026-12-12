# SDET Academy — Developer & Product Owner Guide

*System overview, local development, product behavior, and maintenance notes.*

## 1. Product summary

SDET Academy is a local-first SDET learning product. It provides a curriculum UI, JavaScript/TypeScript lesson paths, quizzes, an interactive code editor, a real exercise runner, a local practice application for browser/API/network exercises, and local progress, mastery, interview, project, and library features.

The product is a single npm project rather than a collection of separately deployed services. It requires Node.js 24 and npm according to the repository README. There is no account or remote service required for its normal local learning workflow. Progress and learner drafts are local to the machine/browser.

## 2. System design

```text
Learner browser
  |-- React + TypeScript client (Vite in development)
  |-- lessons, quizzes, editor, dashboard, mastery, interviews, library
  +-- HTTP to local API :4310
        |-- Express API and curriculum/content loaders
        |-- SQLite progress store (.data/academy.db)
        |-- exercise runner -> temp workspace -> Node/Playwright/Chromium
        +-- practice site :4320 (browser/API/network exercises)
```

During development, the web UI is served by Vite at port 5173, the API at 4310, and the practice site at 4320. The API starts the practice site as part of local startup. In production-style local mode, `npm start` builds the UI and the API serves it from port 4310.

The UI and server share TypeScript schema definitions. Curriculum content is loaded independently of the main UI. Progress is represented by recorded events and derived views; settings, revision information, and solution-reveal audit entries are also stored locally. Browser drafts use local storage. Settings supports exporting/importing a JSON backup and resetting progress.

## 3. Main product areas

The navigation currently includes Getting Started; separate JavaScript and TypeScript programming foundations; Web Foundations; Testing & SDET Foundations; Playwright Academy; Interactive Elements Lab; API Testing Academy; Network Mocking Lab; Framework Engineering; Debugging & Reliability Lab; CI/CD & Reporting; Projects & Capstone; Interview Centre; Skill Mastery; Knowledge Library; Achievements; and Settings.

The Dashboard supports language path selection, continuation and suggested-next actions, section progress, recent attempts, and skills needing practice. Section pages provide lesson search and filters by content depth and progress status. Lesson pages combine instructional content with exercise tabs, quizzes, hints, feedback, and completion rules. Content can be shared between language paths or have separate exercises; opening a language-specific course selects that path.

Projects are organized around progressive tasks, including a shop inspection mini-project, e-commerce UI automation, simulated banking, CRM, an insurance-style workflow, framework engineering, and a capstone. Confirm which lessons are fully implemented before describing them as complete product capabilities; outline/planned labels represent content not yet available.

## 4. Exercise execution and boundaries

The runner starts Node child processes without a shell, uses temporary workspaces, applies time and output caps, limits execution concurrency, and constructs a reduced environment. It locates Playwright Chromium from the installed package/cache rather than assuming a fixed OS path; the code explicitly accounts for Chromium's macOS `.app` bundle layout. On Unix it terminates process groups on timeout; on Windows it uses `taskkill`.

These controls reduce accidental hangs and output volume, but they do not create an OS-level sandbox. Learner code executes with the permissions of the user running the app. Keep exercises authored and reviewed as project content; do not advertise the runner as safe for arbitrary untrusted code or multi-user hosting. The API and web app are intended for loopback local use; the practice server has different origin needs for network/CORS exercises.

## 5. Install and run on macOS

Prerequisites: Node.js 24, npm, and a working terminal. From the repository root:

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open `http://127.0.0.1:5173`. The dev command starts the web and API; the API starts the practice site. Use **Open SDET Academy.command** for the project's Mac launcher. Keep the launcher terminal open while using the dev server; stop with Control+C.

Production-style local run:

```sh
npm start
```

This builds and serves the app at `http://127.0.0.1:4310`. The repository also defines `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`. This guide does not claim those commands were run as part of documentation preparation.

## 6. Repository map

- `src/web/`: React/TypeScript app, navigation, screens, state, and styles.
- `src/web/pages/`: Dashboard, course sections, lesson, mastery, interview, library, achievements, and settings screens.
- `src/web/components/`: reusable UI, quiz, practice editor, result, and learning components.
- `src/server/`: Express API, local practice server, persistence, and exercise execution.
- `src/shared/`: types and schemas shared by client and server.
- `content/` and curriculum data files: instructional content and exercise definitions (follow the repository's actual content layout when adding material).
- `docs/`: developer and architecture notes.
- `Open SDET Academy.command`: macOS launcher.
- `.data/`: local runtime data; do not commit learner databases or backups.

Use `rg --files` to confirm current paths before changing this map; file organization can evolve.

## 7. Product and content maintenance

When adding a lesson, define its ID, section, language support, estimated minutes, depth, skills, exercise IDs, and optional quiz in the existing schema. Keep lesson content, exercise definitions, and UI behavior separate. Make the expected learner task, validation criteria, hints, and solution clear. Preserve the product's rule that completion with exercises requires all exercises to be validated; self-reported completion is only for lessons without exercises.

For an exercise, make results meaningful: include checks that fail for the wrong behavior and pass for the intended behavior. Prefer behavioral assertions over checks that merely search for particular source text. Keep fixtures local and fictional. Verify that user-facing feedback explains the failure and gives a useful next step without immediately giving away the answer.

When changing product behavior, update the relevant developer/learner docs and curriculum inventory. Distinguish implemented content from planned outlines in UI, product notes, and release descriptions. Do not imply that progress syncs across browsers or devices.

## 8. Persistence and user data

The local store is initialized by the server and resides under `.data/academy.db`. The event/progress model records lesson and exercise activity and supports derived engagement/mastery views; solution reveals are auditable. Browser code drafts are keyed by exercise and language in local storage. Backup import replaces local progress and reset deletes it, so retain the current confirmation UX and backup messaging when modifying these flows.

Treat databases and exported progress JSON as user data. Keep them out of Git, avoid including them in issue reports, and do not add analytics or remote transmission without an explicit product/privacy decision and updated documentation.

## 9. macOS and portability checklist

- Resolve paths from the module/project location, not a hard-coded Windows drive or home directory.
- Use Node path utilities and shell-free process invocation; do not rely on PowerShell, `cmd.exe`, or Windows-only environment variables.
- Keep Chromium discovery based on Playwright's API/cache rather than a fixed parent-directory count.
- Check child-process termination behavior on both Unix and Windows when editing the runner.
- Use loopback hostnames and ports consistently; identify port collisions clearly.
- Keep the launcher executable and handle paths with spaces.
- Verify npm lockfile installs from public package sources and avoid private registry configuration.

## 10. Current limitations to communicate

This is a local learning tool, not a hosted LMS or shared multi-user service. Progress is not synchronized automatically. Course depth may be uneven; some outline entries can be planned rather than implemented. Playwright execution depends on Node dependencies and an installed browser. The code runner is not an OS sandbox. The local app is intended for one learner on one machine.

## 11. Suggested release review

Before a release, review implemented versus planned lessons, learner onboarding, accessibility and keyboard behavior, clean installation from the lockfile, macOS and Windows startup, browser availability, backup/restore behavior, and the wording of execution safety boundaries. Run the repository's typecheck, lint, unit, and build commands when a code change warrants validation; record the actual outcomes and environment rather than copying stale status reports.

---

Prepared from the current source tree and supplied documentation archive on 12 December 2026. The legacy archive was filtered for this guide; only app-relevant product and technical details were carried forward.
