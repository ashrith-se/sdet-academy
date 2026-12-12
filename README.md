# SDET Learning Academy

A local learning app for software development engineers in test (SDET). Learn JavaScript and TypeScript, practice Playwright, and run exercises against a local practice site.

The app runs on your computer. It does not use a cloud service, AI, or telemetry. See [the learner guide](docs/APP_GUIDE.html) for the curriculum, app features, and practice account details.

For setup, development commands, project layout, and open-source preparation, see the [development guide](docs/DEVELOPMENT.md). The [documentation index](docs/README.md) links the learner guide, curriculum, content standards, and lab contracts.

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

Open <http://127.0.0.1:4310>. The practice site uses <http://127.0.0.1:4320>. Both servers listen on loopback only. To run the development servers with hot reload, use `npm run dev`.

## Useful commands

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

The full exercise suite includes real browser runs and can take a long time. See the test scripts in `package.json` and the [final report](docs/FINAL_REPORT.md) for verification details and known limits.

## Important safety note

The exercise runner executes learner code with the permissions of the current operating system account. It is designed for local practice, with timeouts and output limits, but it is not an operating system sandbox. Run only code you trust.

## Project status

See [the final report](docs/FINAL_REPORT.md) for what is implemented, what was verified, and known limitations.
