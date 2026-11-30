#!/usr/bin/env bash
# Export every printable part listed in scripts/parts.list to an ASCII STL file.
#
# Usage: scripts/export-stl.sh [output_dir]
#   output_dir  defaults to 3d-model/stl
# Environment:
#   OPENSCAD    OpenSCAD binary to use (default: openscad)
#
# Fails if OpenSCAD reports an error or a warning, or if a file comes out empty.
set -euo pipefail
export LC_ALL=C   # decimal points, not commas, in awk and printf

model_dir="$(cd "$(dirname "$0")/.." && pwd)"
output_dir="${1:-$model_dir/stl}"
openscad_bin="${OPENSCAD:-openscad}"

mkdir -p "$output_dir"

while read -r part; do
    [ -n "$part" ] || continue
    stl_file="$output_dir/$part.stl"
    echo "Exporting $part -> $stl_file"
    rm -f "$stl_file"
    if ! log="$("$openscad_bin" --backend=manifold --export-format asciistl -o "$stl_file" "$model_dir/src/$part.scad" 2>&1)"; then
        echo "$log" >&2
        echo "export-stl: OpenSCAD failed on $part" >&2
        exit 1
    fi
    if printf '%s\n' "$log" | grep -qE "ERROR|WARNING"; then
        echo "$log" >&2
        echo "export-stl: OpenSCAD reported a problem on $part" >&2
        exit 1
    fi
    if [ ! -s "$stl_file" ]; then
        echo "export-stl: $stl_file is missing or empty" >&2
        exit 1
    fi
done < "$model_dir/scripts/parts.list"

echo "All parts exported to $output_dir"
