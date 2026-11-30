// USB plug: closes the USB-C access of the electronics box.
//
// Push it through the round window of the right gable into the bore of the box, then turn it
// clockwise by about 35 degrees. Its three lugs lock in the groove inside the bore, and the O-ring in its
// face presses on the face of the boss. Turn it back and pull to charge the battery with a
// USB-C cable.
//
// Printed knob down. No support: the lugs overhang by 1.4 mm.
include <params.scad>
use <helpers.scad>

usb_plug();

module usb_plug() {
    translate([0, 0, usb_plug_length() - (usb_boss_face_x - box_x - 1)]) mirror([0, 0, 1]) plug_shape();
}

// Locked position: turned clockwise (seen from the right) by the bayonet twist.
module usb_plug_in_place(turn = -bayonet_twist) {
    translate([usb_boss_face_x, usb_y, box_z + usb_z]) rotate([0, 90, 0]) rotate([0, 0, 90]) rotate(turn) plug_shape();
}

// From the tip of the stem to the outer face of the knob.
function usb_plug_length() = (usb_boss_face_x - box_x - 1) + (house_out_x + usb_plug_proud - usb_boss_face_x);

// Plug frame: z = 0 on the boss face, the stem goes to -z (into the bore), the knob to +z.
module plug_shape() {
    stem = usb_boss_face_x - box_x - 1;          // the tip stops 1 mm short of the inner face of the wall
    outer = house_out_x + usb_plug_proud - usb_boss_face_x;
    lug_outer = -(usb_boss_face_x - usb_bore_groove[0] - usb_bore_groove[1]);   // the lugs bear on the outer side of the groove
    difference() {
        union() {
            translate([0, 0, -stem]) cylinder(d = usb_plug_stem_d, h = stem + 0.01);
            cylinder(d = usb_plug_d, h = outer);
        }
        // O-ring face groove, on the face that meets the boss.
        translate([0, 0, -0.01]) mirror([0, 0, 1]) o_ring_face_groove(usb_o_ring_groove[0], usb_o_ring_groove[1], usb_o_ring_groove[2]);
        // Two finger slots in the knob.
        for (side = [-1, 1]) translate([side * usb_plug_d * 0.27, 0, outer - 2.5]) rotate(0)
            linear_extrude(height = 3) rounded_rect([3.5, usb_plug_d * 0.6], 1.75);
        // Hollow stem: the plug stays light and prints faster.
        translate([0, 0, -stem - 1]) cylinder(d = usb_plug_stem_d - 2 * min_wall, h = stem + 1 - 1);
    }
    for (i = [0 : bayonet_lugs - 1]) rotate(90 + i * 360 / bayonet_lugs)
        translate([0, 0, lug_outer - bayonet_lug[1]]) plug_lug(usb_plug_stem_d / 2, bayonet_lug);
}

module plug_lug(r, size) {
    arc = size[0] / r * 180 / PI;
    linear_extrude(height = size[1]) intersection() {
        difference() {
            circle(r = r + size[2]);
            circle(r = r - 0.01);
        }
        polygon([[0, 0], 2 * (r + size[2]) * [cos(-arc / 2), sin(-arc / 2)], 2 * (r + size[2]) * [1, 0], 2 * (r + size[2]) * [cos(arc / 2), sin(arc / 2)]]);
    }
}
