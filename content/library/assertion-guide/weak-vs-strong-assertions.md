---
title: Weak and strong assertions
tags: assertion strength, weak, strong, false pass, mutation
---
Purpose: find the checks that prove little, and replace them with checks that prove the rule.

| Weak check | Why it is weak | Stronger check |
|---|---|---|
| `await expect(page.locator('body')).toBeVisible()` | Always true. | `await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()` |
| `expect(res.status()).toBeLessThan(500)` | A 404 passes. | `expect(res.status()).toBe(201)` |
| `await expect(rows).not.toHaveCount(0)` | Any number passes. | `await expect(rows).toHaveCount(3)` |
| `await expect(total).toContainText('$')` | Any price passes. | `await expect(total).toHaveText('$18.00')` |
| `expect(body).toBeTruthy()` | An error object passes. | `expect(body).toMatchObject({ id: 7, status: 'shipped' })` |
| No assertion after a click | The test only proves no crash. | Check the result the user sees. |

Test for strength: ask "If the app had this defect, would my test fail?" If the answer is no, the check is too weak.

Examples of defects to imagine: the total is off by one, the wrong user's name shows, a required field is accepted empty.

In plain English: a strong check fails when the app is wrong. A weak check passes anyway.

Common mistake: choosing a check that is easy to pass. Choose the check that matches the rule you are testing.

See lesson s07-assertions-core.
