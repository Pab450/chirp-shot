// Every part in place, for preview only. Do not print this file.
// Coordinate convention: see the header of params.scad (Z up, camera looks along -Y).
include <params.scad>
use <electronics_box.scad>
use <box_lid.scad>
use <roof.scad>
use <seed_tray.scad>
use <perch.scad>
use <usb_plug.scad>

show_components = false;   // draw the electronics inside the box (use with show_lid = false)
show_lid = true;           // also hides the roof

assembly();

module assembly() {
    color("BurlyWood") seed_tray();
    translate([0, perch_y, tray_rim_top_z]) color("SaddleBrown") perch();
    translate([0, 0, box_z]) {
        color("WhiteSmoke") electronics_box();
        color("DimGray") usb_plug_in_place();
        color("LightBlue", 0.5) window_pane_in_place();
        if (show_components) components_in_place();
    }
    if (show_lid) {
        translate([0, 0, lid_z]) color("WhiteSmoke") box_lid();
        translate(roof_origin) rotate([-roof_tilt, 0, 0]) {
            color("DarkOliveGreen") roof();
            translate([0, 0, roof_thickness - panel_pocket_depth])
                color("MidnightBlue") linear_extrude(height = solar_panel_size[2])
                    square([solar_panel_size[0], solar_panel_size[1]], center = true);
        }
    }
}

// The plug sits in the hole of the right wall, tab outside.
module usb_plug_in_place() {
    translate([box_outer[0] / 2 + usb_plug_flange_thickness, usb_hole_y, usb_hole_z])
        rotate([0, -90, 0]) usb_plug();
}

// Plexiglass pane in its recess (not printed: cut it from 2 mm plexiglass).
module window_pane_in_place() {
    boss_face = -box_outer[1] / 2 - window_boss_depth;
    translate([camera_x - window_pane_size[0] / 2, boss_face, camera_z_local - window_pane_size[1] / 2])
        cube([window_pane_size[0], window_pane_size[2], window_pane_size[1]]);
}

module components_in_place() {
    for (component = components)
        translate(component[1]) color("Tomato") cube(component[2]);
}
