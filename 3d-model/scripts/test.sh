#!/usr/bin/env bash
# Test suite for the OpenSCAD model. Exits non-zero on any failure.
#
# 1. tests/fit_checks.scad passes with the default parameters.
# 2. The same checks fail when a parameter is broken on purpose (proves the asserts can fail).
# 3. Every part exports to a non-empty STL that lies on the bed (z = 0) and fits the print bed.
# 4. The committed STL files in stl/ have the size and volume of a fresh export, so they are not stale.
# 5. The assembly and the Blender part file evaluate without errors or warnings.
#
# OpenSCAD exits 0 even when an assert fails, so this script reads its output instead.
# Environment:
#   OPENSCAD    OpenSCAD binary to use (default: openscad)
set -euo pipefail
export LC_ALL=C   # decimal points, not commas, in awk and printf

model_dir="$(cd "$(dirname "$0")/.." && pwd)"
openscad_bin="${OPENSCAD:-openscad}"
tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

failures=0
pass() { echo "ok   $*"; }
fail() { echo "FAIL $*"; failures=$((failures + 1)); }

# Runs the fit checks with optional -D overrides. Leaves the full output in $fit_output.
# Returns 0 only when the run reached FIT_CHECKS_PASSED without any error or warning.
fit_output=""
run_fit_checks() {
    local echo_file="$tmp_dir/fit_checks.echo"
    rm -f "$echo_file"
    local console=""
    local status=0
    console="$("$openscad_bin" "$@" -o "$echo_file" "$model_dir/tests/fit_checks.scad" 2>&1)" || status=$?
    fit_output="$console"$'\n'"$(cat "$echo_file" 2>/dev/null || true)"
    [ "$status" -eq 0 ] || return 1
    if printf '%s\n' "$fit_output" | grep -qE "ERROR|WARNING"; then return 1; fi
    printf '%s\n' "$fit_output" | grep -q "FIT_CHECKS_PASSED"
}

echo "== Fit checks"
if run_fit_checks; then
    pass "fit_checks.scad passes with the default parameters"
else
    printf '%s\n' "$fit_output"
    fail "fit_checks.scad fails with the default parameters"
fi
bed_limit="$(printf '%s\n' "$fit_output" | sed -n 's/.*BED_LIMIT=\([0-9.]*\) \([0-9.]*\) \([0-9.]*\).*/\1 \2 \3/p' | head -n 1)"
if [ -z "$bed_limit" ]; then
    fail "fit_checks.scad did not report BED_LIMIT"
    bed_limit="0 0 0"
fi

echo "== Negative fit checks (each broken parameter must be caught by the expected assert)"
# Format: override|text the failed assert must print
negative_cases=(
    "camera_to_perch=120|camera to perch is 120 mm"
    "box_wall=2|box wall 2 mm is under 3 mm"
    "battery_holder_size=[95,21,19]|battery holder does not fit inside the box"
    "house_wall=2|house wall 2 mm is under 3 mm"
    "roof_tilt=40|roof tilt 40 is outside 25 to 35 degrees"
    "roof_back_overhang=10|roof overhang 10 mm is under 20 mm (back)"
    "roof_side_overhang=50|roof back (226 x"
    "panel_pocket_depth=3|solar panel must stand proud of its pocket"
    "fixing_point_x=20|fixing points are too close"
    "chimney_y=-2|chimney touches the ridge board"
    "esp32cam_wire_room=20|battery holder overlaps ESP32-CAM wires"
    "lid_screw_length=40|lid screws bite -2 mm into the lid"
    "drip_groove_from_eave=10|eave drip groove runs under the solar panel pocket"
)
for negative_case in "${negative_cases[@]}"; do
    override="${negative_case%%|*}"
    expected="${negative_case#*|}"
    if run_fit_checks -D "$override"; then
        fail "-D $override was not detected"
    elif printf '%s\n' "$fit_output" | grep -qF "$expected"; then
        pass "-D $override is detected: $expected"
    else
        printf '%s\n' "$fit_output"
        fail "-D $override failed, but not with: $expected"
    fi
done

echo "== STL export"
stl_dir="$tmp_dir/stl"
if OPENSCAD="$openscad_bin" "$model_dir/scripts/export-stl.sh" "$stl_dir" > "$tmp_dir/export.log" 2>&1; then
    pass "export-stl.sh exported every part"
else
    cat "$tmp_dir/export.log"
    fail "export-stl.sh failed"
fi

