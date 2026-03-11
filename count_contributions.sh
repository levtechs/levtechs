#!/usr/bin/env bash
# Count total lines of code contributed by a GitHub user across all repos.
# Usage:
#   ./count_contributions.sh              # uses gh auth user
#   ./count_contributions.sh <username>   # uses provided username
#
# One-liner:
#   curl -sL https://raw.githubusercontent.com/levtechs/levtechs/main/count_contributions.sh | bash
#   curl -sL https://raw.githubusercontent.com/levtechs/levtechs/main/count_contributions.sh | bash -s -- <username>
#
# Requirements: gh (GitHub CLI, authenticated), jq

# Check dependencies
for cmd in gh jq; do
  if ! command -v "$cmd" &>/dev/null; then
    echo "Error: '$cmd' is required but not installed." >&2
    exit 1
  fi
done

if [ -n "${1:-}" ]; then
  USERNAME="$1"
else
  USERNAME=$(gh api user --jq '.login' 2>/dev/null || true)
  if [ -z "$USERNAME" ]; then
    echo "Error: No username provided and 'gh' is not authenticated." >&2
    echo "Usage: $0 <github-username>" >&2
    exit 1
  fi
fi

# -- Collect all unique repos --
REPOS_RAW=$(mktemp)

# 1) Owned repos
gh repo list "$USERNAME" --limit 1000 --json nameWithOwner --jq '.[].nameWithOwner' >> "$REPOS_RAW" 2>/dev/null

# 2) Push event repos (single page, no --paginate)
gh api "users/$USERNAME/events?per_page=100" --jq '[.[] | select(.type == "PushEvent") | .repo.name] | unique | .[]' >> "$REPOS_RAW" 2>/dev/null || true

# 3) PR repos (single GraphQL call, no --paginate)
gh api graphql -f query='query { search(query: "author:'"$USERNAME"' is:pr", type: ISSUE, first: 100) { nodes { ... on PullRequest { repository { nameWithOwner } } } } }' --jq '[.data.search.nodes[].repository.nameWithOwner] | unique | .[]' >> "$REPOS_RAW" 2>/dev/null || true

REPOS=$(sort -u "$REPOS_RAW" | grep -v '^$')
rm -f "$REPOS_RAW"

REPO_COUNT=$(echo "$REPOS" | wc -l | tr -d ' ')
echo "=== Counting LOC for $USERNAME across $REPO_COUNT repos ==="
echo ""

TOTAL_ADDED=0
TOTAL_DELETED=0
COUNTER=0

while IFS= read -r repo; do
  [ -z "$repo" ] && continue
  COUNTER=$((COUNTER + 1))
  printf "[%d/%d] %-45s " "$COUNTER" "$REPO_COUNT" "$repo"

  # stats/contributors may return 202 on first call (computing). Retry up to 3x.
  STATS=""
  for attempt in 1 2 3; do
    STATS=$(gh api "repos/$repo/stats/contributors" 2>/dev/null || true)
    if echo "$STATS" | jq -e 'type == "array"' > /dev/null 2>&1; then
      break
    fi
    sleep 2
  done

  CONTRIB=$(echo "$STATS" | jq -r --arg user "$USERNAME" '
    if type == "array" then
      [ .[] | select(.author.login == $user) ] |
      if length > 0 then
        .[0] | "\([ .weeks[].a ] | add) \([ .weeks[].d ] | add)"
      else "0 0" end
    else "0 0" end
  ' 2>/dev/null || echo "0 0")

  ADDED=$(echo "$CONTRIB" | awk '{print $1}')
  DELETED=$(echo "$CONTRIB" | awk '{print $2}')
  ADDED=${ADDED:-0}
  DELETED=${DELETED:-0}

  if [ "$ADDED" != "0" ] || [ "$DELETED" != "0" ]; then
    printf "+%-8s -%-8s\n" "$ADDED" "$DELETED"
  else
    printf "(no data)\n"
  fi

  TOTAL_ADDED=$((TOTAL_ADDED + ADDED))
  TOTAL_DELETED=$((TOTAL_DELETED + DELETED))
done <<< "$REPOS"

echo ""
echo "============================================"
echo "  TOTAL LINES CONTRIBUTED by $USERNAME"
echo "============================================"
printf "  Lines added:    +%s\n" "$TOTAL_ADDED"
printf "  Lines deleted:  -%s\n" "$TOTAL_DELETED"
printf "  Net lines:       %s\n" "$((TOTAL_ADDED - TOTAL_DELETED))"
printf "  Total touched:   %s\n" "$((TOTAL_ADDED + TOTAL_DELETED))"
echo "============================================"
