> **Mission:** By the end you can reach a button inside a frame. You can also reach a frame inside a frame and a frame that appears late. You can find out when you used the wrong frame.

**Time:** about 18 minutes. **Needs:** `s08-dropdowns-autocomplete`. **Practice page:** the Frames lab at `/lab-frames.html`.

## Hook

A test clicks `Save nickname`. It waits 30 seconds and then fails: "element not found". You can see the button on the screen. It is there, but it lives inside a small page that sits inside the main page. The test looked in the wrong place. This lesson shows you where to look.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.frameLocator('iframe[title="Profile frame"]')` | point at the frame with this title |
| `frame.getByLabel('Nickname')` | find a box inside that frame |
| `frameA.frameLocator(...)` | go one level deeper, into a frame inside the frame |
| `expect(x).toHaveText('')` | check that an element is empty |

Each test starts with:

```js
await page.goto('/lab-frames.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Main frame and child frames

An **iframe** is a small web page shown inside another web page. The outer page is the **main frame**. The inner page is a **child frame**. A child frame has its own buttons, its own text and its own address.

The lab has a main page button and a profile form in a child frame:

```diagram
  +--------------------------------------------+
  | Main page (main frame)                     |
  |   [Main page button]                       |
  |   +--------------------------------------+ |
  |   | iframe "Profile frame" (child frame) | |
  |   |   Nickname: [______] [Save nickname] | |
  |   +--------------------------------------+ |
  +--------------------------------------------+
```

A locator made from `page` looks only in the main frame. So `page.getByLabel('Nickname')` finds nothing. You first point at the frame with `frameLocator`:

```js
const profile = page.frameLocator('iframe[title="Profile frame"]');
await profile.getByLabel('Nickname').fill('Sam');
await profile.getByRole('button', { name: 'Save nickname' }).click();
await expect(profile.getByTestId('save-result')).toHaveText('Saved nickname: Sam');
```

`iframe[title="Profile frame"]` is a CSS selector. It means: the `iframe` tag whose `title` is `Profile frame`. A `frameLocator` is lazy. It waits for the frame when you use it, like every locator.

> **Analogy:** A frame is a TV screen inside a room. If you look for the remote in the room, you will not find the remote that is shown on the TV screen.

> **Common mistake:** doing the checks on `page` after you filled the box in the frame. The result text is inside the frame too. Use `profile.getByTestId(...)`.

{{exercise:s08-frames-iframes-profile-form}}

In plain English: point a `frameLocator` at the frame, then use it as you use `page`.

## Concept 2: Nested frames and the wrong frame

A frame can hold another frame. The lab has an **outer frame** that holds an **inner frame**. Chain two `frameLocator` calls. The second call looks inside the first:

```js
const inner = page
  .frameLocator('iframe[title="Outer frame"]')
  .frameLocator('iframe[title="Inner frame"]');
await inner.getByRole('button', { name: 'Reveal secret' }).click();
await expect(inner.getByTestId('secret-result')).toHaveText('Secret code: 4242');
```

The lab also has two frames, `Frame A` and `Frame B`. Both have a button named `Send`. They are different buttons. If you click `Send` in Frame B:

```text
Frame B:  Sent from frame B
Frame A:  (empty)
Main:     Last message: sent from frame B
```

**Diagnose the wrong frame.** Look at the error message first. If it says a locator waited and found nothing, ask: "Is this element inside a frame?" Open the page and look for a box around the element. In the browser tools, the element is inside an `iframe`. Also ask: "Which frame?" Two frames can have the same button names, so use the frame title.

```diagram
  Error: waiting for getByRole('button', { name: 'Send' })
     |
     v
  Is the button in an iframe?  yes -> use page.frameLocator(...)
  Many frames, same button?    yes -> pick the frame by its title
```

> **Analogy:** Two apartments can both have a door called "kitchen". You must name the apartment first.

{{check:s08-frames-iframes-quiz:q2}}

In plain English: chain `frameLocator` for deeper frames, and name the frame by its title.

## Concept 3: Frames that appear late, and frames from other websites

On the lab, the `Late frame` is added about 800 milliseconds after the page is ready. At first the page says `The late frame is not here yet.` Later it says `The late frame has arrived.`

You do not need to sleep. A frame locator waits for the iframe to exist, just like any locator:

```js
const late = page.frameLocator('iframe[title="Late frame"]');
await late.getByRole('button', { name: 'Say hello' }).click();
await expect(late.getByTestId('hello-result')).toHaveText('Hello from the late frame');
```

**Cross-origin frames.** An **origin** is the website address: its scheme, name and port. A frame from a different origin is **cross-origin**. The browser stops the page and the frame from reading each other. This protects users.

Playwright is not the page. It controls the browser from outside, so it can still reach into such frames. This lab has no cross-origin frame, because the practice app must work offline. So this part is only explained here, and you do not practise it.

> **Common mistake:** adding `waitForTimeout(1000)` before a frame action. A locator already waits. A fixed sleep is slow and still fails on a slow machine.

{{check:s08-frames-iframes-quiz:q4}}

In plain English: trust the locator to wait. Never sleep for a frame.

## Debug mission

A test clicks `Send` in Frame B and times out. The button is not in the main page. Fix the click, then add the checks for Frame A and the log.

{{exercise:s08-frames-iframes-debug-wrong-frame}}

The cause: a locator made from `page` looks only in the main frame. The button is in a child frame, so the test must use a frame locator.

## Boss challenge

Reach the secret in the frame inside a frame. Your check must fail on a broken copy that shows the wrong secret. The late frame is done for you.

{{exercise:s08-frames-iframes-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-frames-iframes-quiz:q1}}

> **Interview connection:** "How do you handle iframes in Playwright?" A good answer says: use `frameLocator` to point at the frame, chain it for nested frames, and use normal locators after it. It also says a locator waits for a late frame, and that you read the error to see if the element is in a frame.

## What you just unlocked

You can work in frames and find out when you looked in the wrong one. Next you will handle dialogs, modals and new tabs.

> **Try this:** For more practice, open the lesson `s08-gaps-tables-download-frames`. It covers: How to wait for a frame that goes away (a detached frame).
