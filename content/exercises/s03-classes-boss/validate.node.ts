import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LoginPage, LoginFlow } from './loginpage.ts';
function fakeDriver(message: string) {
  const calls: string[] = [];
  return {
    calls,
    fill(selector: string, value: string): void { calls.push(`fill ${selector} ${value}`); },
    click(selector: string): void { calls.push(`click ${selector}`); },
    textOf(selector: string): string { calls.push(`text ${selector}`); return message; },
  };
}
test('login fills email, then password, then clicks submit', () => {
  const d = fakeDriver('');
  new LoginPage(d).login('a@example.test', 'pw');
  assert.deepEqual(d.calls, ['fill #email a@example.test', 'fill #password pw', 'click #login'], 'Expected: fill email, fill password, click submit, in that order.');
});
test('messageText reads the message element', () => {
  const d = fakeDriver('Hello');
  assert.equal(new LoginPage(d).messageText(), 'Hello', 'messageText returns driver.textOf("#message").');
  assert.deepEqual(d.calls, ['text #message'], 'It should ask the driver for the "#message" element.');
});
test('LoginPage has its path and static selectors', () => {
  assert.equal(new LoginPage(fakeDriver('')).path, '/login.html', 'path is "/login.html".');
  assert.equal(LoginPage.selectors.submit, '#login', 'The static selectors object belongs to the class.');
});
test('LoginFlow reports success from the welcome message', () => {
  const ok = fakeDriver('Welcome back!');
  assert.equal(new LoginFlow(new LoginPage(ok)).loginAs({ email: 'e', password: 'p' }), true, '"Welcome back!" starts with "Welcome": success.');
  const bad = fakeDriver('Invalid credentials');
  assert.equal(new LoginFlow(new LoginPage(bad)).loginAs({ email: 'e', password: 'p' }), false, 'Any other message is a failure.');
});
