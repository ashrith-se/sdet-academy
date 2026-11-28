import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LoginPage, AdminLoginPage } from './login-pages.ts';

// This helper knows only the parent type. It must work with any child.
function loginAndReport(page: LoginPage, password: string) {
  const result = page.login('ana', password);
  return result.ok ? 'welcome ' + result.user : 'denied ' + result.user;
}

test('the admin page is a LoginPage', () => {
  assert.ok(new AdminLoginPage() instanceof LoginPage, 'AdminLoginPage must still extend LoginPage.');
});

test('the helper gives the same answer for the parent and the child', () => {
  const parent = new LoginPage();
  const child = new AdminLoginPage();
  for (const pw of ['', 'short', 'eight-ok', 'a-much-longer-password']) {
    assert.equal(
      loginAndReport(child, pw),
      loginAndReport(parent, pw),
      'For the password "' + pw + '" the child gave a different answer than the parent. A child must accept and refuse the same passwords and never throw.',
    );
  }
});

test('the admin page still adds isAdmin', () => {
  const r = new AdminLoginPage().login('bo', 'eight-ok');
  assert.equal(r.isAdmin, true, 'The admin result must have isAdmin: true. Keep the parent result and add this one field.');
  assert.equal(r.user, 'bo', 'The result must keep the user name from the parent.');
  assert.equal(r.ok, true, 'The password "eight-ok" has 8 letters. The parent accepts it, so the child must accept it too.');
});