# Prints: facet_count size_x size_y size_z lowest_z volume_mm3 of an ASCII STL file.
# The volume sums the signed tetrahedra of each facet: it does not depend on how the faces are split.
stl_stats() {
    awk '
        $1 == "facet" { facets++; corner = 0 }
        $1 == "vertex" {
            corner++
            for (axis = 1; axis <= 3; axis++) {
                value = $(axis + 1) + 0
                v[corner, axis] = value
                if (!seen || value < low[axis]) low[axis] = value
                if (!seen || value > high[axis]) high[axis] = value
            }
            seen = 1
            if (corner == 3)
                volume += (v[1,1] * (v[2,2] * v[3,3] - v[2,3] * v[3,2]) \
                         - v[1,2] * (v[2,1] * v[3,3] - v[2,3] * v[3,1]) \
                         + v[1,3] * (v[2,1] * v[3,2] - v[2,2] * v[3,1])) / 6
        }
        END { printf "%d %.1f %.1f %.1f %.3f %.0f\n", facets, high[1] - low[1], high[2] - low[2], high[3] - low[3], low[3], volume }
    ' "$1"
}

read -r bed_x bed_y bed_z <<< "$bed_limit"
while read -r part; do
    [ -n "$part" ] || continue
    stl_file="$stl_dir/$part.stl"
    if [ ! -s "$stl_file" ]; then
        fail "$part.stl is missing or empty"
        continue
    fi
    read -r facets size_x size_y size_z low_z volume <<< "$(stl_stats "$stl_file")"
    # Sizes, not bytes: another OpenSCAD version may write the same shape with other facets.
    committed_file="$model_dir/stl/$part.stl"
    if [ ! -s "$committed_file" ]; then
        fail "stl/$part.stl is not committed"
    else
        read -r _ committed_x committed_y committed_z _ committed_volume <<< "$(stl_stats "$committed_file")"
        # 0.01 % of the volume absorbs rounding between OpenSCAD versions, not a changed hole.
        same_volume="$(awk -v a="$volume" -v b="$committed_volume" 'BEGIN { d = a - b; if (d < 0) d = -d; print (d <= a * 0.0001 + 1) ? "yes" : "no" }')"
        if [ "$committed_x $committed_y $committed_z" != "$size_x $size_y $size_z" ] || [ "$same_volume" = "no" ]; then
            fail "stl/$part.stl is stale: $committed_x x $committed_y x $committed_z mm and $committed_volume mm3, the sources give $size_x x $size_y x $size_z mm and $volume mm3. Run scripts/export-stl.sh"
        fi
    fi
    if [ "$facets" -eq 0 ]; then
        fail "$part.stl has no facets"
        continue
    fi
    # Print orientation: the part must stand on the bed, not float above it or sink into it.
    on_bed="$(awk -v z="$low_z" 'BEGIN { print (z > -0.01 && z < 0.01) ? "yes" : "no" }')"
    if [ "$on_bed" = "no" ]; then
        fail "$part.stl does not lie on the bed: its lowest point is at z = $low_z mm"
        continue
    fi
    fits="$(awk -v x="$size_x" -v y="$size_y" -v z="$size_z" -v bx="$bed_x" -v by="$bed_y" -v bz="$bed_z" \
        'BEGIN { print ((x <= bx && y <= by && z <= bz) || (y <= bx && x <= by && z <= bz)) ? "yes" : "no" }')"
    if [ "$fits" = "yes" ]; then
        pass "$part.stl: $facets facets, $size_x x $size_y x $size_z mm, fits $bed_x x $bed_y x $bed_z mm"
    else
        fail "$part.stl: $size_x x $size_y x $size_z mm does not fit $bed_x x $bed_y x $bed_z mm"
    fi
done < "$model_dir/scripts/parts.list"

echo "== Assembly"
assembly_status=0
assembly_log="$("$openscad_bin" -o "$tmp_dir/assembly.csg" "$model_dir/src/assembly.scad" 2>&1)" || assembly_status=$?
if [ "$assembly_status" -ne 0 ] || printf '%s\n' "$assembly_log" | grep -qE "ERROR|WARNING"; then
    echo "$assembly_log"
    fail "assembly.scad does not evaluate cleanly"
else
    pass "assembly.scad evaluates cleanly"
fi
parts_status=0
parts_log="$("$openscad_bin" -o "$tmp_dir/assembly_parts.csg" "$model_dir/blender/assembly_parts.scad" 2>&1)" || parts_status=$?
if [ "$parts_status" -ne 0 ] || printf '%s\n' "$parts_log" | grep -qE "ERROR|WARNING"; then
    echo "$parts_log"
    fail "blender/assembly_parts.scad does not evaluate cleanly"
else
    pass "blender/assembly_parts.scad evaluates cleanly"
fi

echo
if [ "$failures" -gt 0 ]; then
    echo "$failures test(s) failed"
    exit 1
fi
echo "All tests passed"
