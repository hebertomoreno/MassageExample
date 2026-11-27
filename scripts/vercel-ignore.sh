#!/bin/sh
# Vercel "Ignored Build Step" for this monorepo: exit 0 = skip the build, exit 1 = build.
# Usage (from a project's Root Directory): sh <path-to>/scripts/vercel-ignore.sh <paths to watch...>
#
# Compares against the last successful deployment's commit when Vercel provides it, else the
# previous commit. If there's nothing to compare with (first commit, shallow clone), it builds.

base="${VERCEL_GIT_PREVIOUS_SHA:-HEAD^}"

if ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  echo "No earlier commit to compare with, so building."
  exit 1
fi

if git diff --quiet "$base" HEAD -- "$@"; then
  echo "No changes in: $*. Skipping build."
  exit 0
fi

echo "Changes found in: $*. Building."
exit 1
