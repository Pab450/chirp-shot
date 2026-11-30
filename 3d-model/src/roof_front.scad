// Front slope of the roof: short and steep (45 degrees), over the camera window and the tray.
//
// Its top end tucks under the ridge cap of the back slope. Drip grooves under the eave and
// under both rakes. Two screws go in from above, near the ridge, into the house.
//
// Printed flat, underside on the bed. No support.
include <params.scad>
use <helpers.scad>

roof_front();

module roof_front() {
    roof_slope_frame_inverse(roof_front_tilt, ridge_y, ridge_z, false) roof_front_in_place();
}

module roof_front_in_place() {
    difference() {
        roof_slope_frame(roof_front_tilt, ridge_y, ridge_z, false) front_slab();
        // Room for the back slope and its ridge cap.
        roof_slope_frame(roof_tilt, ridge_y, ridge_z, true)
            translate([-roof_width, -ridge_cap - 10, -0.3]) cube([2 * roof_width, ridge_cap + 10 + 300, 50]);
    }
}


// In the front slab frame: y goes down the front slope from the ridge line.
module front_slab() {
    t = roof_thickness;
    c = roof_edge_chamfer;
    difference() {
        hull() {
            translate([-roof_width / 2, -5, 0]) cube([roof_width, roof_front_length + 5, t - c]);
            translate([-roof_width / 2 + c, -5, 0]) cube([roof_width - 2 * c, roof_front_length + 5 - c, t]);
        }
        drip_groove_x(roof_width, roof_front_length - drip_groove_from_edge, drip_groove);
        for (sx = [-1, 1])
            drip_groove_y(sx * (roof_width / 2 - drip_groove_from_edge), 0, roof_front_length - drip_groove_from_edge, drip_groove);
        for (sx = [-1, 1]) translate([sx * roof_screw_x, roof_front_screw_from_ridge, -1]) cylinder(d = screw_clearance_d, h = t + 2);
        // Nothing past the ridge line underneath: the slab rests on the house.
        translate([-roof_width, -10, -10]) cube([2 * roof_width, 10, 10]);
    }
}
