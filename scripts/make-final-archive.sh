#!/usr/bin/env bash
# Builds the final-package archive from the repository files (tracked plus new, non-ignored files).
# Usage: scripts/make-final-archive.sh [output-dir]      (default: current directory)
#
# Excludes: local tool settings (.claude/), Python caches, node_modules, cdk.out, build output and macOS
# files. Refuses to build if a credential-like string is found. Writes MANIFEST.txt into the archive with
# the commit, the file count and the SHA-256 of the report and of the key result files.
set -euo pipefail

cd "$(dirname "$0")/.."
OUT_DIR="${1:-.}"
NAME="rescuenet-final-evidence"
STAMP="$(date +%Y-%m-%d)"
COMMIT="$(git rev-parse --short HEAD)"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
TMP="$(mktemp -d)"
STAGE="$TMP/$NAME"
mkdir -p "$STAGE"

# 1. file list: tracked + untracked-but-not-ignored, minus exclusions
git ls-files --cached --others --exclude-standard \
  | grep -v -E '^(\.claude/|mobile/\.claude/)|__pycache__|(^|/)\.DS_Store$|(^|/)~\$|^docs/evidence/sprint-6/out/' \
  | sort -u > "$TMP/files.txt"

# 2. credential scan over the text files in the list (patterns for AWS keys, Slack tokens, API keys, private keys, webhook URLs)
if grep -v -E '\.(png|jpg|pdf|docx|pptx|zip)$|package-lock\.json$|^scripts/make-final-archive\.sh$' "$TMP/files.txt" \
  | xargs grep -n -I -E 'AKIA[0-9A-Z]{16}|xox[bpao]-[0-9A-Za-z-]{10,}|sk-[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY|aws_secret_access_key|hooks\.slack\.com/services/[A-Z0-9/]+|AIza[0-9A-Za-z_-]{30,}' 2>/dev/null; then
  echo "Refusing to build: credential-like text found (see above)." >&2
  exit 1
fi

# 3. copy
while IFS= read -r f; do
  [ -f "$f" ] || continue
  mkdir -p "$STAGE/$(dirname "$f")"
  cp -p "$f" "$STAGE/$f"
done < "$TMP/files.txt"

# 4. manifest
{
  echo "RescueNet final package archive"
  echo "Built: $STAMP"
  echo "Commit: $COMMIT (branch $BRANCH); uncommitted files are included if they are not ignored"
  echo "Files: $(wc -l < "$TMP/files.txt" | tr -d ' ')"
  echo
  echo "SHA-256 of key files"
  for f in docs/CISC699_Final_Technical_Evidence_Report.pdf docs/CISC699_Final_Technical_Evidence_Report.docx \
           eval/results/ablation.json docs/evidence/sprint-7/formula-comparison.json docs/evidence/final/jest-results.json \
           KNOWN_ISSUES.md docs/AI_USE_LOG.md package-lock.json; do
    [ -f "$f" ] && shasum -a 256 "$f" | awk '{print $1 "  " $2}'
  done
  echo
  echo "Reproduce: see README.md, section 'Final package'. Not included: node_modules, cdk.out, local tool settings, credentials."
} > "$STAGE/MANIFEST.txt"

# 5. zip and integrity test
mkdir -p "$OUT_DIR"
OUT="$(cd "$OUT_DIR" && pwd)/$NAME.zip"
rm -f "$OUT"
( cd "$TMP" && zip -q -r "$OUT" "$NAME" )
unzip -tq "$OUT" >/dev/null && echo "zip integrity: OK"
echo "wrote $OUT ($(du -h "$OUT" | awk '{print $1}'), $(unzip -l "$OUT" | tail -1 | awk '{print $2}') files)"
rm -rf "$TMP"
