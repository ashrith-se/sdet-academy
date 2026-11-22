> **Mission:** By the end you can branch and merge in the right direction, read conflict markers, resolve a conflict calmly, and know how to back out safely.

**Hook:** You and a teammate both changed the same line of `settings.txt`. You merge, and Git answers `CONFLICT`. Beginners panic. Experienced engineers see a normal Tuesday: two people disagreed, Git is asking a human to decide, and the answer is three marker lines away. Let's make conflicts boring.

> **Practised through scenarios:** the academy cannot give a web page a real terminal. So you write commands as text for a pretend repository. You also fix real conflicted file text in code. Please also repeat the transcripts below in a throwaway folder (every command here is safe; outputs verified with Git 2.55).

## Concept 1: Branches let work happen in parallel

A **branch** is a lightweight pointer to a commit: a named line of work. `main` is usually the stable line. Create a branch per task so unfinished work never disturbs everyone else.

```diagram
 main:     A---B---C
                \
 feature:        D---E        <- your new work, isolated

 git switch main
 git merge feature   ->   main:  A---B---C---M      (M = merge commit)
                                      \       /
                                       D-----E
 (if main did not move: a "fast-forward" just slides main to E)
```

| Command | Meaning |
|---|---|
| `git branch` | list branches (the current one has a `*`) |
| `git switch <name>` | move to a branch |
| `git switch -c <name>` | create a branch here and move to it |
| `git merge <name>` | bring `<name>` INTO the branch you are on |
| `git branch -d <name>` | delete a merged branch |

> **Analogy:** A branch is a photocopy of a shared document you can scribble on. Merging is the editor combining your copy back into the master.

Start in a practice repo with one commit on `main`. Run these commands.

```
git switch -c feature/title
```
```
Switched to a new branch 'feature/title'
```
After committing `title.txt` on it, run `git switch main` and then `git merge feature/title`. It prints:

```
Updating 93c22e2..2b405b2
Fast-forward
 title.txt | 1 +
 1 file changed, 1 insertion(+)
 create mode 100644 title.txt
```
(Your commit ids differ.) `git branch -d feature/title` prints `Deleted branch feature/title (was 2b405b2).`

> **Common mistake:** Merging in the wrong direction. `git merge main` while on your feature branch brings main INTO the feature (good for catching up). To publish your work you switch to main and merge the feature. Always read `On branch ...` first.

{{exercise:s05-git-branches-merges-branch-plan}}

{{check:s05-git-branches-merges-quiz:q2}}

{{check:s05-git-branches-merges-quiz:q3}}

## Concept 2: Merge conflicts, a question Git cannot answer

When both branches changed the **same lines** differently, Git stops and asks. Real transcript:

```
git merge feature/red
```
```
Auto-merging settings.txt
CONFLICT (content): Merge conflict in settings.txt
Automatic merge failed; fix conflicts and then commit the result.
```
`git status --short` shows `UU settings.txt` (unmerged on both sides), and the file now contains:

```
<<<<<<< HEAD
color=green
=======
color=red
>>>>>>> feature/red
```

```diagram
 <<<<<<< HEAD        <- start of OUR side (the branch you are on)
 color=green
 =======             <- divider
 color=red           <- THEIR side (the branch being merged)
 >>>>>>> feature/red <- end, with their branch name
```

**Resolve it in four steps:**
1. Open the file and decide what the final text should be: ours, theirs, both, or something new.
2. Delete the three marker lines and keep only the final text.
3. Run the tests or at least read the result; a conflict resolved with broken syntax is a new bug.
4. `git add settings.txt` then `git commit -m "Merge feature/red, keep green"`. Result:

```
*   1e92f85 Merge feature/red, keep green
|\
| * 42e2562 Make it red
* | 721e9a8 Make it green
|/
* fa76fd3 Add settings
```

**Escape hatch:** `git merge --abort` returns to how things were before the merge. Nothing is lost.

> **Analogy:** Two editors rewrote the same sentence. The system cannot guess which is better, so it hands you both and asks the author.

> **Common mistake:** Committing with the markers still inside (`<<<<<<<` in your code!). Search the file for `<<<<<<<`, `=======` and `>>>>>>>` before you `git add`.

{{exercise:s05-git-branches-merges-parse-conflicts}}

{{check:s05-git-branches-merges-quiz:q7}}

## Debug mission

{{exercise:s05-git-branches-merges-resolve-debug}}

## Boss challenge

Resolve a conflict in a realistic file, with judgement about what the team wants.

{{exercise:s05-git-branches-merges-resolve-boss}}

## Check yourself

{{check:s05-git-branches-merges-quiz:q5}}

Then finish the quiz below.

> **Interview connection:** "How do you handle a merge conflict?" A good answer: run git status to see which files conflict. Open each file and understand both sides. Ask the other author if it is unclear. Write the right combined content and remove the markers. Run the tests, then stage and commit. You can also say that you can abort the merge if you are unsure. Also say: keep branches short and pull often, so conflicts stay small.

## What you just unlocked

You can branch, merge in the right direction, read and resolve conflicts, and abort safely. One more Git skill matters most for test engineers: **never committing secrets or generated junk**.
