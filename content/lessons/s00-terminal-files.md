> **Mission:** By the end you can move between folders, list, copy and remove files with commands, and name the commands that are dangerous.

## Hook: the missing pizza file, again

Remember Mia and her `pizza-order.txt`? With a mouse she clicks through folders. With the terminal she asks: "Where am I? What is here? Go there." Three short commands. And if she types the wrong delete command, files can vanish for good. You will learn both the power and the danger.

**How this lesson is practised:** as before, no real terminal in the academy. You see real-looking transcripts and solve puzzles. In "Try it on your computer" boxes, you can type the safe commands yourself. We only ask you to type commands that look or move. Never delete anything while learning.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'cp'` (quotes) | Text |
| `[ 'a', 'b' ]` | A list. Items are separated by commas |
| `// note` | A note for humans |

## Concept 1: where am I, what is here, go there

Three commands do most of the work:

| You want to... | macOS / Linux | PowerShell |
|---|---|---|
| See which folder you are in | `pwd` | `pwd` |
| List what is here | `ls` | `ls` or `dir` |
| Go into a folder | `cd shop` | `cd shop` |
| Go up one folder | `cd ..` | `cd ..` |

A short transcript, as it could look on a Mac. Lines starting with `%` are what you type. The other lines are what the computer prints.

```
% pwd
/Users/mia
% ls
Documents  Downloads  shop
% cd shop
% pwd
/Users/mia/shop
```

Add a flag to see more. On macOS and Linux, `ls -a` also shows hidden files (the ones that start with a dot).

> **Analogy:** `pwd` is "you are here" on a mall map. `ls` is the list of shops on this floor. `cd` is walking into a shop.

> **Try it on your computer:** open a terminal and type `pwd`, then `ls` (or `dir`), and press Enter after each. They only look, so they are safe.

**In plain English:** `pwd` says where you are, `ls` says what is here, `cd` moves you.

{{check:s00-terminal-files-quiz:q3}}

## Concept 2: make, view, copy, move and remove

Here are the everyday file commands. The first column is what you want. Windows PowerShell often accepts the same short names as nicknames (aliases). The long PowerShell names are in brackets.

| You want to... | macOS / Linux | PowerShell |
|---|---|---|
| Make a folder | `mkdir photos` | `mkdir photos` |
| Make an empty file | `touch notes.txt` | `New-Item notes.txt` |
| Show a file | `cat notes.txt` | `cat notes.txt` (`Get-Content`) |
| Copy a file | `cp a.txt b.txt` | `cp a.txt b.txt` (`Copy-Item`) |
| Move or rename | `mv a.txt b.txt` | `mv a.txt b.txt` (`Move-Item`) |
| Remove a file | `rm a.txt` | `rm a.txt` (`Remove-Item`) |

Remember: `cp` copies and the original stays. `mv` moves, so the original is gone from the old place. Renaming is moving to a new name.

```diagram
  cp a.txt b.txt          mv a.txt b.txt
  a.txt  b.txt            b.txt
   (both exist)           (a.txt is gone)
```

{{exercise:s00-terminal-files-copy-or-move}}

PowerShell command names look long: `Get-Content`. They always have the shape **Verb-Noun**, so you can often guess them.

{{exercise:s00-terminal-files-powershell-name}}

**In plain English:** `cp` copies, `mv` moves or renames, `rm` removes.

{{check:s00-terminal-files-quiz:q1}}

## Concept 3: names with spaces

A space tells the shell "next word". So `cd My Documents` means "go to `My`, with an extra argument `Documents`". The command fails.

Put quote marks around the whole name: `cd "My Documents"`. Now it is one piece. This works in PowerShell, bash and zsh.

> **Analogy:** If you say "Please call New York", the listener may hear two names. "Call 'New York'" in quotes means one city.

{{exercise:s00-terminal-files-spaces-debug}}

> **Common mistake:** forgetting the closing quote. The shell then waits for more input and the prompt looks stuck. Press Ctrl+C to get out.

**In plain English:** quote any name that contains a space.

{{check:s00-terminal-files-quiz:q4}}

## Concept 4: danger signs

Most commands only look or copy. A few delete, and they do not ask twice. **There is no Recycle Bin in the terminal.**

| Danger sign | Why it matters |
|---|---|
| `rm -r` or `rm -rf` | Deletes a folder and everything inside. `-f` means "force, do not ask". |
| `sudo` | Runs the command with administrator power. It can damage the whole system. |
| A `*` or a `/` at the end | The command may reach far more than you meant. |
| Copy and pasted from the internet | You do not know what it does yet. |

Rules to keep:
1. Never run a delete command you cannot explain in your own words.
2. Check the folder with `pwd` first.
3. Do not use `sudo` or administrator rights unless a trusted person asked you to.
4. On a managed computer, ask before you delete or install anything unusual.

{{check:s00-terminal-files-quiz:q5}}

## Boss challenge

Six commands are on the table. Pick out the ones that can delete things.

{{exercise:s00-terminal-files-boss}}

## Check yourself

One quiz question asks how to create an empty file in PowerShell, where `touch` does not exist.

> **Interview connection:** "What do you check before you run a delete command?" A good answer: I check which folder I am in (`pwd`). I check what the command matches (list first with `ls`). I check whether it can be undone. I check that I am allowed to do it on this machine.

## What you just unlocked

You can move around, handle files and respect the danger signs. Next: **what commands answer**. Every command gives output, error text and a secret number called the exit code.
