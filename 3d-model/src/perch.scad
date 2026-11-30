// Perch: a round bar in front of the tray, where the camera frames the bird.
//
// The bar is no longer than the camera frame allows: a 15 cm bird at the very end of it is
// still in the picture. Its two arms slide into the posts of the tray; the tongue at the end of
// each arm clicks behind its post. Press both tongues and pull to take it off for cleaning.
//
// Printed flat, flat underside of the bar on the bed. No support.
include <params.scad>
use <helpers.scad>
use <joints.scad>

perch();

module perch() {
    translate([0, 0, -(perch_z - perch_d / 2)]) perch_in_place();
}

function perch_arm_end_y() = tray_front_y + tray_wall + perch_post[0] + fit_slide + 3;
tongue = perch_tongue;

module perch_in_place() {
    bottom = perch_z - perch_d / 2;
    // Bar, with rounded ends.
    translate([0, perch_y, perch_z]) rotate([0, 90, 0]) rotate([0, 0, 90])
        linear_extrude(height = perch_length, center = true) perch_section_2d();
    // Arms.
    for (side = [-1, 1]) {
        x0 = side * perch_arm_x - perch_arm[0] / 2;
        difference() {
            translate([x0, perch_y, bottom]) cube([perch_arm[0], perch_arm_end_y() - perch_y, perch_arm[1]]);
            // Slit: frees the outer tongue at the end of the arm.
            translate([side > 0 ? x0 + perch_arm[0] - tongue[1] - 0.8 : x0 + tongue[1], perch_arm_end_y() - tongue[0], bottom - 1])
                cube([0.8, tongue[0] + 1, perch_arm[1] + 2]);
        }
        // Hook on the tongue, outwards, with a lead-in at the tip.
        xo = side * (perch_arm_x + perch_arm[0] / 2);
        translate([xo, perch_arm_end_y(), bottom]) linear_extrude(height = perch_arm[1])
            polygon(side > 0
                ? [[-0.01, 0], [perch_hook, -1], [perch_hook, -3], [-0.01, -3]]
                : [[0.01, 0], [-perch_hook, -1], [-perch_hook, -3], [0.01, -3]]);
    }
}
