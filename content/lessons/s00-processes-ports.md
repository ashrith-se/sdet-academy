> **Mission:** By the end you can explain what a process and a port are, read `localhost`, and choose a safe way to stop a program.

## Hook: the server that will not start

You type `npm run dev` and the screen says `EADDRINUSE: address already in use 127.0.0.1:4320`. You changed nothing. Something else is already using port 4320.

That message looks scary, but it is a very good clue. This lesson gives you three small ideas, and the message becomes easy to read: processes, ports and localhost.

**How this lesson is practised:** the academy never gives a web page a real terminal. You practise with real-looking output and small puzzles. If you want to try the commands, a "Try it on your computer" box tells you exactly what to type.

## Code you will see

| What it looks like | What it means |
|---|---|
| `4320` (no quotes) | A number |
| `'127.0.0.1'` (quotes) | Text |
| `{ mine: 'x' }` | Labelled answers inside curly braces |
| `// note` | A note for humans |

## Concept 1: processes

A **program** is a file on disk, such as `node.exe`. A **process** is that program while it is running. Each process has its own memory and a number called the **PID** (process ID).

> **Analogy:** A recipe is not a dinner. Every time a cook follows the recipe, that cooking is a process. Two cooks with the same recipe means two processes with two PIDs.

```diagram
 Terminal      (PID 100)
   `-- npm     (PID 205)
        `-- node server.js  (PID 310)   <- this one uses port 4320
 Editor        (PID 150)
 Browser       (PID 90)
```

> **Try it on your computer:** Windows: press Ctrl+Shift+Esc to open Task Manager. macOS: open Activity Monitor from Spotlight. Look at the list. Every row is a process.

{{check:s00-processes-ports-quiz:q1}}

**In plain English:** a process is a program that is running now. Its PID is its number.

## Concept 2: ports and localhost

Your computer has one network address, but many programs want to talk over the network. A **port** is a number that says which program the traffic is for.

> **Analogy:** The computer is an apartment building. The address is the building. Each port is an apartment number. A server waits at its number, and a client knocks on that number.

A few ports you will meet: 80 for web pages (HTTP), 443 for secure web pages (HTTPS). In this academy: 4310 (API), 4320 (practice app) and 5173 (the web page you are using).

Only **one process may use a port at a time**. That is why `EADDRINUSE` happened: someone else was already at the door.

**localhost** means "this very computer". Its number address is `127.0.0.1`. Traffic to `127.0.0.1` never leaves your machine.

```
   http://127.0.0.1:4320
          host      port
```

{{exercise:s00-processes-ports-port}}

A server can also listen on `0.0.0.0`, which means "every network card". Then a colleague on the same Wi-Fi could connect to your test server. For local practice, listen on `127.0.0.1` only. Here is a case where that went wrong.

{{exercise:s00-processes-ports-loopback-debug}}

**In plain English:** a port is a program's door number. `localhost` is this computer.

{{check:s00-processes-ports-quiz:q2}}

## Concept 3: who owns the port?

To solve `EADDRINUSE` you must find the owner of the port. You read a list and take out the PID.

**Try it on your computer (Windows, PowerShell):**

```
netstat -ano | findstr :4320
```

Expected output, when something listens on 4320. The numbers on your computer will differ:

```
  TCP    127.0.0.1:4320    0.0.0.0:0    LISTENING    12345
```

The last number, `12345`, is the PID. The `4320` is the port. Many people mix them up.

**On macOS or Linux:** `lsof -i :4320` shows the same idea, with the PID in the second column.

If nothing prints, nothing is listening on that port.

{{exercise:s00-processes-ports-pid}}

> **Common mistake:** reading `4320` as the PID. The number after the colon is the port. The PID is the last column.

{{check:s00-processes-ports-quiz:q3}}

## Concept 4: stopping a process safely

The best way to stop a server you started is **Ctrl+C** in the terminal where it runs. The program gets time to close properly.

If the terminal is gone, you can stop one specific process by its PID. On Windows PowerShell: `Stop-Process -Id 12345`. On macOS or Linux: `kill 12345`. First check the name of the process. Use `Get-Process -Id 12345` on Windows or `ps -p 12345` on macOS and Linux.

> **Warning:** Stopping a process can lose unsaved work. Never stop a process you do not recognise. Never stop "every node" in one go. Never use administrator rights to stop system processes. If it is not yours, ask first.

```diagram
  Port busy?
     |
  Is it a server I started?  --yes--> Ctrl+C in its terminal
     |no
  Do I know its name and owner? --yes--> stop that one PID
     |no
  Ask first.
```

{{check:s00-processes-ports-quiz:q5}}

**In plain English:** Ctrl+C first, one PID second, and ask when unsure.

## Boss challenge

Two situations, one safe answer for each. No code to write, only two choices.

{{exercise:s00-processes-ports-boss}}

## Check yourself

The quiz includes a question about `EADDRINUSE` and one about an unfamiliar process.

> **Interview connection:** "A CI job fails because the port is already in use. How do you find out why?" A good answer: find which process holds the port. Check whether it is left over from an earlier run. Make the test use a free port, or a port you can set. Stop the server in a cleanup step.

## What you just unlocked

You can explain processes and ports, read `127.0.0.1:4320`, find a PID and stop things safely. Next: **environment variables and PATH**, the reason a command is sometimes "not found".
