> **Mission:** By the end you can record the network calls of a page into a HAR file, replay them without the server and remove secrets from the file.

**Time:** about 18 minutes. **Needs:** `s19-routing-core`. You use the page `/net-har.html`. It makes three calls at the same time and shows the results.

## Hook

A new teammate records a HAR file from the real test system and puts it in the shared project. A week later a security check finds a real access token in that file. The token let anyone read the organization data. A HAR file is useful, but it records everything, including secrets.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.routeFromHAR('lab.har', { update: true })` | record the calls of the page into `lab.har` |
| `page.routeFromHAR('lab.har', { notFound: 'abort' })` | replay from the file only |
| `url: '**/api/lab/net/**'` | handle only the calls that match this pattern |
| `updateContent: 'embed'` | keep the answer bodies inside the one file |
| `browser.newContext({ baseURL })` | make a fresh context for the recording |

## Concept 1: What a HAR file is and how to record one

**HAR** means HTTP Archive. It is a text file in JSON format. It holds a list of calls. For each call it keeps the request and the response: method, URL, headers, status and body.

```diagram
  lab.har
  +- log
     +- entries
        +- [0] request:  GET /api/lab/net/profile
        |      response: 200 {"name":"Sam Rivers",...}
        +- [1] request:  GET /api/lab/net/products?page=1
        |      response: 200 {"items":[...],...}
        +- [2] request:  GET /api/lab/net/settings
               response: 200 {"theme":"light",...}
```

Why use it? You record the real answers once. Later tests replay them. The tests are fast and stable, and they do not need the server.

To record, call `routeFromHAR` with `update: true` and use the page. The file is written when the **context closes**:

```js
const recording = await browser.newContext({ baseURL });
const recordingPage = await recording.newPage();
await recordingPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', update: true, updateContent: 'embed' });
await recordingPage.goto('/net-har.html');
await expect(recordingPage.getByTestId('har-status')).toHaveText('All 3 calls finished');
await recording.close();   // the file is saved here
```

The page shows `All 3 calls finished`. In this version, bodies go into extra files next to the HAR file, unless you set `updateContent: 'embed'`. With `'embed'` you get one file that holds everything.

The `url` option limits what is saved. Always set it. Then the page itself (`/net-har.html`) is not in the file.

> **Analogy:** A HAR file is a tape recording of a phone call. You can play the tape again and again. The other person does not need to answer.

> **Common mistake:** forgetting to close the context. The file is only written when the context closes. A test that reads the file too early finds nothing.

{{check:s19-har-quiz:q1}}

In plain English: a HAR file is a saved copy of calls. You record it when the context closes.

## Concept 2: Replay, strict and lenient

To replay, call `routeFromHAR` again with the file, but without `update`:

```js
await replayPage.routeFromHAR('lab.har', { url: '**/api/lab/net/**', notFound: 'abort' });
await replayPage.goto('/net-har.html');
// The page shows: All 3 calls finished. The server saw no new call.
```

What if the page asks for something that is not in the file? The option `notFound` decides:

| `notFound` | What happens to an unknown request |
|---|---|
| `'abort'` (default) | it fails. This is **strict** replay. |
| `'fallback'` | it goes to the real server. This is **lenient** replay. |

Strict replay is good for stable tests. It also tells you when the page makes a new call that you did not record. Lenient replay is good while you build a new test.

**Update versus strict.** `update: true` means "record again". Every matching call goes to the real server and is saved. Without `update`, nothing goes to the server. Mixing them up is the most common bug.

You can **prove** a replay. Read `/api/lab/net/hits` before and after. If the numbers did not grow, the server saw nothing.

> **Common mistake:** a replay without the `url` option. It then handles every request, including the page itself. The page was never recorded, so a strict replay blocks it. The test stops at `page.goto`.

{{exercise:s19-har-record-replay}}

{{check:s19-har-quiz:q2}}

In plain English: strict replay fails on unknown calls. Lenient replay sends them on. Use the `url` option.

## Concept 3: Edit a HAR file and remove the secrets

A HAR file is only JSON text. You can change it with code. Change the theme from `light` to `dark`, replay the file, and the page shows `Settings: theme dark, language en`. This gives you a very cheap way to test a new answer.

Now think about safety. The settings call in this lab holds three fake secrets:

| Where | Secret | Example |
|---|---|---|
| request header `authorization` | an access token | `Bearer demo-token-abc` |
| response header `set-cookie` | a session cookie | `lab_session=demo-session-123` |
| response body | an API key | `"apiKey":"demo-key-123456"` |

Real HAR files hold real secrets of the same kind. **Sanitise** a file before you share it. To sanitise means to remove or replace each secret.

```js
for (const entry of har.log.entries) {
  entry.request.headers = entry.request.headers.filter((h) => h.name.toLowerCase() !== 'authorization');
  entry.response.headers = entry.response.headers.filter((h) => h.name.toLowerCase() !== 'set-cookie');
  entry.request.cookies = [];
  entry.response.cookies = [];
  entry.response.content.text = entry.response.content.text.replace('demo-key-123456', 'removed');
}
```

After this, search the file for each secret. The test can do that, and it fails when a secret is left.

Never commit a HAR file with real secrets. Record from a test account with fake data. Treat the file like a password list.

> **Analogy:** A HAR file is a photo of a desk. If a password note lies on the desk, it is in the photo too. Clean the desk before you take the photo, or blur the note after.

{{check:s19-har-quiz:q3}}

In plain English: a HAR file holds secrets. Clean it before anyone else sees it.

## Debug mission

{{exercise:s19-har-debug}}

The replay had no `url` option. It tried to answer the page request too. The page was not in the file, so the strict replay blocked it. Add the `url` filter.

## Boss challenge

{{exercise:s19-har-boss}}

## Check yourself

{{check:s19-har-quiz:q4}}

The end quiz has five questions.

> **Interview connection:** "When would you use a HAR file in tests?" A good answer says: to replay real answers in a stable, fast test, or to test against a captured third-party service. Add the risk: HAR files hold secrets, so you sanitise them and keep them out of public places. Also say that replays need updating when the real API changes.

## What you just unlocked

You can record, replay, edit and clean HAR files. Next you will look at live data: WebSockets and service workers.
