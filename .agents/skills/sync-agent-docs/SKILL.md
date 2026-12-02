---
name: sync-agent-docs
description: Replay agent docs (tickets, specs, ADRs, GLOSSARY.md, AGENTS.md) from a working branch onto `setup`, keeping history. Use when the user asks to sync or pull agent docs from a branch, or before deleting or upstreaming a working branch.
---

Working branches carry agent docs mixed into code commits, and upstream receives the code. This skill **replays** the docs half of each commit onto `setup`: same message, same author date, docs paths only.

`scripts/sync.sh` does the mechanics. It owns the path list: the doc paths sync by default, and `--include-tooling` adds `.agents`, `.claude` and `skills-lock.json`. Pass the flag only when the user asks for skills to sync.

One branch per invocation. Replay starts after a **high-water mark**: the newest `Synced-From: <branch>@<sha>` trailer on `setup`, or the commit given with `--from`.

## Steps

1. **Pick the workspace.** Run from a clean checkout of `setup`. If the user is on another branch, create a worktree: `git worktree add .claude/worktrees/sync-agent-docs setup`. Run every later command from that checkout. Done when `git branch --show-current` prints `setup` and `git status --porcelain` prints nothing.

2. **List the pending commits.** `scripts/sync.sh list <branch>`. Exit 2 means no high-water mark exists: ask the user which commit to start after, then pass `--from <sha>`. Exit 3 means the recorded commit left the branch (rebase or force-push): ask the user for a new starting commit. The first sync of `improve-var-extraction` lands here, because its docs arrived by copy. Done when the list prints and you know the starting commit.

3. **Replay.** `scripts/sync.sh apply <branch> [--from <sha>]`. Each commit lands on `setup` with the original subject, the original author and the trailer. Commits with no changes in the doc paths are skipped, as are merges. Exit 4 means a conflict: resolve it by reading both sides (`setup` may have changed the file since the fork), `git add` the result, run `scripts/sync.sh commit <branch> <sha>`, then repeat `apply`. If `apply` left no conflict markers, the patch had no common base: apply it by hand with `git diff <sha>^ <sha> -- <paths> | git apply --reject` and fix the `.rej` files. Done when `apply` exits 0 and `list` reports zero pending.

4. **Check `GLOSSARY.md`.** Every term is defined once, and each definition uses the vocabulary the file settled on (the file's own header says how it grows). Merge duplicates the replay created. Done when `git diff <start>..HEAD -- GLOSSARY.md` shows no term defined twice.

5. **Report.** Give the user the count replayed and skipped, the `setup` commit range, and a reminder that nothing is pushed. The user pushes.

## Before deleting a branch

Run step 2 against the branch. Pending commits mean the branch holds docs that `setup` lacks: finish the sync first.
