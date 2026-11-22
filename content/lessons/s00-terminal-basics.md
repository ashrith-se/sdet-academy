> **Mission:** By the end you can open a terminal in a project folder, name the parts of a command, and run a simple command.

## Hook: the black window

Nearly everyone is nervous about the terminal the first time. It is a window with a blinking cursor and no buttons. But it is only a way of asking the computer for things in words instead of clicks. Today you learn the three words you need most.

**How this lesson is practised:** the academy never gives a web page a real terminal. A page that could run any command would be a safety risk. So you practise with small puzzles. Then, in a box called "Try it on your computer", you can type the same thing in your own terminal. Those boxes are optional, and they are safe.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'node --version'` (quotes) | Text. Here, a command written as text |
| `[ 'app.js', '--verbose' ]` | A list. Items are separated by commas |
| `{ command: 'node' }` | Labelled facts inside curly braces |
| `// note` | A note for humans |

## Concept 1: terminal and shell

The **terminal** is the window where you type. The **shell** is the program inside the window. It reads each line you type, then asks the operating system to do it.

> **Analogy:** The terminal is a phone. The shell is the person who answers. You speak, the person understands and acts.

Common shells:

| System | Default shell |
|---|---|
| Windows | PowerShell |
| macOS | zsh |
| Linux | bash |

At the start of a line the shell shows a **prompt**, such as `PS C:\project>` in PowerShell or `mina@laptop shop %` on a Mac. The prompt often shows the folder you are in. You type after it and press Enter.

**Open a terminal in your project folder.** In VS Code choose the menu **Terminal**, then **New Terminal**. The terminal starts in your project folder. In Windows Explorer you can type `cmd` or `powershell` in the address bar of a folder and press Enter.

{{exercise:s00-terminal-basics-open-here}}

**In plain English:** the terminal is the window and the shell is the helper inside.

{{check:s00-terminal-basics-quiz:q1}}

## Concept 2: command, argument, flag

A line you type has parts, separated by spaces:

```
node  app.js  --verbose
 |      |        |
 |      |        +-- flag: switches an option on
 |      +-- argument: what the command works on
 +-- command: the program to start
```

> **Analogy:** "Make a coffee, with milk, extra hot." The command is "make", the argument is "coffee", and "extra hot" is a flag.

A **flag** (also called an option) starts with a dash. Short flags have one dash and one letter, like `-l`. Long flags have two dashes and a word, like `--version`. The difference matters: `node -version` is wrong and `node --version` is right.

{{exercise:s00-terminal-basics-flag}}

> **Common mistake:** writing a long flag with one dash. The computer takes it literally.

**In plain English:** command first, then what it works on, then options that start with dashes.

{{check:s00-terminal-basics-quiz:q2}}

## Concept 3: run it and read the answer

Time to run your first real command. It is optional, and it is safe: it only asks Node to say its version.

> **Try it on your computer:** open a terminal and type `node --version`, then press Enter. You should see one line, such as `v24.22.1`. The number can differ. If you see "command not found" or "not recognized", go back to the PATH lesson.

Here is a mystery for you. A teammate typed the command and got an error.

{{exercise:s00-terminal-basics-dash-debug}}

You type a command and press Enter. The shell finds the program, starts it, and prints what the program says. When the program ends you get the prompt back. If a program keeps running, such as a server, the prompt stays away until you stop it with **Ctrl+C**.

**Same idea, different shells.** Many commands work everywhere: `pwd`, `cd`, `echo hello`. Some differ, and you will compare them in the next lesson.

{{check:s00-terminal-basics-quiz:q3}}

**In plain English:** you type, press Enter, the program answers, and you get the prompt back.

## Boss challenge

Build a full command line from a program, a file and a flag. The joining code is written for you.

{{exercise:s00-terminal-basics-boss}}

## Check yourself

The quiz also asks which shell each system uses and why we open the terminal in the project folder.

> **Interview connection:** "Do you use the terminal in your daily work?" A good answer says what you run there: tests, Git commands and package scripts. It also says you know which folder you are in before you run anything.

## What you just unlocked

You can open a terminal, name the parts of a command, and fix a flag mistake. Next: **moving around and handling files**, plus the commands that can do damage.
