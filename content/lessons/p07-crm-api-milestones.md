> **Mission:** By the end you can test the Mini CRM in four steps. First, the three roles. Second, creating and editing customers. Third, search with filters and pages. Fourth, one check that uses both the API and the pages.

**Time:** about 25 minutes. **Needs:** `s18-api-projects` and `s18-api-assertions-validation`.

## Hook

A sales team uses a CRM (customer relationship manager, a tool that keeps customer records). One day a search for "AVA" finds nobody, but "ava" finds four people. Page 2 skips a customer. A viewer edits a record he may only read. Each defect is small. Each one breaks trust in the data. A project test checks the whole tool: the roles, the rules for fields, the search and the pages.

This is **Project 7**. It uses the Mini CRM, a local app on your computer. All customers are made up.

## The project brief

| Part | For the Mini CRM |
|---|---|
| Requirements | R1 Three roles: viewer reads, sales reads, creates and edits, manager does everything and is the only one who deletes. R2 A customer needs a name, a valid email and a valid phone. The email is unique. R3 Search ignores letter case. R4 Filters by status and country. R5 Lists show 10 customers per page, and the total is right. R6 Test data can be cleaned up. |
| Synthetic data | 35 made-up customers with ids 1 to 35 and example emails. |
| Local app | Pages under `/crm/...` and an API under `/api/crm/...`. |
| Starter tests | The four milestone exercises in this lesson. |
| Acceptance criteria | Every requirement has a check. Each check passes on the healthy CRM and fails on a CRM with a planted defect. |
| Independent challenges | The cross-check below and the final assessment in the next lesson. |

## The data you test

| Email | Password | Role |
|---|---|---|
| `viewer@example.test` | `Crm12345!` | viewer |
| `sales@example.test` | `Crm12345!` | sales |
| `manager@example.test` | `Crm12345!` | manager |

The seed has 35 customers. Each customer has `id`, `name`, `email`, `phone`, `status` (lead, active or inactive), `country` (US, GB, DE, IN or AU) and `testData`. Customers you create get ids 36, 37 and so on. They have `testData: true`.

| Fact | Value |
|---|---|
| Customers by status | 12 active, 12 lead, 11 inactive |
| Customers by country | 7 in each country |
| Search text `ava` | finds 4 customers, in any letter case |
| Page size | 10, so the pages hold 10, 10, 10 and 5 |

| Status | Meaning in the CRM |
|---|---|
| 200, 201, 204 | good, created, and deleted with no body |
| 400 | bad query text, or a delete without `confirm=true` |
| 401 | not logged in |
| 403 | wrong role |
| 404 | customer not found |
| 409 | the email is already used |
| 422 | bad input in the body |

## How the milestone exercises work

Each milestone has a function `observe` that sends real requests. You do not change it. Below it is a block `expected` where you write what a healthy CRM must answer. The hidden test checks your answers, and it checks that the real CRM gives them. A CRM with a planted defect must fail the second check.

In plain English: you predict what a healthy CRM answers, and the test compares it with the real CRM.

## Concept 1: three roles

The same call gives different answers for different roles.

```diagram
  action            viewer   sales   manager
  read list            200     200      200
  create customer      403     201      201
  edit customer        403     200      200
  delete customer      403     403      204 (needs confirm=true)
```

A delete is dangerous, so it needs two things: the manager role and `confirm=true` in the address. With no confirm the CRM answers 400 and keeps the customer.

> **Analogy:** To open the safe you need the key (the role) and a second person who says "yes, I am sure" (the confirm).

Three planted defects live here. A viewer can edit. A sales person can delete. A delete ignores `confirm=true`.

{{check:p07-crm-api-milestones-quiz:q1}}

{{exercise:p07-crm-api-milestones-roles}}

In plain English: test each role with the same action, and check that the delete needs a manager and a confirm.

## Concept 2: create, edit and bad input

A good create answers 201 with the new customer and a `Location` header with its address. Bad input answers 422 with a `fields` object. The keys name the wrong fields. A taken email answers 409.

```diagram
  POST {name:"", email:"nope"}         -> 422  fields: name, email
  POST {..., phone:"abc"}              -> 422  fields: phone
  POST same email twice                -> 409  DUPLICATE_EMAIL
  POST same email in CAPITAL LETTERS   -> 409  (case does not matter)
  PUT  with the email of customer 1    -> 409
```

> **Analogy:** The CRM is a librarian who writes cards. A card with no name, a bad phone or a copied email goes back to you.

> **Common mistake:** testing only the happy path. Most CRM bugs live in the refusals.

{{check:p07-crm-api-milestones-quiz:q2}}

{{exercise:p07-crm-api-milestones-create}}

In plain English: send good input once, and send each kind of bad input once.

## Concept 3: search, filters and pages

`GET /api/crm/customers` takes these query parameters. A **query parameter** is a setting written after `?` in the address.

| Parameter | Meaning | Example |
|---|---|---|
| `q` | text in the name or email | `?q=AVA` |
| `status`, `country` | filters | `?country=GB` |
| `page`, `pageSize` | which page and how big | `?page=2&pageSize=5` |
| `sort`, `order` | the column and the direction | `?sort=name&order=desc` |

The answer is `{ items, total, page, pageSize }`. The `total` counts all matches before paging. A page past the end is not an error. It gives `items: []`. A bad `pageSize` such as 51 gives 400.

Four planted defects live here. One search cares about letter case. One page skips a customer. One country filter is ignored. One total is too high by one.

> **Analogy:** The list is a shop shelf. Search is asking the clerk. A filter is a sign over the shelf ("only GB"). Pages are the shelf boards.

{{check:p07-crm-api-milestones-quiz:q3}}

{{exercise:p07-crm-api-milestones-search}}

In plain English: check the total, the first item, the filter and a page past the end.

## Concept 4: the page and the API together

The CRM also has pages. This test makes a customer with the API, and then checks the page. The page shows `36 customers found` after the create. It must find the customer when you search in capital letters. At the end the button "Remove test data" cleans up, and the API confirms it.

```diagram
  API: create Zed Quill ---> page list says "36 customers found"
  page search "ZED QUILL" -> "1 customers found"
  page button "Remove test data" -> "1 test customers removed."
  API list total -> 35
```

Honest limit: the page hides actions that the role may not use. So the role checks are made with the API in this project. The page says "1 customers found" for one result. The page does not change the word, and the test uses the real text.

This is your first independent challenge. It is a real Playwright test with a browser and takes 20 to 40 seconds.

{{exercise:p07-crm-api-milestones-crosscheck}}

In plain English: make data with the API, check it in the page, and clean up at the end.

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How would you test search and paging?" A good answer names letter case and no match. It names a filter with a search, the first and the last page, and a page past the end. It also names a bad page size and a correct `total`.

## What you just unlocked

You tested roles, validation, search, pages and a cross-check on a CRM. Next is the failure scenario, the cleanup task and the final assessment.
