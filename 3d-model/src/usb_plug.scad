// Plug for the USB-C access hole on the right wall of the box.
// Its knob sticks out of the round window on the right gable of the house. Pull the knob
// to open it and recharge the battery from a USB-C charger.
// Printed knob down: knob, 45 degree flare, flange, stem. No support needed.
include <params.scad>
use <helpers.scad>

usb_plug();

module usb_plug() {
    cylinder(d = usb_plug_knob_d, h = usb_plug_knob_length + 0.01);
    translate([0, 0, usb_plug_knob_length])
        cylinder(d1 = usb_plug_knob_d, d2 = usb_plug_flange_d, h = usb_plug_cone_length + 0.01);
    translate([0, 0, usb_plug_knob_length + usb_plug_cone_length])
        cylinder(d = usb_plug_flange_d, h = usb_plug_flange_thickness + 0.01);
    // The stem section is [Z, Y] of the hole in the wall: the plug lies along X in place.
    translate([0, 0, usb_plug_length - usb_plug_stem_length]) linear_extrude(height = usb_plug_stem_length)
        rounded_rect([usb_hole_size[1], usb_hole_size[0]] - [2, 2] * usb_plug_fit, usb_hole_radius - usb_plug_fit);
}

// The knob end sits usb_plug_knob_protrusion outside the right gable, the stem in the box wall.
module usb_plug_in_place() {
    translate([house_width / 2 + usb_plug_knob_protrusion, usb_hole_y, box_z + usb_hole_z])
        rotate([0, -90, 0]) usb_plug();
}
