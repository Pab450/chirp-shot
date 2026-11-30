// Perch: a flat U frame. The round-topped bar sits on the camera axis, in front of the tray.
// The two arms rest on the perch blocks of the tray and are screwed into them.
// Printed flat, as drawn. No support needed.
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
            translate([position[0], position[1] - perch_y, perch_height])
                m3_countersunk_hole(perch_height + 1, m3_clearance_d, m3_countersink_d);
    }
}

// D-shaped section: flat underside on the bed, round top for the birds' feet.
module perch_bar() {
    radius = perch_depth / 2;
    extrude_along_x(perch_size[0]) intersection() {
        hull() {
            translate([-radius, 0]) square([perch_depth, perch_height - radius]);
            translate([0, perch_height - radius]) circle(r = radius);
        }
        translate([-radius, 0]) square([perch_depth, perch_height]);   // keep the underside flat
    }
}

module perch_arms() {
    for (side = [-1, 1])
        translate([side * perch_boss_centre[0] - perch_arm_width / 2, 0, 0])
            cube([perch_arm_width, perch_arm_length, perch_height]);
}
