---
title: codegen and install
tags: codegen, install, browsers, with-deps, dry-run, test-id-attribute
---
Purpose: record steps as code, and manage browser downloads.

## codegen
Opens a browser and writes test code as you click.

```bash
npx playwright codegen http://127.0.0.1:4320
npx playwright codegen --output tests/recorded.spec.ts http://127.0.0.1:4320
```

| Option | Meaning |
|---|---|
| `-o, --output <file>` | Save the code to a file. |
| `--target <language>` | Output language. The default is `playwright-test`. |
| `--test-id-attribute <name>` | Use this attribute for test ids. |
| `-b, --browser <type>` | Browser to use. |
| `--device <name>` | Emulate a device, such as "iPhone 11". |
| `--color-scheme` (light or dark), `--lang <code>` | Set the theme or the language. |
| `--load-storage <file>` | Start already logged in from a saved state file. |

Treat generated code as a first draft. Rename things, improve the locators, and add checks.

## install
```bash
npx playwright install --dry-run        # show what would happen
npx playwright install --list           # list installed browsers
npx playwright install chromium         # install one browser
```
Other options: `--with-deps`, `--force`, `--only-shell`, `--no-shell`, `--no-progress`, `--no-remove`.

Common mistake: running `install` on a organization computer without asking. It downloads files. Run `--dry-run` first, and ask your team which browser versions are approved.

In plain English: codegen watches you and writes the code. Install gets the browsers.

See lesson s14-inspector-codegen and lesson s06-install-project-setup.
