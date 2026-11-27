// A nightly settings file inside a JavaScript text. Line 1 of the YAML is the first line after the backtick.
// Here, \t means one TAB character. A tab is not allowed as indentation in YAML.
export const workflow = `\
name: Nightly checks
settings:
# 👉 YOUR TURN: fix the tab on the next line, then the quote on the title line.
\tretries: 2
  workers: 1
title: "Nightly run
owner: Sam Tester
`;
