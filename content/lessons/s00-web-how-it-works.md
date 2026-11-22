> **Mission:** By the end you can explain what a client and a server are, name the frontend and the backend, and say what HTML, CSS and JavaScript each do.

## Hook: Mia orders a pizza online

Mia opens a website, taps "Margherita" and presses **Order**. A moment later: "Your pizza is on its way!" What just happened? Her phone showed buttons. Somewhere else, a computer she has never seen checked the menu, saved her order and sent back the message. This lesson shows you the two sides of that conversation.

## Code you will see

| What it looks like | What it means |
|---|---|
| `'backend'` (quotes) | Text |
| `[ 'a', 'b' ]` | A list. Items are separated by commas |
| `{ kitchen: 'x' }` | Labelled facts inside curly braces |
| `// note` | A note for humans |

## Concept 1: the internet, the web, clients and servers

The **internet** is the worldwide network of connected computers. The **web** is one thing that runs on it: pages and applications that you open in a browser. A **web application** is a program you use through a browser, such as an online shop.

On the web, two roles talk to each other.

- The **client** asks. Your browser is a client.
- The **server** answers. It is a program, running on some computer, that waits for requests.

> **Analogy:** A restaurant. You are the customer (client). The kitchen (server) cooks what you ask for. The waiter carries the notes in both directions.

```diagram
  CLIENT (your browser)                    SERVER (a program)
  +------------------+   1. "give me the   +------------------+
  |  you click       | -----menu page----> |  looks it up     |
  |  and read        |                     |                  |
  |                  | <---2. the page---- |  sends it back   |
  +------------------+                     +------------------+
```

The waiter's language has a name: **HTTP** (HyperText Transfer Protocol). You will see it in detail in a later lesson.

**In plain English:** the client asks and the server answers.

{{check:s00-web-how-it-works-quiz:q1}}

## Concept 2: frontend and backend

A web application has two sides.

- The **frontend** is the part you see and touch in the browser: text, buttons, forms.
- The **backend** is the part on the server: it checks passwords, saves orders and talks to the database.

> **Analogy:** The frontend is the dining room. The backend is the kitchen and the pantry. Customers never walk into the kitchen.

```diagram
   BROWSER (frontend)             SERVER (backend)
   buttons, text, forms           password check
   page colours                   saved orders
                                  database
```

Why is the password checked on the server? Anything inside the browser can be read by the person using it. Secrets and important rules stay in the backend.

As a tester you will check both sides. You will click through the frontend, and you will check the answers that the backend sends.

{{exercise:s00-web-how-it-works-restaurant}}

**In plain English:** frontend is what you see, backend is what happens out of sight.

{{check:s00-web-how-it-works-quiz:q2}}

## Concept 3: HTML, CSS and JavaScript

Every web page is built from three languages. Each one has a different job.

| Language | Job | In a house |
|---|---|---|
| HTML | structure and content: headings, buttons, lists | the walls and rooms |
| CSS | looks: colours, sizes, layout | paint and furniture |
| JavaScript | behaviour: reacting to clicks, loading data | electricity and plumbing |

You do not have to write them yet. Later stages teach each one. For now, know which job belongs to which language. It helps you decide where a bug might live: a button that looks wrong points at CSS, and a button that does nothing points at JavaScript.

{{exercise:s00-web-how-it-works-who-reacts}}

> **Common mistake:** thinking JavaScript and Java are related. They are different languages. The names are a historic accident.

Here is a mystery. Someone wrote the job list wrongly.

{{exercise:s00-web-how-it-works-roles-debug}}

**In plain English:** HTML is the walls, CSS is the paint, JavaScript is the electricity.

{{check:s00-web-how-it-works-quiz:q3}}

## Boss challenge

Two items sit on the wrong side of the line. Move them.

{{exercise:s00-web-how-it-works-boss}}

## Check yourself

The quiz asks about the internet versus the web, and about a button that does nothing.

> **Interview connection:** "What is the difference between frontend and backend testing?" A good answer: frontend tests check what the user sees and does in a browser. Backend (API) tests send requests to the server and check the answers. Good teams do both.

## What you just unlocked

You know the two roles, the two sides and the three languages. Next: **web addresses**. How does a browser know which server to ask?
