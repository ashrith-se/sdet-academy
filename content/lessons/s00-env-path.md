> **Mission:** By the end you can read an environment variable, explain what PATH is, and fix a "command not found" message.

## Hook: "node is not recognized"

Mina installs Node.js. She opens a terminal, types `node --version`, and PowerShell answers: `The term 'node' is not recognized...`. She thinks the install failed. It did not.

Her terminal does not know **where to look**. After this lesson that problem takes you one minute, not one afternoon.

**How this lesson is practised:** the academy never gives a web page a real terminal. You practise with small puzzles that run for real. When you want to try a command yourself, a "Try it on your computer" box tells you what to type and what you should see.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'/usr/bin:/bin'` (quotes) | Text. Here, a list of folders joined with colons |
| `Number('4320')` | Turns the text `'4320'` into the number `4320` |
| `env.PORT` | The value stored under the label `PORT` inside `env` |
| `// note` | A note for humans |

## Concept 1: environment variables

An **environment variable** is a named piece of text. The operating system gives all of them to every program it starts.

> **Analogy:** A new employee gets a welcome pack: name badge, desk number, wifi password. Environment variables are the welcome pack that every program receives.

Programs use them to find settings, such as your home folder, a port number or a web address, without writing those values inside the code.

| Task | macOS / Linux (bash, zsh) | Windows PowerShell |
|---|---|---|
| Read one | `echo $HOME` | `$env:USERPROFILE` |
| List all | `printenv` | `Get-ChildItem Env:` |
| Set one for this window | `export MODE=test` | `$env:MODE = "test"` |

> **Try it on your computer:** open a terminal and type the "Read one" command for your system. You will see your own home folder, such as `/Users/mina` or `C:\Users\mina`.

In Node, `process.env.MODE` is the text `'test'`. If the variable does not exist, it is `undefined`. A variable you set this way lives only in that terminal window and in the programs it starts.

**Important:** values always arrive as text. Even `PORT=4320` arrives as the text `'4320'`.

{{exercise:s00-env-path-text-to-number}}

> **Common mistake:** committing a `.env` file full of passwords to a shared repository. Keep real secrets out of Git.

**In plain English:** an environment variable is a labelled piece of text that settings come from.

{{check:s00-env-path-quiz:q2}}

## Concept 2: PATH, the list of places to look

When you type `node`, the shell does not search your whole disk. It reads one special variable called `PATH`. PATH is a list of folders. The shell checks them **from left to right** and runs the **first** match.

```diagram
 you type:  node --version
     |
 PATH = /home/mina/bin : /usr/bin : /opt/bin
          |                 |
          no node here      node is here -> run it, STOP
```

The separator between folders is a colon `:` on macOS and Linux, and a semicolon `;` on Windows (colons already appear in drive letters like `C:`).

> **Analogy:** You lose your keys. You check the kitchen first, then the bedroom, then the car. The first place where you find keys ends the search.

If no folder has the program, you see an error:

| Shell | Message |
|---|---|
| bash | `bash: node: command not found` |
| zsh | `zsh: command not found: node` |
| PowerShell | `The term 'node' is not recognized as the name of a cmdlet, function, script file, or operable program.` |

They all mean the same thing: "I looked in every PATH folder and found nothing".

{{exercise:s00-env-path-which-first}}

{{check:s00-env-path-quiz:q3}}

Now a mystery. A new Node is installed, but the old one keeps running.

{{exercise:s00-env-path-order-debug}}

**In plain English:** PATH is a list of folders. The shell uses the first match.

> **Try it on your computer:** type `node --version`. If Node is installed you will see a version such as `v24.22.1` (yours may differ). If you see an error from the table above, PATH does not contain the Node folder yet.

## Concept 3: fixing "command not found"

Work down this list. It solves nearly every case.

1. **Typo?** `ndoe` is not `node`.
2. **Installed?** Does the program exist on disk?
3. **Is its folder in PATH?** If not, add the folder.
4. **Did you open a NEW terminal after changing PATH?** An open terminal keeps the PATH it started with. This step catches almost everyone.
5. **Is another copy first?** `which node` (macOS, Linux) or `Get-Command node` (PowerShell) shows which one runs.
6. **Is it a script in this folder?** The current folder is not searched. Write `./deploy.sh`.

> **Warning:** Edit PATH carefully. Add one folder at a time and never remove entries you do not understand.

{{check:s00-env-path-quiz:q1}}

## Boss challenge

A tool lives in `/opt/tools/bin` and the shell cannot find it. Add that folder to PATH. You edit one line of text.

{{exercise:s00-env-path-boss}}

## Check yourself

The quiz covers the Windows separator and the `.env` secret habit, as well as the checks you just practised.

> **Interview connection:** "How do you give a test suite its settings, such as the web address or a password, without writing them in the code?" A good answer: read the settings from environment variables with `process.env`. Keep a `.env` file out of Git. Use different values for each environment in CI. Show a clear error if a needed variable is missing.

## What you just unlocked

You can read environment variables, explain PATH, and run through the "command not found" checklist. Next: **the terminal itself**, where commands live.
