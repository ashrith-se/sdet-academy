> **Mission:** By the end you can read and write a `tsconfig.json`. You can name what `strict` switches on. You can explain why compiler settings change how much safety you get.

**Hook:** Two teammates open the same file. One sees a red error, the other sees nothing. The code is identical, but one project has `"strict": true` and the other does not. The compiler is not magic. It follows a settings file. When you know that file, you can explain and fix errors that appear on one computer but not another.

## Concept 1: `tsconfig.json`, the compiler's control panel

`tsconfig.json` sits at the project root. `tsc`, your editor and many tools read it so that everyone checks the same way. A typical one:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src", "tests"],
  "exclude": ["node_modules", "dist"]
}
```

```diagram
   tsconfig.json
   +-- compilerOptions ----------------------------------+
   |  target       which JavaScript version to produce   |
   |  module       how imports/exports are written        |
   |  strict       the safety bundle (next concept)       |
   |  noEmit       check only, write no .js files         |
   |  outDir       where compiled .js goes                |
   |  skipLibCheck do not re-check library .d.ts files    |
   +------------------------------------------------------+
   include / exclude   which files belong to the project
   extends             inherit another config and tweak it
```

> **Analogy:** `tsconfig.json` is the **sensitivity dial on a smoke alarm**. It is the same alarm, but a different setting. Low sensitivity gives fewer beeps and more missed fires.

The key options in plain words:

| Option | Meaning | Common value |
|---|---|---|
| `target` | how modern the emitted JavaScript is | `"ES2022"` |
| `module` / `moduleResolution` | import style and how paths are found | `"NodeNext"` (Node) or `"Bundler"` |
| `strict` | the safety bundle | `true` |
| `noEmit` | type-check only | `true` when a tool runs the code |
| `outDir`, `rootDir` | where output goes / where sources live | `"dist"`, `"src"` |
| `include`, `exclude` | files in the project | `["src"]`, `["node_modules"]` |
| `skipLibCheck` | skip checking library typings (faster) | `true` |
| `resolveJsonModule`, `esModuleInterop` | import `.json`, friendlier imports of CommonJS packages | on when needed |
| `types` | which `@types/*` packages are auto-included | e.g. `["node"]` |

`tsc --init` creates a starter file.

A real `tsconfig.json` may include `//` comments. This format is called JSONC. Plain JSON does not allow comments.

A Playwright project uses the same file. Playwright removes the types to run tests. So **type errors do not stop a Playwright run**. Teams run `npx tsc --noEmit` in CI to find them.

In this academy the runner checks your file with this command: `tsc --noEmit --strict --target ES2022 --module NodeNext --moduleResolution NodeNext --skipLibCheck`.

{{exercise:s03-tsconfig-strict-config}}

{{check:s03-tsconfig-strict-quiz:q2}}

## Concept 2: what `strict` switches on

`strict: true` turns on a group of flags at once:

| Flag | Catches | Typical message |
|---|---|---|
| `noImplicitAny` | parameters and variables with no type | `Parameter 'x' implicitly has an 'any' type.` |
| `strictNullChecks` | using a value that may be `null`/`undefined` | `'s' is possibly 'undefined'.` |
| `strictPropertyInitialization` | class fields never given a value | `Property 'name' has no initializer ...` |
| `useUnknownInCatchVariables` | `catch (e)` is `unknown`, not `any` | `'e' is of type 'unknown'.` |
| `noImplicitThis` | `this` without a known type | `'this' implicitly has type 'any' ...` |
| `strictFunctionTypes` | unsafe function parameter assignments | `Types of parameters ... are incompatible.` |
| `strictBindCallApply`, `alwaysStrict` | correct `bind`/`call`/`apply`, emits `"use strict"` | |

You can add more flags on top. They are NOT part of `strict`:

- **`noUncheckedIndexedAccess`**: reading an array or object by index gives `T | undefined`.
- `noImplicitReturns`
- `noFallthroughCasesInSwitch`
- `noUnusedLocals` and `noUnusedParameters`
- `exactOptionalPropertyTypes`

```diagram
   strict OFF  ---> compiles, crashes at 2 a.m.
   strict ON   ---> compiler asks the questions at your desk instead
```

> **Analogy:** `strict` is **turning on every smoke alarm at once**, not only the one in the kitchen. Each flag guards one room.

> **Common mistake:** turning `strict` off "for now" while you move an old project to TypeScript. It is rarely turned on again. Better: turn on one flag at a time. For the few lines you cannot fix yet, use `// @ts-expect-error` with a comment.

{{exercise:s03-tsconfig-strict-flags}}

## Debug mission: a tsconfig with four typos

Here the config is typed, so typos become compiler errors. In a plain `tsconfig.json`, typos are harder to see. An unknown option is *reported*. But some tools quietly accept a wrong value such as `"target": "es2022"`. Practise reading errors on this typed version.

{{exercise:s03-tsconfig-strict-debug}}

## Boss challenge: a tsconfig auditor

Later in your career you will inherit configs from other people. Write an auditor that flags the risky ones. Parse the text as `unknown` and check every step.

{{exercise:s03-tsconfig-strict-boss}}

## Check yourself

> **Interview connection:** "What does `strict` do, and why turn it on?"
> A good answer:
> - Names the main flags (`noImplicitAny`, `strictNullChecks`, `strictPropertyInitialization`, `useUnknownInCatchVariables`).
> - Says new projects should start strict, because adding it later is painful.
> - Mentions extras such as `noUncheckedIndexedAccess`.
>
> "How do you run type checking in CI?" With `tsc --noEmit`.

## What you just unlocked

You can read and write a `tsconfig.json`. You know what each part of `strict` does. You know that running a test and checking types are different jobs. Next: the **compiler error clinic**: the errors you will see every week and how to fix them fast.
