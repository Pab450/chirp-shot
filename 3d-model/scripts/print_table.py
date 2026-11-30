#!/usr/bin/env python3
"""Slices every part of scripts/parts.list with PrusaSlicer and writes the print table.

Settings: scripts/petg.ini (PETG, 0.4 mm nozzle, 0.2 mm layers, 4 walls, 40 % gyroid, no support).
Writes print-table.json (read by scripts/mass_properties.py) and prints the Markdown table for
the README.

Usage: scripts/print_table.py
Environment:
    PRUSA_SLICER   PrusaSlicer binary (default: the macOS app, then prusa-slicer on the PATH)
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

MODEL = Path(__file__).resolve().parent.parent
SETTINGS = MODEL / "scripts" / "petg.ini"

# Quantity, print orientation, and the job of each part, in the order of the parts list.
PARTS = {
    "electronics_box": (1, "Upright, floor on the bed", "Sealed box for the electronics"),
    "box_lid": (1, "Upside down, top on the bed", "Lid with gasket groove, holding fingers, silica rails"),
    "camera_cradle": (1, "Back of the board on the bed", "Tilting ESP32-CAM support"),
    "pir_cup": (1, "Front face on the bed", "Holds the AM312 and presses its O-ring"),
    "window_ring": (1, "Flange on the bed", "Bayonet ring of the camera window"),
    "usb_plug": (1, "Knob on the bed", "Bayonet plug of the USB-C access"),
    "base": (1, "Bottom on the bed", "Stone plinth, box seat, fixing ears"),
    "house": (1, "Upright, as assembled", "Falu-red shell over the box"),
    "roof_front": (1, "Flat, underside on the bed", "Short front slope"),
    "roof_back": (1, "Flat, underside on the bed", "South slope with the solar panel pocket"),
    "panel_lock": (1, "Flat", "Bar that holds the lower edge of the panel"),
    "seed_tray": (1, "Flat, floor on the bed", "Seed trough and its two beams"),
    "perch": (1, "Flat, bar underside on the bed", "Perch and its two clip arms"),
    "test_coupon": (1, "As laid out", "Test piece for the clips and clearances: print it first"),
}


def slicer():
    candidates = [os.environ.get("PRUSA_SLICER"), "/Applications/PrusaSlicer.app/Contents/MacOS/PrusaSlicer",
                  shutil.which("prusa-slicer"), shutil.which("PrusaSlicer")]
    for candidate in candidates:
        if candidate and Path(candidate).exists():
            return candidate
    sys.exit("PrusaSlicer not found: install it or set PRUSA_SLICER")


def seconds(text):
    """'1d 2h 3m 4s' to seconds."""
    units = {"d": 86400, "h": 3600, "m": 60, "s": 1}
    return sum(int(value) * units[unit] for value, unit in re.findall(r"(\d+)([dhms])", text))


def slice_part(binary, name, out_dir):
    stl = MODEL / "stl" / f"{name}.stl"
    gcode = out_dir / f"{name}.gcode"
    # PrusaSlicer sometimes hangs on macOS before it writes anything: give it 2 minutes, 3 tries.
    for attempt in range(3):
        try:
            subprocess.run([binary, "--export-gcode", "--load", str(SETTINGS), "-o", str(gcode), str(stl)],
                           check=True, capture_output=True, text=True, timeout=120)
            break
        except subprocess.TimeoutExpired:
            if attempt == 2:
                raise
    text = gcode.read_text(errors="ignore")
    grams = float(re.search(r"; filament used \[g\] = ([\d.]+)", text).group(1))
    time = seconds(re.search(r"; estimated printing time \(normal mode\) = (.+)", text).group(1))
    return grams, time


def duration(total_seconds):
    hours, rest = divmod(round(total_seconds / 60), 60)
    return f"{hours} h {rest:02d}" if hours else f"{rest} min"


def main():
    binary = slicer()
    names = [line.strip() for line in (MODEL / "scripts" / "parts.list").read_text().splitlines() if line.strip()]
    missing = [name for name in names if name not in PARTS]
    if missing:
        sys.exit(f"no quantity and orientation for: {', '.join(missing)}")
    rows = []
    with tempfile.TemporaryDirectory() as tmp:
        for name in names:
            grams, time = slice_part(binary, name, Path(tmp))
            quantity, orientation, job = PARTS[name]
            rows.append({"part": name, "quantity": quantity, "orientation": orientation, "job": job,
                         "grams": round(grams, 1), "seconds": time})
    feeder = [row for row in rows if row["part"] != "test_coupon"]
    totals = {"grams": round(sum(row["grams"] * row["quantity"] for row in feeder)),
              "seconds": sum(row["seconds"] * row["quantity"] for row in feeder)}
    (MODEL / "print-table.json").write_text(json.dumps({"settings": SETTINGS.name, "parts": rows, "feeder_total": totals}, indent=2) + "\n")
    print("| Part | STL | Qty | Orientation | Time | PETG |")
    print("| --- | --- | --- | --- | --- | --- |")
    for row in rows:
        print(f"| {row['job']} | `{row['part']}.stl` | {row['quantity']} | {row['orientation']} | {duration(row['seconds'])} | {row['grams']:.0f} g |")
    print(f"| **Feeder total** (without the test coupon) | | | | **{duration(totals['seconds'])}** | **{totals['grams']} g** |")


if __name__ == "__main__":
    main()
