> **Mission:** By the end you can find your way around the academy, press Run, and read the result.

Hello, and welcome. You do not need to know anything about computers or code to start. Not one thing. This lesson is a friendly tour, like the tutorial level of a video game, and you will earn your first green checks along the way.

## Hook: the first-day-at-the-gym problem

On day one at a new gym, nobody gives you a heavy weight. First someone shows you where the lockers are, how the machines work, and what to do if you feel stuck. This lesson does the same. Today you only learn where things are.

> **A promise from us:** everything here runs on your own computer. Nothing is sent anywhere, nothing you do here can break your computer, and every mistake you make is just information.

## Code you will see

Four tiny things, and that is all you need for this lesson. You will see them in the little code boxes:

| What it looks like | What it is | Example |
|---|---|---|
| Words in quote marks | Text | `'Hello'` |
| Digits, no quotes | A number | `5` |
| `true` or `false`, no quotes | A yes/no answer | `true` |
| A line starting with `//` | A note to humans; the computer ignores it | `// hello, reader` |

You will also see `export const name = value;`. Read it as: "make a labelled box called `name` and put `value` inside." You never need to change the words `export const`.

## Concept 1: the map of the academy

Look at the menu on the left of the screen. Each entry is a **section**, such as **Getting Started** (you are here), **Achievements** and **Settings**.

A section holds **courses**. A course is split into numbered **chapters**. A chapter holds short **lessons**. A lesson is one 10 to 20 minute mission.

```diagram
 Menu (left)
   |
   +-- Getting Started        <- a SECTION
   |      |
   |      +-- Course (Stage 0, Stage 1 ...)
   |            |
   |            +-- Chapter 1 ... Chapter 2 ...
   |                  |
   |                  +-- Lesson  <- 10-20 minutes, one mission
   +-- Achievements   (your badges, XP, streak)
   +-- Settings
```

> **Analogy:** It is like a cookbook. The section is "Dinners", the chapter is "Pasta", and the lesson is one recipe you can finish tonight.

Chapters or lessons marked **Coming later** are not written yet. We tell you honestly instead of pretending.

**In plain English:** sections hold courses, courses hold chapters, chapters hold short lessons.

{{check:s00-welcome-how-to-play-quiz:q1}}

## Concept 2: the shape of a lesson

Every lesson has the same shape, so you always know what is coming:

```diagram
  Mission            what you will be able to DO
     |
  Concepts           small ideas, each followed by a quick check
     |
  Quick win          tiny practice: change one thing, press Run
     |
  Debug mission      something is broken: find out why
     |
  Boss challenge     a slightly bigger task, with less help
     |
  Quiz               a few questions to check yourself
```

Look for the little badges: a lightning bolt for a **Quick win**, a bug for a **Debug mission**, and a crown for a **Boss challenge**.

> **Analogy:** It is a video game level. A warm-up, a puzzle, a boss, then a score screen.

Do not worry about the word "boss". In Getting Started the bosses are friendly. You will always have hints.

**In plain English:** each lesson is a mission, a few small ideas, some practice, one mystery, one boss, one quiz.

{{check:s00-welcome-how-to-play-quiz:q2}}

## Concept 3: the editor, Run, and reading a result

When you open an exercise you see a box with code in it. This is the **editor**. You can click inside it and type, like in a word processor. Under it is a blue **Run** button.

Here is the loop you will repeat hundreds of times:

```diagram
  1. Read the goal      2. Change the code      3. Press Run
         |                      |                     |
         v                      v                     v
   "Make it say happy"   grumpy -> happy      result appears below
                                                      |
                              green? done!  <---------+--------> red? read the
                                                                 message, go to 2
```

When you press Run, the academy really runs your code on your computer and checks the answer with hidden tests. Nothing is faked. The result shows a list of checks. A green **Validated** banner means you did it. If a check fails, it says in plain words what it expected and what it found.

Your turn. Press Run once BEFORE changing anything, just to see what a not-yet-green result looks like. Then fix it.

{{exercise:s00-welcome-how-to-play-first-win}}

Nice, that is the whole loop. One more, with a number this time:

{{exercise:s00-welcome-how-to-play-star-count}}

**In plain English:** change something, press Run, read what comes back, repeat.

{{check:s00-welcome-how-to-play-quiz:q3}}

## Concept 4: hints, the solution, and why mistakes are good

Stuck? That is normal. Even professionals get stuck all day long. You have three tools:

1. **Show hint.** Free, and you can open them one at a time. Hint 1 points to the line. Hint 2 shows the shape. Hint 3 nearly gives the answer.
2. **Reset to starter.** Wipes your edits and puts the original code back, if you want a clean start.
3. **Reveal solution.** Unlocks after 2 tries that were not green, or you can reveal early after a confirmation. It is recorded honestly in your history, and you learn most when you try first.

> **Analogy:** A hint is like a friend pointing at the map. The solution is like the friend taking the steering wheel. Both are allowed, but the first one lets you do the driving.

A red result is **information**. "Expected Academy but got Acadmey" is not scolding. It is a pointer that says "look here". Detectives love clues, and so will you.

Here is your first Debug mission. Something is spelled wrong. Run it, read the clue, and fix it.

{{exercise:s00-welcome-how-to-play-typo-debug}}

> **Common mistake:** deleting the quote marks along with the word. Text always needs a quote at the start and a quote at the end.

**In plain English:** hints are free, the solution is a last resort, and a red message is a clue.

{{check:s00-welcome-how-to-play-quiz:q4}}

## Concept 5: XP, streaks and achievements

The game parts are real, and they are honest:

- **XP** (experience points) are earned when an exercise is **validated** for the first time, when you finish a quiz, and when you complete a lesson. Failed runs give no XP, and XP never goes down.
- A **streak** counts days in a row when you practised. One attempt per day keeps it alive, even a failed one.
- **Achievements** are badges for real milestones, such as your first validated exercise. See them on the **Achievements** page, which also explains the exact XP rules.

They only come from **real practice**. Opening a lesson or scrolling gives nothing. That is deliberate: the numbers should mean "I can really do this".

**In plain English:** XP and badges are a scoreboard for work you actually did.

{{check:s00-welcome-how-to-play-quiz:q5}}

Time for your mini boss. It has three small changes and no trick.

{{exercise:s00-welcome-how-to-play-boss}}

## Check yourself

The quiz has a few questions about what you just learned. One of them is about the code you saw. Take your time.

> **Interview connection:** Interviewers love "tell me how you learn something new". A good answer sounds like this: "I make a small change, run it, read the error carefully, form a guess, and try again. I use documentation and hints early rather than staying stuck." You just practised exactly that.

## What you just unlocked

You now know the map, the lesson shape, the Run loop, the hint tools, and how XP works. Next stop: **Your computer, the OS and the files on it**. You will learn what is really inside the machine you are sitting at, with stories instead of jargon.
