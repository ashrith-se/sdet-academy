> **Mission:** By the end you can work out the break-even time of an automation. You can present a test strategy and its return in six short parts. You can state the gaps and the risks in plain words.

**Time:** about 18 minutes. **Needs:** `s23-review-and-present` and `s20-risk-strategy-roi`.

## Code you will see

| You see | It means |
|---|---|
| `(a - b) * c / 60` | subtract first, then multiply, then divide |
| `Math.ceil(3.2)` | round up to 4 |
| `null` | "no value". Here it means "never pays back" |
| `a ? b : c` | if `a` is true use `b`, if not use `c` |

## Hook

You have a plan to automate the checkout check. Your manager has five minutes. She asks: "Is it worth 48 hours of your time?" If you answer with "yes, it is good practice", she says no. If you answer with three numbers and one honest risk, she can decide.

This lesson shows how to give that answer.

## Concept 1: the ROI sums, once more, in order

The earlier lesson `s20-risk-strategy-roi` showed the idea. Here is the full order of the sums. The example: a manual check takes 36 minutes. The automated run needs 6 minutes of attention. It runs 40 times a month. Building takes 60 hours. Maintenance takes 5 hours a month.

1. **Saved hours** a month = (36 - 6) x 40 / 60 = 1200 / 60 = **20 hours**.
2. **Net hours** a month = 20 - 5 = **15 hours**. Net means after maintenance.
3. **Break-even** = 60 / 15 = **4 months**. Round up to a whole month.

```js
function roi(i) {
  const savedHours = ((i.manualMinutes - i.autoMinutes) * i.runsPerMonth) / 60;
  const netHours = savedHours - i.maintenanceHours;
  const breakEvenMonths = netHours > 0 ? Math.ceil(i.buildHours / netHours) : null;
  return { savedHours, netHours, breakEvenMonths };
}
console.log(roi({ manualMinutes: 36, autoMinutes: 6, runsPerMonth: 40, buildHours: 60, maintenanceHours: 5 }));
```

Expected output:

```
{ savedHours: 20, netHours: 15, breakEvenMonths: 4 }
```

If the net hours are zero or less, the automation never pays back. The function returns `null`. A slide must then say so clearly.

> **Analogy:** a solar panel. It costs money now. Each month it saves a little. The break-even is the month when the savings equal the cost.

In plain English: saved hours, minus maintenance, then build hours divided by the net.

{{exercise:s23-present-roi-sums-quickwin}}

{{check:s23-present-roi-quiz:q1}}

## Concept 2: present it in six parts

A manager needs a short and fixed structure. Use these six parts, in this order:

| Part | Question it answers | Example |
|---|---|---|
| **Headline** | What is the result in one sentence? | "Pays back in 4 months, then saves 15 hours a month." |
| **Numbers** | What are the sums? | saved 20, net 15, break-even 4 |
| **Assumptions** | What must be true? | "The check runs 40 times a month. This is a guess." |
| **Risks** | What could make it worse? | "A page redesign could double maintenance." |
| **Gaps** | What does this plan not cover? | "Search and login are not in the sums." |
| **Ask** | What decision do you want? | "Please approve 60 hours this quarter." |

Write each part in short sentences. Say the number the manager will remember first.

A **test strategy** can use the same six parts. The headline names the top risks. The numbers show the time budget. The gaps list what you will not test.

```diagram
 headline -> numbers -> assumptions -> risks -> gaps -> ask
   (what)     (proof)    (honesty)    (honesty) (honesty) (decision)
```

> **Common mistake:** hiding the gaps. A gap you name is a decision. A gap you hide is a surprise for your manager later.

In plain English: say the result, show the sums, name what could go wrong, and ask for one decision.

{{check:s23-present-roi-quiz:q2}}

## Concept 3: be honest with numbers

Three habits keep an ROI talk honest:

1. **Use net hours.** Gross hours (20) look better, but maintenance (5) is a real cost.
2. **Name the guesses.** "40 runs a month" is an estimate. Say where it comes from.
3. **Say when it does not pay back.** A test that runs twice a year may never repay its cost. Then say: "Do not automate this one."

A talk that includes a "no" is more believable than a talk that says "yes" to everything.

In plain English: show net numbers, name the guesses, and say "no" when the sums say no.

{{check:s23-present-roi-quiz:q3}}

## Debug mission

A slide generator promises 20 hours a month, but the real net is 15. In a worse case it prints "null months". Fix the headline.

{{exercise:s23-present-roi-headline-debug}}

## Boss challenge

Present a new automation to a manager. Work out the numbers, then fill in all six parts.

The academy checks the structure and the facts. It cannot judge how clear your writing is. Read it aloud, and ask a teammate to review it.

{{exercise:s23-present-roi-present-boss}}

## Check yourself

{{check:s23-present-roi-quiz:q4}}

{{check:s23-present-roi-quiz:q5}}

> **Interview connection:** "How do you show the value of test automation?" A good answer gives the sums: saved hours, minus maintenance, then the break-even time. It names the assumptions and the risks, and says what is not covered. It ends with one clear ask.

## What you just unlocked

You can work out a break-even time and present a strategy in six parts. This closes the communication topic of Stage 23.
