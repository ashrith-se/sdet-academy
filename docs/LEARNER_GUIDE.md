# SDET Academy — Learner Guide

*A practical guide for learning software development testing and automation with the app.*

## 1. What this app is

SDET Academy is a local learning application for building software testing and automation skills. It combines structured lessons, quizzes, hands-on coding exercises, a local practice website, progress tracking, projects, interview practice, and a reference library. You do not need an account to use the local application.

The curriculum covers JavaScript and TypeScript foundations, web concepts, test design, Playwright browser automation, interactive UI behavior, API testing, network mocking, test framework design, debugging, CI/reporting, projects, and interview preparation. Some areas may be marked as outlines or planned; treat the app's current lesson list as the source of what is available today.

## 2. Open the app

On this Mac, double-click **Open SDET Academy.command** in the project folder. The launcher starts the local development server and opens the app in your browser. Keep its Terminal window open while using the app; press **Control+C** in that window to stop the server.

If you prefer Terminal, open the project folder and run:

```sh
npm run dev
```

Then visit `http://127.0.0.1:5173`. The API uses port 4310 and the local practice site uses port 4320. For a production-style local run, use `npm start`; it builds the app and serves it at `http://127.0.0.1:4310`.

If a page does not load, check the app's Settings page for **Code execution** availability and make sure the server process is still running.

## 3. Start a learning session

1. Open **Dashboard** and choose JavaScript or TypeScript as your programming path. You can change the path later.
2. Use **Suggested Next** or **Continue Learning** to resume. Alternatively, open a course section from the sidebar.
3. In a section, search by lesson title or skill and filter by depth or status. Each lesson shows its estimated time, depth, and progress state.
4. Read the lesson, then work through its practice exercises and quiz when available.
5. Return to the Dashboard to see progress and suggested next steps.

A good routine is one lesson at a time: read, attempt the exercise yourself, run it, inspect the result, make a change, and try again. Keep brief notes about what the feedback taught you.

## 4. Work through a coding exercise

On a lesson page, scroll to **Practice** and select an exercise tab. The editor starts with sample code. You can edit the code directly; drafts are saved in this browser's local storage for that exercise and language path.

Select **Run** to execute the exercise. Review the test results, console output, and feedback. A passing run may validate an exercise; the app can also require you to observe a failure before success so it can record the learning evidence. Hints are available in the exercise. The solution becomes available after two unvalidated attempts, with an early reveal requiring confirmation. A revealed solution is recorded in your local history.

An exercise may use Playwright to launch the bundled Chromium browser and interact with a local practice website. The application reports when execution or the browser toolchain is unavailable. Complete all required exercises before marking a lesson complete; lessons without exercises allow self-reported completion. Some lessons are outline-only and cannot be completed.

## 5. Explore the rest of the app

- **Skill Mastery** summarizes evidence and skills that need more practice. Use it to identify a focused next lesson.
- **Projects & Capstone** groups multi-lesson projects such as e-commerce UI checks, simulated banking workflows, CRM, an insurance-style workflow, a Playwright framework, and a capstone. These use practice data and are intended for learning.
- **Interview Centre** offers interview questions and mock practice. Use it after studying a topic to explain your reasoning in your own words.
- **Knowledge Library** is a reference area for looking up concepts while learning.
- **Achievements** summarizes learning milestones.
- **Settings** provides a progress backup export, backup import, and reset controls. Import replaces current progress; reset deletes progress after you type `RESET`.

Names and content in practice scenarios are fictional training examples. Do not enter real personal or confidential information.

## 6. Your progress and privacy

The app is designed to run locally. Learning progress is stored in a local SQLite database under `.data/academy.db`; editor drafts are stored in the browser's local storage. Use **Settings → Export backup** to save a JSON copy of your progress. Keep that backup somewhere safe. Importing it replaces current progress, so export first if you may need to restore what you have.

Exercise code runs as a child process under your Mac user account. The runner uses a temporary workspace, time limits, output limits, and a reduced environment, but it is not an operating-system security sandbox. Only run code you understand and trust. Do not use it to run unrelated or untrusted programs.

## 7. Common problems

**The browser page is unavailable:** Ensure the Terminal launcher is still running. Open `http://127.0.0.1:5173` for the development server, or `http://127.0.0.1:4310` after `npm start`.

**Run is disabled:** Open Settings and check whether code execution is available. Install the project dependencies and Playwright Chromium using the developer setup instructions if they are missing.

**A lesson says outline-only or planned:** That content is not yet fully written or available as a lesson. Choose an available lesson from the same section.

**Progress is missing on another browser or computer:** Progress is local to the app's data folder and is not synchronized. Export a backup on one installation and import it on the other.

**You want a fresh start:** Use Settings → Reset progress, and confirm by typing `RESET`. This removes recorded progress.

## 8. Learner glossary

- **SDET:** Software Development Engineer in Test; an engineer who applies software development skills to quality and testing.
- **Playwright:** A browser automation framework used to drive browsers and check web applications.
- **Exercise validation:** The app's record that an exercise met its validation rules, based on a real run.
- **Mastery evidence:** Recorded practice and learning activity used to show where you have demonstrated a skill.
- **Local practice site:** A deliberately safe sample application hosted on your own machine for exercises.

---

This guide describes the project as reviewed on 12 December 2026. The app may change; labels and available lessons in the running version take precedence.
