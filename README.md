# SDET Learning Academy

A local learning app for software development engineers in test (SDET). Learn JavaScript and TypeScript, practice Playwright, and run exercises against a local practice site.

The app runs on your computer. It does not use a cloud service, AI, or telemetry. Learner progress stays local to the machine.

## Documentation

- [Learner guide](docs/LEARNER_GUIDE.md) — getting started, lessons, exercises, progress, projects, and common questions.
- [Learner guide (PDF)](docs/LEARNER_GUIDE.pdf) — downloadable reading copy.
- [Developer and product owner guide](docs/DEVELOPER_PRODUCT_OWNER_GUIDE.md) — architecture, local development, product behavior, and maintenance.
- [Developer and product owner guide (PDF)](docs/DEVELOPER_PRODUCT_OWNER_GUIDE.pdf) — downloadable reading copy.
- [Documentation index](docs/README.md) — curriculum, content authoring, and practice-lab contracts.

## Requirements

- Node.js 24 (see `.nvmrc`)
- npm

## Install

```sh
npm ci
npx playwright install chromium
npm run typecheck
```

## Run

```sh
npm start
```

Open <http://127.0.0.1:4310>. The practice site uses <http://127.0.0.1:4320>. Both servers listen on loopback only. To run the development servers with hot reload, use `npm run dev` and open <http://127.0.0.1:5173>. On macOS, you can also double-click `Open SDET Academy.command`.

## Useful commands

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The full exercise suite includes real browser runs and can take a long time. The code runner executes learner code with the permissions of the current operating-system account; it uses time and output limits but is not an operating-system sandbox. Run only code you trust.
