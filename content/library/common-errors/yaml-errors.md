---
title: YAML errors (tabs, indentation, duplicate keys)
tags: error, yaml, indentation, ci, workflow
---
Purpose: read the YAML errors that break a CI workflow. Messages below come from the `yaml` npm package used in this project. Other parsers use different words.

Tab used for indentation:

```text
Tabs are not allowed as indentation at line 2, column 1:
a:
	b: 1
```
Use spaces only. Set your editor to insert spaces when you press Tab.

Wrong indentation after a key and value on one line:

```text
Nested mappings are not allowed in compact mappings at line 1, column 4:
```
Input was `a: 1` followed by an indented ` b: 2`. A key with a value cannot also have children. Align `b` with `a`, or move the value.

Unclosed list:

```text
Flow sequence in block collection must be sufficiently indented and end with a ] at line 2, column 1:
```
Input was `a: [1, 2` with no closing bracket.

Duplicate key:

```text
Map keys must be unique at line 2, column 1:
```
Two `a:` keys in the same block. The second would replace the first, so fix it.

Also watch for: values such as `on`, `no` or `3.10` that some parsers read as a boolean or a number. Put quotes around them when you mean text.

In plain English: in YAML, spaces are the structure. A tab or a wrong number of spaces changes the meaning or breaks the file.

Lessons: s16-yaml-basics, s16-gha-workflow-basics.
