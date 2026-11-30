// Collision check: renders the intersection of two items, a and b. An empty result means no
// collision. tests/../scripts/test.sh runs every pair it lists.
// Items: printed parts in place, bought parts, and the house during its drop and slide.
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

a = "box";
b = "lid";
tilt = 0;        // camera support angle
house_at = [0, 0]; // [y, z] offset of the house: drop and slide checks
battery_y_shift = 0; // control case only: moves the battery into the box wall

intersection() {
    item(a);
    item(b);
}

module item(name) {
    if (name == "base") base_in_place();
    if (name == "tray") seed_tray_in_place();
    if (name == "perch") perch_in_place();
    if (name == "box") electronics_box_in_place();
    if (name == "lid") box_lid_in_place();
    if (name == "cradle") camera_cradle_in_place(tilt);
    if (name == "pir_cup") pir_cup_in_place();
    if (name == "window_ring") window_ring_in_place();
    if (name == "usb_plug") usb_plug_in_place();
    if (name == "house") translate([0, house_at[0], house_at[1]]) house_in_place();
    if (name == "roof_front") roof_front_in_place();
    if (name == "roof_back") roof_back_in_place();
    if (name == "panel_lock") panel_lock_in_place();
    if (name == "esp32cam") esp32cam_in_place(tilt);
    if (name == "am312") am312_in_place();
    if (name == "battery") translate([0, battery_y_shift, 0]) battery_in_place();
    if (name == "silica") silica_in_place();
    // The plug is out (to charge): the house must still slide past the boss.
    if (name == "usb_plug_out") electronics_box_in_place();
    if (name == "tp4056") tp4056_in_place();
    if (name == "mt3608") mt3608_in_place();
    if (name == "wagos") wagos_in_place();
    if (name == "gland") gland_in_place();
    if (name == "window_disc") window_disc_in_place();
    if (name == "solar_panel") solar_panel_in_place();
    // The USB-C cable plug body at its deepest, in the bore: the access must take it.
    if (name == "usb_cable") translate([box_x + 0.5, usb_y, box_z + usb_z]) rotate([0, 90, 0]) linear_extrude(height = 30)
        offset(r = 1) square([usb_c_plug_body[1] - 2, usb_c_plug_body[0] - 2], center = true);
}
