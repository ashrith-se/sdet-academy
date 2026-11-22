> **Mission:** By the end you can explain what testing is, explain the difference between QA and QC, and build a small test runner that compares expected with actual.

## Hook

On Monday the team ships a feature. On Tuesday a customer finds a bug in minutes. The manager asks: "Did QA test it?"

Everybody nods, but nobody agrees what "QA" means. Is it the person who clicks through the app? The team that writes checklists? The pipeline that runs 400 tests?

Today you learn the right words. Clear words are the first tool of a professional tester.

## Concept 1: QA, QC, testing and quality engineering

- **Testing** means using the software, or reading it, to find out how good it is. Does it do what people need? Where does it fail?
- **QC (quality control)** means checking the *product* to find defects (bugs). Running tests is the main QC activity.
- **QA (quality assurance)** means improving the *way we work* so fewer defects are made. Examples are standards, reviews, training and clear requirements.
- **Quality engineering** is the wider job of an SDET (a tester who also writes code). You build quality in with tools, automation and fast feedback.

In plain English: QA prevents bugs, QC finds bugs, and testing is how we find them.

> **Analogy:** a bakery. QA is the recipe, the clean kitchen rules and the staff training. They make good loaves likely. QC is the baker cutting one loaf from the batch to check it. Testing is the cutting and tasting. Quality engineering also builds an oven timer, so burnt loaves stop happening.

```diagram
   PREVENT (process)                 DETECT (product)
  +----------------------+        +------------------------+
  | QA                   |        | QC                     |
  | standards, reviews,  |  --->  | testing, inspection,   |
  | training, retros     |        | exploratory sessions   |
  +----------------------+        +------------------------+
          \                             /
           +---- quality engineering --+
               (both, plus automation)
```

Remember one more fact: **testing can show that defects exist, but it can never show that none exist.** A thousand passing tests do not prove the software is correct. They only mean those checks found nothing.

{{check:s05-what-is-testing-quiz:q1}}

{{exercise:s05-what-is-testing-qaqc}}

> **Common mistake:** saying "QA" when you mean "the people who test". Testers do QC work. If they also improve how the team works, they do QA work too. These words name activities, not job titles.

## Concept 2: SDLC and STLC

The **SDLC** (software development life cycle) is the whole life of a product, from idea to retirement. The steps are requirements, design, build, test, release and maintenance.

The **STLC** (software testing life cycle) is the testing team's own small journey. It runs inside the SDLC and next to it.

```diagram
 SDLC   Requirements -> Design -> Build -> Test -> Release -> Maintain
            |             |        |        |
 STLC   Requirement    Test      Test     Test     Test
        analysis     planning   design  execution  closure
                     (+ environment setup before execution)
```

The STLC has six phases:

1. **Requirement analysis**: read the requirement. Find unclear parts and parts you can test.
2. **Test planning**: decide the scope, the risks, who does what, what to automate and which environments to use.
3. **Test design**: write scenarios, test cases and test data. This is the main subject of this stage.
4. **Environment setup**: prepare a stable place with the right build and data to run tests.
5. **Test execution**: run the tests, compare expected with actual, and log defects.
6. **Test closure**: write a report, note what you learned and list what you did not cover.

Test work starts when the requirement is written, not after the code is done. Finding a misunderstanding in a requirement costs minutes. Finding it in production costs days and the trust of customers.

This idea is called **shift-left**: test earlier. It comes back in the next lessons.

{{check:s05-what-is-testing-quiz:q2}}

## Concept 3: expected vs actual (the heart of every test)

Every test, manual or automated, tells the same small story:

1. Set things up.
2. Do something.
3. Compare **what should happen (expected)** with **what did happen (actual)**.

If they are the same, the test passes. If they differ, the test fails, and you keep the evidence. You will write the first version of this machine now.

```diagram
  input ---> [ code under test ] ---> actual ----+
                                                 +--> equal? --> pass / fail
  requirement ---------------------> expected ---+
```

In plain English: a test compares what you wanted with what you got.

## Debug mission

A home-made runner that never shows red is lying to you. Find out why.

{{exercise:s05-what-is-testing-debug}}

Here is what went wrong. Each problem lets a test say "all good" when nothing was checked.

- `==` quietly changes types, so `'5'` equals `5`.
- The `catch` hid crashes behind a "pass".
- Reporting `expected` as the `actual` made every report look right.

This is why we **never fake a result**. The verdict must come from a real comparison.

## Boss challenge

{{exercise:s05-what-is-testing-boss}}

## Check yourself

{{check:s05-what-is-testing-quiz:q3}}

> **Interview connection:** "What is the difference between QA, QC and testing?" A good answer says that QA is about the process and prevents defects. QC is about the product and finds defects. Testing is running or examining the software to learn about its quality. You can add: "I try to do both. I help prevent defects with early requirement review and automation, and I find them with well-designed tests." Bonus: say that testing shows defects are present, never that they are absent.

## What you just unlocked

You know the vocabulary and the expected-versus-actual idea. Next you turn an unclear requirement into acceptance criteria and test cases that anyone can run.
