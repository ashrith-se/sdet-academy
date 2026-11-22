> **Mission:** By the end you can name Node's built-in modules, use `path` and `fs` in a small script, and explain what the error `ENOENT` means.

## Hook: Dana's missing file

Dana runs a script and gets `ENOENT: no such file or directory`. The file is right there in her project! She looks again. The script wants `todo.text`, and the file is called `todo.txt`. One letter. Node did exactly what it was told. Built-in modules, the subject of this lesson, make this kind of work easy.

## Code you will see

| What it looks like | What it means |
|---|---|
| `import path from 'node:path';` | "Bring the path tool into this file" |
| `path.join('a', 'b')` | Use the `join` tool from `path` |
| `const x = ...;` | Make a labelled box called `x` |
| `// note` | A note for humans |

## Concept 1: built-in modules

Node comes with a toolbox of **built-in modules**. You bring one in with `import` and a name that starts with `node:`.

| Module | What it is for |
|---|---|
| `node:path` | Build and split file paths |
| `node:fs` | Read and write files (fs means file system) |
| `node:os` | Facts about the computer |
| `node:http` | Make or call web servers |
| `node:test`, `node:assert` | Run tests and check results (the academy's hidden checks use these) |

> **Analogy:** Built-in modules are the drawers in a kitchen that came with it. You do not buy them, you just open the drawer.

Packages from npm are different. Somebody else wrote them, you install them first, and they live in a folder called `node_modules`. You meet them soon.

{{exercise:s01-node-modules-async-which-module}}

**In plain English:** built-in modules are Node's own toolbox. Import them with `node:`.

{{check:s01-node-modules-async-quiz:q1}}

## Concept 2: the path module

You learned that paths differ between Windows and macOS. The `path` module takes care of that.

```js
import path from 'node:path';

path.join('reports', '2024', 'a.json');   // reports/2024/a.json  (Windows: reports\2024\a.json)
path.extname('settings.json');            // .json
path.basename('/home/sam/notes.txt');     // notes.txt
```

Never glue paths with `+ '/' +`. The `path` tool knows `..`, separators and the rules of each system.

> **Analogy:** `path` is a translator who knows how every system writes its addresses.

{{exercise:s01-node-modules-async-extension}}

**In plain English:** `path.join` builds paths, `path.extname` finds the ending.

{{check:s01-node-modules-async-quiz:q3}}

## Concept 3: the fs module and ENOENT

`fs` reads and writes files. Reading a text file looks like this:

```js
import { readFileSync } from 'node:fs';

const text = readFileSync('notes/todo.txt', 'utf8');
console.log(text);
```

The word `'utf8'` says "give me the text, not raw bytes". If the file does not exist you get:

```
Error: ENOENT: no such file or directory, open 'notes/todo.text'
```

`ENOENT` is short for "error, no entry". It nearly always means one of three things: a spelling mistake, a wrong folder, or a wrong working directory (Node looks for relative paths from the folder where it started).

> **Common mistake:** assuming the file is missing. Usually the **path** is wrong, not the file.

Here is Dana's mystery. The check creates a real folder with a real file and runs your function on it.

{{exercise:s01-node-modules-async-enoent-debug}}

{{check:s01-node-modules-async-quiz:q4}}

**In plain English:** `fs` reads files. ENOENT means the path points at nothing.

## Boss challenge

A report lives three levels deep. The path pieces are in a list, and one folder is missing.

{{exercise:s01-node-modules-async-boss}}

## Check yourself

The quiz also asks how built-in modules differ from npm packages.

> **Interview connection:** "Why use `path.join` instead of writing `folder + '/' + file`?" A good answer: it uses the right separator on every operating system and understands `..` and extra slashes. Test code that runs on Windows and Linux needs that.

## What you just unlocked

You can use `path` and `fs` and read an ENOENT error. Next: **waiting**. Some things take time, such as servers and network calls. Node has a special way to handle them.
