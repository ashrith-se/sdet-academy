> **Mission:** By the end you can explain what happens between typing an address and seeing a page, name every part of a URL, and tell frontend from backend, HTTP from HTTPS and a name from an address.

## Hook: one address, a dozen conversations

You type `http://localhost:4320/shop.html?q=mug` and a product list appears. It feels instant, but several things just cooperated: a name was turned into an address, a connection opened, a question was asked, an answer came back, and your browser built a page from it. A test automation engineer has to understand each step, because every flaky test is a failure of one of them.

This lesson uses small programs that run for real to practise (parsing URLs, a toy DNS, resolving links). In the next lesson you will talk to the real practice app.

## Concept 1: clients, servers and the big picture

The **internet** is a worldwide network of connected computers. The **web** is one service running on it: pages and applications you reach with a browser. A **web application** is a program you use through the browser (an online shop, a bank, the academy itself).

- The **client** asks. Your **browser** is a client.
- The **server** answers. A server is a program (on some computer) that waits for requests and sends responses.
- The **frontend** is what runs in the browser: the buttons and text you see (HTML, CSS, JavaScript).
- The **backend** is what runs on the server: rules, database access, login checks.

> **Analogy:** A restaurant. You (browser) read the menu and place orders at the table (frontend). The kitchen (backend) cooks and stores ingredients, and you never see it. The waiter carrying notes is HTTP.

```diagram
  CLIENT (browser)                         SERVER (a program)
  +----------------+   1. request           +------------------+
  |  frontend:     | ---------------------> |  backend:        |
  |  HTML CSS JS   |                        |  logic + data    |
  |                | <--------------------- |                  |
  +----------------+   2. response          +------------------+
        "give me /shop.html"        "here is the HTML, status 200"
```

**Localhost:** when client and server are the same computer, the address is `localhost` (IP `127.0.0.1`, the *loopback*). That is how you will run the practice app: nothing goes out to the internet.

{{check:s00-web-urls-quiz:q1}}

## Concept 2: anatomy of a URL

A **URL** (Uniform Resource Locator) is the address of a resource on the web. Every part has a job:

```diagram
  https://shop.example.test:8443/cart/items?sort=price&page=2#reviews
  \___/   \_______________/\___/\_________/\______________/ \______/
  scheme       host        port    path        query        fragment

  scheme   : the protocol (http, https)
  host     : which computer (a name, or an IP address)
  port     : which program on it (default 80 for http, 443 for https)
  path     : which resource on that server
  query    : extra key=value settings, after "?", separated by "&"
  fragment : a spot inside the page, after "#"; the browser keeps it, the server never sees it
```

> **Common mistake:** Thinking the fragment is sent to the server. It is not. It only tells the browser where to scroll (or a single-page app which view to show).

Characters like spaces are **percent-encoded** in URLs: `blue mug` becomes `blue%20mug` (or `blue+mug` in a query). JavaScript's `URL` class handles all this for you, so avoid hand-made string splitting.

```js
const u = new URL('http://localhost:4320/shop.html?q=mug&page=2#top');
console.log(u.hostname, u.port, u.pathname, u.search, u.hash);
```
Output: `localhost 4320 /shop.html ?q=mug&page=2 #top`

{{exercise:s00-web-urls-dissect}}

{{check:s00-web-urls-quiz:q2}}

## Concept 3: HTTP, HTTPS and DNS

**HTTP** (HyperText Transfer Protocol) is the language of the question and answer: a request names what you want, a response returns a status number and the content. **HTTPS** is HTTP wrapped in encryption (TLS), so nobody on the path can read or change it and the server proves who it is. Real sites must use HTTPS; `localhost` practice can stay HTTP because the traffic never leaves your computer.

Before connecting, the browser needs an address. **DNS** (Domain Name System) is the phone book of the internet: it maps `shop.example.test` to an IP address like `10.0.0.5`. Your computer asks a DNS server (usually provided by your network), caches the answer, then connects to that address and port.

```diagram
  you type shop.example.test
        |
        v  DNS: "what is the address of shop.example.test?"
   10.0.0.5
        |
        v  open a connection to 10.0.0.5 port 443 (HTTPS)
        v  send the request, read the response, build the page
```

A name that DNS cannot find gives the famous error `ENOTFOUND` (Node) or "server not found" (browser). A name that exists but where nobody is listening gives `ECONNREFUSED`.

{{exercise:s00-web-urls-dns}}

A reviewer found the padlock-checker lying. Can you see why?

{{exercise:s00-web-urls-secure-debug}}

{{check:s00-web-urls-quiz:q3}}

## Concept 4: the three roles of a web page

Every page is built from three languages with three jobs:

| Language | Job | Analogy (a house) |
|---|---|---|
| HTML | structure and content | the walls and rooms |
| CSS | appearance | paint and furniture |
| JavaScript | behaviour | electricity and plumbing |

Your Playwright tests will find elements using the HTML structure, check what CSS-driven visibility does, and trigger JavaScript behaviour with clicks. You do not need to write these languages yet: Stage 4 teaches them properly.

{{check:s00-web-urls-quiz:q6}}

## Boss challenge

Be the browser: given the page you are on and a list of links, work out the full address each one leads to, and whether it stays on the same **origin** (same scheme, host and port), which matters for security rules like cookies and CORS.

{{exercise:s00-web-urls-boss}}

## Check yourself

Take the quiz: frontend/backend, query vs fragment, DNS and HTTPS.

## Interview connection

> **Interview connection:** "What happens when you type a URL into a browser and press Enter?" A strong answer walks the chain: parse the URL, DNS lookup, open a connection (and TLS for HTTPS), send an HTTP request, the server responds with a status and HTML, the browser parses HTML, fetches CSS and JavaScript, builds the DOM and renders the page. Bonus: explain where a test could fail at each step.

## What you just unlocked

You can describe the client-server model, take a URL apart, explain DNS and HTTPS, and resolve links like a browser. Next: the actual conversation, HTTP requests and responses against the real practice app.
