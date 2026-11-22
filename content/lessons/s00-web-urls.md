> **Mission:** By the end you can name every part of a web address, explain what DNS and HTTPS do, and say what `localhost` means.

## Hook: one address, a dozen small steps

You type `http://localhost:4320/shop.html?q=mug` and a list of mugs appears. It feels instant. But a lot happened: a name became a number, a connection opened, a question was asked and an answer came back. Today you learn to read the address that starts it all.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'https://shop.example.test'` (quotes) | Text. Here, a web address written as text |
| `4320` (no quotes) | A number |
| `{ scheme: 'http' }` | Labelled facts inside curly braces |
| `// note` | A note for humans |

## Concept 1: the parts of a URL

A **URL** is the address of something on the web. It has parts, and each part has a job.

```diagram
  https://shop.example.test:8443/cart/items?sort=price&page=2#reviews
  \___/   \_______________/ \___/\_________/ \______________/ \______/
 scheme        host         port    path          query       fragment

  scheme   : how to talk (http or https)
  host     : which computer (a name or a number address)
  port     : which program on that computer
  path     : which page or resource on the server
  query    : extra settings after "?" as key=value, joined with "&"
  fragment : a place inside the page, after "#"
```

> **Analogy:** A postal address. Scheme is "by post or by courier". Host is the street. Port is the flat number. Path is the room. Query is a note on the parcel ("fragile"). Fragment is "page 3 of the booklet".

If there is no port, the browser uses a default: 80 for `http` and 443 for `https`.

> **Common mistake:** thinking the fragment goes to the server. It does not. It only tells the browser where to scroll.

{{exercise:s00-web-urls-find-host}}

**In plain English:** a URL is an address made of parts: scheme, host, port, path, query and fragment.

{{check:s00-web-urls-quiz:q1}}

## Concept 2: names, numbers and DNS

Computers find each other by number addresses, like `10.0.0.5`. People prefer names, like `shop.example.test`. **DNS** (Domain Name System) turns names into numbers.

> **Analogy:** DNS is the phone book. You look up a name and get a number.

```diagram
  you type shop.example.test
        |
        v  DNS: "what number is this name?"
     10.0.0.5
        |
        v  connect to 10.0.0.5, port 443
```

If DNS cannot find a name, you see "server not found" in a browser, or `ENOTFOUND` in Node. If the name exists but no program listens at the port, you get `ECONNREFUSED`.

**localhost** is a special name that means "this computer". DNS is not even needed: it always points to `127.0.0.1`, the **loopback address**. Traffic to it never leaves your machine. That is how you use the practice app in this academy.

{{exercise:s00-web-urls-loopback}}

**In plain English:** DNS turns names into numbers. `localhost` is always this computer.

{{check:s00-web-urls-quiz:q3}}

## Concept 3: HTTP and HTTPS

**HTTP** (HyperText Transfer Protocol) is the language a browser and a server speak. **HTTPS** is the same language, but locked: the data is scrambled (the word for it is encryption), so nobody on the way can read it.

> **Analogy:** HTTP is a postcard. Everyone who carries it can read it. HTTPS is a sealed envelope.

The padlock in the address bar shows HTTPS. Real sites, especially login pages, must use it. Your own practice app on `localhost` can use plain HTTP, because the data never leaves your computer.

A mystery for you: this login address sends passwords like a postcard.

{{exercise:s00-web-urls-secure-debug}}

**In plain English:** HTTPS is HTTP in a sealed envelope.

{{check:s00-web-urls-quiz:q4}}

## Boss challenge

Take apart a whole address, part by part: scheme, host, port, path, query and fragment.

{{exercise:s00-web-urls-boss}}

## Check yourself

The quiz asks which part of a URL the server never sees, and what the default HTTPS port is.

> **Interview connection:** "What happens when you type a URL and press Enter?" A good start: the browser reads the URL. DNS turns the name into a number. A connection opens (with encryption for HTTPS). The browser sends a request. The server answers. The browser draws the page. The next lesson goes through this in detail.

## What you just unlocked

You can read a URL, explain DNS and HTTPS, and recognise localhost. Next: **requests, responses and status codes**, the conversation itself.
