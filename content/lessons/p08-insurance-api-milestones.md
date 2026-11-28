> **Mission:** By the end you can test the Practice Insurance app in four steps. First, start a policy and test the age edges. Second, upload dummy documents and send claims. Third, follow the claim status flow and its history. Fourth, run one check that uses both the page and the API.

**Time:** about 25 minutes. **Needs:** `s18-api-projects` and `s18-api-data-workflows`.

## Hook

An insurance team lets a claim jump from "submitted" straight to "approved". Nobody reviewed it. In the same release, a customer can read the claims of another customer. The history does not say who changed what. A project test follows the whole journey of a person: onboarding, documents, claims, status, history.

This is **Project 8**. It uses the Practice Insurance app, a local app on your computer. All people, policies, documents and money are made up. The documents are dummies.

## The project brief

| Part | For the Practice Insurance app |
|---|---|
| Requirements | R1 A customer starts a policy. The age must be 18 to 70, both ends included. People aged 50 or more pay 25 percent more. R2 A customer uploads a dummy document: `.pdf` or `.png`, at most 100 KB. R3 A customer sends a claim that is not above the cover. R4 A claim goes `submitted`, `in-review`, then `approved` or `rejected`. Only the adjuster changes it. R5 A customer sees only own policies and claims. R6 Every change is written to the history and the audit log with the name of the actor. |
| Synthetic data | Two customers, one adjuster, two policies, one document, two claims, five audit entries. |
| Local app | Pages under `/insurance/...` and an API under `/api/insurance/...`. |
| Starter tests | The four milestone exercises in this lesson. |
| Acceptance criteria | Every requirement has a check. Each check passes on the healthy app and fails on an app with a planted defect. |
| Independent challenges | The cross-check below and the final assessment in the next lesson. |

## The data you test

| Email | Password | Role |
|---|---|---|
| `pat@example.test` | `Policy123!` | customer, owns POL-1001 and CLM-1001 |
| `lee@example.test` | `Policy123!` | customer, owns POL-2001 and CLM-2001 |
| `adjuster@example.test` | `Adjust123!` | adjuster |

"Today" in the practice app is fixed at 2026-03-02. So the ages in the exercises never change. Money is in cents: 12000 cents is $120.00.

| Product | Price in cents | Cover in cents |
|---|---|---|
| home | 12000 | 5000000 |
| auto | 8000 | 2000000 |
| travel | 1500 | 500000 |

| Status | Meaning in the insurance app |
|---|---|
| 201 | created |
| 400 | bad query text |
| 401 | not logged in |
| 403 | wrong role or somebody else's data |
| 404 | not found |
| 409 | the move is not allowed from the current state |
| 422 | bad input, with an error code such as `FILE_TOO_LARGE` |

## How the milestone exercises work

Each milestone has a function `observe` that sends real requests. You do not change it. Below it is a block `expected` where you write what a healthy app must answer. The hidden test checks your answers, and it checks that the real app gives them. An app with a planted defect must fail the second check.

In plain English: you predict what a healthy app answers, and the test compares it with the real app.

## Concept 1: onboarding and edge days

The **edge** of a rule is the last value that is allowed and the first value that is not. The age rule has two edges: 18 and 70. Today is 2026-03-02.

```diagram
  born 2008-03-02  -> exactly 18   -> 201 created
  born 2008-03-03  -> still 17     -> 422
  born 1955-03-03  -> exactly 70   -> 201 created
  born 1955-03-02  -> already 71   -> 422
```

The price has an edge too. People aged 50 or more pay 25 percent more. A home policy costs 12000 cents for someone born in 1996 and 15000 cents for someone born in 1966.

> **Analogy:** A cinema says "age 12 and up". The tester stands at the door with a person who is exactly 12 and with a person who is 11 years and 364 days old.

A planted defect rejects exactly 18 and exactly 70. Another one gives the loading to the wrong age group.

{{check:p08-insurance-api-milestones-quiz:q1}}

{{exercise:p08-insurance-api-milestones-onboarding}}

In plain English: test the last day that is allowed and the first day that is not.

## Concept 2: dummy documents and claims

The upload is a **dummy**. The page sends only the file name and the size, as JSON. The file content is never sent and never stored. The server checks three things: the extension (`.pdf` or `.png`, in any letter case), the size (1 to 102400 bytes) and the name (no folder).

A claim has an amount from 1 cent up to the cover of the policy. It has a description of 10 to 500 characters. Its type is `damage`, `theft` or `medical`. A claim for somebody else's policy gives 403.

```diagram
  PHOTO.PNG, 2048 bytes ... 201   (letter case does not matter)
  setup.exe ............... 422 UNSUPPORTED_FILE_TYPE
  102400 bytes ............ 201   (the edge)
  102401 bytes ............ 422 FILE_TOO_LARGE
  claim = cover ........... 201
  claim = cover + 1 cent .. 422 CLAIM_OVER_COVER
```

> **Analogy:** The post office accepts a parcel of 10 kilos. It refuses 10 kilos and 1 gram. The edge matters.

> **Common mistake:** testing only a "very large" file. A bug often hides at the exact edge, so test exactly the limit and one more.

{{check:p08-insurance-api-milestones-quiz:q2}}

{{exercise:p08-insurance-api-milestones-documents}}

In plain English: test the allowed type, the wrong type, the exact size limit and one byte more.

## Concept 3: the claim flow and its history

A claim is a **state machine**. That means it has a few states and only some moves between them are allowed.

```diagram
  submitted --> in-review --> approved   (final)
                          \-> rejected   (final)
  submitted --> approved ... 409 INVALID_TRANSITION
```

Only the adjuster changes the state. A customer gets 403. A move that the flow does not allow gets 409, and the answer lists what is allowed. Every change adds a row to the **history**, which lists who did what and when. The **audit log** lists such changes for the whole app, and only the adjuster reads it.

> **Analogy:** A parcel goes from the sender to the sorting office to the customer. It cannot skip the sorting office.

Three planted defects live here: a claim that skips the review, a customer who can approve, and a history row with no actor.

{{check:p08-insurance-api-milestones-quiz:q3}}

{{exercise:p08-insurance-api-milestones-status}}

In plain English: test each allowed move, each refused move, who may move, and that the history names the actor.

## Concept 4: the page, proved by the API

A page can say "Uploaded" while the server stored nothing. So the test asks the API what was really stored. The test signs in with the form. It uploads three dummy files. Then `page.request` calls the API with the same login cookie and compares the list.

```diagram
  page: upload receipt.pdf   -> "Uploaded receipt.pdf (2048 bytes)"
  page: upload setup.exe     -> "Only .pdf and .png files are accepted"
  page: upload 102401 bytes  -> error about 100 KB
  API:  GET /documents       -> only window-photo.png and receipt.pdf
```

Honest limit: the page does not check the file type itself. The server does. That is why the API check matters.

This is your first independent challenge. It is a real Playwright test with a browser and takes 20 to 60 seconds.

{{exercise:p08-insurance-api-milestones-crosscheck}}

In plain English: do the action in the page, then ask the API what the server stored.

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you test a claim workflow?" A good answer names the states, each allowed and each refused move, the roles, the history with the actor, the limits of the amount, and the edge values.

## What you just unlocked

You tested onboarding, documents, claims and the status flow, and you proved a page result with the API. Next is the failure scenario, the cleanup task and the final assessment.
