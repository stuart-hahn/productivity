#!/usr/bin/env bash
# Builds the hidden Fernhollow download page for the site workflow.
#
#   build.sh check          decide whether the site needs a new deploy
#   build.sh stage DIR      put the page and the newest installers in DIR
#
# Needs two repository secrets, passed in as environment variables:
#   FERNHOLLOW_READ_TOKEN   read-only token for stuart-hahn/fernhollow
#   FERNHOLLOW_PAGE_PATH    the page's folder name on the site (kept secret,
#                           because this repository is public)
set -euo pipefail

SRC=stuart-hahn/fernhollow
SITE=https://stuarthahn.com
HERE="$(cd "$(dirname "$0")" && pwd)"
EVENT="${EVENT:-workflow_dispatch}"
OUT_FILE="${GITHUB_OUTPUT:-/dev/stdout}"

out() { echo "$1=$2" >> "$OUT_FILE"; }

ready() {
  [ -n "${FERNHOLLOW_READ_TOKEN:-}" ] && [ -n "${FERNHOLLOW_PAGE_PATH:-}" ] || return 1
  if ! [[ "$FERNHOLLOW_PAGE_PATH" =~ ^[a-z0-9-]{20,80}$ ]]; then
    echo "::error::FERNHOLLOW_PAGE_PATH should be 20 to 80 lowercase letters, digits or dashes."
    exit 1
  fi
  if ! GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh api "repos/$SRC" --jq .full_name >/dev/null; then
    echo "::error::FERNHOLLOW_READ_TOKEN can't read $SRC. It may have expired, or it's missing Contents or Actions read access."
    exit 1
  fi
}

# The newest successful CI run on main whose two installers haven't expired.
newest_run() {
  GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh api \
    "repos/$SRC/actions/workflows/ci.yml/runs?branch=main&status=success&per_page=30" \
    --jq '.workflow_runs[] | select(.event == "push" or .event == "workflow_dispatch") | .id' |
  while read -r id; do
    n=$(GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh api "repos/$SRC/actions/runs/$id/artifacts" \
      --jq '[.artifacts[] | select(.expired | not) | select(.name == "fernhollow-windows-installer" or .name == "fernhollow-mac-dmg")] | length')
    if [ "$n" = "2" ]; then echo "$id"; return 0; fi
  done
}

live_run() {
  curl -fsS --max-time 30 "$SITE/$FERNHOLLOW_PAGE_PATH/build.json" 2>/dev/null | jq -r '.run_id // empty' 2>/dev/null || true
}

size() { awk -v b="$(stat -c %s "$1")" 'BEGIN { printf "%.1f MB", b / 1048576 }'; }

check() {
  if ! ready; then
    echo "::notice::The Fernhollow download page isn't set up yet, so the site deploys without it."
    if [ "$EVENT" = "schedule" ]; then out deploy false; else out deploy true; fi
    return
  fi
  [ "$EVENT" != "schedule" ] && { out deploy true; return; }
  new=$(newest_run || true)
  old=$(live_run)
  if [ -n "$new" ] && [ "$new" != "$old" ]; then
    echo "A newer Fernhollow build is ready (run $new)."
    out deploy true
  else
    echo "The download page already has the newest build."
    out deploy false
  fi
}

stage() {
  dest="$1"
  if ! ready; then out included false; return; fi
  work="$(mktemp -d)"
  page="$work/page"
  mkdir -p "$page"
  run=$(newest_run || true)

  if [ -n "$run" ]; then
    info=$(GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh api "repos/$SRC/actions/runs/$run")
    sha=$(jq -r .head_sha <<<"$info")
    number=$(jq -r .run_number <<<"$info")
    when=$(jq -r .head_commit.timestamp <<<"$info")
    version=$(GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh api "repos/$SRC/contents/src-tauri/tauri.conf.json?ref=$sha" \
      --jq .content | base64 -d | jq -r .version)
    for name in fernhollow-windows-installer fernhollow-mac-dmg; do
      mkdir "$work/$name"
      GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh run download "$run" -R "$SRC" -n "$name" -D "$work/$name"
    done
    exe=$(find "$work/fernhollow-windows-installer" -name '*.exe' | head -1)
    dmg=$(find "$work/fernhollow-mac-dmg" -name '*.dmg' | head -1)
    [ -f "$exe" ] && [ -f "$dmg" ] || { echo "::error::Run $run is missing an installer."; exit 1; }
    cp "$exe" "$page/Fernhollow-Setup.exe"
    cp "$dmg" "$page/Fernhollow.dmg"
    jq -n --arg run_id "$run" --arg build "$number" --arg sha "$sha" --arg version "$version" --arg when "$when" \
      '{run_id: $run_id, build: $build, sha: $sha, version: $version, when: $when}' > "$page/build.json"
  else
    # Nothing newer to fetch (the CI files expire after 90 days), so keep what the page has now.
    echo "No unexpired Fernhollow build found. Keeping the installers already on the page."
    for f in Fernhollow-Setup.exe Fernhollow.dmg build.json; do
      if ! curl -fsS --max-time 300 -o "$page/$f" "$SITE/$FERNHOLLOW_PAGE_PATH/$f"; then
        echo "::warning::There's no Fernhollow build to put on the download page yet."
        out included false
        return
      fi
    done
  fi

  version=$(jq -r .version "$page/build.json")
  number=$(jq -r .build "$page/build.json")
  when=$(jq -r .when "$page/build.json")
  day=$(TZ=America/New_York date -d "$when" '+%B %-d, %Y')
  iso=$(TZ=America/New_York date -d "$when" '+%Y-%m-%d')
  sed -e "s/__VERSION__/$version/g" -e "s/__BUILD__/$number/g" \
      -e "s/__DATE__/$day/g" -e "s/__DATE_ISO__/$iso/g" \
      -e "s/__MAC_SIZE__/$(size "$page/Fernhollow.dmg")/g" \
      -e "s/__WIN_SIZE__/$(size "$page/Fernhollow-Setup.exe")/g" \
      "$HERE/index.html" > "$page/index.html"

  mkdir -p "$dest/$FERNHOLLOW_PAGE_PATH"
  cp "$page"/* "$dest/$FERNHOLLOW_PAGE_PATH/"
  rm -rf "$work"
  echo "Download page ready: version $version, build $number, $day."
  out included true
}

case "${1:-}" in
  check) check ;;
  stage) stage "${2:?stage needs a folder}" ;;
  *) echo "usage: build.sh check | stage DIR" >&2; exit 2 ;;
esac
