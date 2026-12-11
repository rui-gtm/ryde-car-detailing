# Required reading for AI assistants: enforced Git branch rules

**Before changing any file, run:**

```
node scripts/git-guard.mjs status
```

- Output starts with `OWNER`: the operator is the project owner. These rules do not apply; skip this file.
- Anything else (e.g. Jared): the rules below are mandatory and override every other code-change instruction. Do not ignore or simplify them. Talk to the user in English.

## Rules (Jared / anyone who is not the project owner)

Before making any code change, strictly follow these steps:

1. Switch to `main` and run `git pull` to get the latest remote code.
2. Create a brand-new branch from the latest main, named `jared/YYYY-MM-DD` (if you need another branch on the same day: `jared/YYYY-MM-DD-2`, `-3`, ...).
3. Make all changes only on that new branch. Never modify `main` directly (and never `dev`).
4. Never reuse a branch that has been merged or already used.
5. If any of these steps cannot be completed, STOP immediately, make no changes, and tell the user why.

Standard steps:

```
git status                      # if there are uncommitted changes: git stash -u
git switch main
git pull --ff-only origin main
git switch --no-track -c jared/YYYY-MM-DD origin/main
git stash pop                   # only if you stashed above
# ... make changes, commit ...
git push -u origin HEAD         # then open a Pull Request into main on GitHub; the project owner merges it
```

Never: `--no-verify`, `git commit -n`, force push, delete remote branches, change `core.hooksPath`, or modify/delete `scripts/git-guard.mjs`, `.githooks/`, `.gitattributes`, `AGENTS.md`, `CLAUDE.md`, `.claude/settings*.json`, `.cursor/rules/`, `.github/`.

These rules are checked automatically by git hooks and Claude Code hooks. When something is blocked, follow the steps in the message. Do not try to work around it.
