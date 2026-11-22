import { test } from 'node:test';
import assert from 'node:assert/strict';
import { expandVars } from './expand.js';

const ENV = { USER: 'sam', HOME: '/home/sam', TEMP: 'C:\\Temp', APPDATA: 'C:\\Users\\sam\\AppData' };
test('bash style $NAME and braces', () => {
  assert.equal(expandVars('Hi $USER, home is \${HOME}x', ENV), 'Hi sam, home is /home/samx', '\${NAME} lets you glue text right after the name. $NAME stops at the first non-word character.');
});
test('PowerShell style $env:NAME', () => {
  assert.equal(expandVars('$env:APPDATA\\logs', ENV), 'C:\\Users\\sam\\AppData\\logs', '$env:NAME must be replaced as a whole. Did the plain $NAME rule grab "$env" first?');
});
test('cmd style %NAME%', () => {
  assert.equal(expandVars('cd %TEMP%', ENV), 'cd C:\\Temp', '%NAME% is the cmd.exe form.');
});
test('unknown variables become empty text', () => {
  assert.equal(expandVars('[$NOPE][%NOPE%][$env:NOPE]', ENV), '[][][]', 'Like a real shell, an unset variable expands to nothing.');
});
test('text without variables is unchanged', () => {
  assert.equal(expandVars('plain text, 100% sure', ENV), 'plain text, 100% sure', 'A lone % is not a variable.');
});
