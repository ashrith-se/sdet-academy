> **Mission:** By the end you can test a table that has several pages. You can wait for a frame or a short message to go away. You can save a download to a path you choose and clean it up safely.

**Time:** about 20 minutes. **Needs:** `s08-tables-grids`, `s08-frames-iframes`, `s08-file-operations` and `s08-advanced-dynamic-content`. **Practice pages:** `/lab-tables.html`, `/lab-files.html`, `/lab-dynamic.html` and the files API of the practice app.

## Hook

A team ships a report page. The table shows five people per page. The test checks page 1 and is green. A user says page 2 shows the same people as page 1. Nobody checked page 2. This lesson fills small gaps in four earlier lessons: pages of a table, things that disappear, and files you save.

## Code you will see

| Code | Plain meaning |
|---|---|
| `fetch(url)` then `res.json()` | ask the server and read the JSON answer |
| `expect(locator).toBeHidden()` | wait until the element is gone or hidden |
| `locator.waitFor({ state: 'detached' })` | wait until the element is removed from the page |
| `download.saveAs(path)` | copy the downloaded file to a path you choose |
| `fs.rmSync(folder, { recursive: true, force: true })` | delete a folder and everything inside |

## Concept 1: Pagination, the pages of a table

A table with many rows shows a few rows at a time. Each group is a **page**. The Tables lab has 25 people and shows 5 per page. That makes 5 pages.

The page tells you where you are. Open `/lab-tables.html`. You see:

```text
Page 1 of 5          (the Previous page button is disabled)
Showing 5 of 25 people.
```

Click `Next page`. The text changes to `Page 2 of 5`. The first row is now `Margaret Hamilton`, not `Ada Lovelace`.

```js
await page.getByRole('button', { name: 'Next page' }).click();
await expect(page.getByTestId('page-info')).toHaveText('Page 2 of 5');
await expect(page.getByTestId('people-table').locator('tbody tr').first()).toContainText('Margaret Hamilton');
```

Check three things on every page test:

1. The page text, such as `Page 2 of 5`.
2. The rows. A bug can show the same rows on every page.
3. The ends. `Previous page` is disabled on page 1. `Next page` is disabled on page 5.

A filter changes the page count. Type `london` in `Filter people`. The page says `Page 1 of 1` and `Showing 4 of 4 people.` `Next page` is disabled.

The server has the same data. You can ask it for page 2 with no browser: `GET /api/lab/people?page=2`. The answer holds `rows`, `page`, `pageSize`, `total` and `totalPages`. That is a fast way to check the rows of each page.

> **Analogy:** A table with pages is a photo album. Each page shows five photos. You check the page number and the photos, and you check that the first and last page have no way to go further.

> **Common mistake:** testing only page 1. The first page is often right, even when the paging is broken.

{{exercise:s08-gaps-tables-download-frames-page-two-quick}}

{{check:s08-gaps-tables-download-frames-quiz:q1}}

In plain English: check the page text and the rows on more than one page. Check both ends.

## Concept 2: A frame that goes away

You already know how to reach a frame that arrives late. Sometimes a frame goes away. A page can remove an ad frame or a payment frame after the work is done.

A frame that is removed from the page is **detached**. After that, the old `Frame` object is dead. If you use it, Playwright stops at once with `Frame was detached`.

The Frames lab has no frame that disappears. So this example builds a tiny page inside the test with `page.setContent`:

```js
await page.setContent('<iframe name="ad" title="Ad frame" srcdoc="<button>Close</button>"></iframe>');
const adFrame = page.frame({ name: 'ad' });          // a Frame object
await page.evaluate(() => document.querySelector('iframe').remove());
await expect.poll(() => adFrame.isDetached()).toBe(true);
```

Expected result: the poll waits until `isDetached()` is `true`. Then the check passes.

You have three ways to wait for the frame to go:

| Way | Code | Use it when |
|---|---|---|
| Wait for the tag | `page.locator('iframe[title="Ad frame"]').waitFor({ state: 'detached' })` | you want to wait for the element |
| Count the tags | `expect(page.locator('iframe[title="Ad frame"]')).toHaveCount(0)` | you want a check that retries |
| Listen for the event | `page.waitForEvent('framedetached')` | you start waiting before the action |

Never sleep and hope. A frame locator waits for the frame to exist. After the frame is gone, it waits and then fails with a timeout. That failure is useful: it proves the frame is gone.

> **Analogy:** A frame is a window in a wall. Removing the window leaves a hole. A person who holds the old window frame in her hand (the old Frame object) cannot use it any more.

