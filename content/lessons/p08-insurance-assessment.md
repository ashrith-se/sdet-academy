> **Mission:** By the end you can decide whether a failing test or the app is wrong, and clean up with a reset. You also pass an independent assessment of the insurance rules and review your work with a checklist.

**Time:** about 25 minutes. **Needs:** `p08-insurance-api-milestones`.

## Hook

A teammate says: "The insurance app is broken. My robot cannot approve a claim. It gets 409 every time." The app is right. The claim flow says a claim must be reviewed first. The robot skips the review, so the test is wrong. A failing test does not always mean a bug in the app. This lesson trains you to find out which one is wrong. All people and money are made up.

## Concept 1: the failure scenario

When a test fails, ask two questions. First: what does the requirement say? Second: what did the app do? If the app follows the requirement, the test is wrong.

```diagram
  requirement: submitted -> in-review -> approved
  test sends : submitted -> approved
  app answers: 409 INVALID_TRANSITION
  verdict    : the app is right, the test is wrong
```

The answer of the app even says what is allowed: `allowed: ["in-review"]`. A good error message is a clue. Read it before you change anything.

> **Analogy:** A smoke alarm rings. First check if there is a fire. Sometimes someone only burned the toast.

> **Common mistake:** changing the app, or hiding the failing test, before reading the requirement.

{{check:p08-insurance-assessment-quiz:q1}}

This is your failure-scenario mission. The hidden test also proves that the app refuses a skipped review. So you fix the robot, not the app.

{{exercise:p08-insurance-assessment-skip}}

In plain English: read the requirement and the error first. Fix the side that is wrong.

## Concept 2: cleanup when there is no delete

The insurance API can create policies, documents and claims. It has no route to delete them. Many real systems are like this. So a test cannot clean up one item.

In this academy, `POST /__reset` puts the **practice app** back to its start. For this app that means the seed policies, documents, claims and audit entries come back. Everything the robot created disappears. The counters restart, so the next policy is `POL-3001` again. The reset also logs everyone out.

The reset does **not** touch your lesson progress, your saved code or your mastery. Those live somewhere else.

Because of this, insurance tests call the reset at the start of each test. They also use made-up data that is easy to see, such as "Cleanup Person".

{{check:p08-insurance-assessment-quiz:q2}}

{{exercise:p08-insurance-assessment-cleanup}}

In plain English: no delete route means the reset is the cleanup, and it restores the practice app only.

## Concept 3: the final assessment

Now work alone. The rules of the insurance app:

- The age must be 18 to 70, both ends included, counted on 2026-03-02.
- People aged 50 or more pay a loading of 25 percent.
- Only `.pdf` and `.png` files of 1 to 102400 bytes are accepted.
- A claim may not be higher than the cover. It may link only to a document that exists.
- A customer sees only own claims.
- Only the adjuster changes the status, and only along the flow.
- The audit log names the actor. Only the adjuster reads it.

The assessment has fourteen checks and no table to copy from. All nine planted defects must be caught, so every rule matters.

> **Analogy:** This is the final exam. You may use what you learned, but nobody tells you the answers.

{{exercise:p08-insurance-assessment-rules}}

## Review checklist

- [ ] Does every requirement (R1 to R6) have at least one check?
- [ ] Does each check pass on the healthy app and fail on an app with a planted defect?
- [ ] Are the edges tested: exactly 18, one day under, exactly 70, one day over?
- [ ] Are the file edges tested: exactly 102400 bytes and one byte more?
- [ ] Is every allowed move and every refused move of the claim flow tested?
- [ ] Does each role have a check for what it may not do?
- [ ] Does a customer have a check that other customers' data stays private?
- [ ] Does the history or audit check name the actor?
- [ ] When a test fails, do you check the requirement before you change the test or the app?
- [ ] Is all data made up, and are the documents dummies?

{{check:p08-insurance-assessment-quiz:q3}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "A test fails. How do you decide if it is a bug?" A good answer reads the requirement and compares it with the real answer. It reads the error message and checks the test data. Then it decides if the test or the app must change. It also says you write the finding down.

## What you just unlocked

You finished Project 8. You can test an insurance-style workflow, decide who is wrong when a test fails, and clean up. With Projects 6, 7 and 8 you finished the API project set of the academy.
