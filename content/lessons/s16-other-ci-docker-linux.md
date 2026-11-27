> **Mission:** By the end you can read a small Jenkinsfile and a small azure-pipelines.yml. You can also explain what a local pipeline is.

**Time:** about 17 minutes. **Needs:** `s16-ci-concepts`.

## Hook

You join a new team. Last team used GitHub Actions. This team uses Jenkins for old projects and Azure DevOps for new ones. The words look different. The ideas are the same.

In this lesson you read a tiny file from each tool. Each time you will see the same parts: a trigger, a runner, steps and artifacts.

**Honest note:** this lesson has no code to run. The academy never connects to Jenkins or Azure DevOps. You read the examples as text and answer questions about them. Never connect to a organization pipeline without written permission.

## Concept 1: Jenkins

**Jenkins** is a build server. A team installs it on its own machine and runs it there. Many companies have used it for years.

A Jenkins pipeline is usually written in a file named `Jenkinsfile`. It sits in the project, next to the code. Here is a tiny one.

```diagram
 pipeline {
   agent any
   stages {
     stage('Install') {
       steps { sh 'npm ci' }
     }
     stage('Test') {
       steps { sh 'npx playwright test' }
     }
   }
   post {
     always {
       archiveArtifacts artifacts: 'playwright-report/**'
     }
   }
 }
```

In plain English:

- `agent any` means: run on any free machine. Jenkins calls its runners **agents**.
- There are two **stages**: Install, then Test.
- `sh` runs one command in a Linux shell. A shell is a program that runs typed commands.
- `post { always { ... } }` runs at the end, even if the tests failed.
- `archiveArtifacts` keeps the report folder, so people can download it.

If `npx playwright test` ends with an error code, the Test stage fails and the build is marked red.

| Jenkins word | Same idea as |
|---|---|
| Jenkinsfile | the pipeline file |
| agent | runner |
| stage | a group of steps |
| steps | the actions |
| archiveArtifacts | keep a file (artifact) |

In plain English: a Jenkinsfile lists stages, and each stage runs commands on an agent.

{{check:s16-other-ci-docker-linux-quiz:q1}}

## Concept 2: Azure DevOps

**Azure DevOps** is a service from Microsoft. It holds code, boards for work items and pipelines. Its pipelines are often written in a file named `azure-pipelines.yml`. YAML is a plain text format that uses indentation. You will learn it in the next lessons.

Here is a tiny one.

```diagram
 trigger:
   - main

 pool:
   vmImage: ubuntu-latest

 steps:
   - script: npm ci
     displayName: Install packages
   - script: npx playwright test
     displayName: Run tests
   - task: PublishPipelineArtifact@1
     inputs:
       targetPath: playwright-report
       artifact: report
     condition: always()
```

In plain English:

- `trigger: - main` starts the pipeline when code arrives on the `main` branch.
- `pool` names the runner. Here it is a Microsoft machine with Ubuntu Linux.
- `script` runs a command. `displayName` is the label people see.
- `task` uses a ready-made action. This one keeps the report as an artifact.
- `condition: always()` means: do this step even if an earlier step failed.

Azure DevOps has one more idea: **work items**. A work item is a record such as a bug or a task. Teams often link a pull request to a work item, so everybody can see why a change was made.

In plain English: the same four parts appear, with new names. The runner is a `pool`.

{{check:s16-other-ci-docker-linux-quiz:q2}}

## Concept 3: three tools, one idea

Put the three tools next to each other.

| Idea | GitHub Actions | Jenkins | Azure DevOps |
|---|---|---|---|
| Pipeline file | a file in `.github/workflows` | `Jenkinsfile` | `azure-pipelines.yml` |
| Runner | `runs-on` | `agent` | `pool` |
| Group of steps | job | stage | job or stage |
| One action | step with `run:` | `sh '...'` | `script:` |
| Keep a file | upload-artifact | `archiveArtifacts` | PublishPipelineArtifact |

When you meet a new tool, ask four questions. What starts it? Where does it run? What are the steps? What does it keep?

> **Common mistake:** copying a pipeline file from one tool into another. The words are different, so it will not work. Copy the idea, not the text.

In plain English: learn the idea once, then learn each tool's words.

{{check:s16-other-ci-docker-linux-quiz:q3}}

## Concept 4: local pipeline concepts

A **local pipeline** is the same checks, run on your own computer before you push. You find problems in seconds, not in ten minutes.

The simplest way is a chain of commands in `package.json`.

```diagram
 "scripts": {
   "ci": "npm run lint && npm run typecheck && npm test"
 }
```

Run it with `npm run ci`. The `&&` means: run the next command only if the last one passed. If `lint` fails, the chain stops.

Expected output when `lint` finds an error:

```diagram
 > npm run lint
 ... 1 error ...
 npm error code 1
```

The run stops there. `typecheck` and `npm test` never start. Code `1` means the command failed.

Some tools can also run a GitHub Actions file on your computer. Such a tool usually needs Docker. This academy does not run them.

A local run has limits. Your computer is not the runner. It has other files, other settings and a different system. So a local pass does not promise a pipeline pass.

> **Try this:** think of the three commands you would run before every push in a project you know.

In plain English: a local pipeline is a quick rehearsal on your own computer.

{{check:s16-other-ci-docker-linux-quiz:q4}}

## Check yourself

> **Interview connection:** "Have you used Jenkins or Azure DevOps?" A strong answer: "I know the ideas: a trigger, a runner, stages and steps, and artifacts. I can read a Jenkinsfile or an azure-pipelines.yml and find where a test run starts and what is kept. I check the project before I change anything, and I ask the owner for permission."

## What you just unlocked

You can read a Jenkinsfile, an Azure pipeline file and a local script chain. Next: Docker and Linux commands.
