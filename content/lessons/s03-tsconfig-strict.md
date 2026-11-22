> **Mission:** By the end you can read and write a `tsconfig.json`, name what `strict` actually switches on, and explain why a project's compiler settings decide how much safety you really get.

**Hook:** Two teammates open the same file. One sees a red error, the other sees nothing. The code is identical, but one project has `"strict": true` and the other does not. The compiler's behaviour is not magic: it follows a settings file. Learn that file and you can explain (and fix) "works on my machine" type errors.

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

> **Analogy:** `tsconfig.json` is the **settings dial on a smoke alarm**: same detector, different sensitivity. Low sensitivity means fewer beeps and more missed fires.

Key options in plain words:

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

`tsc --init` creates a starter file. Real `tsconfig.json` files may include `//` comments (a format called JSONC), unlike strict JSON. A Playwright project uses the same file; Playwright itself strips types to run tests, so **type errors do not stop a Playwright run**. Running `npx tsc --noEmit` in CI is how teams catch them.

In this academy the runner uses the equivalent of: `tsc --noEmit --strict --target ES2022 --module NodeNext --moduleResolution NodeNext --skipLibCheck` on your file.

{{exercise:s03-tsconfig-strict-config}}

{{check:s03-tsconfig-strict-quiz:q2}}

## Concept 2: what `strict` really switches on

`strict: true` is shorthand for a family of flags:

| Flag | Catches | Typical message |
|---|---|---|
| `noImplicitAny` | parameters and variables with no type | `Parameter 'x' implicitly has an 'any' type.` |
| `strictNullChecks` | using a value that may be `null`/`undefined` | `'s' is possibly 'undefined'.` |
| `strictPropertyInitialization` | class fields never given a value | `Property 'name' has no initializer ...` |
| `useUnknownInCatchVariables` | `catch (e)` is `unknown`, not `any` | `'e' is of type 'unknown'.` |
| `noImplicitThis` | `this` without a known type | `'this' implicitly has type 'any' ...` |
| `strictFunctionTypes` | unsafe function parameter assignments | `Types of parameters ... are incompatible.` |
| `strictBindCallApply`, `alwaysStrict` | correct `bind`/`call`/`apply`, emits `"use strict"` | |

Worth adding on top (NOT part of `strict`): **`noUncheckedIndexedAccess`** (array and object indexing gives `T | undefined`), `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnusedLocals`/`noUnusedParameters`, `exactOptionalPropertyTypes`.

```diagram
   strict OFF  ---> compiles, crashes at 2 a.m.
   strict ON   ---> compiler asks the questions at your desk instead
```

> **Analogy:** `strict` is **turning on all the smoke detectors at once** instead of the one in the kitchen. Each flag guards one room.

> **Common mistake:** migrating an old project by turning `strict` off "temporarily". It never comes back. Better: turn on one flag at a time, or use `// @ts-expect-error` with a comment on the few lines you cannot fix yet.

{{exercise:s03-tsconfig-strict-flags}}

## Debug mission: a tsconfig with four typos

When config files are typed (as here), typos become compiler errors. Plain `tsconfig.json` typos are subtler: an unknown option is *reported*, but an incorrect value such as `"target": "es2022"` is normalised silently by some tools. Practise the reading skill on a typed version.

{{exercise:s03-tsconfig-strict-debug}}

## Boss challenge: a tsconfig auditor

Your future self will inherit configs from other people. Write the auditor that flags the risky ones, parsing the text as `unknown` and validating every step.

{{exercise:s03-tsconfig-strict-boss}}

## Check yourself

> **Interview connection:** "What does `strict` do and why enable it?" A good answer lists the main flags (`noImplicitAny`, `strictNullChecks`, `strictPropertyInitialization`, `useUnknownInCatchVariables`...), says new projects should start strict because adding it later is painful, and mentions optional extras like `noUncheckedIndexedAccess`. "How do you run type-checking in CI?" `tsc --noEmit`.

## What you just unlocked

Reading and writing a `tsconfig.json`, understanding each part of `strict`, and knowing that running a test and type-checking are different jobs. Next: the **compiler error clinic**: the errors you will see every week and how to fix them fast.
