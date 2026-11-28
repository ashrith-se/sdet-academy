// Already written for you: downloads the real login page and prints its HTML in the Output panel.
const response = await fetch(new URL('/login.html', process.env.PRACTICE_URL));
const html = await response.text();
console.log(html);

// Notes about the login page, written from memory last month.
// Three of them are wrong. Read the printed HTML and fix them.
export const answers = {
  // 👉 YOUR TURN: fix the three wrong values. The other three are already right.
  pageTitle: 'Login',       // the text inside <title>
  headingText: 'Sign in',   // the text inside <h1>
  inputCount: 3,            // how many <input> tags are there?
  emailLabelFor: 'email',   // the value of for="..." on the Email label
  buttonText: 'Sign in',    // the text inside <button>
  formId: 'login-form',     // the id="..." of the <form>
};
