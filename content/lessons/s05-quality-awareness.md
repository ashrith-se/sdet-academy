> **Mission:** Recognise five quality attributes beyond "does the feature work" (accessibility, performance, security, compatibility, reliability), say who owns each, and know where Playwright helps and where you need other tools.

*This lesson is explanation plus scenario questions. There is no code exercise: depth is "content", and the quiz is the practice.*

## Hook

The checkout works perfectly in every functional test. Then: a screen-reader user cannot find the Pay button; the page takes nine seconds on a phone; a customer can see another customer's order by changing a number in the URL; it renders as a blank page in Safari; and it fails once in every twenty payments. Not one of those is "the feature does not work", and every one of them loses customers. These are **quality attributes** (also called non-functional qualities), and an SDET is expected to notice them.

## The five attributes at a glance

```diagram
   Attribute       The question it asks                    Typical owner(s)
   --------------  --------------------------------------  ----------------------
   Accessibility   Can people with disabilities use it?    Design + frontend + QA
   Performance     Is it fast and stable under load?       Backend + infra + QA
   Security        Can it be abused or can data leak?      Everyone; security team
   Compatibility   Does it work on the browsers/devices    Frontend + QA
                   and versions our users really have?
   Reliability     Does it keep working, and recover       Dev + ops + QA
                   gracefully when things go wrong?
```

Everyone shares responsibility. The tester's job is to **notice, raise and, where possible, automate a first line of defence**, not to be the only person who cares.

## Concept 1: accessibility

**Accessibility** (often written a11y: "a", 11 letters, "y") means people with visual, hearing, motor or cognitive differences can use the product: keyboard-only users, screen-reader users, people with low vision or colour blindness. The widely used guidelines are **WCAG** (Web Content Accessibility Guidelines).

> **Analogy:** a building with a ramp, clear signs and wide doors is usable by everybody. A building with only stairs excludes people without anyone planning to.

What to look for: every control reachable and usable with the keyboard, visible focus, labels on form fields, text alternatives for images, enough colour contrast, meaningful headings and roles.

**Where Playwright helps:** locators like `getByRole` and `getByLabel` only work when the page exposes proper roles and labels, so a well-written Playwright test is already a small accessibility check. Automated rules engines (the `axe` family, used through an extra package) catch some issues such as missing labels. **Where it does not:** automated tools find only a portion of real problems; judging whether a page is *understandable* with a screen reader needs a human and assistive technology.

{{check:s05-quality-awareness-quiz:q1}}

## Concept 2: performance

**Performance** is speed and stability: how long does a page take to become usable, how many users can the server handle, does it slow down over time? Types you will hear: *load* testing (expected traffic), *stress* testing (beyond the limit), *endurance* testing (hours), and *front-end performance* (how fast the page renders).

**Where Playwright helps:** you can measure how long a user action takes in a real browser and fail a test above a generous budget, or capture traces to see slow steps. **Where it does not:** simulating thousands of users needs dedicated load tools (for example k6 or JMeter), and deep front-end analysis uses browser profiling tools.

> **Common mistake:** putting hard, tiny time limits (for example "must load in 200 ms") into functional tests on shared machines. They turn into flaky tests. Use generous budgets in functional tests and dedicated measurement for real performance work.

## Concept 3: security

**Security** testing asks whether data and functions are protected: authentication (who are you?), authorisation (what may you do?), input handling, safe storage and transport. A tester's first-line questions: can I reach another user's data by changing an id (broken access control)? Does the app accept `<script>` text and show it back (cross-site scripting)? Are secrets visible in the page, URL or logs? Does the session end when I log out?

**Where Playwright helps:** it can check access rules through the UI and the API (an unauthenticated user is redirected; user A cannot open user B's order), and it keeps *test* secrets out of code via environment variables. **Where it does not:** it is not a vulnerability scanner or a penetration test. Security specialists and dedicated tools do that; testers raise the obvious cases early.

In this course all data is synthetic and credentials are practice-only, which is also a security habit: **never put real personal data or real secrets into tests**.

{{check:s05-quality-awareness-quiz:q2}}

## Concept 4: compatibility

**Compatibility** means it works across the browsers, operating systems, screen sizes and versions your users actually use. A mobile layout that hides the Pay button is a compatibility defect even though the feature "works" on a laptop.

**Where Playwright helps a lot:** it runs the same test on Chromium, Firefox and WebKit (the engine behind Safari) and can emulate device sizes. **Where it does not:** it cannot replace real devices for hardware-specific problems, and the matrix of browser x OS x language is large, which is exactly why you learned **pairwise testing**: choose the combinations by usage data and risk, not by wishful thinking.

## Concept 5: reliability

**Reliability** is consistent behaviour over time and under failure: the payment retries safely, a slow network does not lose the cart, a restart recovers. Related: **resilience** (surviving failures) and **flakiness** (tests that fail randomly, a reliability problem of the *tests*).

**Where Playwright helps:** you can simulate failures (a request that fails, a slow response) and verify the page shows a sensible message; repeat runs and traces help to diagnose flaky behaviour. **Where it does not:** long-running stability and infrastructure failures need monitoring, chaos or soak testing outside the browser.

{{check:s05-quality-awareness-quiz:q3}}

## Check yourself

{{check:s05-quality-awareness-quiz:q4}}

> **Interview connection:** "What non-functional testing have you done, and can you do it with Playwright?" A balanced answer names the attributes, says what Playwright covers well (cross-browser runs, role-based locators as an accessibility signal, simple timing checks, failure simulation), and honestly says which parts need other tools (load testing, scanners, real devices), without pretending one tool does everything.

## What you just unlocked

You can name the quality attributes behind most real-world failures and choose the right tool for each instead of forcing everything into functional UI tests. Next: your Stage 5 project, the Shop Inspector robot.
