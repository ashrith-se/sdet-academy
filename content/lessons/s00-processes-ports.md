> **Mission:** By the end you can explain what a process and a port are, understand `localhost` and `127.0.0.1`, find out which process owns a port, and stop it the safe way.

## Hook: the server that will not start

You type `npm run dev` and the screen says `EADDRINUSE: address already in use 127.0.0.1:4320`. Nothing in your code changed. Something else is already sitting on port 4320. To solve this like an engineer you need three ideas: processes, ports and localhost.

As in the earlier lessons, you practise with real-looking transcripts and little programs that parse them. The academy never gives a web page a live shell, and these skills (reading output, choosing a safe action) are what matter.

## Concept 1: processes

A **program** is a file on disk (`node.exe`). A **process** is that program *running*: it has its own memory, a number called the **PID** (process id) and a parent that started it. Start Node twice and you have two processes with two different PIDs.

> **Analogy:** A recipe (program) is not a dinner. Every time a cook follows it, that cooking session is a process. Two cooks, same recipe, two processes.

```diagram
 Terminal (PID 100)
   `-- npm (PID 205)
         `-- node server.js (PID 310)   <- owns port 4320
 Editor (PID 150)
 Browser (PID 90)  ... many child processes
```

See them: Task Manager (Windows), Activity Monitor (macOS), or in a shell: PowerShell `Get-Process`, macOS/Linux `ps` (for example `ps -p 310`). A program you run in a terminal stays attached to it until it ends; closing the terminal normally ends it as well.

## Concept 2: ports and localhost

A computer has one network address but runs many network programs. A **port** (a number from 0 to 65535) tells the network traffic *which program* it is for.

> **Analogy:** The computer is an apartment building (one street address). Each port is an apartment number. A server "listens" at its number; clients knock on that number.

Familiar ones: 80 (HTTP), 443 (HTTPS), 22 (SSH). Your academy uses 4310 (API), 4320 (practice app) and 5173 (the web page). Only **one process may listen on a port at a time**, which is why you saw `EADDRINUSE`.

**localhost** is the name for "this very computer". It maps to the loopback address `127.0.0.1` (IPv4) or `::1` (IPv6). Traffic to loopback never leaves your machine. A server that listens on `0.0.0.0` instead accepts connections on *every* network card, so a colleague on your Wi-Fi could reach it. Local test servers should listen on `127.0.0.1` only.

An address is written `host:port`, for example `127.0.0.1:4320`, or `[::1]:4320` for IPv6 (brackets because IPv6 contains colons).

{{exercise:s00-processes-ports-address}}

{{check:s00-processes-ports-quiz:q2}}

Now a real safety bug: a checker that decides whether a host is loopback gets it wrong in both directions.

{{exercise:s00-processes-ports-loopback-debug}}

## Concept 3: who owns this port, and how to stop it safely

The investigation, step by step. **Windows (PowerShell):**

```
netstat -ano | findstr :4320
  TCP    127.0.0.1:4320    0.0.0.0:0    LISTENING    12345
Get-Process -Id 12345
Stop-Process -Id 12345
```

`netstat -ano` lists connections: `-a` all, `-n` numeric (no name lookups), `-o` adds the owning PID. `findstr` filters lines (like `grep`). The last column is the PID. `Get-Process -Id` shows *what* it is, and `Stop-Process -Id` ends it. Modern alternative: `Get-NetTCPConnection -LocalPort 4320`.

**macOS / Linux (bash/zsh):**

```
lsof -i :4320
COMMAND  PID USER ... NAME
node   12345 sam  ... localhost:4320 (LISTEN)
ps -p 12345
kill 12345
```

`lsof -i :4320` lists processes using that port. `kill 12345` politely asks the process to finish (signal TERM). Only if it ignores you for good reason, `kill -9 12345` forces it, which gives the program no time to clean up.

> **Warning (destructive):** Stopping a process can lose unsaved work and break other tools. Before you stop anything, check its *name*. Never stop a process you do not recognise, never use broad commands that kill every `node` or every process, and never use elevated (administrator/`sudo`) rights to stop system processes. If it is not yours, ask.

**The best way to stop** a server you started is simply `Ctrl+C` in the terminal where it runs. It lets the program close down properly.

> **Common mistake:** Reading `4320` as a PID. In `127.0.0.1:4320` the number after the colon is the **port**; the PID is the last column.

{{exercise:s00-processes-ports-owner}}

{{check:s00-processes-ports-quiz:q4}}

## Boss challenge

Turn your detective work into a decision: given the netstat lines and a process list, say whether there is nothing to do, a dev tool you may stop (with the right command per OS), or something you must ask about first.

{{exercise:s00-processes-ports-boss}}

## Check yourself

Quiz time: transcripts and "what would you do?" questions.

## Interview connection

> **Interview connection:** "Your CI job fails because the port is already in use. How do you diagnose it?" A good answer: identify the process holding the port (`lsof -i`, `netstat`/`ss`), check whether it is a leftover from a previous run, make the test run use a free or configurable port, and make sure the server is stopped in teardown (a `finally` or `afterAll`).

## What you just unlocked

You can read process and port output and make a safe stop decision. Next: environment variables and the `PATH`, the reason a command is sometimes "not found".
