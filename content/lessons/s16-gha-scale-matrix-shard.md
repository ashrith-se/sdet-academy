> **Mission:** By the end you can add a cache line and split a test job into 4 shards. You can also explain why the shard reports are merged.

**Time:** about 20 minutes. **Needs:** `s16-gha-practical-outcome` and `s10-parallel-retries-timeouts`.

## Hook

Your test run took 6 minutes in the first week. Now it takes 24 minutes. Every pull request waits. People stop looking at the result and start to push anyway.

You will fix this in three steps. You make installs faster with a cache. You run copies of one job at the same time with a matrix. You split the tests over those copies with shards.

**Quick recap:** a workflow is a YAML file. It has jobs. A job has steps. Each step uses an action or runs a command. You learned this in the last lesson.

**Honest note:** the academy never runs a real pipeline. Your workflow is text in a template string. A hidden test reads it as YAML and checks its shape. You run the real thing later, in your own repository.

## Code you will see

| You will see | It means |
|---|---|
| `` `...` `` | a template string: text that can use many lines |
| `\${{ matrix.shard }}` | the matrix value. Write a backslash before `$` inside a template string. |
| `[1, 2, 3, 4]` | a list in YAML |
| `needs: [test]` | this job waits for the job named `test` |

The backslash is only needed because the workflow lives inside a JavaScript string. In a real `.yml` file you write `${{ matrix.shard }}` with no backslash.

## Concept 1: caching

Every run starts on a fresh, empty machine. So `npm ci` downloads every package again. That wastes minutes.

A **cache** is a saved copy of files that GitHub keeps between runs. The next run restores the copy and skips the download.

The easy way is one line in the `setup-node` step:

```diagram
 - uses: actions/setup-node@v4
   with:
     node-version: 22
     cache: npm          <- saves npm's download folder
 - run: npm ci           <- now faster, same result
```

The cache key comes from your `package-lock.json`. If the lock file changes, the cache is made again.

**Do not cache the browsers yet.** The browser files are large. They must match the exact Playwright version. After an upgrade, an old cached browser can be the wrong one. Also, the system packages that `--with-deps` installs are not in that folder. Downloading the browser each run is slower, but it is safe. Cache browsers only when you know how to key them on the Playwright version.

> **Common mistake:** caching `node_modules` or the browser folder by hand. Start with `cache: npm` only.

> **Check the version.** This lesson uses `actions/setup-node@v4`. New versions appear over time. Look at the page of each action on GitHub to see the current one.

In plain English: a cache saves files from one run for the next run. Cache npm. Leave the browsers alone for now.

{{check:s16-gha-scale-matrix-shard-quiz:q1}}

{{exercise:s16-gha-scale-matrix-shard-cache-quickwin}}

## Concept 2: matrix, parallel jobs and `needs`

Imagine you must test on two Node versions. You could copy the job twice. A **matrix** does the copy for you. It runs one job once for each value in a list.

```diagram
 jobs:
   test:
     strategy:
       fail-fast: false
       matrix:
         node: [20, 22]
     steps:
       - uses: actions/setup-node@v4
         with:
           node-version: ${{ matrix.node }}

 GitHub makes:   test (20)   test (22)   <- both start together
```

The two versions 20 and 22 are on purpose. A matrix may test several versions to see which ones your code supports. The practical outcome lesson uses one version, 24, because it builds one pipeline for one team.

Two settings matter here.

- `matrix:` lists the values. Read one with `${{ matrix.node }}`.
- `fail-fast: false` lets the other copies finish when one fails. The default is `true`, and it cancels the rest. You want to see every failure, so turn it off.

Jobs run **in parallel** by default. That means at the same time, on different machines. When one job must wait for another, use `needs`.

```diagram
 jobs:
   test:    ...            <- runs first (many copies)
   report:
     needs: [test]         <- starts after ALL copies of test end
```

> **Analogy:** a kitchen with four cooks. Each cook makes a dish at the same time. The waiter (`needs`) takes the plates out only when all four are done.

In plain English: a matrix makes copies of a job. `needs` makes one job wait for another.

{{check:s16-gha-scale-matrix-shard-quiz:q2}}

## Debug mission

A matrix of 4 jobs is set up. The run is fast and green. But three quarters of the tests never run.

{{exercise:s16-gha-scale-matrix-shard-matrix-debug}}

Root cause: the command said `--shard=1/4` for every job. The matrix made four jobs, but each job ignored its own value. All four ran part 1. The fix is to read the matrix value in the command. A matrix only helps when the steps use its value.

## Concept 3: shards, blob reports and workers

A **shard** is one part of a test suite. The flag has the form `current/total`. Example: `--shard=2/4` means "run part 2 of 4". Counting starts at 1.

```diagram
 120 tests, 4 shards

 job shard 1: --shard=1/4  -> about 30 tests
 job shard 2: --shard=2/4  -> about 30 tests
 job shard 3: --shard=3/4  -> about 30 tests
 job shard 4: --shard=4/4  -> about 30 tests
```

The math is simple. A 24 minute run split in 4 shards is about 6 minutes of testing in each job. Each job also needs time to install. If install takes 2 minutes, the total is about 8 minutes. More shards help less each time you add one.

Each shard makes only part of the results. You want one report. So each shard writes a **blob report**, a raw file made for merging. Then a last job downloads all the blobs and merges them.

```diagram
 test job (x4):   npx playwright test --shard=N/4 --reporter=blob
                  then upload  blob-report-N
 merge job:       needs: [test]
                  download  blob-report-*   (merge-multiple)
                  npx playwright merge-reports --reporter=html ./all-blob-reports
```

Each shard must upload with a different artifact name, such as `blob-report-1`. Version 4 of `upload-artifact` does not allow two jobs to use the same name.

**Workers** are the second way to go faster. They run tests in parallel on one machine. CI machines are often small, with 2 cores. Too many workers on a small machine make tests slow and flaky. You can set `workers: 1` on CI in the config, or use `--workers=1` on the command line. Sharding adds more machines. Workers use one machine better.

> **Common mistake:** adding shards but skipping the merge job. You then have four small reports and no whole picture.

> **Check the version.** Also check the pages of `actions/upload-artifact` and `actions/download-artifact`. This lesson uses `@v4` for both.

In plain English: shards split the tests over machines. Blob reports let you join the results again.

{{check:s16-gha-scale-matrix-shard-quiz:q3}}

{{check:s16-gha-scale-matrix-shard-quiz:q4}}

## Boss challenge

One slow job must become 4 shards, with a merge job after them.

{{exercise:s16-gha-scale-matrix-shard-shard-boss}}

## Check yourself

{{check:s16-gha-scale-matrix-shard-quiz:q5}}

> **Interview connection:** "How do you make a slow end-to-end suite faster in CI?" A good answer starts with cache and with independent tests. Then it names workers on one machine and shards over many machines. It adds that you merge blob reports into one report, and that more shards have a cost.

## What you just unlocked

You can speed up a pipeline with cache, a matrix and shards, and you can join the results again. Next you learn what to do when tests fail only sometimes, and how to keep secrets safe.
