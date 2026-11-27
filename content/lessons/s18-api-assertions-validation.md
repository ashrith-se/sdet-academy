> **Mission:** By the end you can write API checks for status, headers, body shape, errors, paging and boundary values. Your checks will catch real bugs.

**Time:** about 20 minutes. **Needs:** `s18-apirequestcontext` and `s07-assertions-core`.

## Hook

A teammate changes the ticket API. Now `page=2` returns page 1 again. The old test only checked "status 200". It stayed green. A customer found the bug three weeks later. A good API test checks the status, the headers and the body. This lesson shows how.

## Code you will see

| Code | Plain meaning |
|---|---|
| `expect(res.status()).toBe(201)` | the status must be exactly 201 |
| `expect(body).toEqual({ ... })` | the whole object must match |
| `expect.any(Number)` | "any number is fine here" |
| `expect.stringMatching(/regex/)` | "text of this pattern is fine here" |
| `res.headers()['location']` | one header; names are in lowercase |

## Concept 1: Status, headers and created ids

Start with the status code. It is the first and cheapest check. Then check the headers that matter.

```js
const res = await request.post('/api/v1/tickets', { data: { title: 'Check the contract' } });
expect(res.status()).toBe(201);                                    // created
expect(res.headers()['content-type']).toContain('application/json');
const ticket = await res.json();
expect(res.headers()['location']).toBe(`/api/v1/tickets/${ticket.id}`);
```

The server chooses the new **id**. Never write `3001` in a test. Read the id from the answer and use it in the next step. The `Location` header must point to the same id.

> **Analogy:** A receipt has a total and a number. You check the total (body) and that the number printed on it is the one in the shop's system (Location).

{{check:s18-api-assertions-validation-quiz:q1}}

{{exercise:s18-api-assertions-validation-created}}

In plain English: check the status first. Then check the headers. Take ids from the answer.

## Concept 2: Fields, types, nested JSON, arrays and the schema

A ticket always has the same fields. This is its **schema** (a description of the shape of the data).

```diagram
  Ticket
  +-- id         whole number
  +-- title      text, 3 to 80 characters
  +-- status     open | in_progress | closed
  +-- priority   low | medium | high
  +-- ownerEmail text
  +-- createdAt  text, ISO date like 2026-01-05T09:00:00.000Z
  +-- tags       list of 0 to 5 texts, each 1 to 20 characters
```

You can check the whole shape with `toEqual` and matchers:

```js
expect(ticket).toEqual({
  id: expect.any(Number),
  title: 'Check the contract',
  status: 'open',
  priority: 'medium',
  ownerEmail: 'user@example.test',
  createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T.*Z$/),
  tags: [],
});
```

`toEqual` fails when a field is missing, has the wrong type or is extra. That is a **contract check**: the answer must keep the promise written in the API document.

For a list, check the array itself. A list answer looks like `{ "items": [...], "total": 6, "page": 1, "pageSize": 10 }`. Map the items to the part you care about:

```js
const body = await res.json();
expect(body.items.map((t) => t.id)).toEqual([1003, 1004]);
expect(body.items.every((t) => t.status === 'closed')).toBe(true);
```

> **Common mistake:** Checking only `body.items.length`. A list of two wrong tickets still has length 2. Check the ids or the field values too.

The academy does not install a JSON Schema library. For this API, `toEqual` with matchers is enough to check the contract.

{{check:s18-api-assertions-validation-quiz:q2}}

In plain English: the schema is the shape. `toEqual` with matchers checks the shape and the values.

## Concept 3: Pagination, sorting and filtering

A long list is sent in **pages**. You ask with query parameters.

| Parameter | Meaning | Example |
|---|---|---|
| `page` | which page, from 1 | `page=2` |
| `pageSize` | tickets per page, 1 to 50, default 10 | `pageSize=2` |
| `status`, `priority` | keep only matching tickets | `status=closed` |
| `q` | text search in the title or a tag | `q=password` |
| `sort`, `order` | `createdAt` or `priority`, `asc` or `desc` | `sort=priority&order=desc` |

Example: the user has 6 tickets. `GET /api/v1/tickets?page=2&pageSize=2` answers:

```json
{ "items": [ {"id": 1003, ...}, {"id": 1004, ...} ], "total": 6, "page": 2, "pageSize": 2 }
```

`total` counts all matching tickets before paging. The header `X-Total-Count` repeats it. The `Link` header holds the paths of the first, previous, next and last pages. A page past the end gives an empty `items` list and the real `total`.

Test each rule on its own:

- Page two holds the right ids (not page one again).
- `total` stays 6 on every page.
- A filter returns only matching tickets, and `total` counts only those.
- Sort `priority` with `order=desc` puts `high` first.
- A bad value, like `page=0`, gives `400` and code `INVALID_QUERY`.

Another useful header is `ETag`. It is a label for the current version of a ticket. Send it back as `If-None-Match`. When nothing changed, the answer is `304` with no body.

{{check:s18-api-assertions-validation-quiz:q3}}

## Debug mission

The test asks for page two and gets an empty list. The API is healthy.

{{exercise:s18-api-assertions-validation-paging}}

Why it failed: the default page size is 10. Page two of 6 tickets with size 10 is empty. The test must set `pageSize`.

## Concept 4: Error bodies, business rules, negative and boundary tests

A **negative test** sends a bad request on purpose and checks that the API refuses it in the right way. An error answer has a fixed shape:

```json
{ "error": "Validation failed", "code": "VALIDATION_ERROR", "fields": { "title": "Title must be 3 to 80 characters long" } }
```

Check the status, the `code` (a stable word for programs) and the `fields`. The `error` text is for people.

| Request | Answer |
|---|---|
| title empty or too short | 422 `VALIDATION_ERROR` |
| same title twice, same owner | 409 `DUPLICATE_TITLE` |
| bad query such as `page=0` | 400 `INVALID_QUERY` |
| ticket does not exist | 404 `TICKET_NOT_FOUND` |
| no token | 401 `UNAUTHORIZED` |

A **boundary test** uses values at the edge of a rule. The title rule is 3 to 80 characters. So test lengths 2, 3, 80 and 81.

**Business rules** are the rules of the product. Here: a user sees only their own tickets (6 for `user@example.test`, 9 for the admin). A title may repeat for different owners, but not for the same owner. A missing ticket gives 404 before the 403 check.

> **Common mistake:** Testing only good inputs. Most real bugs hide at the edges and in the error answers.

{{check:s18-api-assertions-validation-quiz:q4}}

## Boss challenge

Fill in the expected status for five title lengths. The test also checks the error body.

{{exercise:s18-api-assertions-validation-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "What do you check in an API response besides the status code?" A good answer lists: headers like content type and Location, the body fields and types, the error code on failures, and business rules. Add one boundary example, like the length of a title.

## What you just unlocked

You can check status, headers, shape, paging and edges. Each of your checks can fail when the API is wrong. Next you will test who may do what: logins, roles, 401 and 403.
