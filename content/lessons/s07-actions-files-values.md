> **Mission:** By the end you can upload a file, catch a download, read text and values from a page, and take a screenshot.

**Time:** about 18 minutes. **Needs:** the lesson "Actions 3: hover, focus, keyboard, modifier keys and the mouse".

## Hook

A teammate says: "The upload test passes, but I never saw the file name on the page." Another test reads a name box and gets `null`. A third test fails at night and nobody knows what the page looked like.

This lesson fixes all three. You will move files in and out of a page, read what is really on it, and keep a picture as evidence.

## Code you will see

| You see | It means |
|---|---|
| `Buffer.from('hello')` | The content of a small file, kept in memory. No file on your disk is used. |
| `{ name: 'notes.txt', ... }` | A list of settings for one file: its name, its type and its content. |
| `const [download] = ...` | Take the first item out of a list and call it `download`. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: upload and download files

Open `/actions.html`. At the bottom you see **Choose a file**. Pick a file and the page shows `Chosen: notes.txt`.

In a test you do not open the dialog window. You give the file to the box:

```js
await page.getByLabel('Choose a file').setInputFiles({
  name: 'notes.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from('hello'),
});
```

The file lives only in memory. Your test never touches a real file on your computer. A **mimeType** is a short label for the kind of file. `text/plain` means plain text.

Some pages have no visible file box. They show a button called **Upload photo**. When you click it, the browser opens a **file chooser**. This is the dialog window where a person picks a file. The page keeps the real file box hidden, so `setInputFiles` has nothing to talk to.

In that case you wait for the chooser first, and click at the same time:

```js
const [chooser] = await Promise.all([
  page.waitForEvent('filechooser'),
  page.getByRole('button', { name: 'Upload photo' }).click(),
]);
console.log(chooser.isMultiple());   // false: the page allows one file only
await chooser.setFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('fake') });
// the page now shows: Chosen: photo.png
```

The `chooser` object has `setFiles`, which works like `setInputFiles`. It also has `isMultiple()`, which says if the page allows many files. We ran this code on a small page. It printed `false`, and the page showed `Chosen: photo.png`.

The pattern is the same as for downloads: listen first, then click.

A **download** is a file that the page sends to you. Start waiting for it, then click:

```js
const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('link', { name: 'Download report' }).click(),
]);
console.log(download.suggestedFilename());   // report.csv
```

`Promise.all` starts both steps at the same time. This matters. If the download starts before you listen, you miss it.

```diagram
   start listening  ----+
                        +--> both start together --> download object
   click the link   ----+
```

> **Analogy:** Setting up a camera before the bird lands. If you start filming after the bird has flown, you have nothing.

> **Common mistake:** Clicking the link first and calling `waitForEvent('download')` on the next line. The download may already be over.

In plain English: give files to a file box with `setInputFiles`. When a button opens the chooser, wait for `filechooser`. Catch files from the page with `waitForEvent('download')`.

{{check:s07-actions-files-values-quiz:q1}}

{{check:s07-actions-files-values-quiz:q2}}

{{check:s07-actions-files-values-quiz:q6}}

## Concept 2: read text, values and attributes

A test often needs to read something from the page. Which call you use depends on what you want.

| You want | Call | Example result |
|---|---|---|
| the text a person sees | `innerText()` | `Chosen: notes.txt` |
| all text in the element | `textContent()` | the same text, maybe with hidden words |
| what is typed in a box | `inputValue()` | `Ada` |
| an HTML attribute | `getAttribute('href')` | `/shop.html` |
| text of many elements | `allTextContents()` | `['Free', 'Pro']` |

The typed text of a box is not an attribute. Type `Ada` into the **Full name** box. Then `inputValue()` returns `Ada`. But `getAttribute('value')` returns `null`. The HTML file never had a value there.

```diagram
   HTML file:   <input id="name">          <- attribute "value": none
   You type:    Ada                        <- live value: "Ada"
   inputValue()            -> "Ada"
   getAttribute('value')   -> null
```

Reading is not the same as checking. If you only read a value and do nothing, the test cannot fail. In the next lesson you will use `expect` to check values. For now, reading helps you collect data and build a clear message.

> **Common mistake:** Using `getAttribute('value')` to read a box that the user typed in.

In plain English: ask for the live value with `inputValue`, and for the visible text with `innerText`.

{{check:s07-actions-files-values-quiz:q3}}

{{check:s07-actions-files-values-quiz:q4}}

### Quick win

Match four jobs to their Playwright words.

{{exercise:s07-actions-files-values-quickwin}}

## Concept 3: screenshots

A **screenshot** is a picture of the page. It is evidence for people. It is not a check by itself.

```js
const picture = await page.screenshot();                 // the whole visible page
const small = await page.getByRole('status').screenshot(); // one element
```

Each call gives you the picture as bytes in memory. You can also save it with the option `path`. The academy keeps all files inside a throwaway folder, so we keep pictures in memory here.

Options you will meet: `fullPage: true` takes the whole scrolling page, not just what is on screen.

When a test fails here, the academy keeps a screenshot of the page at that moment for you. A screenshot taken at the moment of failure often shows the cause at a glance: an error banner, an empty page, a login screen.

> **Analogy:** A dash camera. You do not watch it every day. After an accident it tells the story.

In plain English: take a picture to show people what happened, and use assertions to decide pass or fail.

{{check:s07-actions-files-values-quiz:q5}}

## Debug mission

The helper `readName` returns `null` although the box shows a name. Find out why.

{{exercise:s07-actions-files-values-debug}}

The reason: `getAttribute('value')` reads the HTML source. What you typed is the live value, and `inputValue()` reads that.

## Mini boss

Finish two helpers. One uploads a file. One catches a download.

{{exercise:s07-actions-files-values-boss}}

## Check yourself

Use the questions above as your review. If any answer surprised you, read that concept again. Then try the Mini boss without the hints.

> **Interview connection:** "How do you test a file download?" A good answer: start waiting for the `download` event before the click, using `Promise.all`. Then check the suggested file name. Then check the content, for example the first row. Say that you never rely on a fixed pause.

## What you just unlocked

You can now move files in and out of a page and read exactly what you need. The next lesson covers drag and drop, scrolling, the window size, and running code inside the page.
