// Debug mission: this form looks fine to the eye but is broken for tests and assistive technology.
export const html = `
<main>
  <h1>Create your account</h1>
  <form>
    <label for="mail">Email</label>
    <input id="email" name="email" type="email">

    <label>Password</label>
    <input id="pw" name="password" type="text">

    <div class="btn" onclick="this.closest('form').submit()">Create account</div>
  </form>
</main>
`;
