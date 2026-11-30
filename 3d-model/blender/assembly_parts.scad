// One assembled part at a time, in its final position, for the Blender scene and the
// centre-of-gravity script. Exported with -D 'part="roof_back"' etc. Do not print these files.
// Each part comes from its <part>_in_place() module, the same one assembly.scad uses.
include <../src/params.scad>
use <../src/base.scad>
use <../src/seed_tray.scad>
use <../src/perch.scad>
use <../src/electronics_box.scad>
use <../src/box_lid.scad>
use <../src/camera_cradle.scad>
use <../src/pir_cup.scad>
use <../src/window_ring.scad>
use <../src/usb_plug.scad>
use <../src/house.scad>
use <../src/roof_front.scad>
use <../src/roof_back.scad>
use <../src/panel_lock.scad>
use <../src/components.scad>

part = "seed_tray";

printed_parts = ["base", "seed_tray", "perch", "electronics_box", "box_lid", "camera_cradle", "pir_cup",
                 "window_ring", "usb_plug", "house", "roof_front", "roof_back", "panel_lock"];
bought_parts = ["esp32cam", "am312", "battery", "tp4056", "mt3608", "wagos", "gland", "silica",
                "o_rings", "window_disc", "solar_panel"];
known_parts = concat(printed_parts, bought_parts);
assert(len([for (name = known_parts) if (name == part) 1]) == 1,
       str("unknown part \"", part, "\", expected one of ", known_parts));

if (part == "base") base_in_place();
if (part == "seed_tray") seed_tray_in_place();
if (part == "perch") perch_in_place();
if (part == "electronics_box") electronics_box_in_place();
if (part == "box_lid") box_lid_in_place();
if (part == "camera_cradle") camera_cradle_in_place();
if (part == "pir_cup") pir_cup_in_place();
if (part == "window_ring") window_ring_in_place();
if (part == "usb_plug") usb_plug_in_place();
if (part == "house") house_in_place();
if (part == "roof_front") roof_front_in_place();
if (part == "roof_back") roof_back_in_place();
if (part == "panel_lock") panel_lock_in_place();
if (part == "esp32cam") esp32cam_in_place();
if (part == "am312") am312_in_place();
if (part == "battery") battery_in_place();
if (part == "tp4056") tp4056_in_place();
if (part == "mt3608") mt3608_in_place();
if (part == "wagos") wagos_in_place();
if (part == "gland") gland_in_place();
if (part == "silica") silica_in_place();
if (part == "o_rings") o_rings_in_place();
if (part == "window_disc") window_disc_in_place();
if (part == "solar_panel") solar_panel_in_place();

