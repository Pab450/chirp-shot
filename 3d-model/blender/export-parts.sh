#!/usr/bin/env bash
# Exports every part in its assembled position to blender/parts/, for build_scene.py.
#
# The part names come from printed_parts and bought_parts in assembly_parts.scad.
# Environment:
#   OPENSCAD    OpenSCAD binary to use (default: openscad)
#   PARTS_DIR   where to write the STL files (default: blender/parts)
#   PARTS_DIR   where to write the STL files (default: blender/parts)
#
# Fails if OpenSCAD reports an error or a warning, or if a file comes out empty:
# a broken part must never reach Blender as a stale or empty STL.
set -euo pipefail
cd "$(dirname "$0")"
openscad_bin="${OPENSCAD:-openscad}"

parts="$(sed -n '/^printed_parts = \[/,/\];/p; /^bought_parts = \[/,/\];/p' assembly_parts.scad | grep -o '"[a-z_0-9]*"' | tr -d '"')"
if [ -z "$parts" ]; then
  echo "export-parts: no part list found in assembly_parts.scad" >&2
  exit 1
fi

out_dir="${PARTS_DIR:-parts}"
mkdir -p "$out_dir"
for part in $parts; do
  stl_file="$out_dir/$part.stl"
  rm -f "$stl_file"
  if ! log="$("$openscad_bin" --backend=manifold -D "part=\"$part\"" --export-format asciistl -o "$stl_file" assembly_parts.scad 2>&1)"; then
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
