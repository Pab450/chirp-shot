// Perch: a round bar with tapered ends, on the camera axis, in front of the seed tray.
// Two flat arms rest on the posts in the front corners of the tray and are screwed into them.
// Printed flat, as drawn. No support needed: the bar has a 45 degree flat underneath.
include <params.scad>
use <helpers.scad>

perch();

module perch() {
    difference() {
        union() {
            perch_bar();
            perch_arms();
        }
        for (position = perch_screw_positions)
            translate([position[0], position[1] - perch_y, perch_arm_height])
                m3_countersunk_hole(perch_arm_height + 1, m3_clearance_d, m3_countersink_d);
    }
}

module perch_in_place() {
    translate([0, perch_y, perch_bottom_z]) perch();
}

// Round section, point down and cut flat at the bottom of the circle.
module perch_profile_2d(radius) {
    intersection() {
        translate([0, radius]) rotate(180) teardrop_2d(radius);
        translate([-radius, 0]) square([2 * radius, 2 * radius]);
    }
}

module perch_bar() {
    hull() {
        extrude_along_x(perch_length - 2 * perch_end_taper) perch_profile_2d(perch_d / 2);
        extrude_along_x(perch_length) perch_profile_2d(perch_d / 2 - perch_end_taper);
    }
}

module perch_arms() {
    for (side = [-1, 1])
        translate([side * perch_post_centre[0], perch_arm_length / 2, 0])
            linear_extrude(height = perch_arm_height) rounded_rect([perch_post_size[0], perch_arm_length], 2);
}
