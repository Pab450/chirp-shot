// Box lid: gasket groove underneath, screw bosses on top. The house and its roof cover it.
// Printed with the flat underside on the bed. No support needed.
include <params.scad>
use <helpers.scad>

box_lid();

module box_lid() {
    difference() {
        union() {
            linear_extrude(height = lid_thickness) rounded_rect(lid_size, lid_corner_radius);
            lid_bosses();
        }
        gasket_groove();
        lid_pilot_holes();
    }
}

module box_lid_in_place() {
    translate([0, 0, lid_z]) box_lid();
}

module lid_bosses() {
    for (centre = box_post_centres)
        translate([centre[0], centre[1], 0]) cylinder(d = lid_boss_d, h = lid_thickness + lid_boss_height);
}

// Blind holes from below: the lid screws come up through the posts. The top stays closed.
module lid_pilot_holes() {
    for (centre = box_post_centres)
        translate([centre[0], centre[1], -1]) cylinder(d = m3_pilot_d, h = lid_pilot_depth + 1);
}

// Groove over the middle of the box wall, for a silicone bead or a foam cord.
module gasket_groove() {
    translate([0, 0, -1]) linear_extrude(height = gasket_groove_depth + 1) difference() {
        rounded_rect([gasket_centreline[0] + gasket_groove_width, gasket_centreline[1] + gasket_groove_width],
                     box_corner_radius);
        square([gasket_centreline[0] - gasket_groove_width, gasket_centreline[1] - gasket_groove_width],
               center = true);
    }
}
