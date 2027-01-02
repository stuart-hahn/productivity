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
    for name in fernhollow-windows-installer fernhollow-mac-dmg; do
      mkdir "$work/$name"
      GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh run download "$run" -R "$SRC" -n "$name" -D "$work/$name"
    done
    exe=$(find "$work/fernhollow-windows-installer" -name '*.exe' | head -1)
    dmg=$(find "$work/fernhollow-mac-dmg" -name '*.dmg' | head -1)
    [ -f "$exe" ] && [ -f "$dmg" ] || { echo "::error::Run $run is missing an installer."; exit 1; }
    cp "$exe" "$page/Fernhollow-Setup.exe"
    cp "$dmg" "$page/Fernhollow.dmg"

    # The same commit's source, for its list of updates and for drawing Pip with the app's own art
    mkdir "$work/src"
    GH_TOKEN="$FERNHOLLOW_READ_TOKEN" gh api "repos/$SRC/tarball/$sha" > "$work/src.tar.gz"
    tar -xzf "$work/src.tar.gz" -C "$work/src" --strip-components=1
    src="$work/src"
    version=$(jq -r .version "$src/src-tauri/tauri.conf.json")
    count=1
    if [ -f "$src/updates.json" ]; then count=$(jq length "$src/updates.json"); fi
    if ! node --experimental-strip-types --no-warnings "$HERE/art.mts" "$src" "$count" > "$work/art.json"; then
      echo "::warning::Couldn't draw Pip from this build, so the page goes up without pictures."
      echo '{}' > "$work/art.json"
    fi
    jq -n --arg run_id "$run" --arg build "$number" --arg sha "$sha" --arg version "$version" --arg when "$when" \
      '{run_id: $run_id, build: $build, sha: $sha, version: $version, when: $when}' > "$page/build.json"
    python3 -I "$HERE/render.py" "$HERE/index.html" "$page" "$work/art.json" "$src/updates.json"
  else
    # Nothing newer to fetch (the CI files expire after 90 days), so keep the page as it is now.
    echo "No unexpired Fernhollow build found. Keeping the download page as it is."
    for f in index.html Fernhollow-Setup.exe Fernhollow.dmg build.json; do
      if ! curl -fsS --max-time 300 -o "$page/$f" "$SITE/$FERNHOLLOW_PAGE_PATH/$f"; then
        echo "::warning::There's no Fernhollow build to put on the download page yet."
        out included false
        return
      fi
    done
  fi

  mkdir -p "$dest/$FERNHOLLOW_PAGE_PATH"
  cp "$page"/* "$dest/$FERNHOLLOW_PAGE_PATH/"
  # pictures of the app, kept in this repo, so they come along whichever way the page was made
  cp -r "$HERE/pictures" "$dest/$FERNHOLLOW_PAGE_PATH/"
  echo "Download page ready: build $(jq -r .build "$page/build.json" 2>/dev/null || echo unknown)."
  [ -n "$work" ] && rm -rf "$work"
  out included true
}

case "${1:-}" in
  check) check ;;
  stage) stage "${2:?stage needs a folder}" ;;
  *) echo "usage: build.sh check | stage DIR" >&2; exit 2 ;;
esac
