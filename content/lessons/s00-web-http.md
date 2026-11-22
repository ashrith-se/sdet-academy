> **Mission:** By the end you can describe a request and a response, read a status code, and put the steps of a page load in order.

## Hook: the waiter's notes

In the web restaurant, the waiter carries notes between you and the kitchen. Your note says "one margherita, please". The kitchen's note says "ready" or "sorry, we are out of dough". The notes follow strict rules, so every restaurant understands them. These rules are **HTTP**.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'GET'` (quotes) | Text |
| `[ 'a', 'b' ]` | A list. The order of the items matters |
| `status >= 500` | "Is the status 500 or more?" (true or false) |
| `// note` | A note for humans |

## Concept 1: the request

A **request** is the note the browser sends. It has these parts:

```
GET /login.html HTTP/1.1          <- method, path, protocol version
Host: 127.0.0.1:4320              <- header: which server
Accept: text/html                 <- header: what I can read
                                  <- (body: empty for GET)
```

- The **method** is the verb: `GET` reads something, `POST` sends data, `DELETE` removes something.
- The **path** says which page you want.
- **Headers** are extra information, written as `Name: value`.
- The **body** carries data, for example a filled-in login form. A plain GET has no body.

> **Analogy:** An order slip. The method is "I want" or "I give". The path is the dish. Headers are notes like "no onions". The body is anything extra you hand over.

{{exercise:s00-web-http-method}}

**In plain English:** a request says what you want, from where, and may carry data.

{{check:s00-web-http-quiz:q1}}

## Concept 2: the response and status codes

The server answers with a **response**:

```
HTTP/1.1 200 OK                   <- status line: the number and a short word
Content-Type: text/html           <- header: what kind of content follows
                                  <-
<html> ...the page... </html>     <- body: the content
```

The **status code** is a three-digit number. Its first digit tells the story:

| Range | Meaning | Example |
|---|---|---|
| 2xx | Success | `200 OK` |
| 3xx | Look somewhere else | `302 Found` (redirect) |
| 4xx | Your request was wrong (client error) | `404 Not Found`, `401 Unauthorized` |
| 5xx | The server failed (server error) | `500 Internal Server Error` |

> **Analogy:** 2xx is "here is your dish". 4xx is "you ordered something that is not on the menu". 5xx is "the kitchen is on fire".

The **Content-Type** header says what the body is: `text/html` for pages, `application/json` for data.

> **Common mistake:** thinking an error page means the server is broken. A 404 means YOU asked for something that does not exist. Only 5xx numbers mean the server failed.

{{check:s00-web-http-quiz:q2}}

Now try a real one. The practice app runs on your computer. The code asks it for a page, and the answer is a status number.

{{exercise:s00-web-http-visit}}

Here is a mystery about a helper that blames the wrong side.

{{exercise:s00-web-http-status-debug}}

**In plain English:** the response has a status number, headers and a body. 4xx is your fault, 5xx is the server's.

{{check:s00-web-http-quiz:q3}}

## Concept 3: the life of a page load

Now you can follow the whole story:

```diagram
  1. You type the address
  2. DNS finds the address number
  3. The browser sends the request   (GET /shop.html)
  4. The server sends the response   (200 + HTML)
  5. The browser reads the HTML, then asks for CSS and
     JavaScript files with more requests
  6. The page appears
```

If something fails, the step tells you where to look. "Server not found" is a DNS problem (step 2). A 404 is a request problem (step 3). A 500 is a server problem (step 4). A page that looks broken may be a CSS or JavaScript problem (step 5).

> **Try it on your computer:** if you have the practice app running, open `http://127.0.0.1:4320/login.html` in your browser. You should see a login page. Now open `http://127.0.0.1:4320/nope.html`. You will see a "not found" answer. Same server, different status.

{{check:s00-web-http-quiz:q5}}

## Boss challenge

Put the six steps of a page load in order. Two pairs are swapped.

{{exercise:s00-web-http-boss}}

## Check yourself

The quiz has a question on which method fits a login form, and one on the status line.

> **Interview connection:** "What is the difference between a 401 and a 403, or a 404 and a 500?" A good answer: 4xx means the client sent something wrong or not allowed, and 5xx means the server failed. A 404 is "not found", a 500 is "I broke".

## What you just unlocked

You can read requests and responses, sort status codes and trace a page load. Next: **DevTools**, the browser's built-in x-ray, where you can watch all of this happen.
