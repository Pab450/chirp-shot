#!/usr/bin/env bash
# Collision checks: for each pair of items, OpenSCAD renders their intersection in the
# assembled position. Any volume over 0.5 mm3 is a collision.
# A control pair that must collide proves the check can fail.
#
# Usage: scripts/collisions.sh            all pairs
# Environment:
#   OPENSCAD    OpenSCAD binary to use (default: openscad)
set -euo pipefail
export LC_ALL=C
model_dir="$(cd "$(dirname "$0")/.." && pwd)"
openscad_bin="${OPENSCAD:-openscad}"
tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT
failures=0

# Prints the volume in mm3 of the intersection, 0 when it is empty.
intersection_volume() {
    local stl="$tmp_dir/hit.stl"
    rm -f "$stl"
    local log status=0
    log="$("$openscad_bin" --backend=manifold --export-format asciistl -o "$stl" "$@" "$model_dir/tests/collisions.scad" 2>&1)" || status=$?
    if printf '%s\n' "$log" | grep -qE "ERROR|WARNING"; then echo "$log" >&2; echo "ERROR"; return; fi
    # An empty intersection exports nothing: that is the "no collision" case.
    if printf '%s\n' "$log" | grep -q "top level object is empty"; then echo 0; return; fi
    if [ "$status" -ne 0 ] || [ ! -s "$stl" ]; then echo "$log" >&2; echo "ERROR"; return; fi
    awk '
        $1 == "vertex" { c++; v[c,1] = $2; v[c,2] = $3; v[c,3] = $4
            if (c == 3) { vol += (v[1,1]*(v[2,2]*v[3,3]-v[2,3]*v[3,2]) - v[1,2]*(v[2,1]*v[3,3]-v[2,3]*v[3,1]) + v[1,3]*(v[2,1]*v[3,2]-v[2,2]*v[3,1])) / 6; c = 0 } }
        END { if (vol < 0) vol = -vol; printf "%.2f\n", vol }' "$stl"
}

# check <expect: clear|hit> <a> <b> [extra -D ...]
check() {
    local expect="$1" a="$2" b="$3"; shift 3
    local volume
    volume="$(intersection_volume -D "a=\"$a\"" -D "b=\"$b\"" "$@")"
    local label="$a / $b${*:+ ($*)}"
    if [ "$volume" = "ERROR" ]; then
        echo "FAIL $label: OpenSCAD error"; failures=$((failures + 1)); return
    fi
    local hit
    hit="$(awk -v v="$volume" 'BEGIN { print (v > 0.5) ? "hit" : "clear" }')"
    if [ "$hit" = "$expect" ]; then
        echo "ok   $label: ${volume} mm3"
    else
        local where=""
        [ "$hit" = "hit" ] && where="$(awk '$1 == "vertex" { for (i = 2; i <= 4; i++) { if (!s || $i < lo[i]) lo[i] = $i; if (!s || $i > hi[i]) hi[i] = $i } s = 1 }
            END { printf "at x %.1f..%.1f y %.1f..%.1f z %.1f..%.1f", lo[2], hi[2], lo[3], hi[3], lo[4], hi[4] }' "$tmp_dir/hit.stl")"
        echo "FAIL $label: ${volume} mm3, expected $expect $where"; failures=$((failures + 1))
    fi
}

echo "== Control: the check must see a real collision"
check hit box battery -D 'battery_y_shift=-40'

echo "== Printed parts"
for pair in "box lid" "box base" "box house" "box window_ring" "box usb_plug" "box pir_cup" \
            "lid house" "lid roof_front" "lid roof_back" "house base" "house roof_front" "house roof_back" \
            "roof_front roof_back" "roof_back panel_lock" "tray base" "perch tray" "house tray" \
            "house window_ring" "house usb_plug" "base window_ring" "tray window_ring"; do
    read -r a b <<< "$pair"; check clear "$a" "$b"
done

echo "== Bought parts in their places"
for pair in "battery box" "battery lid" "tp4056 box" "tp4056 lid" "tp4056 usb_plug" "mt3608 box" "mt3608 lid" \
            "am312 box" "am312 pir_cup" "am312 lid" "am312 house" "wagos box" "wagos lid" "gland box" "gland base" \
            "window_disc box" "window_disc window_ring" "solar_panel roof_back" "solar_panel panel_lock" \
            "battery tp4056" "battery mt3608" "silica lid" "silica box" "silica tp4056" "silica mt3608" "usb_cable box" "usb_cable house"; do
    read -r a b <<< "$pair"; check clear "$a" "$b"
done

echo "== Camera support at every tilt step"
for tilt in -10 -5 0 5 10; do
    for pair in "cradle box" "cradle lid" "esp32cam box" "esp32cam lid" "esp32cam cradle" "esp32cam pir_cup" \
                "cradle pir_cup" "esp32cam battery" "cradle battery" "esp32cam wagos" "cradle wagos" "cradle gland" "esp32cam gland" "cradle silica" "esp32cam silica"; do
        read -r a b <<< "$pair"; check clear "$a" "$b" -D "tilt=$tilt"
    done
done

echo "== House: dropped in front of its place, then slid back"
for z in 0 15 30 45 60 90; do check clear house box -D "house_at=[-8, $z]"; check clear house lid -D "house_at=[-8, $z]"; done
for y in -8 -6 -4 -2; do
    for b in box lid usb_plug_out base; do check clear house "$b" -D "house_at=[$y, 0]"; done
done

echo
if [ "$failures" -gt 0 ]; then echo "$failures collision check(s) failed"; exit 1; fi
echo "No collision"
