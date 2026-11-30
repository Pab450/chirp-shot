// Box lid: gasket groove underneath, screw bosses and the two roof rails on top.
// Printed with the flat underside on the bed. No support needed.
include <params.scad>
use <helpers.scad>

box_lid();

module box_lid() {
    difference() {
        union() {
            linear_extrude(height = lid_thickness) rounded_rect(lid_size, lid_corner_radius);
            lid_bosses();
            roof_rails();
        }
        gasket_groove();
        lid_pilot_holes();
        rail_pilot_holes();
    }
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

// Wedge rails. Their top face is the roof plane: low at the back, high at the front.
module roof_rails() {
    back = box_outer[1] / 2;
    for (side = [-1, 1])
        translate([side * roof_rail_x, 0, 0]) extrude_along_x(roof_rail_width)
            polygon([
                [-back, 0],
                [ back, 0],
                [ back, lid_thickness + rail_height(back)],
                [-back, lid_thickness + rail_height(-back)]
            ]);
}

// Pilot holes for the roof screws, square to the roof plane.
module rail_pilot_holes() {
    for (side = [-1, 1], y = roof_screw_y)
        translate([side * roof_rail_x, y, lid_thickness + rail_height(y)])
            rotate([-roof_tilt, 0, 0]) translate([0, 0, -rail_pilot_depth])
                cylinder(d = m3_pilot_d, h = rail_pilot_depth + 1);
}
