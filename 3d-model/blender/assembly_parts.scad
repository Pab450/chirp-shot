// One assembled part at a time, in its final position, for the Blender scene.
// Exported by export-parts.sh with -D 'part="roof"' etc. Do not print these files.
include <../src/params.scad>
use <../src/electronics_box.scad>
use <../src/box_lid.scad>
use <../src/roof.scad>
use <../src/seed_tray.scad>
use <../src/perch.scad>
use <../src/usb_plug.scad>

part = "seed_tray";

if (part == "seed_tray") seed_tray();
if (part == "perch") translate([0, perch_y, tray_rim_top_z]) perch();
if (part == "electronics_box") translate([0, 0, box_z]) electronics_box();
if (part == "usb_plug") translate([0, 0, box_z])
    translate([box_outer[0] / 2 + usb_plug_flange_thickness, usb_hole_y, usb_hole_z]) rotate([0, -90, 0]) usb_plug();
if (part == "window_pane") translate([0, 0, box_z])
    translate([camera_x - window_pane_size[0] / 2, -box_outer[1] / 2 - window_boss_depth, camera_z_local - window_pane_size[1] / 2])
        cube([window_pane_size[0], window_pane_size[2], window_pane_size[1]]);
if (part == "box_lid") translate([0, 0, lid_z]) box_lid();
if (part == "roof") translate(roof_origin) rotate([-roof_tilt, 0, 0]) roof();
if (part == "solar_panel") translate(roof_origin) rotate([-roof_tilt, 0, 0])
    translate([0, 0, roof_thickness - panel_pocket_depth]) linear_extrude(height = solar_panel_size[2])
        square([solar_panel_size[0], solar_panel_size[1]], center = true);
