> **Mission:** By the end you can describe what happens during an install, read a common install error, and install only in a safe, approved way. The academy cannot run npm or install packages for you, so this lesson uses reading and writing puzzles.

## Hook: the install that would not finish

Sam types `npm install` on the restricted network. After a minute the screen fills with red: `ETIMEDOUT`. Sam tries three more times, then searches the internet for a trick to "turn off the proxy". Stop right there. Do not do that. This lesson shows what the error means and what to do instead.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'network'` (quotes) | Text |
| `[ 'a', 'b' ]` | A list. The order of the items matters |
| `{ 'left-pad': 'remove' }` | Labelled decisions inside curly braces |
| `// note` | A note for humans |

## Concept 1: what happens during npm install

```diagram
  npm install
     |
     1. read package.json and package-lock.json
     |      "what is needed? which exact versions?"
     2. download from the registry (a package server)
     |      one package at a time, plus what each one needs
     3. write the packages into node_modules
     v
  done: a long list of "added 120 packages"
```

The **registry** is an online store of packages. Many companies run their own copy, a **mirror**, so that every package can be checked. On a managed computer, the approved mirror is the only place you should install from.

{{exercise:s01-npm-install-safely-what-happens}}

**In plain English:** npm reads the list, downloads from the registry, then fills `node_modules`.

{{check:s01-npm-install-safely-quiz:q1}}

## Concept 2: why installs fail

Most failures come from three places.

| Message | Meaning | What to do |
|---|---|---|
| `ETIMEDOUT`, `ECONNREFUSED`, `proxy` | The network did not answer | Check your connection. Ask IT for the approved proxy settings |
| `EACCES: permission denied` | You lack the rights for that folder | Install locally in the project. Do not force it |
| `E404 Not Found` | The package name does not exist | Check the spelling of the name |

> **Analogy:** An install is a delivery. The truck can be late (network), the building can have a locked gate (permission), or the address can be wrong (typo).

**Never** bypass organization protections to make an install work. That means no turning off the antivirus, no administrator tricks, and no hotspots. Ask IT or your lead instead. They can fix the real cause.

{{exercise:s01-npm-install-safely-cause}}

Now a case of the locked gate.

{{exercise:s01-npm-install-safely-permission-debug}}

{{check:s01-npm-install-safely-quiz:q3}}

**In plain English:** read the error code, fix the cause, and never bypass the rules.

## Concept 3: few dependencies, reviewed ones

Every package is code written by somebody else, running on your computer. Each one can break, become outdated, or be harmful.

Good habits:
- Add a dependency only when it saves real work.
- Prefer well-known packages with many users.
- Ask before adding something unknown.
- Remove packages you no longer use.

> **Common mistake:** installing a package for something you could write in one line.

{{check:s01-npm-install-safely-quiz:q4}}

## Boss challenge

Review three dependencies. Keep the good one, remove the pointless one, and flag the unknown one.

{{exercise:s01-npm-install-safely-boss}}

## Check yourself

The quiz also asks what to do about a package that is not on the approved list.

> **Interview connection:** "How do you decide whether to add a new dependency?" A good answer: Do I really need it? Is it maintained and widely used? What does it bring with it? Can the team review it? Is it allowed by organization rules?

## What you just unlocked

You can follow an install, read the common errors, and install responsibly. Next: **build the Tiny Greeter package**, using everything from this stage.
