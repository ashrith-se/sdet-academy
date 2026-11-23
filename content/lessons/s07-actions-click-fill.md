> **Mission:** By the end you can click, double-click and right-click an element, type into a box, and press the Enter key with Playwright.

**Time:** about 15 minutes. **Needs:** the lesson "Locators: find elements like a user".

## Hook

A teammate wrote a test for the "Double-click me" button. The test runs with no error. But the counter on the page never goes up. The test pressed the button once. The page wanted two quick presses.

Many test bugs are small like this. You did one action, but the user did another. This lesson shows the right action for each job.

## Code you will see

| You see | It means |
|---|---|
| `await` | "Wait until this step is done before the next line." Put it before every Playwright call. |
| `'text'` | Text goes in quotes. |
| `{ button: 'right' }` | A small list of options. It goes inside the brackets of a call. |
| `// 👉 YOUR TURN` | The one spot in the starter code that you change. |

## Concept 1: click, double-click and right-click

Open the practice page `/actions.html`. It has a button called **Double-click me**. Next to it is the text `Double clicks: 0`. Press the button twice, fast. The text changes to `Double clicks: 1`.

Here is how you do that in a test:

```js
const button = page.getByRole('button', { name: 'Double-click me' });
await button.dblclick();
```

An **action** is a step that a user does, such as a click or typing. Playwright has one method for each action.

```diagram
 What the user does         Playwright method
 -------------------------  --------------------------------
 presses once               click()
 presses twice, fast        dblclick()
 presses the right button   click({ button: 'right' })
```

The right-click has no method of its own. You give `click` an **option**. An option is an extra setting inside `{ }`.

After the right-click on **Right-click me**, the page shows `Right-clicked`.

> **Analogy:** A door has a push side and a handle. You must use the right move for the door. Pushing a pull-door does nothing, and it does not tell you why.

> **Common mistake:** Using `click()` when the page listens for a double-click. The test does not fail on the click. It fails later, when you check the result.

In plain English: pick the Playwright method that matches what the user really does.

{{check:s07-actions-click-fill-quiz:q1}}

{{check:s07-actions-click-fill-quiz:q2}}

### Quick win

Match each job to its method name. Change one word and press Run.

{{exercise:s07-actions-click-fill-quickwin}}

## Concept 2: fill, clear and type

Open `/actions.html`. Find the box with the label **Type here**. You can put text into it like this:

```js
const box = page.getByLabel('Type here');
await box.fill('hello');
```

After this, the box holds `hello`. `fill` first removes any old text. Then it puts in the new text, all at once.

Three related calls:

| Call | What it does | Box after it |
|---|---|---|
| `fill('hello')` | replaces everything | `hello` |
| `clear()` | removes everything | empty |
| `pressSequentially('hi')` | types one key after another | old text plus `hi` |

Use `fill` for most tests. It is fast and safe. Use `pressSequentially` when the page reacts to each key, for example a search box that suggests words as you type.

> **Analogy:** `fill` is like pasting a whole sentence. `pressSequentially` is like typing it letter by letter.

In plain English: `fill` replaces the text in one step. `pressSequentially` types key by key.

{{check:s07-actions-click-fill-quiz:q3}}

## Concept 3: press a key

Some pages react to a key, such as Enter. On the Actions lab, press Enter in the **Type here** box. The page shows `Sent: hello` when the box holds `hello`.

```js
await box.fill('hello');
await box.press('Enter');
```

The order matters. The page reads the box at the moment you press Enter. Text that arrives later is too late.

```diagram
  fill('hello')  ->  press('Enter')  ->  page shows "Sent: hello"
  press('Enter') ->  fill('hello')   ->  page shows "Sent: "   (too late)
```

`press` takes a key name. Names are written like `'Enter'`, `'Tab'`, `'Escape'` and `'ArrowDown'`.

In plain English: do the steps in the same order that a person would.

{{check:s07-actions-click-fill-quiz:q4}}

## Debug mission

The helper `sendMessage` sends an empty message. Read the code and find out why.

{{exercise:s07-actions-click-fill-debug}}

The reason: the Enter key was pressed before the text was in the box. Each line works. The order is wrong.

## Mini boss

Do three tricks in one go. Double-click, right-click, then type and send a message. The first trick is done for you.

{{exercise:s07-actions-click-fill-boss}}

## Check yourself

{{check:s07-actions-click-fill-quiz:q5}}

> **Interview connection:** "What is the difference between `fill` and `pressSequentially`?" A good answer: `fill` sets the value at once and is the default choice. `pressSequentially` sends one key event per letter, so use it when the page reacts to each key.

## What you just unlocked

You can now do the four most common user actions in a test. Next you will work with check boxes, drop-down lists, hover and focus.
