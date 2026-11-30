#!/usr/bin/env python3
"""Centre of gravity of the assembled feeder, and the check of the hanging point.

Reads the parts in their assembled position from blender/parts/ (run blender/export-parts.sh
first) and the print masses from print-table.json (run scripts/print_table.py first).
Printed parts: their slicer mass, at the centroid of their solid. Bought parts: a typical mass,
at the centroid of their envelope. Seeds: 0 to 60 g, spread over the trough floor.
The holes sit above the centre of gravity with 30 g of seeds, so the tilt stays small from
an empty to a full trough.

Checks that the hanging holes in the ridge cap sit above the centre of gravity: the feeder
must hang level, within max_tilt_deg, empty and full.

Usage: scripts/mass_properties.py [--json]
"""

import json
import math
import os
import subprocess
import sys
from pathlib import Path

MODEL = Path(__file__).resolve().parent.parent
PARTS = Path(os.environ.get("PARTS_DIR", MODEL / "blender" / "parts"))
TABLE = MODEL / "print-table.json"
MAX_TILT_DEG = 5.0      # the camera support corrects up to 10 degrees
SEED_MASSES = [0, 30, 60]

# Bought parts, in grams. Sources: datasheets and vendor pages (README, "Component sizes").
BOUGHT_GRAMS = {
    "esp32cam": 10,
    "am312": 2,
    "battery": 45 + 9,      # Samsung 25R (45 g) in its holder with wires
    "tp4056": 3,
    "mt3608": 3,
    "wagos": 2 * 2.6,
    "gland": 5,
    "silica": 1,
    "o_rings": 1,
    "window_disc": 0.5,
    "solar_panel": 58,      # Amazon listing B09HPWGGYN
}
SCREWS_GRAMS = 8 * 0.9      # eight M3 x 12 screws, in the house and the box
WIRES_GRAMS = 10


def read_stl(path):
    """Triangles of an ASCII STL file."""
    triangles, corner = [], []
    with open(path) as handle:
        for line in handle:
            words = line.split()
            if words and words[0] == "vertex":
                corner.append(tuple(float(value) for value in words[1:4]))
                if len(corner) == 3:
                    triangles.append(corner)
                    corner = []
    return triangles


def volume_and_centroid(triangles):
    """Signed tetrahedra from the origin: volume (mm3) and centroid of a closed mesh."""
    volume = 0.0
    moment = [0.0, 0.0, 0.0]
    for a, b, c in triangles:
        v = (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6
        volume += v
        for axis in range(3):
            moment[axis] += v * (a[axis] + b[axis] + c[axis]) / 4
    if abs(volume) < 1e-9:
        raise ValueError("empty mesh")
    return abs(volume), [m / volume for m in moment]


def points():
    """Points echoed by blender/points.scad."""
    result = subprocess.run(
        [os.environ.get("OPENSCAD", "openscad"), "-o", "/dev/stdout", "--export-format", "echo", str(MODEL / "blender" / "points.scad")],
        capture_output=True, text=True, check=True,
    )
    line = next(text for text in (result.stdout + result.stderr).splitlines() if "POINTS=" in text)
    payload = line.split("POINTS=", 1)[1].rstrip('"').replace('\\"', '"')
    return json.loads(payload)


def masses():
    if not TABLE.exists():
        sys.exit(f"{TABLE} is missing: run scripts/print_table.py first")
    printed = {row["part"]: row["grams"] for row in json.loads(TABLE.read_text())["parts"]}
    items = []
    for name, grams in printed.items():
        path = PARTS / f"{name}.stl"
        if name == "test_coupon":
            continue
        if not path.exists():
            sys.exit(f"{path} is missing: run blender/export-parts.sh first")
        _, centre = volume_and_centroid(read_stl(path))
        items.append((name, grams, centre))
    for name, grams in BOUGHT_GRAMS.items():
        _, centre = volume_and_centroid(read_stl(PARTS / f"{name}.stl"))
        items.append((name, grams, centre))
    box = next(item for item in items if item[0] == "electronics_box")
    items.append(("screws", SCREWS_GRAMS, box[2]))
    items.append(("wires", WIRES_GRAMS, box[2]))
    return items


def centre_of_gravity(items):
    total = sum(grams for _, grams, _ in items)
    return total, [sum(grams * centre[axis] for _, grams, centre in items) / total for axis in range(3)]


def main():
    p = points()
    items = masses()
    low, high = p["seed_area"]
    seed_centre = [(low[0] + high[0]) / 2, (low[1] + high[1]) / 2, p["tray_floor"] + 6]
    hang = p["hang"]
    report = {"hang": hang, "cases": []}
    failures = 0
    for seeds in SEED_MASSES:
        total, cg = centre_of_gravity(items + ([("seeds", seeds, seed_centre)] if seeds else []))
        offset = math.hypot(cg[0] - hang[0], cg[1] - hang[1])
        tilt = math.degrees(math.atan2(offset, hang[2] - cg[2]))
        report["cases"].append({"seeds_g": seeds, "total_g": round(total), "cg": [round(v, 1) for v in cg], "tilt_deg": round(tilt, 2)})
        status = "ok  " if tilt <= MAX_TILT_DEG else "FAIL"
        if tilt > MAX_TILT_DEG:
            failures += 1
        if "--json" not in sys.argv:
            print(f"{status} seeds {seeds:3d} g: total {total:5.0f} g, centre of gravity x {cg[0]:6.1f} y {cg[1]:6.1f} z {cg[2]:6.1f} mm, "
                  f"hanging point y {hang[1]:6.1f} z {hang[2]:6.1f}: tilt {tilt:4.1f} degrees (max {MAX_TILT_DEG})")
    if "--json" in sys.argv:
        print(json.dumps(report, indent=2))
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
