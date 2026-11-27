> **Mission:** By the end you can read a small Dockerfile. You can also explain eight Linux commands and what each one prints.

**Time:** about 18 minutes. **Needs:** `s16-ci-concepts`.

## Hook

A teammate says: "The tests pass on my laptop but fail on the build server." Another says: "Put them in a Docker container." Then you open a build log, and it is full of Linux commands like `ls` and `chmod`.

This lesson explains both ideas in plain words.

**Honest note:** the academy does not run Docker. It also never gives you a real Linux shell in the browser. You read examples as text, with the output shown. You practise with questions. To try the real commands, use your own approved computer.

## Concept 1: Docker concepts

First an example. You cook a dish at home, and it tastes great. A friend follows your recipe in another kitchen, and it tastes different. The oven is different. The pan is different.

Docker fixes this for software. It packs your app, and everything it needs, into a sealed box. The box runs the same way everywhere.

- An **image** is the recipe plus all ingredients, saved as a file. It does not change.
- A **container** is a running copy made from an image.
- A **Dockerfile** is a text file that lists the steps to build an image.
- A **registry** is a store where images are kept and shared.

```diagram
 Dockerfile --build--> image --run--> container
 (the steps)           (the box)      (running copy)
```

Here is a small Dockerfile for a test project. The version tag is an example. Use the tag that matches your own Playwright version, and check that it exists.

```diagram
 FROM mcr.microsoft.com/playwright:v1.63.0-noble
 WORKDIR /app
 COPY package*.json ./
 RUN npm ci
 COPY . .
 CMD ["npx", "playwright", "test"]
```

In plain English:

- `FROM` starts from an existing image. This one already has Playwright browsers.
- `WORKDIR /app` sets the folder inside the box.
- `COPY package*.json ./` copies the package files in first.
- `RUN npm ci` installs the packages while the image is built.
- `COPY . .` copies the rest of your project.
- `CMD` is the command that runs when a container starts.

Real commands, shown only as examples:

| Command | What it does |
|---|---|
| `docker build -t shop-tests .` | builds an image and names it `shop-tests` |
| `docker run --rm shop-tests` | runs a container, then removes it when it ends |
| `docker images` | lists images on this computer |
| `docker ps` | lists containers that are running now |

Teams use Docker in CI so every run has the same system and the same browsers.

> **Common mistake:** thinking a container is a whole computer. It shares the host computer's core. It is lighter than a virtual machine.

In plain English: an image is a recipe, a container is the dish made from it, and a Dockerfile is the recipe text.

{{check:s16-docker-linux-essentials-quiz:q1}}

## Concept 2: Linux command-line essentials

Most CI runners use Linux. So build logs show Linux commands. A **command line** is a place where you type a command and read the answer.

Here are eight commands. Each one is shown with the output you would see. The example folder is made up.

| Command | What it does |
|---|---|
| `pwd` | prints the folder you are in |
| `ls` | lists files in this folder |
| `cd tests` | moves into the folder `tests` |
| `cat notes.txt` | prints the text inside a file |
| `grep "FAIL" log.txt` | prints only the lines that contain `FAIL` |
| `mkdir results` | makes a new folder named `results` |
| `echo "hello"` | prints the words you give it |
| `chmod +x run.sh` | allows a file to be run as a program |

```diagram
 $ pwd
 /home/runner/work/shop

 $ ls
 package.json  tests  run.sh

 $ cd tests
 $ ls
 login.spec.ts  cart.spec.ts

 $ grep "FAIL" ../log.txt
 FAIL  login.spec.ts
```

The `$` is the prompt. You do not type it. It only shows the line is a command.

Two more ideas help you read logs.

- `ls -la` lists all files with details. The flag `-l` means "long list" and `-a` means "all files, even hidden ones".
- The **exit code** is a number a command leaves behind when it ends. `0` means success. Any other number means failure. Pipelines read this number. A step that ends with a number other than `0` fails the job.

```diagram
 $ grep "FAIL" log.txt
 $ echo $?
 1
```

Here `grep` found nothing, so it ended with code `1`. `$?` prints the last exit code. A command that fails can still be harmless. What matters is what the pipeline does with the code.

Environment variables are named values for a program. `export BASE_URL=http://localhost:3000` sets one. `echo $BASE_URL` prints it. Pipelines use them for settings, and for secrets. A secret should never be printed in a log.

> **Common mistake:** using `rm -r` on the wrong folder. Linux does not ask "are you sure?" and has no trash bin. Check the folder with `pwd` first.

In plain English: a few small commands let you look around, read files, and find the failing line.

{{check:s16-docker-linux-essentials-quiz:q2}}

{{check:s16-docker-linux-essentials-quiz:q3}}

## Concept 3: read a CI log

Put the ideas together. Here is a short log from a made-up run.

```diagram
 $ npm ci
 added 120 packages
 $ npx playwright test
 Running 3 tests using 1 worker
   2 passed
   1 failed
     login.spec.ts:8  wrong error text
 Error: Process completed with exit code 1.
```

In plain English: the install worked. Two tests passed. One failed. The command ended with code 1, so the job failed. Start at `login.spec.ts:8`.

{{check:s16-docker-linux-essentials-quiz:q4}}

{{check:s16-docker-linux-essentials-quiz:q5}}

## Check yourself

Finish with the quiz. It reads short files and logs.

> **Interview connection:** "Why use Docker for tests?" A strong answer: "A container gives the same system and the same browsers on every machine, so a test does not pass on one machine and fail on another. The Dockerfile is the written recipe, and the image is built from it." Add that you can read Linux logs and exit codes.

## What you just unlocked

You can read a Dockerfile, basic Linux commands and a short CI log. You also know what to do next: start at the first failing step.
