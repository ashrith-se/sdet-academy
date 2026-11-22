export const html = `
<main>
  <h1>Sign in</h1>
  <form action="/login" method="post">
    <label for="email">Email</label>
    <input id="email" name="email" type="email" required>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" required>
    <button type="submit">Sign in</button>
  </form>
  <a href="/forgot">Forgot password?</a>
</main>
`;
