> **Mission:** By the end you can explain what Playwright does, name its two main parts, and choose the right tool for a testing job.

**Time:** about 12 minutes. **Needs:** the testing basics from Stage 5. **Practice:** scenario questions only. This lesson has no code to run, and it says so on purpose. Hands-on work starts in the next lesson.

## Hook

A shop team has a checkout page. Every Friday, three people click through it by hand. It takes two hours. Last week they were tired and missed a broken coupon box.

The team wants a robot that clicks through the page for them. The robot must open a real browser and check what it sees. That robot is what Playwright helps you build.

## Concept 1: what Playwright is

**Playwright** is a free tool from Microsoft. You write a short program. The program starts a real browser, opens a page, clicks, types and checks the result.

Here is what a test looks like. You do not need to run it yet.

```js
await page.goto('/login.html');
await page.getByLabel('Email').fill('user@example.test');
await page.getByRole('button', { name: 'Login' }).click();
```

You will see three kinds of help in Playwright:

- It **waits** for a button to be ready before it clicks. This is called auto-waiting.
- It can run the same test in **three browser engines**.
- It records a **trace**. A trace is a replay of a failed test, with a picture after each step.

> **Analogy:** a very patient assistant who sits at the keyboard. The assistant never gets tired and never skips a step. The assistant also tells you exactly where things went wrong.

In plain English: Playwright is code that drives a real browser like a careful user.

{{check:s06-what-is-playwright-quiz:q1}}

{{check:s06-what-is-playwright-quiz:q2}}

## Concept 2: Playwright Test and the Playwright library

Playwright comes in two parts. They are easy to mix up, so look at both.

```diagram
 +-----------------------------+   +-----------------------------+
 | Playwright Test             |   | Playwright library          |
 | package: @playwright/test   |   | package: playwright         |
 |                             |   |                             |
 | test, expect, fixtures      |   | chromium.launch()           |
 | config file, reports        |   | browser, context, page      |
 | runs many tests, in         |   | you bring your own runner   |
 | parallel                    |   | (or no runner at all)       |
 +-----------------------------+   +-----------------------------+
          this academy                use for scripts, scraping
```

**Playwright Test** is the test runner. It gives you `test` and `expect`. It finds your files, runs them side by side and writes a report. You will use this one every day.

The **Playwright library** only controls browsers. You use it for a small script, for example one that saves a screenshot. You must add your own runner if you want tests.

> **Common mistake:** installing the library and then looking for `test` and `expect`. Install `@playwright/test` for testing.

In plain English: Playwright Test is the full test kit. The library is just the browser remote control.

{{check:s06-what-is-playwright-quiz:q3}}

## Concept 3: browsers and channels

Playwright can control three **browser engines**. An engine is the part of a browser that draws the page.

| Engine | Used by browsers such as |
|---|---|
| Chromium | Chrome, Edge |
| Firefox | Firefox |
| WebKit | Safari |

Playwright downloads its own build of each engine. Each Playwright version needs a matching build. This is why the version number matters. You will see that in the next lesson.

A **channel** is a different choice. A channel uses a browser that is already installed on your computer, such as Google Chrome or Microsoft Edge. You set it in the config, for example `channel: 'chrome'`.

In plain English: an engine is how a browser draws. A channel is an installed browser that you choose by name.

{{check:s06-what-is-playwright-quiz:q4}}

## Concept 4: Playwright, Selenium and Cypress

Two older tools do similar jobs. Learn what is true about each. Do not repeat "tool X is bad". That is not accurate.

| Tool | A fair summary |
|---|---|
| Selenium | Very old and widely used. Many languages. It talks to browsers through a standard called WebDriver. |
| Cypress | Popular for front-end teams. Its test code runs inside the browser. It uses JavaScript and TypeScript. |
| Playwright | Controls browsers from outside. Built-in waiting, runner, trace viewer. JavaScript, TypeScript, Python, Java and .NET. |

Your choice depends on the team. Ask three questions. Which languages does the team know? Which browsers must be tested? What tools does the team already have?

> **Analogy:** three good cars. All of them drive. The best one for you depends on the road, the passengers and the garage nearby.

In plain English: all three tools can test a website. Choose the one that fits your team.

{{check:s06-what-is-playwright-quiz:q6}}

## Choose-the-tool scenarios

Try the rest of the questions. Each one is a short story. Pick the best choice and read why.

{{check:s06-what-is-playwright-quiz:q5}}

{{check:s06-what-is-playwright-quiz:q7}}

## Check yourself

The full quiz is below. It has the same questions plus one more. Take your time.

{{check:s06-what-is-playwright-quiz:q8}}

> **Interview connection:** "Why Playwright and not Selenium?" A strong answer is calm and fair. Say what each tool does well. Then name two things that matter for the project, such as auto-waiting, the trace viewer or the team's language.

## What you just unlocked

You can explain what Playwright is, the difference between Playwright Test and the library, and what engines and channels are. Next you will set up a project and read its files.
