// Camera support: holds the ESP32-CAM upright behind the window and tilts it.
//
// The board slides down between two rails, camera to the front. A small bump at the top of
// each rail clicks over the top edge of the board. The rails hold the long edges only: a front
// lip clears the header solder joints, a back lip clears the header spacers.
// Two flexible arms carry the pins. The pins clip into the two posts of the box, on the axis
// of the lens front: tilting the support does not move the lens away from the window.
// A bump on each arm clicks into a dimple of the post every 5 degrees, from -10 to +10.
//
// Printed with the back of the board down. No support: the arms are walls, the pins are short.
include <params.scad>
use <helpers.scad>
use <components.scad>

camera_cradle();

module camera_cradle() {
    translate([0, 0, -cradle_w_back]) cradle_shape();
}

module camera_cradle_in_place(tilt = camera_tilt) {
    in_box() cradle_frame(tilt) cradle_shape();
}

// In the support frame: u = X, v up the board (0 = bottom end), w towards the lens (0 = back face of the board).
module cradle_shape() {
    pcb = esp32cam_pcb;
    for (side = [-1, 1]) mirror([side < 0 ? 1 : 0, 0, 0]) {
        rail();
        arm();
    }
    bottom_bar();
}

// Rail along a long edge of the board (the +u side). Section in the (u, w) plane.
module rail() {
    pcb = esp32cam_pcb;
    lip_front_u = pcb[0] / 2 - cradle_front_lip;
    lip_back_u = pcb[0] / 2 - cradle_back_lip;
    v_low = cradle_v_bottom;
    v_high = cradle_v_top;
    difference() {
        translate([0, v_low, 0]) rotate([-90, 0, 0]) mirror([0, 1, 0]) linear_extrude(height = v_high - v_low)
            polygon([
                [cradle_u_out, cradle_w_back], [lip_back_u, cradle_w_back], [lip_back_u, 0],
                [cradle_u_in, 0], [cradle_u_in, cradle_slot_w],
                [lip_front_u, cradle_slot_w], [lip_front_u, cradle_w_front], [cradle_u_out, cradle_w_front]
            ]);
    }
    // Detent bump just above the top edge of the board, at the bottom of the slot.
    // Lead-in on its top side, square catch underneath.
    translate([cradle_u_in, pcb[1] + fit_snug, 0]) rotate([-90, 0, 0]) mirror([0, 1, 0])
        linear_extrude(height = 0.01 + cradle_v_top - pcb[1] - fit_snug)
            polygon([[0.01, 0.2], [-cradle_detent - fit_snug, 0.2], [-cradle_detent - fit_snug, cradle_slot_w - 0.2], [0.01, cradle_slot_w - 0.2]]);
}

module bottom_bar() {
    translate([-cradle_u_out, cradle_v_bottom, cradle_w_back])
        cube([2 * cradle_u_out, cradle_bottom_bar, cradle_slot_w - cradle_w_back]);
}

// Flexible arm on the +u side. Its root is at the top; the free end carries the pin and the bump.
module arm() {
    arm_in = cradle_u_out + cradle_arm_gap;
    arm_top = cradle_arm_top;
    v_free = cradle_v_pivot - detent_radius - 2;
    v_root = v_free + cradle_arm[1];
    // The plate: full height around the pin, lower towards the root, so it clears the front
    // wall of the box at every tilt.
    hull() {
        translate([arm_in, v_free, cradle_w_back]) cube([cradle_arm[0], cradle_v_pivot + pin_d / 2 + 1 - v_free, arm_top - cradle_w_back]);
        translate([arm_in, v_root - 4, cradle_w_back]) cube([cradle_arm[0], 4, cradle_w_pivot - 2 - cradle_w_back]);
    }
    // The root block joins the plate to the rail.
    translate([cradle_u_out - 0.01, v_root - 4, cradle_w_back]) cube([cradle_arm_gap + 0.02, 4, cradle_w_front - cradle_w_back]);
    translate([cradle_u_out - 0.01, v_root - 4, cradle_w_back]) cube([cradle_arm_gap + cradle_arm[0], 4, cradle_w_pivot - 2 - cradle_w_back]);
    // Pin, with a chamfered tip.
    translate([cradle_arm_u - 0.01, cradle_v_pivot, cradle_w_pivot]) rotate([0, 90, 0]) {
        cylinder(d = pin_d, h = pin_length - 0.5 + 0.01);
        translate([0, 0, pin_length - 0.5]) cylinder(d1 = pin_d, d2 = pin_d - 1, h = 0.5);
    }
    // Detent bump.
    translate([cradle_arm_u - 0.3, cradle_v_pivot - detent_radius, cradle_w_pivot]) sphere(r = detent_bump + 0.3, $fn = 16);
}
