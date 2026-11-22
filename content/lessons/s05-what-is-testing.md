> **Mission:** Explain what testing is (and is not), explain the difference between QA and QC, place testing inside the software lifecycle, and build a tiny runner that compares expected with actual honestly.

## Hook

On Monday the team ships a feature. On Tuesday a customer finds a bug in minutes. The manager asks: "Did QA test it?" Everybody nods, but nobody agrees on what "QA" means: the person who clicks through the app? The team that writes checklists? The pipeline that runs 400 tests? Today you get the vocabulary right, because clear words are the first tool of a professional tester.

## Concept 1: QA, QC, testing and quality engineering

- **Testing** is investigating software by running it (or reading it) to find information about its quality: does it do what is needed, and where does it not?
- **QC (quality control)** is checking the *product* to find defects: running tests, inspecting a build. Testing is the main QC activity.
- **QA (quality assurance)** is improving the *process* so defects are less likely to be created at all: standards, reviews, training, clear requirements.
- **Quality engineering** (the SDET mindset) is the wider job: building quality in, with tools, automation and fast feedback, at every step.

> **Analogy:** a bakery. QA is the recipe, clean kitchen rules and staff training so every loaf is likely to be good. QC is the baker cutting a loaf from the batch to check it. Testing is the cutting and tasting. Quality engineering is also building the oven timer so burnt loaves stop happening.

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

One more truth to keep: **testing can show that defects exist, never that none exist.** A thousand passing tests do not prove correctness; they only mean those checks found nothing.

{{check:s05-what-is-testing-quiz:q1}}

{{exercise:s05-what-is-testing-qaqc}}

> **Common mistake:** saying "QA" for "the people who test". Testers do QC work and, if they improve how the team works, QA work as well. The words describe activities, not job titles.

## Concept 2: SDLC and STLC

The **SDLC** (software development life cycle) is the journey of a product from idea to retirement: requirements, design, implementation, testing, release, maintenance. The **STLC** (software testing life cycle) is the testing team's own mini-journey that runs *inside* it and alongside it.

```diagram
 SDLC   Requirements -> Design -> Build -> Test -> Release -> Maintain
            |             |        |        |
 STLC   Requirement    Test      Test     Test     Test
        analysis     planning   design  execution  closure
                     (+ environment setup before execution)
```

STLC phases, in plain words:

1. **Requirement analysis**: read the requirement, find ambiguities and testable parts.
2. **Test planning**: scope, risks, who, what to automate, environments.
3. **Test design**: scenarios, cases, test data (the main subject of this stage).
4. **Environment setup**: a stable place with the right build and data to run tests.
5. **Test execution**: run, compare expected with actual, log defects.
6. **Test closure**: report, lessons learned, what was not covered.

Notice that test work starts at requirement time, not after the code is done. Finding a misunderstanding in a requirement costs minutes; finding it in production costs days and trust. This idea is called **shift-left**, and it comes back in the next lesson.

{{check:s05-what-is-testing-quiz:q2}}

## Concept 3: expected vs actual (the heart of every test)

Every test, manual or automated, is the same little story: set things up, do something, compare **what should happen (expected)** with **what did happen (actual)**. Same → pass. Different → fail, with evidence. You will write the first version of that machine right now.

```diagram
  input ---> [ code under test ] ---> actual ----+
                                                 +--> equal? --> pass / fail
  requirement ---------------------> expected ---+
```

## Debug mission

A home-made runner that never shows red is lying to you.

{{exercise:s05-what-is-testing-debug}}

What happened: `==` quietly converts types, so `'5'` equals `5`; the `catch` hid crashes behind a "pass"; and reporting `expected` as the `actual` made every report look right. Each is a way a test can say "all good" when nothing was checked. This is why we **never fake a result**: the verdict must come from a real comparison.

## Boss challenge

{{exercise:s05-what-is-testing-boss}}

## Check yourself

{{check:s05-what-is-testing-quiz:q3}}

> **Interview connection:** "What is the difference between QA, QC and testing?" A good answer: QA is process-oriented and preventive, QC is product-oriented and detective, testing is the activity of running or examining the software to find information; and "I try to do both: I help prevent defects with early requirement review and automation, and detect them with well-designed tests." Bonus: mention that testing shows the presence, not the absence, of defects.

## What you just unlocked

You have the vocabulary and the expected-vs-actual mindset. Next: turning a vague requirement into acceptance criteria and test cases you could hand to anyone.
