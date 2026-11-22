> **Mission:** By the end you can open the browser DevTools and read the Elements, Console, Network and Application views, explain what the DOM is and why it changes, and work comfortably in VS Code with an integrated terminal.

## Hook: the invisible button

A tester reports: "The Pay button is not there!" A developer opens the page: it is there. Who is right? Both. The button is created by JavaScript only after a request finishes, and on the tester's slow connection it never arrived. The developers found the truth in one minute with **DevTools**, the X-ray machine built into every browser. This lesson gives you that X-ray, plus a good workshop (your editor) to work in.

Some exercises here fetch the real practice app and read its HTML and API, the same evidence you would find in DevTools.

## Concept 1: the DOM, the page as a living tree

When a browser receives HTML text, it builds a tree of objects in memory: the **DOM** (Document Object Model). Each tag becomes a **node** (an element) with attributes, text and children.

```diagram
 HTML text                       DOM tree in memory
 <form id="login-form">          form#login-form
   <input id="email">      -->     |-- input#email
   <input id="password">           |-- input#password
   <button>Login</button>          `-- button  "Login"
 </form>
```

> **Analogy:** HTML is the **recipe card**; the DOM is the **dish on the table**. Once served, a waiter (JavaScript) can add a garnish, remove a bowl or change a label. The recipe card stays the same, but the dish is different.

This is the key to many beginner puzzles: "view source" shows the original text, **Elements** shows the **live** tree after JavaScript has changed it. A button that appears after 2 seconds exists in the DOM only after those 2 seconds. Your Playwright tests will always talk to the live DOM, and they will have to wait for it correctly.

Elements are found by their **id** (should be unique), their classes, their role and visible text, or their position. Finding them well is the whole of Stage 7.

{{exercise:s00-devtools-ide-ids}}

{{exercise:s00-devtools-ide-count-debug}}

## Concept 2: the DevTools tabs

Open DevTools with **F12** (or `Ctrl+Shift+I`; on macOS `Cmd+Option+I`), or right-click an element and choose **Inspect**. In Chrome and Edge:

| Tab | What it shows | Typical question it answers |
|---|---|---|
| **Elements** | the live DOM and the CSS of each element | "Does this button exist? What is its id/text/style?" |
| **Console** | messages from the page, and a prompt to run JavaScript | "Is there a JavaScript error? What is `document.title`?" |
| **Network** | every request with status, size, timing, headers, body | "Did the API call fail? Which file is slow or 404?" |
| **Application** (Storage in Firefox) | cookies, local storage, session storage | "Am I logged in? What token is stored?" |
| **Sources** | the JavaScript files, with breakpoints | "Where does this code run, step by step?" |

> **Try this:** When you run the academy locally, the practice app is at `http://127.0.0.1:4320/login.html`. Open it, press F12, go to the Network tab, reload (F5) and look: the HTML, then `style.css`, then `login.js`, all with status 200. Then open the Console and type `document.title` (it answers `Sign in`).

In the Console, red text is an error and the file and line number tell you where. A cheap trick when learning: right-click an element, **Inspect**, and read its attributes: they are exactly what you will use in a locator.

Look at a Network list as a table you can analyse in code:

{{exercise:s00-devtools-ide-network}}

{{check:s00-devtools-ide-quiz:q2}}

{{check:s00-devtools-ide-quiz:q3}}

> **Common mistake:** Testing against view-source. If the page builds its list with JavaScript, the HTML text you see in view-source is empty. Use Elements.

## Concept 3: your editor, VS Code

An **IDE** (Integrated Development Environment) or code editor is where you write code. **Visual Studio Code** (VS Code) is the common choice for Playwright work. Habits that save hours:

1. **Open the folder**, not a single file (File, Open Folder). The folder is your project root, and the terminal, search and Git all start from it.
2. **Integrated terminal:** Terminal menu, New Terminal (or `` Ctrl+` ``). It begins in the project folder and shares your PATH.
3. **Quick open a file:** `Ctrl+P` (macOS `Cmd+P`) and type part of a name.
4. **Command palette:** `Ctrl+Shift+P` finds every command by name. Forgot a shortcut? Search here.
5. **Search the whole project:** `Ctrl+Shift+F`. **Rename a symbol safely:** F2.
6. **Problems panel** shows errors and warnings; red squiggles under code are the editor's early warnings (in TypeScript they matter a lot).
7. **Debugger:** click left of a line number to set a breakpoint; the debugger can pause there and show you variable values. You will use this in the debugging lesson.
8. **Source control** panel shows what changed since the last Git commit (more in Stage 5).
9. **Extensions** add features. On a managed computer install only approved ones. The official *Playwright Test for VS Code* extension is the one you will eventually want; the academy itself does not require any extension.
10. Turn on **Auto Save** and format-on-save (Settings) to avoid "I forgot to save" mysteries. Many failed runs are simply unsaved files.

> **Common mistake:** Editing one copy of a file and running another (two folders with the same project). Look at the path in the editor tab and in the terminal prompt.

{{check:s00-devtools-ide-quiz:q4}}

## Boss challenge

Gather real evidence from the running practice app, the way you would with DevTools: read the login page's structure and call its products API, then report the facts. No step-by-step instructions this time.

{{exercise:s00-devtools-ide-boss}}

## Check yourself

Quiz time: which tab answers which question, and why does source differ from Elements?

## Interview connection

> **Interview connection:** "A test cannot find a button that you can see in the browser. How do you investigate?" A good answer: open DevTools Elements to confirm the element exists in the live DOM and read its attributes and role, check whether it is inside an iframe or shadow DOM, look at the Network and Console for failed requests or errors, check timing (does it appear late?), then write a robust locator and wait on a condition rather than a fixed sleep.

## What you just unlocked

You can read the DOM, use four DevTools tabs and work efficiently in VS Code. That completes **Stage 0**: computer, terminal, web and tools. Stage 1 starts with Node.js, the engine that will run all your test code.
