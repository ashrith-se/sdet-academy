> **Mission:** By the end you can pick an option in a native list, a custom list and a search box, and check that the page really stored your choice.

**Time:** about 18 minutes. **Needs:** `s07-actions-form-controls`, `s07-assertions-core` and `s07-sync-autowaiting`. **Practice page:** the Dropdowns lab at `/lab-dropdowns.html`. Open it in your own browser first and click around.

## Hook

A teammate writes a test for the fruit list. It clicks `Banana` and passes. A week later a bug ships: the page shows `Banana` but saves the wrong fruit. The test never looked at the saved value. In this lesson you learn to pick an option and then check what the page really kept.

## Code you will see

| Code | Plain meaning |
|---|---|
| `page.getByLabel('Size')` | find the box that has the label `Size` |
| `select.selectOption('banana')` | choose the option whose value is `banana` |
| `expect(x).toHaveValue('m')` | check the value of a box |
| `expect(x).toHaveText('...')` | check the text of an element |
| `expect(x).toHaveCount(3)` | check how many elements match |

Every test starts the same way. It opens the page and waits until the page has set `data-lab-ready="true"` on the body. That means the page has finished loading its scripts:

```js
await page.goto('/lab-dropdowns.html');
await page.locator('body[data-lab-ready="true"]').waitFor({ state: 'attached' });
```

## Concept 1: Native select lists

A **native select** is the plain list that the browser draws for the HTML tag `select`. Each choice is an `option`. An option has a **label** (the text you see) and a **value** (the text the page stores).

On the Dropdowns lab, the fruit list shows `Apple`, `Banana` and `Dragon fruit`. The value of `Banana` is `banana`. After you pick it, the page shows this text:

```text
You picked: Banana (value: banana)
```

```js
const fruit = page.getByLabel('Favourite fruit');
await fruit.selectOption('banana');                       // by value
await expect(fruit).toHaveValue('banana');
```

You can choose an option in three ways:

```diagram
  selectOption('banana')              by value (the stored text)
  selectOption({ label: 'Banana' })   by label (the text you see)
  selectOption({ index: 2 })          by position (first option is 0)
```

Some details to know:

- **Placeholder:** the first option `Choose a fruit` is disabled. It only shows a hint. You cannot pick it.
- **Disabled option:** `Cherry (sold out)` cannot be picked. Playwright waits and then fails if you try.
- **Default value:** the `Size` list starts on `Medium`. Check it with `toHaveValue('m')`.
- **Multiple list:** the `Toppings` list lets you pick many. Pass a list: `selectOption(['cheese', 'onions'])`.
- **Duplicate labels:** `Home town` has two options called `Springfield`. Their values are `springfield-il` and `springfield-mo`. Choose by value or index, not by label.
- **Dynamic options:** the button `Add a new flavour` adds an option while the page runs. Click it, then check the new option with `toHaveCount` or `toHaveText`.

> **Analogy:** An option is like a menu in a restaurant. The label is the name on the menu. The value is the number the waiter writes on the order. Two dishes can have the same name, but the numbers are different.

> **Common mistake:** checking only the label you clicked. A bug can show the right label and store the wrong value. Always check the value or the result text too.

{{exercise:s08-dropdowns-autocomplete-pick-fruit}}

In plain English: pick by value, then check the value and the text the page shows.

## Concept 2: A custom dropdown

A **custom dropdown** is built by the page author from normal elements. It is not a real `select` tag. The Colour control on the lab is one. It has a button and a hidden list.

You cannot use `selectOption` here. You do what a person does: open it, then click an option.

```js
await page.getByRole('combobox', { name: 'Colour' }).click();
await page.getByRole('option', { name: 'Green' }).click();
await expect(page.getByTestId('colour-result')).toHaveText('Colour: Green (value: green)');
```

A **combobox** is a control that opens a list of choices. An **option** is one choice in that list. The list is hidden until you open it, so a locator for `Green` finds nothing before the click.

You can also check the state of the control. The button has `aria-expanded` set to `true` while the list is open. The chosen option gets `aria-selected` set to `true`:

```js
await expect(page.getByRole('combobox', { name: 'Colour' })).toHaveAttribute('aria-expanded', 'false');
await expect(page.getByRole('option', { name: 'Green' })).toHaveAttribute('aria-selected', 'true');
```

> **Analogy:** A custom dropdown is a drawer. You must open the drawer before you can pick a sock.

{{check:s08-dropdowns-autocomplete-quiz:q2}}

In plain English: open the list with a click, click the option, then check the result text.

## Concept 3: Search boxes and linked lists

An **autocomplete** is a text box that shows suggestions while you type. On the lab, type `ber` in `Search for a city`. The page asks the server. About 150 milliseconds later it shows three suggestions:

```text
Berlin
Bern
Bergen
3 suggestions
```

The answer is **async**: it comes later, not at once. So a test must wait. Web-first checks wait for you:

```js
const options = page.getByRole('listbox', { name: 'City suggestions' }).getByRole('option');
await page.getByRole('combobox', { name: 'Search for a city' }).fill('ber');
await expect(options).toHaveCount(3);
await expect(options).toHaveText(['Berlin', 'Bern', 'Bergen']);
```

Check the names, not only that a list appeared. A list of five wrong cities would still look like a list.

**Linked lists** (also called cascading lists) depend on each other. On the lab, `Destination` is disabled until you choose a `Country`. Then it loads that country's towns. Changing the country resets the destination.

```diagram
  Country: [Germany]  -->  Destination: loads Berlin, Hamburg, Munich
  Country: [Canada ]  -->  Destination resets, then loads new towns
```

> **Common mistake:** counting the options right after typing. The count is 0 for a moment. Use `toHaveCount`, which waits and looks again.

> **Analogy:** Typing in a search box is like asking a librarian. The answer takes a moment, and you wait at the desk.

{{check:s08-dropdowns-autocomplete-quiz:q4}}

In plain English: type, wait with a web-first check, then check the names you expect.

## Debug mission

A test types `ber` and counts the suggestions. It fails with a count of 0, but you can see the cities when you try it by hand. Find the cause and fix it.

{{exercise:s08-dropdowns-autocomplete-debug-suggestions}}

The cause: `count()` reads the number once. The server had not answered yet. A web-first check keeps looking until the answer is there or the time runs out.

## Boss challenge

Write the search part of a trip planner test. The linked lists and the custom list are already done. Your checks must also fail on a broken copy of the page that ignores what you type.

{{exercise:s08-dropdowns-autocomplete-boss}}

## Check yourself

The end quiz has five questions.

{{check:s08-dropdowns-autocomplete-quiz:q1}}

> **Interview connection:** "How do you test a dropdown?" A good answer names the kinds: native `select` with `selectOption`, and custom lists with click on the control and then the option. It says you check the stored value and not only the label. For autocomplete, you wait with web-first assertions and check the list contents.

## What you just unlocked

You can drive native lists, custom lists, search boxes and linked lists, and you check the real value. Next you will work with dates and calendars.
