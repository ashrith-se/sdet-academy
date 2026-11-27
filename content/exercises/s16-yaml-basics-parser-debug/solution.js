// A nightly settings file inside a JavaScript text. Line 1 of the YAML is the first line after the backtick.
// Here, \t means one TAB character. A tab is not allowed as indentation in YAML.
export const workflow = `\
name: Nightly checks
settings:
  retries: 2
  workers: 1
title: "Nightly run"
owner: Sam Tester
`;
