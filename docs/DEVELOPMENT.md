# Development guide

This guide is for setting up and working on SDET Learning Academy locally. The app needs Node.js and npm; it stores learner progress on the same computer.

## Requirements

- Node.js 24 (the repository includes an `.nvmrc`)
- npm
- Chromium for the real-browser Playwright exercises

Check your installed versions with `node --version` and `npm --version`. From the project root, install dependencies and the browser once:

```sh
npm ci
npx playwright install chromium
```

## Start the app

For normal use, build and start the app with:

```sh
npm start
```

Open <http://127.0.0.1:4310>. The local practice site is served at <http://127.0.0.1:4320>. Stop the process with Ctrl+C.

For development with hot reload, use:

```sh
npm run dev
```

Open <http://127.0.0.1:5173>. The API starts alongside the web development server; the practice site remains on port 4320. Stop both processes with Ctrl+C.

The app listens on loopback addresses for local use. Learner progress is stored in `.data/academy.db`; keep `.data/` out of source control because it contains local user data.

## Checks and build

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The full test suite includes exercise execution and real-browser checks, so it can take a while. To run exercise tests in smaller shards, set `ACADEMY_EXERCISE_MODE` to `node` or `playwright` and `ACADEMY_EXERCISE_SHARD` to a shard such as `1/4`, then run `npm test`. The end-to-end suite uses:

```sh
npx playwright test -c tests/e2e/playwright.config.ts
```

See the [developer and product owner guide](DEVELOPER_PRODUCT_OWNER_GUIDE.md) for architecture, maintenance, and current product limitations. Record actual command outcomes when validating a change; results can vary by operating system and browser installation.

## Project map

- `src/` — web client, API server, execution runner, and local practice site
- `content/` — lessons, exercises, quizzes, interview questions, and library entries
- `tests/` — unit, content, security, and end-to-end checks
- `docs/LEARNER_GUIDE.md` and `docs/LEARNER_GUIDE.pdf` — learner onboarding and app usage
- `docs/DEVELOPER_PRODUCT_OWNER_GUIDE.md` and its PDF — architecture and product maintenance
- `docs/MASTER_CURRICULUM.md` — curriculum map
- `docs/CONTENT_GUIDE.md` — guidance for editing learning content
- `docs/CONTRACTS.md` and `docs/LAB_CONTRACT_*.md` — practice lab behavior and API contracts

When changing a lab, check its contract and related exercises, lessons, and tests. When changing a lesson or exercise, follow the content format and validation guidance in [the content guide](CONTENT_GUIDE.md).

## Safety

The exercise runner executes learner code with the permissions of the current operating-system account. It applies timeouts and output limits, but it is not an operating-system sandbox. Run only code you trust. Do not commit `.data/`, generated build output, browser reports, or local environment files.

## Open-source preparation

Before distributing a release, review tracked files and Git history for secrets, personal data, generated files, and material you do not have permission to publish. Confirm that dependencies and included content can be redistributed, and add a license only when you are ready to choose one.
