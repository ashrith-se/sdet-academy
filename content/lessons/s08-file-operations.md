> **Mission:** By the end you can upload files, check the rules for type and size, download a file and read its real content, and drop files on a drop zone.

**Time:** about 20 minutes. **Needs:** `s08-dropdowns-autocomplete` and `s07-actions-files-values`. **Practice page:** the Files lab at `/lab-files.html`.

## Hook

A report page has a download link. The test clicks it and checks that the file is named `report.csv`. It passes. A week later users complain that the file is empty. The name was right, and the content was missing. This lesson shows how to read the real content of a download.

## Code you will see

| Code | Plain meaning |
|---|---|
| `input.setInputFiles({ name, mimeType, buffer })` | give a file to a file input |
| `page.waitForEvent('download')` | wait for a download to start |
| `download.suggestedFilename()` | the file name the browser would use |
| `download.path()` | where Playwright saved the download |
| `readFileSync(path, 'utf8')` | read a file as text |

A **buffer** is the content of a file held in memory. `Buffer.from('abc')` makes a file with 3 bytes. A **byte** is one unit of file size. One plain letter is one byte.

Each test starts with:

```js
await page.goto('/lab-files.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Upload one file or many

A **file input** is the control that lets a user choose a file from the disk. In a test you do not open the disk window. You give the file directly. You can even build the file in memory, so no file is needed on your disk:

```js
await page.getByLabel('Choose one file').setInputFiles({
  name: 'notes.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from('a'.repeat(100)),
});
await expect(page.getByTestId('single-list')).toHaveText('notes.txt (100 bytes)');
```

The page lists the accepted file as `name (N bytes)`. A new choice replaces the old list.

For many files, use the input `Choose several files`. Pass a list of files. The page lists the valid ones in order.

The page may also open a **file chooser**: the system window. You can catch it when a button opens it:

```js
const chooserPromise = page.waitForEvent('filechooser');
await page.getByLabel('Choose one file').click();
const chooser = await chooserPromise;
await chooser.setFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
```

The lab inputs are real file inputs, so both ways work. Use `setInputFiles` when you can. Use the chooser when only a button opens the window.

> **Analogy:** `setInputFiles` hands the file straight to the clerk. The chooser is the clerk asking "which file?" and you hand it over when asked.

> **Common mistake:** waiting for the chooser after the click. Like popups, you save the promise first, then click.

{{exercise:s08-file-operations-upload-one}}

In plain English: give the input a file made in memory, then read what the page listed.

## Concept 2: Type and size rules, and failure cases

The single input accepts `.txt`, `.csv` and `.png`. Each file may have up to 20 KB. Here 20480 bytes is allowed, and 20481 is too big.

```text
too-big.txt (20481 bytes) -> too-big.txt: file is too large. The limit is 20 KB.
virus.exe                 -> virus.exe: file type not allowed. Use .txt, .csv or .png.
```

Errors appear in their own box (`single-error` or `multi-error`). The accepted list stays separate. So a good test of a bad file checks two things:

1. the error text is exact, and
2. the accepted list has no items.

```js
await page.getByLabel('Choose several files').setInputFiles({
  name: 'virus.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('x'),
});
await expect(page.getByTestId('multi-error')).toHaveText('virus.exe: file type not allowed. Use .txt, .csv or .png.');
await expect(page.getByTestId('multi-list').getByRole('listitem')).toHaveCount(0);
```

Test the edge of a limit on both sides: the biggest allowed file, and one byte more.

Note: the `accept` attribute only helps the person. A test with `setInputFiles` skips it. So the page must check the type again itself. That is the check you test here.

> **Analogy:** The size limit is a bridge sign: "up to 20 tons". You test one truck at 20 tons and one at 20 tons plus a bit.

{{check:s08-file-operations-quiz:q2}}

In plain English: test good and bad files. Check the error box and the accepted list.

## Concept 3: Downloads and drag and drop

A **download** starts when you click a link or button that sends a file. Wait for the event before the click, then read the file:

```js
const downloadPromise = page.waitForEvent('download');
await page.getByRole('link', { name: 'Download report (CSV)' }).click();
const download = await downloadPromise;
expect(download.suggestedFilename()).toBe('report.csv');
const content = readFileSync(await download.path(), 'utf8');
expect(content).toBe('id,name,score\n1,Ada,90\n2,Ben,85\n3,Cy,77\n');
```

`\n` means a new line. Check the content, not only the name. A broken page can send the right name and an empty file.

**Cleanup.** Playwright saves a download in a temporary place and removes it when the context closes. Your test does not need to delete anything. Do not write the file into your project, or you must clean it up yourself.

**Drag and drop.** The drop zone listens to the `drop` event. A test cannot drag a file from the desktop. Instead it sends the event with a `DataTransfer` that holds files:

```js
const dataTransfer = await page.evaluateHandle(() => {
  const t = new DataTransfer();
  t.items.add(new File(['x'], 'dropped.txt', { type: 'text/plain' }));
  return t;
});
await page.getByTestId('drop-zone').dispatchEvent('drop', { dataTransfer });
await expect(page.getByTestId('drop-result')).toHaveText('Dropped: dropped.txt');
```

The lab shows `Dropped: dropped.txt, second.csv` when two files are dropped.

> **Common mistake:** checking only the file name of a download. A name proves nothing about the content.

{{check:s08-file-operations-quiz:q4}}

In plain English: wait for the download, read its text, and check the real content.

## Debug mission

A test uploads `virus.exe` and looks for the error text in the list of accepted files. The list is empty. Find the right box and fix the check.

{{exercise:s08-file-operations-debug-exe}}

The cause: the error text has its own box. The list shows only accepted files, so it was empty.

## Boss challenge

Write the CSV download part. Your test must fail on a copy of the page that sends an empty file.

{{exercise:s08-file-operations-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-file-operations-quiz:q1}}

> **Interview connection:** "How do you test a file download?" A good answer says: wait for the download event before the click, check the suggested name, read the saved file and check the content. For upload, use `setInputFiles`, and test the type and size rules, including the exact limit.

## What you just unlocked

You can upload, download and drop files, and check the real content. Stage 8 continues with tables, menus and more widgets in later lessons.

> **Try this:** For more practice, open the lesson `s08-gaps-tables-download-frames`. It covers: Saving a download with `saveAs()` and removing the files you create.
