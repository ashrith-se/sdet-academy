> **Mission:** By the end you can name the tools that sit next to Playwright and choose the right one for a job. You can also explain how to use AI help in testing, with a review checklist.

*This lesson is explanation plus scenario questions. There is no code exercise, so its depth is "content". The academy has no AI part and needs none. AI appears here only as a concept to understand.*

**Time:** about 15 minutes. **Needs:** `s17-library-services`.

## Hook

A manager asks: "Can you run our Playwright tests with 5,000 users at the same time, to see if the site survives Black Friday?"

The answer is no, and knowing why is part of the job. Playwright is a great tool. It is not the right tool for every question. This lesson shows the other tools and how to choose.

## Concept 1: tools next to Playwright

Each tool answers a different question.

| Tool | The question it answers | Awareness note |
|---|---|---|
| **Postman** | Does this API answer as I expect? | A tool to try requests and save them in collections. Good for exploring an API by hand. |
| **k6** | How does the system behave under many users? | A load testing tool. You write scripts in JavaScript. Measures response times and errors. |
| **JMeter** | The same question as k6 | An older load testing tool from the Java world. Often used with a visual editor. |
| **Accessibility tools** | Can people with disabilities use the page? | Examples: automated checkers such as axe (it can run inside a Playwright test), browser accessibility panels, and tests by hand with a screen reader. |
| **Static analysis** | Is there a problem in the code before it runs? | Examples: ESLint and the TypeScript compiler. They read code and report mistakes. |

Static analysis needs no browser and no running app. It runs in seconds. This course already uses it: the TypeScript compiler checks your exercises.

> **Analogy:** a toolbox. A hammer is a good tool. You do not use it to cut wood.

Automated accessibility checks find only a part of the problems. A tool cannot tell if alt text is helpful. A person must still look.

In plain English: each tool answers its own question.

{{check:s17-adjacent-tools-ai-quiz:q1}}

## Concept 2: UI tests are not load tests

A Playwright test uses a real browser. One browser acts as one user. A browser needs a lot of memory and processor time.

```diagram
   Playwright:  1 user = 1 full browser (heavy)
                1000 users = 1000 browsers  -> your test machine breaks first

   k6 / JMeter: 1 user = a small stream of requests (light)
                1000 users = 1000 streams   -> one machine can do it
```

There is a second reason. Load testing measures how fast the **server** answers when many users arrive. A load tool sends requests directly and records response times, the share of errors and how it changes as users increase. A UI test measures whether the page works for one user.

So use both for different jobs.

- Playwright: "Can a user complete checkout?"
- k6 or JMeter: "How many users can complete checkout before it becomes slow?"

A Playwright test can still check one page for obvious speed problems. Do not call that a load test.

In plain English: UI tests check that it works. Load tests check how it holds up.

{{check:s17-adjacent-tools-ai-quiz:q2}}

## Concept 3: tool-selection practice

Read each job and name the best tool. Then check your choice.

```diagram
   Job                                            Best tool
   ---------------------------------------------  -----------------
   Try five API calls by hand and save them       Postman
   Find out how the API answers with 500 users    k6 or JMeter
   Check that a user can log in on the page       Playwright Test
   Find unused variables before the code runs     static analysis
   Find missing form labels on 20 pages quickly   an accessibility checker
```

{{check:s17-adjacent-tools-ai-quiz:q3}}

## Concept 4: AI and MCP as concepts

**AI assistants** can write code, explain errors and suggest tests. **MCP** stands for Model Context Protocol. It is an open way for an AI assistant to call tools. Playwright has an MCP server. It lets an assistant open pages, click and read the page through Playwright.

You can see this in the Playwright commands of this course: `npx playwright mcp` starts such a server, and `npx playwright init-agents` sets up files for AI helpers. **This academy does not use them. It needs no AI, no cloud and no account.** Learn the idea so that you can talk about it.

AI can help. It can also make mistakes that look right. Here are the risks.

| Risk | What it looks like |
|---|---|
| Weak checks | the test passes but checks nothing useful (you saw this in the Bug Simulator) |
| Invented details | a locator or an API that does not exist |
| Hidden data leaks | you paste real customer data into a tool you do not control |
| Over-trust | the test looks neat, so nobody reads it |
| Not repeatable | the same question gives a different answer next time |

Use a **review checklist** every time AI gives you test code.

```diagram
   [ ] I read and understand every line.
   [ ] I ran it, and it passes on the healthy app.
   [ ] I made the app break on purpose, and it FAILS.   <- the key step
   [ ] Every check says exactly what the result must be.
   [ ] Locators use roles, labels or text that are on the real page.
   [ ] There is no real data, no password, no secret in the prompt or the code.
   [ ] There is no fixed sleep and no leftover debug line.
   [ ] A teammate reviewed it as they would review my own code.
```

Your local security rules come first. Some some workplaces do not allow code or data to leave the building. Ask before you use any AI tool at work.

> **Common mistake:** trusting a test because it passed. An AI-written test that passes proves only that it passes. The academy's mutant check asks the better question: does it fail when the app is wrong?

In plain English: AI is a fast helper that needs a careful reviewer.

{{check:s17-adjacent-tools-ai-quiz:q4}}

## Check yourself

{{check:s17-adjacent-tools-ai-quiz:q5}}

{{check:s17-adjacent-tools-ai-quiz:q6}}

> **Interview connection:** "How would you use AI in testing?" A strong answer: "As an assistant to draft tests and explain errors, never as the final judge. I review every line, run the test, and make sure it fails when the app is broken. I never paste secrets or real customer data, and I follow local security rules." Add that a UI test tool is not a load test tool.

## What you just unlocked

You can pick the right tool for a testing job, and you can review AI-written tests with a clear checklist. With this you have finished the Playwright debugging, reporting and library lessons.
