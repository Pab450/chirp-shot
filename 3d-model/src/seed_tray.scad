// Seed trough: right behind the perch, where the camera is sharp.
//
// - Fill it from above. Drain holes (2 mm) let the rain out and keep millet in.
// - A 45 degree chamfer runs inside, between the floor and the walls: nothing sticks in the
//   corners, a brush cleans it.
// - Two beams carry it from the base. A cross bar at the base front carries two dovetail
//   tongues that slide into the underside of the base. The beams run on along the sides of the
//   base, and a hook at the end of each clicks into a notch.
// - To clean it: spread the two beam ends a little, pull the trough forward.
// - Two posts at the front corners take the arms of the perch.
//
// Printed flat. No support: the tongues lean at 45 degrees, the post tunnels are bridges.
include <params.scad>
use <helpers.scad>
use <joints.scad>

seed_tray();

module seed_tray() {
    seed_tray_in_place();
}

seed_min = [-tray_out_x + tray_wall, tray_front_y + tray_wall];
seed_max = [tray_out_x - tray_wall, trough_back_y - tray_wall];

module seed_tray_in_place() {
    difference() {
        union() {
            trough();
            beams();
            cross_bar();
            tongues();
            perch_posts();
        }
        drain_holes();
        perch_tunnels();
    }
}

module trough_outline_2d() {
    translate([0, (tray_front_y + trough_back_y) / 2]) rounded_rect([2 * tray_out_x, trough_depth], tray_corner_r);
}

module trough() {
    difference() {
        linear_extrude(height = tray_rim_z) trough_outline_2d();
        // The inside, with a 45 degree chamfer at the floor.
        hull() {
            translate([0, 0, tray_floor]) linear_extrude(height = 0.01) offset(delta = -tray_wall - tray_fillet) trough_outline_2d();
            translate([0, 0, tray_floor + tray_fillet]) linear_extrude(height = tray_rim_z) offset(delta = -tray_wall) trough_outline_2d();
        }
    }
}

// Two beams from the trough to the sides of the base, then along them. A hook at the end of
// each, with a 45 degree lead-in, clicks into a notch of the base.
module beams() {
    for (side = [-1, 1]) {
        x_in = side * (base_max[0] + fit_slide);
        translate([side > 0 ? x_in : x_in - tray_beam[0], trough_back_y - 1, 0])
            cube([tray_beam[0], tray_back_y + tray_arm[1] - trough_back_y + 1, tray_beam[1]]);
        translate([x_in, tray_back_y + tray_arm[1] - 3, 0]) linear_extrude(height = plinth_height - 4)
            polygon(side > 0
                ? [[0.01, 0], [-tray_arm_hook, 0], [-tray_arm_hook, 3 - tray_arm_hook], [0.01, 3]]
                : [[-0.01, 0], [tray_arm_hook, 0], [tray_arm_hook, 3 - tray_arm_hook], [-0.01, 3]]);
    }
}

// Cross bar along the front face of the base: it ties the beams and carries the tongues.
module cross_bar() {
    translate([-tray_out_x, tray_back_y - fit_slide - tray_wall, 0]) cube([2 * tray_out_x, tray_wall, 6]);
}

// Two dovetail tongues slide into the underside of the base front.
module tongues() {
    for (side = [-1, 1]) translate([side * tray_tab_x, tray_back_y - fit_slide - 0.01, 0])
        extrude_along_y(tray_tab[1] + fit_slide) intersection() {
            tray_tongue_2d(0);
            translate([-50, 0]) square([100, 50]);
        }
}

function perch_post_y() = [tray_front_y + tray_wall - 0.01, tray_front_y + tray_wall + perch_post[0]];
function perch_tunnel_z() = [perch_z - perch_d / 2 - fit_slide, perch_z - perch_d / 2 + perch_arm[1] + fit_slide];

module perch_posts() {
    for (side = [-1, 1]) {
        x0 = side * perch_arm_x - perch_arm[0] / 2 - fit_slide - perch_post[1];
        translate([x0, perch_post_y()[0], 0])
            cube([perch_arm[0] + 2 * fit_slide + 2 * perch_post[1], perch_post[0], perch_tunnel_z()[1] + perch_post[1]]);
    }
}

module perch_tunnels() {
    for (side = [-1, 1]) translate([side * perch_arm_x - perch_arm[0] / 2 - fit_slide, perch_post_y()[0] - 3, perch_tunnel_z()[0]])
        cube([perch_arm[0] + 2 * fit_slide, perch_post[0] + 6, perch_tunnel_z()[1] - perch_tunnel_z()[0]]);
}

// A grid of holes over the trough floor, away from the walls and the posts.
module drain_holes() {
    function steps(low, high) = let (n = floor((high - low) / drain_spacing))
        [for (i = [0 : n]) low + (high - low - n * drain_spacing) / 2 + i * drain_spacing];
    keep = tray_fillet + drain_hole_d;
    for (x = steps(seed_min[0] + keep, seed_max[0] - keep), y = steps(seed_min[1] + keep, seed_max[1] - keep))
        if (!(abs(abs(x) - perch_arm_x) < perch_arm[0] / 2 + perch_post[1] + 3 && y < perch_post_y()[1] + 3))
            translate([x, y, -1]) cylinder(d = drain_hole_d, h = tray_floor + 2, $fn = 16);
}
