#!/usr/bin/env bash
# Replay the agent-doc portion of a branch's commits onto the current branch (setup).
#
#   sync.sh list   <branch> [--from SHA] [--include-tooling]
#   sync.sh apply  <branch> [--from SHA] [--include-tooling]
#   sync.sh commit <branch> <sha> [--include-tooling]   # after resolving a conflict from apply
#
# --from SHA: replay commits after SHA (exclusive). Overrides the Synced-From trailer.
# Exit codes: 2 no high-water mark, 3 high-water mark not in branch, 4 conflict.
set -euo pipefail

DOC_PATHS=(.scratch docs/adr docs/agents GLOSSARY.md AGENTS.md)
TOOLING_PATHS=(.agents .claude skills-lock.json)

die() { echo "sync.sh: $1" >&2; exit "${2:-1}"; }

[[ $# -ge 2 ]] || die "usage: sync.sh list|apply|commit <branch> ..."
cmd=$1 branch=$2
shift 2
git rev-parse --verify --quiet "$branch^{commit}" >/dev/null || die "unknown branch: $branch"

from="" sha="" paths=("${DOC_PATHS[@]}")
if [[ $cmd == commit ]]; then sha=${1:?commit needs a sha}; shift; fi
while [[ $# -gt 0 ]]; do
  case $1 in
    --from) from=${2:?--from needs a sha}; shift 2 ;;
    --include-tooling) paths+=("${TOOLING_PATHS[@]}"); shift ;;
    *) die "unknown argument: $1" ;;
  esac
done

start_point() {
  if [[ -n $from ]]; then git rev-parse "$from^{commit}"; return; fi
  local last
  last=$(git log -n 1 --fixed-strings --grep="Synced-From: $branch@" --format=%B \
    | sed -n "s/^Synced-From: $branch@//p" | head -n 1)
  [[ -n $last ]] || die "no Synced-From trailer for $branch on $(git branch --show-current); pass --from SHA" 2
  git merge-base --is-ancestor "$last" "$branch" \
    || die "recorded commit $last is not in $branch (rebased?); pass --from SHA" 3
  echo "$last"
}

commit_one() {
  local c=$1 msg
  if git diff --cached --quiet; then
    echo "skip   $(git log -1 --format='%h %s' "$c") (no net change)"
    return
  fi
  msg=$(mktemp)
  { git log -1 --format=%B "$c"; echo; echo "Synced-From: $branch@$c"; } >"$msg"
  git commit --quiet --author="$(git log -1 --format='%an <%ae>' "$c")" \
    --date="$(git log -1 --format=%aI "$c")" -F "$msg"
  rm -f "$msg"
  echo "replay $(git log -1 --format='%h %s' "$c")"
}

if [[ $cmd == commit ]]; then
  commit_one "$(git rev-parse "$sha^{commit}")"
  exit 0
fi

start=$(start_point)
mapfile -t pending < <(git rev-list --no-merges --reverse "$start..$branch" -- "${paths[@]}")

case $cmd in
  list)
    echo "start after: $(git log -1 --format='%h %s' "$start")"
    for c in "${pending[@]}"; do git log -1 --format='%h %s' "$c"; done
    echo "pending: ${#pending[@]}"
    ;;
  apply)
    [[ -z $(git status --porcelain) ]] || die "working tree is not clean"
    patch=$(mktemp)
    for c in "${pending[@]}"; do
      git diff -M "$c^" "$c" -- "${paths[@]}" >"$patch"
      if [[ -s $patch ]] && ! git apply --3way --index "$patch" 2>&1; then
        rm -f "$patch"
        echo "conflict replaying $(git log -1 --format='%h %s' "$c")" >&2
        echo "resolve, git add, then: sync.sh commit $branch $c" >&2
        exit 4
      fi
      commit_one "$c"
    done
    rm -f "$patch"
    ;;
  *) die "unknown command: $cmd" ;;
esac
