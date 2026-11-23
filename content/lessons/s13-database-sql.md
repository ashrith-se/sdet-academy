> **Mission:** By the end you can read a table, write SELECT, WHERE and JOIN queries, change data with INSERT, UPDATE and DELETE, and seed test data safely with placeholders.

**Time:** about 18 minutes. **Needs:** `s02-objects-modern`.

## Code you will see

| You see | It means |
|---|---|
| `'admin'` | a text value in SQL. SQL texts use single quotes. |
| `?` | a placeholder: a hole that you fill with a real value later |
| `db.prepare(sql)` | makes a ready query from SQL text |
| `.all()`, `.get()`, `.run()` | run the query. `all` gives every row, `get` gives one row, `run` makes a change. |
| `import type { DatabaseSync } from 'node:sqlite'` | borrows the type name (TypeScript only) |

## Hook

Nadia places an order in the shop. The page says "Order placed. Total 19.98". Is it really saved? A page can say anything. The database holds the truth.

Testers who can read a database can check the truth. SQL is the language for that. You need only a small part of it.

## Concept 1: tables, and SELECT with WHERE

A **database** keeps data in **tables**. A table has **columns** (the labels) and **rows** (one thing each). It looks like a spreadsheet. A **relational** database links tables by ids.

Table `users`:

| id | name | email | role |
|---|---|---|---|
| 1 | Ada Lovelace | ada@example.test | user |
| 2 | Grace Hopper | grace@example.test | admin |

**SQL** (Structured Query Language) is how you ask questions.

```sql
SELECT name FROM users WHERE role = 'admin' ORDER BY name;
```

Result:

| name |
|---|
| Grace Hopper |

Read it like a sentence: choose the column `name`, from the table `users`, only rows where `role` is `'admin'`, sorted by name.

> **Analogy:** a library card catalogue. SELECT says what you want to read. WHERE says which cards.

**Which database?** This course uses **SQLite** through Node's built-in `node:sqlite`. It is a small database that lives inside your program. The tests make a fresh one in memory. No server and no install. Big projects use **PostgreSQL** or **MySQL**. Those run as separate servers. The SQL you learn here works almost the same there. You would only change the connection part. We do not install them here.

In plain English: SELECT chooses columns, FROM names the table, WHERE keeps matching rows.

{{exercise:s13-database-sql-quick}}

{{check:s13-database-sql-quiz:q1}}

## Concept 2: JOIN, two tables together

Orders live in a second table. Each order stores the id of its user in `user_id`.

`orders`:

| id | user_id | total |
|---|---|---|
| 10 | 2 | 20.0 |
| 11 | 2 | 5.5 |
| 12 | 1 | 9.99 |

A **foreign key** is a column that points to a row in another table. Here `orders.user_id` points to `users.id`.

A **JOIN** puts rows side by side. The `ON` part says how they match.

```sql
SELECT users.name, SUM(orders.total) AS spent
FROM users
JOIN orders ON orders.user_id = users.id
GROUP BY users.name;
```

Result:

| name | spent |
|---|---|
| Ada Lovelace | 9.99 |
| Grace Hopper | 25.5 |

`SUM` adds numbers. `GROUP BY` makes one row per name. If `ON` links the wrong columns, you get no rows or wrong rows, but often no error. So always check the result.

In plain English: JOIN matches rows of two tables, and ON says how.

## Debug mission

The query below runs without an error but returns an empty list. Find the wrong `ON`.

{{exercise:s13-database-sql-debug}}

The cause: `orders.id = users.id` compares an order number with a user number. The right link is `orders.user_id = users.id`.

{{check:s13-database-sql-quiz:q2}}

## Concept 3: INSERT, UPDATE, DELETE and placeholders

Three commands change data:

```sql
INSERT INTO users (name, email, role) VALUES ('Ada Lovelace', 'ada@example.test', 'user');
UPDATE users SET role = 'admin' WHERE email = 'ada@example.test';
DELETE FROM users WHERE email = 'ada@example.test';
```

> **Common mistake:** `UPDATE` or `DELETE` without `WHERE`. It changes EVERY row.

**Seeding** is putting known test data in before a test. **Cleanup** is removing it after. Seeding with SQL is fast and exact. Tests use it to set up a state that would take many clicks in the browser.

Now a safety rule. Never glue values into SQL text:

```ts
// BAD: the value becomes part of the command
db.exec("SELECT * FROM users WHERE email = '" + email + "'");

// GOOD: a placeholder. The value is data, never a command.
db.prepare('SELECT * FROM users WHERE email = ?').get(email);
```

A **parameterised query** uses `?` marks and passes the values separately. This stops **SQL injection**. That is an attack where a value such as `x' OR '1'='1` changes the meaning of the query. Even in tests, make it a habit. It also handles names like `O'Brien` without trouble.

In node:sqlite, the pattern is:

```ts
const insert = db.prepare('INSERT INTO users (name, email, role) VALUES (?, ?, ?)');
insert.run('Ada Lovelace', 'ada@example.test', 'user');
```

In plain English: change data with INSERT, UPDATE and DELETE, and always pass values through `?`.

{{check:s13-database-sql-quiz:q3}}

## Mini boss

Finish two SQL texts. One seeds users. One finds a user. A tricky name such as `Robert'); DROP TABLE users;--` must be stored as plain text.

{{exercise:s13-database-sql-boss}}

## Concept 4: Node database clients

A **database client** is the code that connects your program to a database.

| Database | Common Node client | Placeholder style |
|---|---|---|
| SQLite | built-in `node:sqlite` | `?` |
| PostgreSQL | the `pg` package | `$1`, `$2` |
| MySQL | the `mysql2` package | `?` |

The steps are the same everywhere: connect, run a query with parameters, read the rows, close. This course only runs SQLite, because it needs no server and no install. If your organization uses PostgreSQL, you would learn the connection details there and reuse everything else.

## Check yourself

{{check:s13-database-sql-quiz:q4}}

> **Interview connection:** "Why would an SDET know SQL?" A good answer: to set up test data fast, to check what the app really saved, and to clean up. Mention parameterised queries, and that you use test databases and made-up data, never production.

## What you just unlocked

You can read and write simple SQL and seed data safely. Next: use a query to check what a UI action stored, and keep tests isolated with transactions.
