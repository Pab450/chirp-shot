// Front half of the roof: the short slope above the camera window, with a little chimney.
// Its ridge end slides under the ridge board of the back half. Two screws come up from
// inside the house into blind holes underneath.
// Printed flat on its underside. No support needed: the ridge end and the chimney lean by
// the roof tilt (35 degrees), and the chimney cap overhangs only on the downhill and side
// faces, at 45 degrees.
include <params.scad>
use <helpers.scad>

roof_front();

module roof_front() {
    roof_slope_frame_inverse(roof_tilt, ridge_y, roof_ridge_z, false) roof_front_shape();
}

module roof_front_in_place() {
    roof_front_shape();
}

// The front half in the plan frame.
module roof_front_shape() {
    difference() {
        union() {
            front_slope_frame() roof_slab(roof_width, roof_front_length, roof_thickness, roof_tilt, roof_edge_chamfer);
            chimney();
        }
        front_slope_frame() eave_drip_groove(roof_width, roof_front_length, drip_groove, drip_groove_from_eave);
        front_slope_frame() for (point = roof_screw_points) if (point[1] < ridge_y)
            translate([point[0], (ridge_y - point[1]) / cos(roof_tilt), -1])
                cylinder(d = m3_pilot_d, h = roof_pilot_depth + 1);
        translate([chimney_x, chimney_y, chimney_top_z - chimney_flue[1] / 2])
            cube([chimney_flue[0], chimney_flue[0], chimney_flue[1] + 0.01], center = true);
    }
}

module front_slope_frame() {
    roof_slope_frame(roof_tilt, ridge_y, roof_ridge_z, false) children();
}

// A vertical block standing in the slab, with a cap. Kept above the underside of the roof.
module chimney() {
    cap_bottom_z = chimney_top_z - chimney_cap[1];
    cap_overhang = chimney_cap[0];
    intersection() {
        union() {
            translate([chimney_x, chimney_y, (cap_bottom_z + roof_ridge_z) / 2 - 50])
                cube([chimney_size[0], chimney_size[1], cap_bottom_z - roof_ridge_z + 100 + 0.01], center = true);
            // Cap: wider on the downhill (-Y) side and on the sides, flush on the ridge side.
            hull() {
                translate([chimney_x - chimney_size[0] / 2, chimney_y - chimney_size[1] / 2, cap_bottom_z - cap_overhang])
                    cube([chimney_size[0], chimney_size[1], chimney_cap[1] + cap_overhang]);
                translate([chimney_x - chimney_size[0] / 2 - cap_overhang, chimney_y - chimney_size[1] / 2 - cap_overhang, cap_bottom_z])
                    cube([chimney_size[0] + 2 * cap_overhang, chimney_size[1] + cap_overhang, chimney_cap[1]]);
            }
        }
        front_slope_frame() translate([-500, -100, 0.5]) cube([1000, 500, 500]);
    }
}
