> **Mission:** By the end you can open nested and context menus, check tabs, accordions, tooltips and pagination by their state and content, and drive a menu with the keyboard.

**Time:** about 20 minutes. **Needs:** `s07-actions-keyboard-mouse` and `s07-assertions-core`. **Practice page:** `/lab-menus.html` in the practice app.

## Hook

A tester clicks the Security tab. The tab turns blue, so the test passes. A user then writes: "I clicked Security and I still see my profile." The tab looked right, but the panel was wrong. A widget has two parts to check: its **state** (is it selected?) and its **content** (what does the user read?).

## Code you will see

| Code | Plain meaning |
|---|---|
| `locator.hover()` | move the mouse over the element |
| `click({ button: 'right' })` | right-click, which opens a context menu |
| `toHaveAttribute('aria-selected', 'true')` | the tab is marked as selected |
| `page.keyboard.press('ArrowDown')` | press one key |
| `toBeFocused()` | the keyboard focus is on this element |

## Concept 1: Navigation menus, hover menus and context menus

A **menu** is a list of choices that appears when you ask for it. Three kinds are in the lab:

- **Hover menu.** Move the mouse over **Products**. A menu opens with Laptops, Phones and Accessories. Hover over **Accessories**. A second, nested menu opens with Cables and Chargers.
- **Click menu.** The **Actions** button opens a menu with Rename, Duplicate and Archive. A click outside closes it.
- **Context menu.** A right-click inside the grey area opens Copy, Paste and Delete next to the pointer. Escape closes it.

What you will see after you choose Chargers:

```
menu-choice   You chose: Chargers
all menus     closed
```

The menus are **hidden**, not removed, when they are closed. So `toBeHidden()` works for "closed" and `toBeVisible()` works for "open".

```diagram
  hover Products ----> [ Laptops | Phones | Accessories ]
                                              |
  hover Accessories ------------------------> [ Cables | Chargers ]
```

> **Analogy:** A hover menu is a shop assistant who steps forward when you walk near. When you walk away, the assistant steps back.

> **Common mistake:** clicking an item that is not open yet. Hover first. Then check that the menu is visible. Then click.

{{exercise:s08-menus-widgets-submenu}}

In plain English: hover opens a menu. Check that it opened. Then choose an item.

## Concept 2: Tabs, accordion, tooltip and carousel

**Tabs.** Three tabs, Profile, Security and Billing, share one area. Only the panel of the selected tab shows. Each panel has its own text, for example `Security panel: your password and sign-in checks.`

**Accordion.** Each button, such as `What is a locator?`, opens or closes its own panel. The attribute `aria-expanded` says which. More than one panel can be open.

**Tooltip.** The **Help** button shows a small note `Saves your changes to the list.` when you hover it or focus it. The note has the role `tooltip`. It hides when you leave.

**Carousel.** One slide shows at a time. The text `Slide 1 of 3` tells you where you are. The buttons wrap around: Next on slide 3 goes to slide 1.

For every widget, check the **state** and the **content**:

| Widget | State to check | Content to check |
|---|---|---|
| Tabs | `aria-selected="true"` | text of the visible `tabpanel` |
| Accordion | `aria-expanded="true"` | text of the opened panel |
| Tooltip | role `tooltip` is visible | its text |
| Carousel | `Slide N of 3` | the slide's text |

> **Analogy:** A tab is a label on a folder. A blue label is not enough. You open the folder and read the page.

{{check:s08-menus-widgets-quiz:q2}}

In plain English: a widget can look right and still show wrong content. Check both.

## Debug mission: the green test that lies

A test for the tabs passes. Yet a user sees the wrong text. A planted bug hides in the page, and the test never notices. You will make the test strong enough to catch it.

{{exercise:s08-menus-widgets-debug}}

The cause: the test only read `aria-selected`. The bug left the Profile panel on screen. Reading the `tabpanel` text catches it.

## Concept 3: Expand and collapse, breadcrumbs, pagination and steps

**Breadcrumbs** show where you are: Home, Shop, Shoes. The last link has `aria-current="page"`.

**Pagination** has Previous, Next and numbered buttons. The text `Showing page 1 of 3` follows the page. The current button has `aria-current="page"`. Previous is disabled on page 1. Next is disabled on page 3. Use `{ exact: true }` for Previous and Next, because `Next` is also part of other names.

**Stepper.** Steps Details, Address and Review. The text reads `Step 1 of 3: Details`. The current step has `aria-current="step"`.

Two transient items also live here. A **toast** says `Settings saved.` and hides after about 3 seconds. A **progress bar** goes from 0 to 100 in steps of 10. The next lesson explains how to wait for such items.

What you will see after two clicks on Next:

```
pager-status   Showing page 3 of 3
Next button    disabled
```

{{check:s08-menus-widgets-quiz:q3}}

In plain English: these widgets tell you their state with attributes and with text. Read both.

## Concept 4: Keyboard navigation

Many users use only the keyboard. A good menu works without a mouse. The rules in this lab:

| Key | What it does |
|---|---|
| Down arrow | opens the menu and focuses the first item. Then moves down and wraps. |
| Right arrow on Accessories | opens the nested menu and focuses Cables |
| Left arrow or Escape | closes the nested menu and returns focus to Accessories |
| Enter | chooses the focused item |
| Tab | closes the menus |

Press a key with `page.keyboard.press('ArrowDown')`. Then check where the focus is with `toBeFocused()`. This is a real test of accessibility, not only of looks.

> **Analogy:** The keyboard is a lift with buttons. You press the button, then look at the floor number. Here the "floor" is the focused item.

{{check:s08-menus-widgets-quiz:q4}}

In plain English: press a key, then check which element has focus.

## Boss challenge: use the menu with the keyboard only

Open the menu with the keyboard, move into the nested menu, and choose Chargers. The starter does the first steps. You write the last three lines.

{{exercise:s08-menus-widgets-boss}}

## Check yourself

The end quiz has five questions.

> **Interview connection:** "How do you test a dropdown or hover menu?" A good answer: hover, then wait for the menu to be visible, then choose the item. Check the result on the page. Also test with the keyboard. Say that you check content, not only that a click happened.

## What you just unlocked

You can test the most common widgets, with the mouse and with the keyboard. Next you will meet harder elements: Shadow DOM, SVG and canvas.

> **Try this:** For more practice, open the lesson `s08-gaps-keyboard-forms-accordion`. It covers: An accordion with `aria-expanded`, tested with a real exercise.
