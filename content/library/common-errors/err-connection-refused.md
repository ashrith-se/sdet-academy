---
title: net::ERR_CONNECTION_REFUSED
tags: error, goto, server, port, baseURL
---
Purpose: explain why the browser cannot open your app address.

Real message (Playwright 1.63.0, nothing listening on port 4399):

```text
Error: page.goto: net::ERR_CONNECTION_REFUSED at http://127.0.0.1:4399/
Call log:
  - navigating to "http://127.0.0.1:4399/", waiting until "load"
```

Cause: the browser reached the computer, but no program was listening on that port.

Check:
1. Is the app running? Start it in another terminal.
2. Is the port right? Compare `baseURL` in the config with the port the app prints.
3. Is the host right? `127.0.0.1` and `localhost` can differ if a server listens on one only.
4. If you use `webServer` in the config, does its `url` match, and did the server start without an error?
5. Is a firewall or proxy involved? Local addresses normally do not need one.

In plain English: you knocked on a door and nobody was home. Start the app, or use the right door number.

Lessons: s06-config-and-discovery, s00-processes-ports, s10-config-projects.
