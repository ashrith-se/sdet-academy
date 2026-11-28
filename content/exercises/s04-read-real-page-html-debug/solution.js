const response = await fetch(new URL('/login.html', process.env.PRACTICE_URL));
const html = await response.text();
console.log(html);

export const answers = {
  pageTitle: 'Sign in',
  headingText: 'Sign in',
  inputCount: 2,
  emailLabelFor: 'email',
  buttonText: 'Login',
  formId: 'login-form',
};
