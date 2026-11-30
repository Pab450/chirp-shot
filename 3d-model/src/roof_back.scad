// Back half of the roof: the long slope, with the pocket for the solar panel and the ridge
// board. The ridge board covers the joint with the front half and has two holes for a
// hanging cord. Four screws come up from inside the house into blind holes underneath.
// The panel cable goes through a hole under the panel, into the house, behind the box.
// Printed flat on its underside. No support needed: the ridge board and the ridge end lean
// by the roof tilt (35 degrees), and the hanging holes are teardrops.
include <params.scad>
use <helpers.scad>

roof_back();

module roof_back() {
    roof_slope_frame_inverse(roof_tilt, ridge_y, roof_ridge_z, true) roof_back_shape();
}

module roof_back_in_place() {
    roof_back_shape();
}

// The back half in the plan frame.
module roof_back_shape() {
    difference() {
        union() {
            back_slope_frame() roof_slab(roof_width, roof_back_length, roof_thickness, roof_tilt, roof_edge_chamfer);
            ridge_board();
        }
        back_slope_frame() {
            panel_pocket_cut();
            eave_drip_groove(roof_width, roof_back_length, drip_groove, drip_groove_from_eave);
            translate([roof_cable_hole[0], (roof_cable_hole[1] - ridge_y) / cos(roof_tilt), -1])
                cylinder(d = roof_cable_hole_d, h = roof_thickness + 2);
            for (point = roof_screw_points) if (point[1] > ridge_y)
                translate([point[0], (point[1] - ridge_y) / cos(roof_tilt), -1])
                    cylinder(d = m3_pilot_d, h = roof_pilot_depth + 1);
        }
        hanging_holes();
    }
}

module back_slope_frame() {
    roof_slope_frame(roof_tilt, ridge_y, roof_ridge_z, true) children();
}

module panel_pocket_cut() {
    translate([0, panel_ridge_margin + panel_pocket[1] / 2, roof_thickness - panel_pocket_depth])
        linear_extrude(height = panel_pocket_depth + 1) rounded_rect(panel_pocket, 1);
}

// Height of the top of the front slope above a plan y (used to seat the ridge board on it).
function front_top_z(y) = roof_top_apex_z - (ridge_y - y) * tan(roof_tilt);

// Ridge board profile in the (Y, Z) plane: it sits on the top of the front half, fuses with
// the back half, and has a round top.
module ridge_board_profile_2d() {
    half = ridge_fin_thickness / 2;
    arc_centre_z = ridge_fin_top_z - half;
    polygon(concat(
        [[ridge_y - half, front_top_z(ridge_y - half)],
         [ridge_y, roof_top_apex_z],
         [ridge_y + half, roof_top_apex_z - half * tan(roof_tilt) - 0.5]],
        [for (angle = [0 : 10 : 180]) [ridge_y + half * cos(angle), arc_centre_z + half * sin(angle)]]
    ));
}

// The ends of the ridge board are cut at 45 degrees at the top.
module ridge_board() {
    length = ridge_fin_length_x;
    end_cut = ridge_fin_height;
    intersection() {
        extrude_along_x(length) ridge_board_profile_2d();
        translate([0, ridge_y - 50, 0]) extrude_along_y(100) polygon([
            [-length / 2, roof_ridge_z],
            [ length / 2, roof_ridge_z],
            [ length / 2, ridge_fin_top_z - end_cut],
            [ length / 2 - end_cut, ridge_fin_top_z + 1],
            [-length / 2 + end_cut, ridge_fin_top_z + 1],
            [-length / 2, ridge_fin_top_z - end_cut]
        ]);
    }
}

// Teardrop holes along Y, point up: they print without support at any roof tilt.
module hanging_holes() {
    for (x = [-hang_hole_x, hang_hole_x])
        translate([0, ridge_y - 20, 0]) extrude_along_y(40)
            translate([x, ridge_fin_top_z - hang_hole_below_top]) teardrop_2d(hang_hole_d / 2);
}

// The bought solar panel, in its pocket (not printed).
module solar_panel_in_place() {
    back_slope_frame()
        translate([-solar_panel_size[0] / 2, panel_ridge_margin + panel_clearance, roof_thickness - panel_pocket_depth])
            cube(solar_panel_size);
}
