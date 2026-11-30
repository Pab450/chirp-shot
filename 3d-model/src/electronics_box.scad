// Electronics box: holds the battery, the ESP32-CAM, the charger, the booster and the PIR.
// Printed upright, open side up. No support needed.
include <params.scad>
use <helpers.scad>

electronics_box();

module electronics_box() {
    difference() {
        union() {
            box_shell();
            box_posts();
            camera_boss();
        }
        box_cavity();
        post_holes();
        camera_window();
        pir_hole();
        usb_hole();
        cable_hole();
    }
}

module box_shell() {
    linear_extrude(height = box_outer[2])
        rounded_rect([box_outer[0], box_outer[1]], box_corner_radius);
}

// Square posts on the left and right walls. One long M3 screw per post, driven from under
// the seed tray, clamps tray, box and lid together.
module box_posts() {
    for (centre = box_post_centres)
        translate([centre[0] - box_post_size / 2, centre[1] - box_post_size / 2, 0])
            cube([box_post_size, box_post_size, box_outer[2]]);
}

module post_holes() {
    for (centre = box_post_centres)
        translate([centre[0], centre[1], -1]) cylinder(d = m3_clearance_d, h = box_outer[2] + 2);
}

module box_cavity() {
    translate(box_inner_min) cube([box_inner[0], box_inner[1], box_inner[2] + 1]);
}

// Boss around the camera window, with a 45 degree rain visor on top.
// It starts at z = 0, so nothing overhangs when printing.
module camera_boss() {
    front = -box_outer[1] / 2;
    inside_wall = 0.01;   // fuse with the front wall
    translate([camera_x, 0, 0]) extrude_along_x(window_boss_width)
        polygon([
            [front + inside_wall, 0],
            [front - window_boss_depth, 0],
            [front - window_boss_depth, window_boss_top],
            [front - window_boss_depth - window_visor_depth, window_boss_top + window_visor_depth],
            [front - window_boss_depth - window_visor_depth, box_outer[2]],
            [front + inside_wall, box_outer[2]]
        ]);
}

// Recess for the plexiglass pane (glued in from outside with silicone) and the square
// opening the camera looks through.
module camera_window() {
    boss_face = -box_outer[1] / 2 - window_boss_depth;
    translate([camera_x, 0, camera_z_local]) {
        translate([-window_pocket / 2, boss_face - 1, -window_pocket_height / 2])
            cube([window_pocket, window_recess_depth + 1, window_pocket_height]);
        translate([-window_opening / 2, boss_face - 1, -window_opening / 2])
            cube([window_opening, window_boss_depth + box_wall + 2, window_opening]);
    }
}

module pir_hole() {
    translate([pir_x, -box_outer[1] / 2 + box_wall + 1, pir_z_local])
        rotate([90, 0, 0]) cylinder(d = pir_dome_d + pir_hole_clearance, h = box_wall + 2);
}

module usb_hole() {
    translate([box_outer[0] / 2 - box_wall - 1, usb_hole_y, usb_hole_z])
        rotate([90, 0, 90]) linear_extrude(height = box_wall + 2)
            rounded_rect(usb_hole_size, usb_hole_radius);
}

module cable_hole() {
    translate([cable_hole_x, cable_hole_y, -1]) cylinder(d = cable_hole_d, h = box_floor + 2);
}
