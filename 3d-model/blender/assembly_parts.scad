// One assembled part at a time, in its final position, for the Blender scene.
// Exported by export-parts.sh with -D 'part="roof_back"' etc. Do not print these files.
// Each part comes from its <part>_in_place() module in src/, the same one assembly.scad uses.
include <../src/params.scad>
use <../src/base.scad>
use <../src/seed_tray.scad>
use <../src/perch.scad>
use <../src/electronics_box.scad>
use <../src/box_lid.scad>
use <../src/usb_plug.scad>
use <../src/house.scad>
use <../src/roof_front.scad>
use <../src/roof_back.scad>

part = "seed_tray";

known_parts = ["base", "seed_tray", "perch", "electronics_box", "box_lid", "usb_plug", "window_pane",
               "house", "roof_front", "roof_back", "solar_panel"];
assert(len([for (name = known_parts) if (name == part) 1]) == 1,
       str("unknown part \"", part, "\", expected one of ", known_parts));

if (part == "base") base_in_place();
if (part == "seed_tray") seed_tray_in_place();
if (part == "perch") perch_in_place();
if (part == "electronics_box") electronics_box_in_place();
if (part == "box_lid") box_lid_in_place();
if (part == "usb_plug") usb_plug_in_place();
if (part == "window_pane") window_pane_in_place();
if (part == "house") house_in_place();
if (part == "roof_front") roof_front_in_place();
if (part == "roof_back") roof_back_in_place();
if (part == "solar_panel") solar_panel_in_place();
