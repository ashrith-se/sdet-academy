> **Mission:** By the end you can explain functional tests and load tests. You can say why Playwright is not a load tool. You can name the three main Web Vitals.

**Time:** about 17 minutes. **Needs:** `s10-parallel-retries-timeouts` and `s04-http-requests`.

## Hook

A team adds a sale banner to the shop. All the Playwright tests are green. On sale day, two thousand people visit at the same time. The pages load slowly and the checkout fails.

The tests were not wrong. They answered a different question. They asked "does it work for one user?". Nobody asked "does it work for two thousand users?".

**Honest note:** this lesson has no code to run. You do not install any load tool here. You practise with scenarios and numbers in questions.

## Concept 1: functional tests and load tests

First an example. A restaurant owner checks one dish. The chef cooks it, and the owner tastes it. It is correct. That is a **functional test**. It checks that one thing gives the right result.

Now the owner wants to know what happens on a busy Saturday, with two hundred guests at once. That is a **load test**. It checks how the system behaves with many users at the same time.

```diagram
 Functional test               Load test
 one user                      many users at once
 "Is the answer right?"        "Is it still fast and stable?"
 Playwright, API tests         k6, JMeter
```

Both are useful. They answer different questions.

> **Analogy:** a functional test is one person walking over a bridge. A load test is a hundred trucks driving over it.

In plain English: functional tests check correct results. Load tests check behaviour when many people use the system.

{{check:s22-performance-basics-quiz:q1}}

## Concept 2: why Playwright UI tests are not load tools

Playwright starts a real browser. A real browser is heavy. It uses a lot of memory and processor time.

Imagine you try to use Playwright for 1,000 users. You would need 1,000 browsers. Your computer would be too slow before the shop is. The numbers you measure would show your computer's limit, not the shop's.

Load tools work differently. They send requests directly, without a browser page. One computer can send thousands of requests.

Two common tools:

- **k6** is a load tool. You write the test in JavaScript.
- **JMeter** is a load tool with a visual screen. You build tests by adding blocks.

Here is a very small k6 script. You only need to read it. Do not run it, and do not install anything for this lesson.

```
import http from 'k6/http';

export const options = { vus: 10, duration: '30s' };

export default function () {
  http.get('https://shop.example.test/api/products');
}
```

In plain English: `vus: 10` means 10 virtual users. `duration: '30s'` means run for 30 seconds. Each virtual user keeps requesting the product list.

This address is made up. A load test sends many requests. It can slow down or even stop a real system. So the first rule of this stage is the same as for security.

> **Never run a load test against a system without written permission.** Use a test environment that the owner agreed to. Never use a live system, and never use someone else's.

> **Common mistake:** running many Playwright tests in parallel and calling it a "load test". It measures your computer, not the system.

In plain English: Playwright checks what one user sees. k6 and JMeter send many requests. Both need permission.

{{check:s22-performance-basics-quiz:q2}}

## Concept 3: basic performance observations

You do not need a tool to start. A tester can notice slowness while testing.

Easy things to observe:

- The page feels slow to show something.
- A button seems frozen after you press it.
- The Network tab in browser developer tools shows a request that takes a long time.
- The page jumps while it loads.

Here is a made-up Network list for one page load.

```
Request                  Status   Time
GET /index.html           200     120 ms
GET /app.js               200     340 ms
GET /api/products         200    2300 ms   <-- slow
GET /logo.png             200      60 ms
```

The product request takes 2300 ms. A **ms** is a millisecond, one thousandth of a second. So 2300 ms is 2.3 seconds. The tester would note which request is slow, and report it with the evidence.

A single slow reading is only a hint. Run it a few times. One slow reading might be a one-off.

In plain English: watch for slow pages and slow requests, and repeat the check before you trust it.

{{check:s22-performance-basics-quiz:q3}}

## Concept 4: Web Vitals in plain words

**Web Vitals** are a few measurements that describe how a page feels to a user. Google defines them. There are three main ones.

**LCP, Largest Contentful Paint.** How long until the biggest thing on the screen is shown, for example the main picture or headline. It answers: "When does the page look loaded?"

**CLS, Cumulative Layout Shift.** How much the page jumps around while it loads. Example: you are about to tap "Buy", an advert appears above, and the button moves. You tap the wrong thing. A high CLS means a lot of jumping.

**INP, Interaction to Next Paint.** How fast the page reacts after you click, tap or type. It answers: "When I press a button, how soon does the screen change?"

```diagram
 LCP  -> "How soon does the main content appear?"    (seconds)
 CLS  -> "Does the page jump while loading?"         (a score)
 INP  -> "How fast does it react when I click?"      (milliseconds)
```

The commonly published "good" levels are:

| Metric | Good | Poor |
|---|---|---|
| LCP | 2.5 seconds or less | more than 4 seconds |
| INP | 200 ms or less | more than 500 ms |
| CLS | 0.1 or less | more than 0.25 |

Check the current guidance before you use these numbers. They can change. Also, they are judged on real users' visits, not on one single run on your own computer.

A tester can read these in browser developer tools or in a performance report. Their job is to notice and report a problem. A performance specialist decides how to fix it.

In plain English: LCP is how fast the main content shows, CLS is how much the page jumps, and INP is how fast it reacts.

{{check:s22-performance-basics-quiz:q4}}

## Concept 5: where Playwright can help a little

Playwright can check one simple thing: a page action finishes inside a limit. We look at when that is wise in the next lesson.

Playwright can also collect timing data from a browser for one user. That is an observation, not a load test.

Keep the two ideas apart. Observing one user's timing tells you about that one visit. Only a load tool tells you about many users.

In plain English: Playwright can note timing for one user. It cannot tell you how a crowd feels.

{{check:s22-performance-basics-quiz:q5}}

## Check yourself

Now do the quiz. It uses short scenarios and made-up numbers.

{{check:s22-performance-basics-quiz:q6}}

> **Interview connection:** "Can you do performance testing with Playwright?" A strong answer: "Playwright checks one user's behaviour, so it can note timings. It is not a load tool, because browsers are heavy. For load I would use k6 or JMeter, in an agreed test environment, with written permission."

## What you just unlocked

You know the difference between functional and load testing, why browsers are the wrong tool for crowds, and the three main Web Vitals. Next you learn about timing assertions and reliability.
