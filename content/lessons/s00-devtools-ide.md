> **Mission:** By the end you can open DevTools, name what each main tab shows, and use the evidence to find where a bug lives.

## Hook: the page that shows 0

A product page shows the price `0`. Is the server sending a wrong number, or is the page showing it wrongly? Guessing wastes hours. Your browser has a built-in x-ray called **DevTools** that answers in a minute. Testers use it every day.

**How this lesson is practised:** the academy cannot open DevTools for you, so the puzzles give you the evidence as text, exactly as DevTools would show it. In "Try it on your computer" boxes you can look at the real thing.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'Network'` (quotes) | Text |
| `404` (no quotes) | A number |
| `<button>Add</button>` | A piece of HTML. The tag name is between `<` and `>` |
| `// note` | A note for humans |

## Concept 1: opening DevTools and the four tabs

Press **F12** in your browser. Or right-click anywhere on a page and choose **Inspect**. On a Mac you can also press Cmd+Option+I.

A panel opens. Along its top you see tabs. Four matter most:

| Tab | What it shows |
|---|---|
| **Elements** | The structure of the page: its HTML tree |
| **Console** | Messages and errors. You can type small bits of JavaScript here |
| **Network** | Every request the page makes, with its status number and answer |
| **Application** | Stored things: cookies, local storage (called **Storage** in Firefox) |

> **Analogy:** A car mechanic lifts the bonnet. Elements is the engine layout. Console is the dashboard warning lights. Network is the fuel line. Application is the glove box.

> **Try it on your computer:** if your practice app is running, open `http://127.0.0.1:4320/login.html` and press F12. Click each of the four tabs once. You do not have to understand everything. You are only looking around.

{{exercise:s00-devtools-ide-which-tab}}

**In plain English:** Elements shows the structure, Console shows messages, Network shows requests, Application shows storage.

{{check:s00-devtools-ide-quiz:q1}}

## Concept 2: the DOM

When the browser loads the HTML, it builds a **tree** in memory. The tree is called the **DOM** (Document Object Model). Each heading, button and paragraph is a branch.

```diagram
   <body>
     |-- <h1>Blue mug</h1>
     |-- <p class="price">12.50</p>
     `-- <button id="add">Add to cart</button>
```

The Elements tab shows the **live** DOM. JavaScript can change it while you use the page: add items, change text, hide things. So the Elements tab may show more than the original HTML file.

> **Analogy:** The HTML file is the recipe. The DOM is the dish on the table right now. Someone may have added salt since.

Your Playwright tests will read and click this tree, so it is worth getting comfortable with it. In the Elements tab you can even double-click a text and change it. It only changes your copy in the browser. Refresh and it is gone.

{{exercise:s00-devtools-ide-read-dom}}

> **Common mistake:** trusting "View page source" as the current page. Source shows the first HTML. The Elements tab shows the live DOM.

**In plain English:** the DOM is the live tree of the page, and the Elements tab shows it.

{{check:s00-devtools-ide-quiz:q3}}

## Concept 3: Network and Console as detective tools

The **Network** tab lists each request. Click one to see its headers, its status, and the answer the server sent. Red rows are failures.

The **Console** shows messages. Errors in red say what broke and in which file.

You use them together. First ask: did the server answer? (Network.) Was the answer right? (Network, response.) Did the page show it correctly? (Elements.) Did the code report an error? (Console.)

Here is a mystery to practise this thinking.

{{exercise:s00-devtools-ide-evidence-debug}}

{{check:s00-devtools-ide-quiz:q2}}

**In plain English:** Network tells you what the server said. Elements tells you what the page shows. Compare the two.

## Boss challenge

Read a Network tab list and write a short bug report: the failing status, the tab, and the path.

{{exercise:s00-devtools-ide-boss}}

## Check yourself

The quiz asks about the cookie location, and about HTML that changes after loading.

> **Interview connection:** "A page shows wrong data. How do you find out whether the bug is in the frontend or the backend?" A good answer: open the Network tab, compare the response body with what the page shows. If the response is already wrong, the backend or data is at fault. If it is right, the frontend is.

## What you just unlocked

You can open DevTools and use four tabs as evidence. Next: **your editor, VS Code**, where you will write all your code.
