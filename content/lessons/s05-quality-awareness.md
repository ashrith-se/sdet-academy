> **Mission:** By the end you can name five quality attributes beyond "does the feature work". You can say who owns each one. You can say where Playwright helps and where you need other tools.

*This lesson is explanation plus scenario questions. There is no code exercise: depth is "content", and the quiz is the practice.*

## Hook

The checkout works perfectly in every functional test. Then these things happen:

- A screen-reader user cannot find the Pay button. (A screen reader reads the page aloud for blind users.).
- The page takes nine seconds to load on a phone.
- A customer can see another customer's order by changing a number in the URL.
- The page is blank in Safari.
- One payment in twenty fails.

None of these is "the feature does not work". Every one of them loses customers.

These are **quality attributes**. They are also called non-functional qualities, because they describe *how well* the product works, not *what* it does. An SDET is expected to notice them.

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

Everyone shares the responsibility. The tester's job is to **notice problems, raise them, and automate a first check where possible**. The tester is not the only person who cares.

## Concept 1: accessibility

**Accessibility** is often written a11y ("a", then 11 letters, then "y"). It means that people with different eyesight, hearing, movement or thinking can use the product. Examples are people who use only a keyboard, people who use a screen reader, and people with low vision or colour blindness.

The most used rules are called **WCAG** (Web Content Accessibility Guidelines).

> **Analogy:** a building with a ramp, clear signs and wide doors is usable by everybody. A building with only stairs shuts some people out, even if nobody planned it that way.

Check these things:

- Every control works with the keyboard.
- You can see which control has focus.
- Form fields have labels.
- Images have a text alternative.
- Colours have enough contrast.
- Headings and roles make sense.

**Where Playwright helps:** locators such as `getByRole` and `getByLabel` only work when the page has proper roles and labels. So a well-written Playwright test is already a small accessibility check. Automatic rule checkers, such as the `axe` family (used through an extra package), find some problems, for example missing labels.

**Where it does not help:** automatic tools find only some of the real problems. To judge if a page is *understandable* with a screen reader, you need a person and assistive technology.

{{check:s05-quality-awareness-quiz:q1}}

## Concept 2: performance

**Performance** means speed and stability. How long does a page take to become usable? How many users can the server handle? Does it get slower over time?

You will hear these types:

- *Load* testing: the traffic you expect.
- *Stress* testing: more traffic than the system can handle.
- *Endurance* testing: running for many hours.
- *Front-end performance*: how fast the page appears in the browser.

**Where Playwright helps:** you can measure how long a user action takes in a real browser. You can fail a test when it takes longer than a generous limit. You can also record traces to see which steps are slow.

**Where it does not help:** simulating thousands of users needs special load tools, for example k6 or JMeter. Deep analysis of the front end uses browser profiling tools.

> **Common mistake:** putting hard, tiny time limits, such as "must load in 200 ms", into functional tests on shared machines. Those tests become flaky, which means they pass and fail at random. Use generous limits in functional tests. Use special measurement for real performance work.

## Concept 3: security

**Security** testing asks whether data and functions are protected. It looks at these areas:

- Authentication: who are you?
- Authorisation: what are you allowed to do?
- How the app handles input.
- How data is stored and sent.

A tester can ask these first questions:

- Can I reach another user's data by changing an id? This is called broken access control.
- Does the app accept `<script>` text and show it back? This is called cross-site scripting.
- Are secrets visible in the page, the URL or the logs?
- Does the session end when I log out?

**Where Playwright helps:** it can check access rules through the page and through the API. For example, a user who is not logged in is sent away, and user A cannot open user B's order. It also keeps *test* secrets out of the code by using environment variables.

**Where it does not help:** Playwright is not a vulnerability scanner or a penetration test. Security specialists and special tools do that work. Testers raise the obvious cases early.

In this course all data is made up, and all passwords are for practice only. That is a good security habit too: **never put real personal data or real secrets into tests**.

{{check:s05-quality-awareness-quiz:q2}}

## Concept 4: compatibility

**Compatibility** means the product works on the browsers, operating systems, screen sizes and versions that your users really use.

A phone layout that hides the Pay button is a compatibility defect. It is a defect even though the feature "works" on a laptop.

**Where Playwright helps a lot:** it runs the same test on Chromium, Firefox and WebKit (the engine behind Safari). It can also pretend to be a device with a different screen size.

**Where it does not help:** it cannot replace real devices for problems that depend on hardware. The list of browser x operating system x language is also very large. This is why you learned **pairwise testing**. Choose the combinations using usage data and risk, not by guessing.

## Concept 5: reliability

**Reliability** means the product keeps behaving well over time, even when something fails. A payment retries safely. A slow network does not lose the cart. A restart recovers the system.

Two related words:

- **Resilience** is the ability to survive failures.
- **Flakiness** is when tests fail at random. This is a reliability problem of the *tests*.

**Where Playwright helps:** you can simulate failures, such as a request that fails or a slow answer. Then you check that the page shows a sensible message. Repeated runs and traces help you find the cause of flaky behaviour.

**Where it does not help:** long-term stability and infrastructure failures need monitoring and other kinds of testing outside the browser.

{{check:s05-quality-awareness-quiz:q3}}

## Check yourself

{{check:s05-quality-awareness-quiz:q4}}

> **Interview connection:** "What non-functional testing have you done, and can you do it with Playwright?" A balanced answer names the attributes. It says what Playwright covers well: runs in several browsers, role-based locators as a sign of accessibility, simple timing checks, and failure simulation. It also says honestly which parts need other tools: load testing, scanners and real devices. Do not pretend that one tool does everything.

## What you just unlocked

You can name the quality attributes behind many real failures. You can choose the right tool for each one, instead of forcing everything into functional page tests. Next is your Stage 5 project, the Shop Inspector robot.
