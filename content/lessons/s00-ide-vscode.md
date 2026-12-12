> **Mission:** By the end you can open a project in VS Code, find the main parts of the window, and follow the normal edit, save, run routine.

## Hook: the notebook that runs

Imagine a notebook where every sentence you write can come alive. That is a code editor. You write instructions, and with one command the computer follows them. **VS Code** (Visual Studio Code) is the editor most testers and developers use. It is free, and this lesson shows you around.

**How this lesson is practised:** the academy cannot open VS Code for you. So you answer small puzzles. You can also follow along in your own copy if it is installed.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'folder'` (quotes) | Text |
| `[ 'a', 'b' ]` | A list. The order of the items matters |
| `// note` | A note for humans |

## Concept 1: editor and IDE

A **text editor** lets you write plain text. An **IDE** (Integrated Development Environment) is an editor with extra tools built in: a file list, a terminal, error hints and more. VS Code sits in between: it starts as a light editor, and you can add tools to it.

The window has a few main areas:

```diagram
 +--------+-----------------------------+
 | Explor |  tabs:  app.js   notes.md   |
 | er     |-----------------------------+
 | files  |                             |
 | and    |   editor area: your code    |
 | folders|                             |
 |        |-----------------------------+
 |        |  terminal (opens at bottom) |
 +--------+-----------------------------+
```

- **Explorer** (left): the files and folders of your project.
- **Editor area**: where you type. Each open file has a tab.
- **Terminal**: opens at the bottom. Menu **Terminal**, then **New Terminal**.

> **Analogy:** The Explorer is the table of contents. The editor is the page you write on. The terminal is the phone you use to ask the computer to do things.

**Always open the whole folder.** Use the menu **File**, then **Open Folder**. Then the Explorer shows every file, and the terminal starts in the right place.

{{exercise:s00-ide-vscode-open-folder}}

**In plain English:** open the project folder, and use the Explorer, the editor and the terminal.

{{check:s00-ide-vscode-quiz:q1}}

## Concept 2: helpful signs and shortcuts

VS Code gives you small signs that save time.

| Sign | Meaning |
|---|---|
| A dot on the file tab | Unsaved changes. Save with Ctrl+S (Cmd+S on a Mac) |
| Red wavy underline | Something looks wrong. Hover to read why |
| Colours in the code | Different kinds of words get different colours (syntax highlighting) |

Three shortcuts to remember (Windows and Linux, on a Mac use Cmd instead of Ctrl):

- **Ctrl+S**: save the file.
- **Ctrl+P**: open a file by typing a part of its name.
- **Ctrl+Shift+P**: the **Command Palette**, a search box for every command.

{{exercise:s00-ide-vscode-palette}}

> **Common mistake:** running a file before saving it. The terminal runs the version on the disk, not the one on your screen. Look for the dot on the tab.

Here is a mystery based on exactly that.

{{exercise:s00-ide-vscode-unsaved-debug}}

{{check:s00-ide-vscode-quiz:q2}}

**In plain English:** a dot means "not saved". Ctrl+S fixes it.

## Concept 3: the daily routine and local security rules

Your day in VS Code will look like this:

1. Open the project folder.
2. Open a terminal.
3. Open a file and edit it.
4. Save.
5. Run something in the terminal.
6. Read the result and repeat.

**Extensions** add features, for example a test runner panel. They are programs from other people. On a managed computer, install only extensions that are allowed or approved. If you are not sure, ask first.

{{check:s00-ide-vscode-quiz:q4}}

## Boss challenge

Put the steps of a normal coding session in the right order. Two are swapped.

{{exercise:s00-ide-vscode-boss}}

## Check yourself

The quiz asks about the red wavy underline and what the Explorer is.

> **Interview connection:** "What editor do you use, and how do you work in it?" A good answer names a few real habits: opening the project folder, using the integrated terminal, using shortcuts such as the Command Palette, and reading the error underlines.

## What you just unlocked

You know your way around VS Code, and with it, the whole of Stage 0. Next, Stage 1: **Node.js**. You will meet the program that runs JavaScript on your computer.