> **Common mistake:** keeping a `Frame` object for a long time. Use a `frameLocator`. It looks for the frame again each time.

{{check:s08-gaps-tables-download-frames-quiz:q2}}

In plain English: a detached frame is a removed frame. Wait for it with `waitFor({ state: 'detached' })` or a count of 0.

## Concept 3: A short message that hides itself

A **toast** is a short message that appears and goes away after a few seconds. The Dynamic lab has a button `Show message`. The toast says `Message sent.` and hides after about 3 seconds.

Test both halves:

```js
await page.getByRole('button', { name: 'Show message' }).click();
const toast = page.getByTestId('toast');
await expect(toast).toHaveText('Message sent.');   // the message appears
await expect(toast).toBeHidden();                  // and it goes away
```

Expected result: both checks pass. The second check waits for about 3 seconds. The normal wait of a check is 5 seconds, so it is enough. Do not add `waitForTimeout(3000)`.

Read the text first. A toast can be gone before a slow test looks. If your test must read the text, check it straight after the click.

A toast that never hides is a bug. A toast that hides at once is also a bug, because the user cannot read it.

> **Analogy:** A toast is a sticky note that fades. Read it first, then check that the wall is clear.

{{check:s08-gaps-tables-download-frames-quiz:q3}}

In plain English: check the text while it shows. Then check `toBeHidden()`. Do not sleep.

## Concept 4: Downloads, saveAs and the chosen file name

A download event gives you a `Download` object. You already know `suggestedFilename()` and `path()`. Playwright keeps its own copy of the file in a temporary place. It removes that copy when the browser context closes.

Sometimes you want your own copy at a path you choose. For example, you want to open the file in another tool. Use `saveAs`:

```js
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dl-'));    // a new empty folder
const downloadPromise = page.waitForEvent('download');
await page.getByRole('link', { name: 'Download report (CSV)' }).click();
const download = await downloadPromise;

const target = path.join(folder, download.suggestedFilename());
await download.saveAs(target);
console.log(fs.readFileSync(target, 'utf8'));
```

Expected output:

```text
id,name,score
1,Ada,90
2,Ben,85
3,Cy,77
```

`mkdtempSync` makes a new folder with a random ending, such as `dl-aB3xYz`. So your test never overwrites a file that already exists.

Wait for the download event BEFORE you click. Then check the content of the file, not only its name. A broken page can send a file with the right name and no content.

{{exercise:s08-gaps-tables-download-frames-report-debug}}

{{check:s08-gaps-tables-download-frames-quiz:q4}}

In plain English: `saveAs(path)` copies the download to a path you choose. Always read the content.

## Concept 5: Clean up the files you create

Playwright removes the copy it makes. It does not remove the copy you make with `saveAs`. That file belongs to you. If a test leaves files behind, the folder fills up. Later tests can read an old file and pass for the wrong reason.

Follow four safe habits:

1. Make a new empty folder for each test, with `mkdtemp`.
2. Save only inside that folder. Never save over a file you did not create.
3. Remove the folder in a `finally` block, so it is removed even when the test fails.
4. Delete only the folder you made. Never delete a path that came from outside.

```js
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dl-'));
try {
  await download.saveAs(path.join(folder, 'report.csv'));
  // ... read and check the file ...
} finally {
  fs.rmSync(folder, { recursive: true, force: true });
}
```

After the `finally` block the folder is gone. `force: true` means: do not complain if it is already gone.

> **Analogy:** You borrow a table at a market and put your goods on it. When you leave, you take your goods and fold the table. The next person finds a clean place.

> **Common mistake:** removing the file only at the end of the test body. If a check fails earlier, that line never runs. Use `finally`.

{{check:s08-gaps-tables-download-frames-quiz:q5}}

In plain English: files you save are your job to remove. Put the removal in `finally`.

## Boss challenge

Write the safe part of a download helper. It saves the report into a new folder, reads it back and returns the text. It must remove the folder every time, also when something goes wrong. It must refuse an empty file.

{{exercise:s08-gaps-tables-download-frames-cleanup-boss}}

## Check yourself

The end quiz has six questions.

{{check:s08-gaps-tables-download-frames-quiz:q6}}

> **Interview connection:** "How do you test a table with many pages?" A good answer names three pages to check: the first, a middle one and the last. On each page, check the page text and the rows. At the ends, check that Previous and Next are disabled. Another question: "How do you handle files that your tests create?" Say: use a new temporary folder, read the content, and remove the folder in `finally`.

## What you just unlocked

You can test the pages of a table, wait for a frame or a toast to go, and save a download safely. Next you can use the same ideas on your own practice project.
