// Every part in place, for preview only. Do not print this file.
// explode > 0 moves the parts apart along their assembly direction (exploded view).
include <params.scad>
use <base.scad>
use <seed_tray.scad>
use <perch.scad>
use <electronics_box.scad>
use <box_lid.scad>
use <camera_cradle.scad>
use <pir_cup.scad>
use <window_ring.scad>
use <usb_plug.scad>
use <house.scad>
use <roof_front.scad>
use <roof_back.scad>
use <panel_lock.scad>
use <components.scad>

explode = 0;
show_components = true;
show_house = true;
cut_x = false;      // cut the model at x = 0 to see inside

colour_stone = "#8c8f8e";
colour_wood = "#d9b98a";
colour_perch = "#7a4a28";
colour_falu_red = "#9c2f22";
colour_roof = "#34383d";
colour_white = "#f1ede4";

assembly();

module assembly() {
    e = explode;
    difference() {
        union() {
            color(colour_stone) base_in_place();
            color(colour_wood) translate([0, -1.2 * e, 0]) seed_tray_in_place();
            color(colour_perch) translate([0, -2 * e, 0]) perch_in_place();
            color(colour_white) translate([0, 0, 0.4 * e]) electronics_box_in_place();
            color(colour_white) translate([0, 0, 1.6 * e]) box_lid_in_place();
            color("#e0a030") translate([0, 0, 1.0 * e]) camera_cradle_in_place();
            color("#e0a030") translate([0, 0, 1.0 * e]) pir_cup_in_place();
            color(colour_white) translate([0, -0.9 * e, 0.4 * e]) window_ring_in_place();
            color(colour_white) translate([0.9 * e, 0, 0.4 * e]) usb_plug_in_place();
            if (show_house) {
                color(colour_falu_red) translate([0, 0, 2.2 * e]) house_in_place();
                color(colour_roof) translate([0, -0.4 * e, 2.8 * e]) roof_front_in_place();
                color(colour_roof) translate([0, 0.4 * e, 3.0 * e]) roof_back_in_place();
                color("#bbbbbb") translate([0, 0.4 * e, 3.4 * e]) panel_lock_in_place();
            }
        }
        if (cut_x) translate([0, -500, -1]) cube([1000, 1000, 1000]);
    }
    if (show_components) {
        translate([0, 0, 1.0 * e]) esp32cam_in_place();
        translate([0, 0, 1.0 * e]) am312_in_place();
        translate([0, 0, 0.4 * e]) {
            battery_in_place();
            tp4056_in_place();
            mt3608_in_place();
            wagos_in_place();
            gland_in_place();
            o_rings_in_place();
        }
        translate([0, -0.6 * e, 0.4 * e]) window_disc_in_place();
        if (show_house) translate([0, 0.4 * e, 3.2 * e]) solar_panel_in_place();
    }
}
