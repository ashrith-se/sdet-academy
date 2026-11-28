> **Mission:** By the end you can explain a framework in writing. You can name its layers, give one trade-off with a cost and a reason, and state one known limitation.

**Time:** about 18 minutes. **Needs:** `s12-framework-review`.

## Code you will see

| You see | It means |
|---|---|
| `{ option, cost, reason }` | an object with three parts of a trade-off |
| `files: ['a.ts', 'b.ts']` | a list of file names |
| `placement[id]` | look up the answer for one id |
| `Record<string, string>` | (TypeScript) an object whose keys and values are text |

## Hook

A new teammate joins on Monday. An interviewer asks on Tuesday: "Tell me about the framework you built." Both want the same thing: a clear picture in two minutes. You have the code. You do not yet have the words.

This lesson gives you a fixed structure for those words.

## Concept 1: the layers

A **layer** is a group of files with one job. Name the layers first. It gives your listener a map.

| Layer | Its job | Example file |
|---|---|---|
| tests | say what the user does and what must be true | `tests/shop.spec.ts` |
| pages | know where things are on one page | `pages/shop-page.ts` |
| components | parts that many pages share | `components/nav-bar.ts` |
| fixtures | give each test the tools it needs | `fixtures/index.ts` |
| api | talk to the server without a browser | `api/shop-api.ts` |
| config and docs | settings, and how to start | `playwright.config.ts` |

To explain a layer, write one full sentence: "The pages layer knows where things are on each page." Then say who calls it: tests call pages, and pages call components. Tests never use raw selectors.

```diagram
 tests --> pages --> components
   |         |
   +--> fixtures (tools)     +--> api (data, no browser)
 config and docs sit beside all of them
```

> **Analogy:** a restaurant. The tests are the guests who order. The pages are the waiters who know the menu. The api layer is the delivery door at the back.

In plain English: name each layer and say its job in one sentence.

{{exercise:s12-explain-your-framework-layers-quick}}

{{check:s12-explain-your-framework-quiz:q1}}

## Concept 2: one trade-off, in three parts

A **trade-off** is a choice that has a good side and a price. Every real design choice has one. A trade-off has three parts:

- **Option:** what you chose.
- **Cost:** what you give up.
- **Reason:** why the choice is still right.

An example:

| Part | Sentence |
|---|---|
| Option | We create test data through the API and not through the pages. |
| Cost | The set-up steps do not test the pages, so a broken form could go unnoticed. |
| Reason | The set-up is much faster and fails less often, and other tests still check the pages. |

A trade-off with no cost is not a trade-off. If you cannot name a cost, you have not understood the choice yet.

> **Common mistake:** writing the benefit twice. "It is fast" and "it saves time" are the same reason. The cost must be a different thing: what you lose.

In plain English: say what you chose, what it costs and why it is still the right choice.

{{check:s12-explain-your-framework-quiz:q2}}

## Debug mission

A reviewer says: "The cost sounds like a benefit." The sentences are right. They sit in the wrong fields.

{{exercise:s12-explain-your-framework-tradeoff-debug}}

## Concept 3: one known limitation, from the facts

A **limitation** is a weakness you know about. Naming it makes you more believable. Choose it from facts, not from feelings.

Suppose the facts say: "The suite runs on a local computer and in a CI pipeline on every push" and "Only the Chromium browser is installed." Then:

- "The suite does not run in CI" is **false**. Do not claim it.
- "Firefox and WebKit are never tested" is **true**. It is a real limitation.

For a limitation, write two parts. First, **why** it matters: "A bug that only appears in Firefox would reach users." Second, the **next step**: "Add a Firefox project and run the five main tests there."

> **Common mistake:** claiming a weakness that is not true, or hiding one that is. Both break trust. Check each claim against the facts.

In plain English: pick a weakness the facts support, say why it matters and say what you will do.

{{check:s12-explain-your-framework-quiz:q3}}

## Concept 4: the rubric a reviewer uses

A **rubric** is a checklist with levels. A reviewer, a teammate or an interviewer can use this one on your written explanation.

| Criterion | Weak | Good |
|---|---|---|
| Layers | a list of file names | each layer has a job sentence and all files belong somewhere |
| Trade-off | only the benefit | option, a real cost and a reason |
| Limitation | none, or invented | true, with a why and a next step |
| Language | long, hard sentences | short sentences, one idea each, terms explained |

The academy checks the structure and the facts. It cannot judge the quality of the writing. So the last step is yours: read the text aloud and ask a teammate to use the rubric.

In plain English: a rubric turns "is it good?" into four questions you can answer.

{{check:s12-explain-your-framework-quiz:q4}}

## Boss challenge

Explain the supplied framework in writing: a summary, the layers, one trade-off and one limitation that the facts support.

{{exercise:s12-explain-your-framework-explain-boss}}

## Check yourself

{{check:s12-explain-your-framework-quiz:q5}}

> **Interview connection:** "Walk me through your framework." A good answer: one sentence of purpose, the layers with one job each, one trade-off with a real cost, and one honest limitation with a next step. Stop after two minutes and invite questions.

## What you just unlocked

You can explain a framework in a fixed, honest structure. Next: apply the same structure to your capstone project.
