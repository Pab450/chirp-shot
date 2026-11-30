// Back slope of the roof: the long south slope with the solar panel.
//
// - The panel drops into a pocket: its upper edge goes under the lip at the ridge side, a bar
//   through three posts holds its lower edge. The bar clicks in place (panel_lock.stl).
// - Under the panel, channels lead water down to gaps between the posts and off the eave.
// - The panel cable goes into the house through a hole near the ridge, the driest place, in a
//   recess for the solder pads on the back of the panel.
// - The slope goes on past the ridge (the ridge cap) over the top of the front slope. Two holes
//   in the cap take a hanging cord, right above the centre of gravity.
// - Drip grooves under the eave and under both rakes: rain drops off instead of running back.
// - Two screws go in from above, between the ridge and the panel, into the house.
//
// Printed flat, underside on the bed. No support: the lip and the post tops are short bridges.
include <params.scad>
use <helpers.scad>

roof_back();

module roof_back() {
    translate([0, 0, 0]) roof_slope_frame_inverse(roof_tilt, ridge_y, ridge_z, true) roof_back_in_place();
}

module roof_back_in_place() {
    roof_slope_frame(roof_tilt, ridge_y, ridge_z, true) back_slab();
}

panel_x = panel_pocket[0] / 2;
channel_xs = [for (x = [-50 : 12.5 : 50]) if (abs(abs(x) - (house_in_x - roof_gusset[1] / 2)) > 6 && abs(x - panel_cable_x) > 6) x];

// In the slab frame: x along the ridge, y down the slope from the ridge line, z out of the roof.
module back_slab() {
    t = roof_thickness;
    difference() {
        union() {
            slab_body();
            panel_frame();
            lock_posts();
        }
        // Pocket floor channels, down to the eave rim.
        for (x = channel_xs)
            translate([x - panel_channel[0] / 2, panel_start + 6, t - panel_channel[1]]) cube([panel_channel[0], panel_pocket[1] - 6 + panel_rim + 1, panel_channel[1] + 0.01]);
        // Recess for the solder pads on the back of the panel, and the cable hole.
        translate([panel_cable_x - 15, panel_start + 1, t - 1.5]) cube([30, 14, 1.6]);
        translate([panel_cable_x, panel_start + 8, -1]) cylinder(d = roof_cable_hole_d, h = t + 1);
        // Drip grooves.
        drip_groove_x(roof_width, roof_back_length - drip_groove_from_edge, drip_groove);
        for (sx = [-1, 1])
            drip_groove_y(sx * (roof_width / 2 - drip_groove_from_edge), roof_wall_y(), roof_back_length - drip_groove_from_edge, drip_groove);
        // Hanging holes in the ridge cap.
        for (sx = [-1, 1]) translate([sx * hang_hole_x, -ridge_cap / 2, -1]) cylinder(d = hang_hole_d, h = t + 2);
        // Screw holes, between the ridge and the panel.
        for (sx = [-1, 1]) translate([sx * roof_screw_x, roof_screw_from_ridge, -1]) cylinder(d = screw_clearance_d, h = t + 2);
    }
    // Collar around the cable hole, up to just under the floor of the pocket.
    translate([panel_cable_x, panel_start + 8, t - 1.5]) difference() {
        cylinder(d = roof_cable_hole_d + 2 * roof_cable_collar, h = 1.2);
        translate([0, 0, -1]) cylinder(d = roof_cable_hole_d, h = 3);
    }
}

// Along the slope, where the slab crosses the outer face of the back wall... and the gables
// start to stick out: the rake drip grooves run from here to the eave.
function roof_wall_y() = 0;

module slab_body() {
    t = roof_thickness;
    c = roof_edge_chamfer;
    hull() {
        translate([-roof_width / 2, -ridge_cap, 0]) cube([roof_width, ridge_cap + roof_back_length, t - c]);
        translate([-roof_width / 2 + c, -ridge_cap + c, 0]) cube([roof_width - 2 * c, ridge_cap + roof_back_length - 2 * c, t]);
    }
}

// Rim around the pocket. At the ridge side the rim carries the lip over the panel; the eave
// side is open between the lock posts, for the water.
module panel_frame() {
    t = roof_thickness;
    h = panel_pocket_depth;
    lip = 1.2;
    // Sides.
    for (sx = [-1, 1]) translate([sx > 0 ? panel_x : -panel_x - panel_rim, panel_start - panel_rim, t - 0.01])
        cube([panel_rim, panel_pocket[1] + panel_rim, h + 0.01]);
    // Ridge side, with the lip.
    translate([-panel_x - panel_rim, panel_start - panel_rim, t - 0.01]) cube([panel_pocket[0] + 2 * panel_rim, panel_rim, h + lip + 0.01]);
    translate([-panel_x, panel_start - 0.01, t + h]) cube([panel_pocket[0], panel_lip + 0.01, lip]);
}

// Three posts at the eave side, each with a tunnel for the lock bar over the panel edge.
module lock_posts() {
    t = roof_thickness;
    h = panel_pocket_depth;
    tunnel = [panel_lock[0] + 2 * fit_slide, panel_lock[1] + 2 * fit_slide];
    y0 = panel_end - 2.5 - fit_slide;
    for (x = concat(panel_lock_posts, [-panel_x - panel_rim / 2, panel_x + panel_rim / 2])) difference() {
        translate([x - 3, y0, t - 0.01]) cube([6, tunnel[0] + panel_rim, h + tunnel[1] + 2]);
        translate([x - 4, y0 - 1, t + h]) cube([8, tunnel[0] + 1, tunnel[1]]);
        // The pocket itself.
        translate([-panel_x, panel_start, t - 0.02]) cube([panel_pocket[0], panel_pocket[1], h + 0.02]);
    }
}

