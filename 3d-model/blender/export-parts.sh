#!/usr/bin/env bash
# Exports every part in its assembled position to blender/parts/, for build_scene.py.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p parts
for part in base seed_tray perch electronics_box box_lid usb_plug window_pane house roof_front roof_back solar_panel; do
  openscad -q -D "part=\"$part\"" -o "parts/$part.stl" assembly_parts.scad
  echo "exported parts/$part.stl"
done
