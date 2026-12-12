> **Mission:** By the end you can check that a UI action really saved the right data, undo test changes with a transaction, and clean up in the right order.

**Time:** about 18 minutes. **Needs:** `s13-database-sql`.

## Code you will see

| You see | It means |
|---|---|
| `db.exec('BEGIN')` | start a group of changes (a transaction) |
| `db.exec('ROLLBACK')` | throw away all changes since `BEGIN` |
| `try { ... } finally { ... }` | the `finally` part runs even when an error happens |
| `JOIN users ON orders.user_id = users.id` | match each order to its user |
| `ORDER BY orders.seq DESC LIMIT 1` | newest first, keep only one row |

## Hook

A tester checks the orders page. It says "Total 19.98". The test passes. A week later the finance team finds that the database holds 18.98. The page and the data disagreed, and no test looked at both.

This lesson is about looking at both.

## Concept 1: UI versus database validation

A UI test sees what the **page shows**. A database check sees what the app **stored**. Each can be wrong alone:

```diagram
   user clicks  -->  app  -->  database      (what is stored)
                      |
                      +---->  page shows     (what the user sees)
   A good check compares the two.
```

- The page can be right while the data is wrong. The user sees the correct total, but the saved row is broken.
- The data can be right while the page is wrong. Customers are confused, but the money is fine.

**Honest note about the practice shop.** It keeps its data in memory. It gives us no SQL database to connect to. So the Mini boss copies each order that the shop answers into a small database of its own. That database plays the part of "what the app stored". Your query reads it. Then the test compares it with what the orders page data shows (`GET /api/orders`). In a real project you would connect to the real test database instead. The comparing is the same.

In plain English: check the page and the data, then compare them.

{{check:s13-database-ui-checks-quiz:q1}}

## Concept 2: transactions and test isolation

A **transaction** is a group of database changes that succeed or fail together.

| Command | Meaning |
|---|---|
| `BEGIN` | start the group |
| `COMMIT` | keep all changes |
| `ROLLBACK` | throw all changes away |

A test can use a rollback to leave no trace:

```ts
db.exec('BEGIN');
try {
  // the test inserts rows and checks them here
} finally {
  db.exec('ROLLBACK');   // the database is back to how it was
}
```

The `finally` makes the rollback run even when the test fails. That is **test isolation**: the next test starts clean.

> **Analogy:** a draft email. You can write a lot, then delete the draft. Nothing was sent.

In plain English: BEGIN, do the test, ROLLBACK. Nothing stays behind.

{{exercise:s13-database-ui-checks-quick}}

{{check:s13-database-ui-checks-quiz:q2}}

## Concept 3: seeding and cleanup, in the right order

Remember: **seeding** puts known data in. **Cleanup** removes what a test made. Order matters when tables point to each other.

An order points to a user (`orders.user_id`). The database refuses to delete a user while an order still points to it. The error is `FOREIGN KEY constraint failed`.

```diagram
  create:  users first,  then orders     (an order needs its user)
  delete:  orders first, then users      (undo in the reverse order)
```

Rule: **delete in the reverse order of creating.**

## Debug mission

`cleanAll` stops with a FOREIGN KEY error. Fix the order.

{{exercise:s13-database-ui-checks-debug}}

The cause: the users were deleted while orders still pointed to them. Delete the orders first.

{{check:s13-database-ui-checks-quiz:q3}}

## Concept 4: privacy, and what Playwright is not

**Synthetic data and privacy.** Test databases hold made-up data only. Never copy real customers into a test database. If an organization offers a copy of production, ask for removed or scrambled personal data first. Also never put a real database password in code (see the environments lesson).

**Why Playwright is not a database testing tool.** Playwright drives a browser. It can call web APIs. It does not test database design, speed of queries or data rules by itself. A database client such as `node:sqlite` or `pg` does that job. They work together:

- Use SQL to **seed** data and to **check** what was stored.
- Use Playwright to do the user steps.
- Do not use the UI for setup that SQL does in a second, and do not use SQL to replace the user steps you want to test.

In plain English: SQL checks data. Playwright checks what users do. Use both, each for its own job.

{{check:s13-database-ui-checks-quiz:q4}}

## Mini boss

Write the query for the newest order of a user. The test places real orders in the practice shop, copies them to a local database, and compares your database answer with the orders page data.

{{exercise:s13-database-ui-checks-boss}}

## Check yourself

{{check:s13-database-ui-checks-quiz:q5}}

> **Interview connection:** "How do you verify data after a UI test?" A good answer: run a query with parameters against a test database, compare the stored values with what the UI showed, and clean up with a transaction or reverse-order deletes. Say that you use made-up data and that Playwright does the UI part, not the database design testing.

## What you just unlocked

You can compare what users see with what the app stores, and you can keep tests isolated. That finishes Stage 13.
