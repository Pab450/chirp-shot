#!/usr/bin/env bash
# Exports every part in its assembled position to blender/parts/, for build_scene.py.
#
# The part names come from known_parts in assembly_parts.scad, so the list lives in one place.
# Environment:
#   OPENSCAD    OpenSCAD binary to use (default: openscad)
#
# Fails if OpenSCAD reports an error or a warning, or if a file comes out empty:
# a broken part must never reach Blender as a stale or empty STL.
set -euo pipefail
cd "$(dirname "$0")"
openscad_bin="${OPENSCAD:-openscad}"

parts="$(sed -n '/^known_parts = \[/,/\];/p' assembly_parts.scad | grep -o '"[a-z_]*"' | tr -d '"')"
if [ -z "$parts" ]; then
  echo "export-parts: no known_parts list found in assembly_parts.scad" >&2
  exit 1
fi

mkdir -p parts
for part in $parts; do
  stl_file="parts/$part.stl"
  rm -f "$stl_file"
  if ! log="$("$openscad_bin" -D "part=\"$part\"" -o "$stl_file" assembly_parts.scad 2>&1)"; then
    echo "$log" >&2
    echo "export-parts: OpenSCAD failed on $part" >&2
    exit 1
  fi
  if printf '%s\n' "$log" | grep -qE "ERROR|WARNING"; then
    echo "$log" >&2
    echo "export-parts: OpenSCAD reported a problem on $part" >&2
    exit 1
  fi
  if [ ! -s "$stl_file" ]; then
    echo "export-parts: $stl_file is missing or empty" >&2
    exit 1
  fi
  echo "exported $stl_file"
done
