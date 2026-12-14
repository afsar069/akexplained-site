#!/usr/bin/env bash
set -euo pipefail

# Run both suites on the actual candidate. Review and integrate any new main
# on the feature branch before updating this pin. CI cannot resolve conflicts.
reviewed=ec68c92de33e64815510f1c71b261accca91c2a0
git fetch --no-tags origin refs/heads/main
main=$(git rev-parse FETCH_HEAD)
echo "PHASE10_FEATURE_SHA $(git rev-parse HEAD)"
echo "PHASE10_MAIN_SHA $main"
if [[ "$main" != "$reviewed" ]]; then
  echo "Main has changed since review. Stop and reconcile the candidate." >&2
  exit 1
fi
git merge-base --is-ancestor "$main" HEAD
git diff --exit-code --quiet HEAD --
# Check the integration and subsequent changes against the paused-freeze head.
freeze=46dd9f7b40d307c2afcd49bc21966751fbec001d
git merge-base --is-ancestor "$freeze" HEAD
git diff --check "$freeze" HEAD
echo "PHASE12_REVIEWED_MAIN_INCLUDED_OK"
