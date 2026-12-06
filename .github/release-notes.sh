#!/usr/bin/env bash
# Writes the notes of the GitHub release of each version given (1.0.0 1.0.1…):
# its section of CHANGELOG.md, a download table and the SHA-256 of each installer.
# The checksums are computed once and kept in the release as SHA256SUMS.
# Needs gh, with GH_TOKEN allowed to write the repository's releases.
set -euo pipefail

repo="${GITHUB_REPOSITORY:?}"
work="$(mktemp -d)"

section() { # the lines under "## <version>", up to the next "## "
  awk -v v="$1" '$0 == "## " v { found = 1; next } /^## / { if (found) exit } found' CHANGELOG.md |
    sed -e '/./,$!d' | tac | sed -e '/./,$!d' | tac
}

for version in "$@"; do
  tag="v$version"
  if ! assets="$(gh release view "$tag" --repo "$repo" --json assets --jq '.assets[].name' 2>/dev/null)"; then
    echo "::notice::$tag: no release, skipped"
    continue
  fi
  notes="$(section "$version")"
  if [ -z "$notes" ]; then
    echo "::notice::$tag: not in CHANGELOG.md, skipped"
    continue
  fi

  pick() { grep -E "$1" <<<"$assets" | head -n 1 || true; }
  exe="$(pick '_x64-setup\.exe$')"
  dmg="$(pick '\.dmg$')"
  appimage="$(pick '\.AppImage$')"
  deb="$(pick '\.deb$')"
  files=()
  for f in "$exe" "$dmg" "$appimage" "$deb"; do if [ -n "$f" ]; then files+=("$f"); fi; done
  if [ ${#files[@]} -eq 0 ]; then
    echo "::notice::$tag: no installer yet, skipped"
    continue
  fi

  dir="$work/$tag"
  mkdir -p "$dir"
  if grep -qx SHA256SUMS <<<"$assets"; then
    gh release download "$tag" --repo "$repo" --pattern SHA256SUMS --dir "$dir"
  else
    for f in "${files[@]}"; do gh release download "$tag" --repo "$repo" --pattern "$f" --dir "$dir"; done
    (cd "$dir" && sha256sum "${files[@]}" >SHA256SUMS)
    gh release upload "$tag" --repo "$repo" "$dir/SHA256SUMS" --clobber
  fi

  url="https://github.com/$repo/releases/download/$tag"
  link() { echo "[$1]($url/$1)"; }
  {
    echo "$notes"
    echo
    echo "### Download"
    echo
    echo "| System | File |"
    echo "|---|---|"
    if [ -n "$exe" ]; then echo "| **Windows** 10 / 11 | $(link "$exe") |"; fi
    if [ -n "$dmg" ]; then echo "| **macOS**, Apple Silicon and Intel | $(link "$dmg") |"; fi
    if [ -n "$appimage" ] && [ -n "$deb" ]; then
      echo "| **Linux** | $(link "$appimage") or $(link "$deb") |"
    elif [ -n "$appimage$deb" ]; then
      echo "| **Linux** | $(link "$appimage$deb") |"
    fi
    echo
    echo "Already have Sally? Nothing to do: she downloads the new version in the background and installs it when you close her."
    echo
    echo "The installers are not code-signed yet."
    echo "- **Windows:** SmartScreen may show *Windows protected your PC*. Click *More info* → *Run anyway*."
    echo "- **macOS:** if Sally \"cannot be opened\" or \"is damaged\", right-click the app → *Open*, or run \`xattr -cr /Applications/Sally.app\` once."
    echo
    echo "### SHA-256"
    echo
    echo '```'
    cat "$dir/SHA256SUMS"
    echo '```'
  } >"$dir/notes.md"

  gh release edit "$tag" --repo "$repo" --title "Sally $version" --notes-file "$dir/notes.md"
  echo "::notice::$tag: notes written"
done
