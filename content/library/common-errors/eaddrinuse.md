---
title: EADDRINUSE (address already in use)
tags: error, node, port, server, process
---
Purpose: fix a server that cannot start because the port is taken.

Real message (Node 24, a second server on the same port):

```text
listen EADDRINUSE: address already in use 127.0.0.1:4399
```

Cause: another program, often an earlier copy of your own server, already listens on that port. Only one program can use a port at a time.

Fix:
1. Find the program. On Windows: `netstat -ano | findstr :4399` shows the process id (PID) at the end of the line.
2. Stop that one process by its PID, for example `taskkill /PID 1234`. Never stop programs by name, because that can close other windows you use.
3. Or start your server on another port.
4. In tests, avoid fixed ports. Let the config choose a free one, or set `reuseExistingServer` on purpose.

In plain English: two programs asked for the same door number. Close the first one, or give the second a new number.

Lessons: s00-processes-ports, s01-node-run.
